"""Narration for The 30-Second Receipt: Kokoro TTS per shot, whisper word alignment,
assembled dry voice track, words.json + levels.json for the V5 chapter."""
from pathlib import Path
import difflib, json, math, re, wave
import numpy as np
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'audio'; OUT.mkdir(exist_ok=True)
SCRIPT = json.loads((ROOT / 'script.json').read_text(encoding='utf8'))
MODEL = Path('/vercel/sandbox/models/kokoro')
SR = 24000
FPS = 30
VOICE = {'B': ('am_fenrir', 0.97), 'C': ('af_heart', 1.0)}

def norm(t):
    return re.sub(r'[^\w]', '', t.casefold())

def trim(sig, sr, thr=0.012, pad=0.035):
    a = np.abs(sig)
    idx = np.where(a > thr * (a.max() or 1))[0]
    if not len(idx):
        return sig, 0.0
    i0 = max(0, idx[0] - int(pad * sr)); i1 = min(len(sig), idx[-1] + int(pad * sr))
    return sig[i0:i1], i0 / sr

def main():
    k = Kokoro(str(MODEL / 'kokoro-v1.0.onnx'), str(MODEL / 'voices-v1.0.bin'))
    clips, cursor, lead = [], 0.5, 0.5
    prev_speaker = None
    shot_times = {}
    for i, shot in enumerate(SCRIPT['shots']):
        voice, speed = VOICE[shot['speaker']]
        s, sr = k.create(shot['line'], voice=voice, speed=speed, lang='en-us')
        s = np.asarray(s, dtype=np.float32)
        s, _ = trim(s, sr)
        gap = 0.24 if shot['speaker'] == prev_speaker else 0.40
        if i == 0: gap = 0.0
        cursor += gap
        start = cursor
        clips.append((start, s))
        shot_times[i] = {'start': round(start, 3), 'end': round(start + len(s) / sr, 3)}
        cursor += len(s) / sr
        prev_speaker = shot['speaker']
        print(f'shot {i:2d} {shot["action"]:13s} {shot["speaker"]} {len(s)/sr:5.2f}s at {start:6.2f}  {shot["line"][:50]}')
    speech_end = cursor
    length = math.ceil((speech_end + 1.45) * 2) / 2
    total = np.zeros(int(round(length * SR)), dtype=np.float32)
    for start, s in clips:
        i0 = int(round(start * SR)); total[i0:i0 + len(s)] += s

    # normalize voice to a comfortable peak
    peak = np.max(np.abs(total)) or 1.0
    total = total * (0.86 / peak)
    mono48 = resample_poly(total, 48000, SR)

    def write_wav(path, data, rate):
        st = np.stack([data, data], axis=1)
        with wave.open(str(path), 'wb') as wf:
            wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(rate)
            wf.writeframes((np.clip(st, -1, 1) * 32767).astype('<i2').tobytes())
    write_wav(OUT / 'voice_dry.wav', mono48, 48000)

    # word alignment with faster-whisper
    from faster_whisper import WhisperModel
    wm = WhisperModel('small.en', device='cpu', compute_type='int8')
    segs, _ = wm.transcribe(str(OUT / 'voice_dry.wav'), word_timestamps=True, beam_size=5, vad_filter=False)
    hyp = []
    for seg in segs:
        for w in (seg.words or []):
            n = norm(w.word)
            if n: hyp.append((n, float(w.start), float(w.end), w.word))
    print('whisper words', len(hyp), 'first', hyp[:4], 'last', hyp[-3:])

    script_words = []
    for i, shot in enumerate(SCRIPT['shots']):
        for j, tok in enumerate(shot['line'].split()):
            script_words.append({'w': tok, 'shot': i, 'idx': j + 1, 'n': norm(tok)})
    a = [x['n'] for x in script_words]; b = [x[0] for x in hyp]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    times = [None] * len(script_words)
    for blk in sm.get_matching_blocks():
        for d in range(blk.size):
            sw = script_words[blk.a + d]; h = hyp[blk.b + d]
            times[blk.a + d] = [h[1], h[2]]
    # interpolate gaps by character length between known anchors
    known = [i for i, t in enumerate(times) if t]
    def bounds(i):
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        return prev, nxt
    for i in range(len(script_words)):
        if times[i]: continue
        prev, nxt = bounds(i)
        if prev is not None and nxt is not None:
            span_t0 = times[prev][1]; span_t1 = times[nxt][0]
            chars = sum(max(1, len(script_words[k]['n'])) for k in range(prev + 1, nxt))
            before = sum(max(1, len(script_words[k]['n'])) for k in range(prev + 1, i))
            wlen = max(1, len(script_words[i]['n']))
            t0 = span_t0 + (span_t1 - span_t0) * before / chars
            t1 = t0 + (span_t1 - span_t0) * wlen / chars
            times[i] = [t0, t1]
        elif prev is not None:
            t0 = times[prev][1] + 0.02; times[i] = [t0, t0 + 0.16]
        elif nxt is not None:
            t1 = times[nxt][0] - 0.02; times[i] = [t1 - 0.16, t1]
        else:
            st = shot_times[script_words[i]['shot']]['start']; times[i] = [st, st + 0.2]
    # enforce monotonic and reasonable bounds
    for i in range(len(times)):
        s0 = shot_times[script_words[i]['shot']]['start']; s1 = shot_times[script_words[i]['shot']]['end']
        times[i][0] = max(s0 - 0.05, times[i][0]); times[i][1] = min(s1 + 0.05, max(times[i][1], times[i][0] + 0.04))
        if i and times[i][0] < times[i - 1][1] - 0.12 and script_words[i]['shot'] == script_words[i - 1]['shot']:
            times[i][0] = times[i - 1][1]
            times[i][1] = max(times[i][1], times[i][0] + 0.04)

    words_out = []
    for i, sw in enumerate(script_words):
        words_out.append({'w': sw['w'], 's': round(times[i][0], 4), 'e': round(times[i][1], 4),
                          'who': SCRIPT['shots'][sw['shot']]['speaker'], 'id': f'{sw["shot"]}.{sw["idx"]}'})
    (ROOT / 'words.json').write_text(json.dumps(words_out, ensure_ascii=False, indent=1), encoding='utf8')

    nframes = int(round(length * FPS)); levels = []
    win = 48000 / FPS
    p995 = np.percentile(np.abs(mono48), 99.5) or 1.0
    for f in range(nframes):
        a0 = int(f * win); b0 = int((f + 1) * win)
        chunk = mono48[a0:b0]
        rms = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) else 0.0
        v = (rms / p995) ** 0.62 * 1.3
        levels.append(round(float(min(1.0, max(0.0, v))), 3))
    (ROOT / 'levels.json').write_text(json.dumps(levels), encoding='utf8')

    beats = {}
    for i, shot in enumerate(SCRIPT['shots']):
        for key, phrase in shot['sync'].items():
            toks = [norm(t) for t in phrase.split()]
            ws = [w for w in words_out if w['id'].split('.')[0] == str(i)]
            ns = [norm(w['w']) for w in ws]
            for k in range(len(ns) - len(toks) + 1):
                if ns[k:k + len(toks)] == toks:
                    beats[f'{shot["action"]}.{key}'] = ws[k]['s']; break
            else:
                raise SystemExit(f'missing sync {shot["action"]}.{key} {phrase} in {ns}')
    summary = {'length': length, 'speech_end': round(speech_end, 3), 'shots': shot_times,
               'beats': beats, 'words': words_out}
    (OUT / 'timing.json').write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding='utf8')
    print('length', length, 'speech_end', round(speech_end, 2), 'words', len(words_out), 'levels', len(levels), 'max', max(levels))

if __name__ == '__main__':
    main()
