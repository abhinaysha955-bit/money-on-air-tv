# Money On Air TV · V5 action library

[Open the chapter](stage.html) · [Edit the brief](brief.json) · [Action timings](library.json) · [MO studio](mo/studio.html)

This one-minute chapter uses the original V3 cast, painted sets, audio, framing and cut points. Each shot now has its own clock tied to the recorded speech. The on-screen performance can be sampled out of order. Every transition draws both sets using their own timing. The running example uses all 14 actions.

## Start a chapter

Work in a separate copy of the complete kit to preserve all relative paths. Start from the V5 engine folder. Use Python 3.10+, Pillow, Playwright, desktop Chrome, Node.js and FFmpeg with libx264 and AAC. The finished example needs only a browser to play.

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install Pillow playwright
.\.venv\Scripts\python.exe check_v5.py
.\.venv\Scripts\python.exe render.py --check
~~~

Run check_v5.py against the supplied example before starting another story. It verifies the original 91 sound contacts, cue order, camera constraints, a timing edit and an isolated courtroom action. The second command recompiles brief.json, verifies timing and source files, and refreshes stage.html. It does not export an MP4.

### Direct by action

Select actions from the table, in story order. Use a spoken phrase as the opening of each shot. A phrase should be unique within the remaining transcript. Use @ followed by an exact word ID for repeats. The optional lead in seconds sets how early the shot begins relative to that phrase. The first shot begins at zero. A sync object connects named motion markers to exact phrases within the shot. Cues without an explicit sync follow the timing of the surrounding markers. Check each contact in the local player.

| Action | What it preserves |
| --- | --- |
| empty_till | Receipt motor, tray arrivals, drawer, falling change, eye leads and speaking close-up |
| enter_newspaper → stop_at_sign | Date stamp and camera move through a live newspaper photograph, then the same arriving driver |
| stack_burger | Independent tray, patties, cheese, bun, steam, contact shadows and swinging price |
| read_receipt → compare_cost | Pinched and bending slip, hand release, flight onto the accounting grid and a shared comparison scale |
| fan_receipts → extract_coin → reveal_meal | Speaker, three moving receipts, highlighted gap, spinning coin and a continuous match cut to the tray |
| strike_gavel | Page fold, moving photograph, case label, gavel strike and rebound |
| speak_title | Exact spoken words revealed in white on black. The first audible mouth level trims leading silence. |
| choose_photos → drive_and_imagine → follow_turn | Camera through a moving picture, layered street, clock, thought bubble, price reveal and car turning into the lot |

Example of a single shot inside the shots list, using a hypothetical recorded line "A ruling arrives right now".

~~~json
{"action":"strike_gavel","on":"A ruling","sync":{"photo":"arrives","strike":"now"}}
~~~

Use the action names and marker names in library.json. Use entry to request cut, page, flash or whip. The default follows that action's original entrance, with a cut for the first shot or a crowded reveal. The two speaking actions support speaker and strength (0 through 0.22). Choose a speaker present in the shot. The engine checks protected motion and transition intervals before allowing the push. Add a line field matching the spoken words for speak_title. Keep it short. Optional MO layers use hosts as described in the [rig notes](mo/README.md). The supplied sample preserves the V3 cast for a direct comparison.

### Change story inputs

- Provide a local PCM mix.wav with a whole number of frames at 30 fps, words.json with unique string id, w, s, e, who fields in seconds, and levels.json containing one dry speech amplitude between 0 and 1 per frame. Retain a dry voice stream separately for new mixes.
- The story block supplies the receipt, headline, date, sign and choice labels. Cost values are integer cents with a lower and upper estimate above the sale price. Verify the claims and attribution. The illustrations are reconstructions.
- Supplied sets, signage baked into artwork, the driver, menu and court drawing are specific to this example. Replace paintings or draw a new action for different subject matter. Do not imply that six generic layouts can recreate a new story. Use the shared motion routines in physical.js, performance.js and direction.js. Add a drawing function to actions in burger.js, define its authored range and markers in library.json, then map the new phrases in brief.json. Preserve the same prop and matching camera when crossing a cut.
- The compiler creates episode.json, production.json and sound_plan.json. Edit the brief or source modules. The generated files are refreshed on every check. Avoid time-stretching speech. Rework the animation if a cue is too early or late to move naturally.
- Use the local player's frame stepping and seek control to check levers, fingers, prop occlusion, eye lead, grip, impact, captions, and audio contact. Confirm any findings against the rendered revision before publishing.

### Sound and export

The sample uses the complete V3 mix. Changing shot timing updates the sound plan. To hear those changes in a new mix provide dry stereo voice and music without effects, and a folder of cleared audio files matching the plan. The optional mixer uses NumPy, SciPy and FFmpeg. The raw library is separate. First audit inputs without writing audio.

~~~powershell
python layback.py --dry dry.wav --bank effects
python layback.py --dry dry.wav --bank effects --out NewMix.wav
~~~

Review the new mix before placing it in the working copy as mix.wav. With explicit video approval, export under a fresh filename. Use one worker on lower-memory PCs.

~~~powershell
python render.py --render --workers 1 --name NewChapter.mp4
~~~

The renderer checks for existing exports, draws new frames and reuses matching local four-second sections on later runs. Keep the original examples and this guide with the kit.
