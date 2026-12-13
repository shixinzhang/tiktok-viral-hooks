# What can a viewer read in the first three seconds of a TikTok?

Pause at 3 seconds. The caption says “I fixed the echo with a towel,” but the speaker has only said “I fixed the echo.” If your hook analysis quotes the whole caption as speech, it gives the opening credit for a reveal that comes later.

This small offline tool finds which SRT captions overlap the opening. It flags captions that continue past the cut so you know exactly where to listen again.

## Try this example

Save the following as `opening.srt` in UTF-8.

```srt
1
00:00:00,400 --> 00:00:01,600
Hear that?

2
00:00:01,600 --> 00:00:04,200
I fixed the echo with a towel.

3
00:00:03,000 --> 00:00:05,000
Before / after
```

Download [hook_window.py](./hook_window.py) with GitHub’s **Download raw file** button. Run it next to the captions with Python 3.9 or later. No packages or uploads are needed.

```sh
python3 hook_window.py opening.srt
```

```text
0.400–1.600  Hear that?
1.600–4.200 [continues past 3s]  I fixed the echo with a towel.
```

The first 400 milliseconds have no caption. The second cue crosses the cut, so the tool keeps its original end time. The third begins exactly at 3.000 seconds and falls outside the opening. Overlapping cues are listed separately.

## Compare two edits

1. Watch once muted. Write down what you can see before the cut, including any text embedded in the picture.
2. Listen once without looking. Write down the last word you actually hear before the cut.
3. Change one thing. For the towel example, show the towel in frame one or move the spoken reveal earlier. Keep the other version as a control.

| Edit | Visible by 3s | Audible by 3s | What to check |
| --- | --- | --- | --- |
| A | Full caption, empty room | “I fixed the echo” | Does the text give away the reveal? |
| B | Same caption, towel in hand | Same words | Can viewers explain what changed with the sound off? |

For your own clip, use an SRT from your editor or export one from [TokTranscript](https://toktranscript.com/?utm_source=github&utm_medium=breakdown&utm_campaign=hook_window_srt) using a public TikTok link. This repository and TokTranscript share a maintainer.

Use plain SRT with a blank line between cues. A generated transcript may have different timing from the captions displayed in the original video. Review the final render before drawing conclusions about the opening.
