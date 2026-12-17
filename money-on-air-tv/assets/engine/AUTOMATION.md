# Directing a chapter with MO

**The model writes [a brief](brief.json). The engine times the scenes.** Start with a human story, a question and a visual payoff. Identify the physical action or comparison that explains each line. Work in short chapters. Keep the main example intact.

## First run

Use the [engine setup](README.md) in this directory. With that Python environment active, run these from assets/engine.

~~~powershell
python auto.py
python auto.py brief.json --build Practice01
~~~

The first command checks the example without creating a chapter. The second creates a new folder alongside engine. Open its stage.html locally. Read review.json alongside the brief to see the spoken lines, selected camera moves, exact visual hits, pacing warnings and suggested sound cues. The example uses the supplied mix. Its existing effects belong to the original edit. These new suggestions do not change that audio.

## Direct a new story

Put a new brief beside a media directory. The example below assumes both are inside assets/engine. Use a new output name each time.

~~~powershell
python auto.py coffee.json --media coffee
python auto.py coffee.json --media coffee --build Coffee01
~~~

The media directory needs a finished PCM mix.wav with a whole number of frames at 30 fps, a time-ordered words.json array, and either dry mono 16-bit voice.wav at 44.1 or 48 kHz with the same duration, or levels.json containing one mouth amplitude from 0 to 1 per frame. Each word has text w, start s, end e in seconds and speaker who. String id is optional. Use timings from the actual recording. Keep the same speaker ID for MO. For other speakers, stage a reaction, object or evidence unless MO performs their line.

A brief contains title and beats. Every beat has on and scene. Match the first word of the first line, then each new beat in order. Use a unique phrase, or @ followed by the word ID. A beat ends at the next one. Inside that span, hits match the exact phrase to an object or short label. Use at least 0.4 s between hits. Reserve reading time. The check rejects ambiguous matches. Review semantic coverage manually.

| Scene | Direction |
| --- | --- |
| host | MO speaks as the first speaker by default. Set speaker to override. His eyes anticipate hits, hands change pose and a 13.5% push is scheduled only in clear speech. Choose mood from anchor, curious, skeptical, worried, serious, shocked, friendly, determined or delighted. |
| product | A foreground prop over a painted set. A later text hit keeps the last prop visible. |
| drive | A moving car on the street with timed inserts. Use only for a journey. |
| chart | Provide title, unit prefix and 2–4 bars as [phrase, label, nonnegative number]. All bars start at zero on a shared scale. Label estimates. |
| evidence | Use title and up to three text hits on a clearly marked illustration. The default entrance is a page turn when there is room. |
| chapter | Use the exact spoken chapter title, up to 48 characters. Each word appears on black as it is spoken. |

For host, product and drive use hits such as [["coffee","art:cup"],["five dollars","$5"]]. Supply cup.png in the media directory. Use transparent cutouts up to 4096 pixels. Built-in props are burger, double, bill (a one-dollar note), down and clock. Other strings are displayed as text. Host and product accept set values in, out or road for the restaurant interior, exterior and street. Replace the three background PNGs in a separate kit copy when changing locations. Avoid putting a label over baked-in text.

Use transition values cut, page, flash or whip. Enter a chapter with a cut. The engine drops transitions that would hide an early reveal. Keep movements motivated. A cue sheet does not verify the reported facts, guarantee a strong composition or supply original acting outside these six scene types.

Review the result in Chrome. Check MO’s eyes, mouth, scale, timing and any crowded shots. Compare with the original examples. Revise the brief first. For a unique action beyond the library, customize director.js in the new chapter. Changes there stay in that copy. Keep the whole assets folder together.

Only after video approval, follow the export instructions in the engine guide from the **new chapter directory**, using a new output filename. No account, paid generation, upload or export is triggered by auto.py.
