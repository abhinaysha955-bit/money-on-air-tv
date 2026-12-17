"""Add a V5 contact plan to dry voice + music. Omit --out for a read-only audit."""
import argparse
import json
import math
import subprocess
import wave
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.signal import butter, resample_poly, sosfilt

SR = 48000
CEILING = 10 ** (-2 / 20)  # linked sample-peak ceiling in both channels


def check(ok, message):
    if not ok:
        raise ValueError(message)


def idx(seconds):
    return round(seconds * SR)


def resolve_asset(bank, name):
    p = Path(name)
    check(name == p.name and not any(c in name for c in '/\\:') and
          p.suffix.lower() in ('.mp3', '.wav'), f'Invalid effect filename {name!r}')
    for candidate in (p, p.with_suffix('.wav'), p.with_suffix('.mp3')):
        source = (bank / candidate).resolve()
        if source.parent == bank and source.is_file():
            return source
    return None


@lru_cache(maxsize=6)
def decode(path, until):
    # Force a local audio demuxer. Do not let a supplied file open a playlist.
    raw = subprocess.check_output([
        'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-protocol_whitelist', 'file,pipe',
        '-f', path.suffix[1:].lower(), '-i', str(path), '-t', str(until),
        '-map', '0:a:0', '-ar', str(SR), '-ac', '1', '-f', 'f32le', 'pipe:1'])
    return np.frombuffer(raw, dtype='<f4')


def place(row, samples, program_length, mix):
    start, duration = row['source_in'], row['duration']
    speed, peak = row['speed'], row['peak']
    pan = row['pan']
    if not isinstance(pan, list):
        pan = [pan, pan]
    low, high = row['low_high_hz']
    check(0 < low < high < SR / 2, 'Invalid frequency band')
    check(.25 <= speed <= 4 and 0 <= peak <= 1, 'Check peak or speed')
    check(len(pan) == 2 and all(-1 <= x <= 1 for x in pan), 'Check pan')
    check(isinstance(row['reverse'], bool), 'Invalid reverse flag')
    check(row['fade_in'] >= 0 and row['fade_out'] >= 0, 'Invalid fade')
    when = idx(row['second'])
    check(0 <= when < program_length, 'Contact is outside the program')
    clip = samples[idx(start):idx(start + duration)]
    contact = idx(row['contact']) - idx(start)
    check(0 <= contact < len(clip), 'Contact is outside the source trim')
    check(len(clip) > 100 and np.isfinite(clip).all() and np.any(clip), 'Silent or invalid trim')
    if mix is None:
        return
    if row['reverse']:
        clip = clip[::-1]
        contact = len(clip) - 1 - contact
    # Use the same rational rate to transform both the waveform and its contact.
    rate = round(speed * 10000)
    if rate != 10000:
        clip = resample_poly(clip, 10000, rate)
        contact = min(len(clip) - 1, round(contact * 10000 / rate))
    clip = sosfilt(butter(2, [low, high], 'bandpass', fs=SR, output='sos'), clip)
    for view, key in [(clip, 'fade_in'), (clip[::-1], 'fade_out')]:
        count = min(idx(row[key]), len(clip) // 3)
        view[:count] *= np.linspace(0, 1, count)
    level = np.max(np.abs(clip))
    check(np.isfinite(level) and level > 1e-9, 'No usable signal after filtering')
    clip /= level
    if Path(row['file']).stem.split('-')[-1] in {'136778','397549','584168','455397','140461'}:
        clip = np.tanh(clip * 1.65) / np.tanh(1.65)
    clip *= peak
    pos = np.linspace(*pan, len(clip))
    offset = when - contact
    a, b = max(0, offset), min(program_length, offset + len(clip))
    sel = slice(a - offset, b - offset)
    mix[a:b, 0] += clip[sel] * (1 - pos[sel])
    mix[a:b, 1] += clip[sel] * (1 + pos[sel])


def save_mix(out, mix):
    # Stereo-linked 5 ms windows with 25 ms lookahead. Width and duration stay fixed.
    step = SR // 200
    peaks = np.maximum.reduceat(np.max(np.abs(mix), axis=1), np.arange(0, len(mix), step))
    check(np.isfinite(peaks).all(), 'Invalid mixed signal')
    needed = np.minimum(1, CEILING / np.maximum(peaks, 1e-9))
    smooth = gaussian_filter1d(-maximum_filter1d(-needed, 11), 1.6)
    gain = np.minimum(needed, smooth)
    centers = np.arange(len(gain)) * step + step / 2
    # Use exclusive creation, including when two builds run simultaneously.
    with out.open('xb') as handle, wave.open(handle, 'wb') as dst:
        dst.setparams((2, 2, SR, len(mix), 'NONE', 'NONE'))
        for i in range(0, len(mix), SR):
            block = mix[i:i + SR]
            gain_line = np.interp(np.arange(i, i + len(block)), centers, gain)
            peak = np.max(np.abs(block), axis=1)
            gain_line = np.minimum(gain_line, CEILING / np.maximum(peak, 1e-9))
            dst.writeframesraw(np.rint(block * gain_line[:, None] * 32767).astype('<i2').tobytes())


def run(args):
    if args.out:
        check(args.out.suffix.lower() == '.wav' and not args.out.exists(), 'Use a fresh WAV filename')
    bank = args.bank.resolve(strict=True)
    check(bank.is_dir(), 'Expected a folder of cleared local effects')
    cues = json.loads(args.plan.read_text(encoding='utf-8-sig'))
    check(isinstance(cues, list) and cues, 'Expected a nonempty array of cues')
    assets = {r['file']: resolve_asset(bank, r['file']) for r in cues}
    missing = sorted(name for name, path in assets.items() if not path)
    check(not missing, 'Missing effects: ' + ', '.join(missing))
    rate, dry = wavfile.read(args.dry)
    check(rate == SR and dry.ndim == 2 and dry.shape[1] == 2 and len(dry) and
          dry.dtype.kind in 'if' and np.isfinite(dry).all(), 'Use a 48 kHz signed PCM or float stereo WAV')
    n = len(dry)
    mix = None
    if args.out:
        mix = dry.astype('f')
        if dry.dtype.kind == 'i':
            mix /= float(-np.iinfo(dry.dtype).min)
    del dry
    # Decode each file only as far as its latest requested trim.
    limit = {}
    for row in cues:
        name = row['file']
        end = row['source_in'] + row['duration']
        check(0 <= row['source_in'] < end and math.isfinite(end), f'Invalid trim for {name}')
        limit[name] = max(end, limit.get(name, 0))
    for number, row in sorted(enumerate(cues, 1), key=lambda pair: pair[1]['file']):
        name = row['file']
        try:
            place(row, decode(assets[name], limit[name]), n, mix)
        except (ValueError, TypeError, KeyError, subprocess.CalledProcessError) as exc:
            raise ValueError(f'Cue {number} ({name}): {exc}') from exc
    print(f'Checked {len(cues)} cues, {len(assets)} effects, {n/SR:.3f} s stereo')
    if args.out:
        save_mix(args.out, mix)
        print(f'Wrote {args.out}')
    else:
        print('Audit only. No mix written.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dry', type=Path, required=True, help='48 kHz stereo voice and music WAV without effects')
    parser.add_argument('--bank', type=Path, required=True, help='Flat folder of cleared MP3 or WAV files')
    parser.add_argument('--plan', type=Path, default=Path('sound_plan.json'))
    parser.add_argument('--out', type=Path, help='Fresh PCM16 WAV path. Omit for audit mode.')
    try:
        run(parser.parse_args())
    except (OSError, TypeError, KeyError, ValueError, OverflowError, wave.Error) as error:
        parser.error(str(error))
