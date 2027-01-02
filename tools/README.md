# What can a viewer read in the first three seconds of a TikTok?

Pause at 3 seconds. The caption says “I fixed the echo with a towel,” but the speaker has only said “I fixed the echo.” If your hook analysis quotes the whole caption as speech, it gives the opening credit for a reveal that comes later.

This small offline tool finds which SRT captions overlap the opening. It flags captions that continue past the cut so you know exactly where to listen again.

## Try it in your browser

[Open the caption checker](https://shixinzhang.github.io/tiktok-viral-hooks/) to run the sample without installing Python. Move the cut from 3.0 to 3.1 seconds. A third cue appears because it starts at exactly 3 seconds. Load your own UTF-8 SRT file to repeat the test locally.

## Run the Python version

Download [hook_window.py](./hook_window.py) and [opening.srt](./opening.srt) into the same folder. On each file page, choose **Download raw file**. The sample has three captions, including one that starts exactly at the three-second mark.

For your own video, export an SRT from your editor. If you only have a public TikTok link, paste it into [TokTranscript](https://toktranscript.com/?utm_source=github&utm_medium=breakdown&utm_campaign=hook_window_srt) and download the transcript as SRT. This repository and TokTranscript share a maintainer.

Open a terminal in that folder. Run the command below with Python 3.9 or later, replacing `opening.srt` with your filename if needed. The script runs locally without extra packages.

```sh
python3 hook_window.py opening.srt
```

```text
0.400–1.600  Hear that?
1.600–4.200 [continues past 3s]  I fixed the echo with a towel.
```

The first 400 milliseconds have no caption. The second cue crosses the cut, so the tool keeps its original end time. The third begins exactly at 3.000 seconds and falls outside the opening. Overlapping cues are listed separately.

To see the difference, change the third cue’s start time from `00:00:03,000` to `00:00:02,999` and run the command again. “Before / after” now appears in the results for just one millisecond of overlap. Watch the cut to judge whether anyone could read it.

## Compare two edits

If the checker finds no cues, [diagnose the empty opening](./silent-intro.md) before moving any timestamps. For a worked example of a spoiler in the captions, try the [two-second reveal exercise](https://shixinzhang.github.io/tiktok-viral-hooks/reveal/).

1. Watch once muted. Write down what you can see before the cut, including any text embedded in the picture.
2. Listen once without looking. Write down the last word you actually hear before the cut.
3. Change one thing. For the towel example, show the towel in frame one or move the spoken reveal earlier. Keep the other version as a control.

| Edit | Visible by 3s | Audible by 3s | What to check |
| --- | --- | --- | --- |
| A | Full caption, empty room | “I fixed the echo” | Does the text give away the reveal? |
| B | Same caption, towel in hand | Same words | Can viewers explain what changed with the sound off? |

Use plain SRT with a blank line between cues. A generated transcript may have different timing from the captions displayed in the original video. Review the final render before drawing conclusions about the opening.
