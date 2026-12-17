# MO · A1 Anchor

[Open MO’s studio](studio.html) · [Approved design, far left](../../art/MO-A1.png) · [V5 engine](../README.md)

This is the channel’s reusable 2D presenter. His face, antenna, case, tie, jacket, limbs, sneakers, hands and props are drawn independently. He can turn slightly toward the viewer’s left and right. The design covers front and shallow three-quarter acting. There is no rear view or full 360° rotation.

## Audition a performance

In **Free pose**, combine an expression, hand gesture, movement and prop. Select **Point** and click the stage to aim the nearest hand. **Follow pointer** steers the eyes. **Close-up** makes it easier to inspect the screen and mouth. Use **Copy pose** to collect a starting configuration for a shot. Copied settings are a snapshot of the selected controls, including the elapsed time. Use a cue track for a full sequence.

- **Voice test** plays the first seven seconds of the existing Burger King mix. It follows speaker B and reuses the voice levels and word timings from the recording. The recording is a demonstration. It does not change the casting of future episodes.
- **Reaction reel** cycles through ten expressions with gestures and movements.
- **Walk on** shows the entrance, greeting and exit. Use the speed selector to check the feet and timing. Drag the playhead to stop on a pose. The arrow keys step at 30 fps when focus is outside the sliders.
- **Reset to A1** restores the approved presentation pose. All preview controls operate locally.

## Add MO to a V3 shot

The build loads the rig automatically. For a scene, call `moHost` at the appropriate point in the paint order. Draw any desk or foreground objects afterward. The first two coordinates are the floor point between his feet in the 1600 × 900 design space. At scale 1 he is approximately 750 units tall, including the antenna.

```js
moHost(485, 841, .92, {
  expression: 'curious', gesture: 'point',
  motion: 'nod', age: t - 12.6,
  lookX: .85, speaker: 'B'
})
```

For a host over multiple shots, a top-level `hosts` array in episode.json accepts timed layers. This example uses an opening narration cue. The original episode file has been left unchanged.

```json
{
  "hosts": [
    {
      "start": 0, "end": 7, "x": 495, "y": 841, "scale": 0.94,
      "speaker": "B", "fade": 0.12,
      "track": [
        {"at": 0, "expression": "anchor", "gesture": "present", "motion": "idle"},
        {"at": 1.16, "expression": "curious", "gesture": "count", "motion": "nod"},
        {"at": 3.76, "expression": "shocked", "gesture": "shrug", "motion": "recoil", "blend": 0.18},
        {"at": 5.62, "expression": "skeptical", "gesture": "crossed", "motion": "shake"}
      ]
    }
  ]
}
```

Overlay cue times are seconds from the layer’s start. The recording stays on the chapter clock. Direct calls to `moHost` use chapter time for tracks. Set `speaking: false` for silent acting. A track cue changes only the properties it declares. `blend` gives transition duration in seconds. Put cues in chronological order.

## Performance controls

- **Face** — anchor, neutral, friendly, delighted, laughing, excited, proud, curious, thinking, skeptical, confused, unimpressed, serious, determined, angry, worried, sad, shocked, scared, relieved, embarrassed, sly, wink, amazed, puzzled, disappointed, confident, listening.
- **Hands** — present, rest, point, wave, think, shrug, explain, celebrate, crossed, count, walk, offer, hold, thumbsUp, stop, compare, listen, welcome.
- **Movement** — idle, nod, shake, tilt, doubleTake, lean, bow, recoil, laugh, shrug, hop, crouch, sit, walk, run, turn, peek, emphasis. Use `age` to start a motion at a particular beat, `repeat` for looping and `intensity` to adjust the performance. Set `stool: false` when the scene provides its own seat.
- **Direction** — `lookX`, `lookY`, `brow`, `yaw` and `pitch` take values from −1 to 1. Positive x means screen right and positive y means down. `tilt`, `lean` and `antenna` use radians. `blink`, `wink`, `jaw` and `accent` take values from 0 to 1. Idle movement and blinking respond to the sampling time.
- **Walking** — use `gesture: 'walk'` and `motion: 'walk'` or `'run'`. `travel: true` advances the root along a continuous walk or run. Use `direction: -1` to travel left. When switching between movement types, animate x separately using a track and leave travel off. The default cycles cover 240 units in 1.04 seconds walking and 372 units in 0.63 seconds running, multiplied by the actor scale.
- **Props** — none, mic, receipt, bill, coin and pointer. Set `propAngle` in radians clockwise from upright. A custom prop function receives the drawing context, grip x, grip y and angle. It draws behind the thumb.
- **Custom hand control** — `left` and `right` refer to the viewer’s sides. Each accepts `{x, y, hand, angle}` in unscaled design coordinates, with optional elbow pins `ex` and `ey`. Hand options are open, fist, grip, point, thumbsUp, count and palm. The neutral design origin between the shoes is (275, 808). For the point gesture, `target` uses this same space. `MO.draw(context, seconds, options)` returns the pose with eye, grip and foot anchors in output canvas pixels.
- **Speech** — `MOVoice.sample(seconds, {words,level,fps:30,speaker})` combines a speaker gate, the recorded speech envelope and estimated mouth shapes from English spelling. For aligned phonemes, supply `visemes` with timed entries such as `{s: 0.20, e: 0.29, shape: 'MBP'}`. The 13 options are rest, MBP, FV, TH, L, S, SH, R, AA, EH, EE, OH and OO. The default word-based approximation can need adjustment for names or unusual pronunciations.

## Verification and files

The studio and rig share the same modules. The V3 build includes their source in its cache key. The examples use local browser playback. Exports are separate.

From the assets/engine directory, the following two checks validate source files and exercise the controls, speech gates, stepping, contact positions, repeatable frame sampling and V3 integration in local Chrome.

```powershell
.\.venv\Scripts\python.exe render.py --check
.\.venv\Scripts\python.exe mo\verify.py
```

The files are local. Keep the mo directory together with its parent mix.wav for the voice test. No video export or paid service is required to preview MO.
