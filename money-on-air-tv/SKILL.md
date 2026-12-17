---
name: money-on-air-tv
description: "Plan, build, preview and check Money On Air TV animated business stories using V5 actions, the Long Form V3 canvas engine, Two Receipts V2 art, and MO A1 character rig. Use when the user requests this channel style, new MO performances, timed animation cues or an edit to this kit."
---

# Money On Air TV

Start at the folder containing this file. Open [START_HERE.html](START_HERE.html) for the three working examples and MO's studio. Make new chapters in a copy of the kit. Keep the relative layout intact.

## Choose the source

For directed animation use the [V5 action library](assets/actions/README.md) and [example brief](assets/actions/brief.json). Choose actions from assets/actions/library.json. Match physical contacts to exact phrases. Preserve shared props, performance and camera trajectories across cuts. Use python render.py --check inside assets/actions to refresh the player. Inspect sound_plan.json before mixing a new soundtrack. Each project needs its own script, timing, visual direction, cleared art and recordings. When an action is missing, plan a new drawing and motion using the existing primitives. Do not silently substitute a text card or generic prop.

The [simple V4 layout tool](assets/engine/AUTOMATION.md) is available for rough planning. The instructions below also cover the original V3 samples. Use the V5 workflow for finished motion.

- For MO, read [the rig guide](assets/engine/mo/README.md). The approved model is A1 at the far left of [the lineup](assets/art/MO-A1.png). Keep the red TV housing, angled aerial, two gold knobs, navy double-breasted blazer, gold tie and red sneakers. Use the rig for new performances.
- For a landscape episode, read [the engine guide](assets/engine/README.md) and the current episode.json and production.json in assets/engine. For the vertical example, see [the Two Receipts source](assets/vertical/reel_v2.js).
- For camera and transition decisions, use [the direction notes](references/direction.md). For recording cues and finishing, use [the channel guide](references/style.md).

## Work from the performance

1. Map each important noun to a visible subject, verb to an action and number to a readable comparison. Place the camera, dialogue, action, sound cue and held evidence on the same clock. Distinguish estimates from documented facts and label reconstructions.
2. Keep the host clear of the evidence. Let the eyes lead a reaction, then the eyebrows, jaw and shoulders. Use a speaker push only when no gesture, label reveal or transition competes with it. A character, receipt or chart can carry the next scene.
3. Save new shots in source modules. Keep dialogue words and speaker IDs synchronized with the local mix and 30 fps mouth levels. Allocate extra drawing space for pans. Time handwritten chapter cards to the words spoken.
4. For changes to the example, run `python make.py --check` in assets/engine to refresh the local stage. Test MO changes with `python mo/verify.py`. Review the point of contact, number legibility, hand placement, pan landing and audio timing.
5. Keep this project's local review and video approval separate. Export a video only when requested, with a fresh name. Avoid replacing the supplied examples. Connecting accounts, paid generation and sending files require their own authorization.

The supplied examples use finished audio. New stories need their own script, artwork as appropriate, direction, recordings and permission to use those materials. No cloud or account connection is bundled.
