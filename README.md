# Preview writer

Writes the preview document (프리뷰 노트) of a day of raw footage from the video alone. A human 프리뷰어 writes this document before the scriptwriter marks the `@@` lines for translation. It has scene titles, a timecode and a description for each shot, the Korean speech word for word with speaker labels, `@@(조)` for each foreign-language turn, and `디렉` for directions of the crew. The output is an HWPX file in the layout of the human previews, and a text file.

Status: an experiment (November 2026). `previewgen/README.md` tells how the method works and what is open. `previewgen/HISTORY.md` has all measurements of four rounds and of the two runs after them.

## Run

```bash
bun previewgen/run.ts <video>.mp4 --template "<an earlier preview>.hwp" --out <dir>
bun previewgen/run.ts <video>.mp4 --template <earlier>.hwpx --out <dir> --reference <human preview>.hwpx   # also prints the score
bun test
```

Run it from this directory. It needs `bun`, `ffmpeg`, `GEMINI_API_KEY` in `.env`, and for a `.hwp` template the Homebrew OpenJDK. One hour of video costs about 4.2 USD with `gemini-4-neon` and the thinking level HIGH (the default; `--thinking LOW` or `MEDIUM` costs less). This is the token count of one run of 183 minutes on 30 November 2026; `previewgen/HISTORY.md` has the details.

## What is where

| Path | Content | In git |
|---|---|---|
| `previewgen/` | The preview writer, its tests, its `README.md` (the method now) and its `HISTORY.md` (all measurements) | yes |
| `previewgen/tools/` | Small commands on saved runs, with no model call (show, score again, change the language tag) | yes |
| `previewgen/study/` | The scripts behind the numbers in `HISTORY.md`, in one folder for each subject; its `README.md` has one line for each script | yes |
| `src/` | Four files shared with the translator (repository `preview-translation`): model calls, sound, script timeline, marker parser | yes |
| `tools/hwp2hwpx/` | `.hwp` → `.hwpx` converter | yes (the built files are not) |
| `exp/previewgen/` | Work data: links to the nine Georgia videos (`media/`), the human previews (`gt/`), the scene score of each frame (`scores/`), the outputs of all runs | no |
| `exp/job_tmp/` | Helper scripts and text dumps of the first exploration | no |
| `auto_preview/` | Sample documents of the current method (`1022_preview.hwpx`, `1103_preview.hwpx`); `earlier/` and `work/` hold older samples and model outputs | no |
| `.env` | A link to `../preview-translation/.env` | no |

The videos and the human previews are in `~/Downloads/georgia_before_translation/`. `exp/previewgen/media/` links to the videos there.

## Results in short (14 November 2026)

Two full episodes with the current method, against the previews of the human writer:

| | 1022 (110 min) | 1103 (133 min) |
|---|---|---|
| Korean lines found | 92% | 68% (82% of the characters) |
| Foreign-language turns found | 90% | 92% |
| Shot lines against the writer's count | 1.17 times | 0.69 times |
| The writer's shot lines found | 78% (at a camera cut 91%) | 59% (at a camera cut 87%) |
| Output shot lines that stand at a writer's line | 67% | 86% |
| The writer's timecodes with an output timecode within 10 s | 91% | 94% |
| Scene starts found | 5 of 9 | 7 of 8 |

Two runs of the same prompt on the same footage agree with each other at 83% for the shot lines (69% for the lines inside a recording). The target of the client is 95%; for the shot lines inside a recording it is not in reach. `previewgen/HISTORY.md`, section "Fourth round", has the details.

## Where this comes from

The code was made in the repository `preview-translation` on branch `preview-gen-experiment` (last commit `760d0c9`). The commit history of the experiment is there. This repository starts from that state.
