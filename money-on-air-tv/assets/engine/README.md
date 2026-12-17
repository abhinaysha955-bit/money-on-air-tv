# Long Form V3 · portable edition

[Start here](../../START_HERE.html) · [The Dollar Burger](stage.html) · [MO’s studio](mo/studio.html) · [Rig controls](mo/README.md)

## Try the kit

Extract the whole ZIP and open START_HERE.html in Chrome. The browser plays the animation from the included drawings, scene code and local soundtrack. Use the playhead to review any moment. Playback speed can vary with hardware. No installation is needed for this preview.

The 60-second opening has 14 timeline entries at 30 fps. It predates MO. The separate character studio includes a seven-second speech demonstration. The vertical Two Receipts example has its own script and mix. Both examples use the same three painted sets.

## Make an editable copy

Keep the complete folder structure. Copy the kit before changing an episode. Run the commands below from the assets/engine directory. For editing, use Python 3.10 or newer with Pillow and Playwright, desktop Google Chrome, Node.js and FFmpeg with libx264 and AAC. The Windows setup below uses a virtual environment. On other systems use the Python interpreter in the environment’s bin directory.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe make.py --check
.\.venv\Scripts\python.exe mo\verify.py
```

The first check validates the timeline, file references, audio duration and script syntax. It refreshes stage.html from the local inputs. The second exercises the live browser controls and the V3 host layer on the example project. It expects the original demo’s narration and timing. Neither check exports an MP4.

## Where to edit

| File | Purpose |
| --- | --- |
| episode.json | Duration, shot order, transition durations, protected motion intervals, cue mapping, optional hosts and comparison values in cents |
| production.json | Chapter source, display title and optional component time ranges |
| burger.js, offer.js and court.js | Story direction, individual actions, evidence and physical interactions |
| actors.js and direction.js | Reusable V2 art, camera, on-screen persistence, page turns and lateral movement |
| mo/ | MO’s rig, live studio, gestures, mouth shapes and speaker controls |
| words.json and levels.json | Chapter-relative word boundaries and speaker labels, plus one dry-voice level between 0 and 1 per frame |
| mix.wav and foley.json | Finished stereo soundtrack and a separate list of 91 timed sounds |
| ../vertical/ | Backgrounds, the earlier portrait animation, words, score composition and finished mix |

The portable build reads actors.js, words.json and levels.json directly. It does not load any master recording, account or transcript folder. Edit the source files, then run the check again to refresh the preview.

## Try a host shot

In an editable copy, add this top-level field inside the object in episode.json with the appropriate separating comma. Then run the check and watch the refreshed stage. This places MO over the existing scene from 5.0 to 6.9 seconds. The example is for learning the controls. Recompose the shot before publishing.

```json
"hosts": [
  {
    "start": 5.0, "end": 6.9, "x": 1240, "y": 840, "scale": 0.78,
    "speaker": "B", "fade": 0.12,
    "track": [
      {"at": 0, "expression": "curious", "gesture": "think"},
      {"at": 0.66, "expression": "skeptical", "gesture": "shrug", "motion": "tilt"}
    ]
  }
]
```

Times inside a host track are relative to the layer entrance. Scene code runs on the chapter clock. Scripts operate on a 1600 × 900 stage. The default video output is 1920 × 1080.

## Build a new chapter

1. Place the cleared final audio in mix.wav. Supply matching words.json entries with text w, start s, end e, speaker who and a unique string id. Use local seconds. Supply 30 levels per second measured from dry speech. The actual sample rate of the mix is read from its WAV header.
2. Point production.json to the new chapter module. Define its scenes table. Set the correct duration, shot switches and entrances in episode.json. Replace example word IDs, speaker intervals and on-screen numbers.
3. For each transition, keep both adjoining shots drawable throughout the overlap. Include the full interval of every component in its cache range in production.json. Update story-specific finishing choices such as the chapter-card times in direction.js. Keep the spoken line attached to its action.
4. Check the stage, then inspect grip, face, number and credit placement. When a new export is wanted, use a fresh filename. The following example creates a new video.

```powershell
.\.venv\Scripts\python.exe make.py --render --name My_Chapter_01.mp4
```

The renderer reuses four-second chunks. Change the requested filename for each revision. The portable build keeps sample assets local. For additional episodes, supply the new artwork, story and soundtrack. External voice generation, web storage and asset accounts are separate from this kit.
