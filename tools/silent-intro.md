# Why does the first three seconds check return no captions?

You can hear “Watch the left wheel” as soon as a clip starts. The subtitle checker reports an empty opening. Before shifting every caption, compare the source video, the exported cut and the track that went with each one.

## Reproduce the empty result

Save these two invented cues as `wheel.srt` next to [hook_window.py](./hook_window.py). The blank line separates the cues.

```srt
1
00:00:03,200 --> 00:00:04,700
Watch the left wheel.

2
00:00:07,500 --> 00:00:08,900
It stops here.
```

Run `python3 hook_window.py wheel.srt`. Neither caption starts before 3.000 seconds, so the tool reports an empty window. That tells you when the text appears. You still need to listen to the clip.

## Compare two audible landmarks

| What you hear in the export | Likely explanation | Next check |
| --- | --- | --- |
| “Watch” at 3.2 s and “It” at 7.5 s | The opening has a real pause before the first words. | Keep the timing. Check whether an important sound in the pause needs a caption. |
| “Watch” at 0.2 s and “It” at 4.5 s | Both captions arrive 3 s late. | Look for a 3 s slate removed from the start. If confirmed, shift the track earlier and check the last line. |
| “Watch” at 0.2 s and “It” at 3.5 s | The offsets are 3 s and 4 s. | Inspect the cut between the lines. A single shift leaves one line out of sync. |

For the second case, change the first range to `00:00:00,200 --> 00:00:01,700` and the second to `00:00:04,500 --> 00:00:05,900`. Run the same command again. You should get exactly one line.

```text
0.200–1.700  Watch the left wheel.
```

If you no longer have a matching subtitle file, you can upload your own final cut to [TokTranscript](https://toktranscript.com/?utm_source=github&utm_medium=breakdown&utm_campaign=silent_intro&utm_content=en) and export a fresh SRT. The tool and this project share a maintainer. Check the export against what you hear before replacing your original file.
