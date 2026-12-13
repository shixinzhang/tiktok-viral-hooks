"""Show SRT cues visible in [0, 3 seconds). No network or third-party packages."""

import argparse
from pathlib import Path
import re


STAMP = re.compile(r"(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{3})")


def milliseconds(stamp):
    match = STAMP.fullmatch(stamp)
    if not match:
        raise ValueError("Expected HH:MM:SS,mmm")
    h, m, s, ms = map(int, match.groups())
    return ((h * 60 + m) * 60 + s) * 1000 + ms


def opening(text, limit=3000):
    hits = []
    for i, block in enumerate(re.split(r"\n[ \t]*\n+", text.strip()), 1):
        lines = block.splitlines()
        if lines and lines[0].strip().isdigit():
            lines.pop(0)
        try:
            start, end = [milliseconds(part.strip()) for part in lines[0].split("-->")]
            if start >= end or not any(line.strip() for line in lines[1:]):
                raise ValueError("Expected increasing times and caption text")
        except (ValueError, IndexError) as exc:
            raise ValueError(f"Check SRT block {i}: {exc}") from exc
        if start < limit:
            hits.append((start, end, " ".join(lines[1:])))
    return sorted(hits, key=lambda row: row[0])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path)
    args = parser.parse_args()
    try:
        cues = opening(args.file.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    if not cues:
        print("No caption overlaps the first 3 seconds. Check the picture and audio.")
    for start, end, text in cues:
        flag = " [continues past 3s]" if end > 3000 else ""
        print(f"{start / 1000:.3f}–{end / 1000:.3f}{flag}  {text}")
