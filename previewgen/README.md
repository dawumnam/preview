# Preview writer (experiment)

Writes the preview document (프리뷰 노트) of a day of raw footage from the video alone. This is the document that a human 프리뷰어 writes before the scriptwriter marks the `@@` lines for translation: scene headers, a TC and a description for each shot, the Korean speech word for word with speaker labels, `@@(조)` for each foreign-language turn, and `디렉` for directions.

Status: an experiment. It was made in the repository `preview-translation` (branch `preview-gen-experiment`, last commit `760d0c9`; the commit history is there) and moved to this project on 14 November 2026. It was tuned on Georgia 1023 and on stretches of six other episodes, and tested on 1022 and 1103. `HISTORY.md` has every measurement, in the order of the work: four rounds, then the runs of 1125 and 1129. `src/` holds the four files that this code shares with the translator of `preview-translation` (`llm.ts`, `audio.ts`, `script.ts`, `parser.ts`).

## Run

```bash
bun previewgen/run.ts <video>.mp4 --template "<an earlier preview>.hwp" --out <dir>
bun previewgen/run.ts <video>.mp4 --template <earlier>.hwpx --out <dir> --reference <human preview>.hwpx   # also prints the score
```

Run it from the project root (bun reads `GEMINI_API_KEY` from `.env`). It needs `ffmpeg`, and for a `.hwp` template the Homebrew OpenJDK (`brew install openjdk`; `tools/hwp2hwpx` converts `.hwp` to `.hwpx`).

- `<dir>/<id>_preview.hwpx` and `.txt`: the document as a flat list, like the human previews. `<id>` is the first four digits in the name of the video.
- `--shot-pass`: adds the shot lines of a picture-only pass (`gemini-4-hydrogen`). More of the writer's shot lines are found, but the document has up to 1.6 times the writer's count (see the fourth round in `HISTORY.md`).
- `--notes fewer`: fewer shot lines inside a take (see the third round in `HISTORY.md`).
- `--scene-levels 2`: scenes on two levels (place, then activity), with two times as many scene lines.
- `--by-camera-file`: also writes `<id>_preview_by_camera_file.hwpx` and `.txt`, with one head line for each camera file (see "A layout with the camera file as the unit" in `HISTORY.md`). It is not the target layout.
- `--language ka|it`: the main foreign language of the shoot. The default is `ka` (Georgian). It sets the language in the prompt of the watch step and the tag of the foreign-language turns (`@@(조)`, `@@(이)`). A run with another language does not use the saved windows.
- `--thinking LOW|MEDIUM|HIGH`: the thinking level of all model calls. The default is HIGH. A lower level costs less (see the run of 1125 in `HISTORY.md`). A run with another level does not use the saved windows.
- `<dir>/<id>_preview_work/`: cut list, decoded sound, clips, `windows.json` (every turn that the model heard, with its tag and its exact time) and `preview.json` (the lines of the document with exact times).
- `--template`: an earlier preview of the same programme. Page setup, fonts and styles come from it. Without it only the text file is written.
- A second run uses the windows that are already in the work directory. `--fresh` sends all windows again.
- `--manual-text`: the two text steps (names, scenes) write their prompt to the work directory and read the answer from `cast.answer.json` / `scenes.answer.json`. Use it to try another text model.

## How it works

```
video ──► cuts (ffmpeg scene score, no model) ──► windows of about 5 minutes that start at a cut
      ──► for each window: a small mp4 (2 frames per second, 16 kHz mono) to gemini-4-neon, all at the same time
              the model returns shots, turns (speaker, language, Korean words) and a tag for each turn
      ──► one label for one local person (text call)
      ──► house style, by code: talk off the record → 디렉, TC rules
      ──► scenes and titles (text call)
      ──► .txt and .hwpx
```

1. **Cuts (`cuts.ts`).** The footage is raw camera files joined end to end, so a jump of the picture is the start of a new file. ffmpeg finds the jumps in 12 s for a 99-minute proxy. The window borders are put on cuts. Inside a long take a border goes to the quietest moment near the target length. The model gets the cut times of its window as a hint.
2. **Watch (`gen.ts`, `prompt.ts`, `clip.ts`).** One call for each window with picture and sound together. The model looks at 1 frame per second at low media resolution (about 100 tokens for each second of video, sound included). It returns shot entries and speech entries. Foreign-language turns have no text. Each speech entry has a tag: `take` (part of the programme), `ask` (the crew says what must be asked or said) or `direct` (talk about how to shoot, and all other talk off the record).
3. **Names (`cast.ts`).** Each window names the locals by look on its own. A text call reads the notes of all windows and says which notes are the same person; code renames.
4. **House style (`assemble.ts`).** The model writes down all that it hears; the style of the human writers is applied by code, so a change of style needs no new model call. A stretch of `direct` talk becomes one `피<tab>디렉` line when the crew says at least 30 characters in it. A speech line shows its TC when it starts 8 s or more after the last TC shown.
5. **Scenes (`scenes.ts`).** A text call on the finished lines gives the `# title` lines and the table of contents.
6. **Write (`write.ts`).** The body of the template is replaced; the styles of the title, the scene lines and the body lines are read from the template's own paragraphs. Hancom Office HWP (Mac) opens the result with the layout of the human previews.

## What `run.ts` does now

One pass (`gemini-4-neon`, picture and sound, thinking level HIGH) with the shot rules of the fourth round; the TC clock of the third round; scenes on one level. The two text calls (names, scenes) use the same model. Cost: about 4.2 USD for each hour of video (the run of 1125).

## Results

- The root `README.md` has the results in short: two full episodes (1022 and 1103) against the previews of the human writer.
- `HISTORY.md` has all tables. The section "Fourth round" has the results of the current shot rules.

## Open

- The bar. Agreement of 95% with the writer's lines inside a take is not in reach: every method of four rounds ends between 70% and 77% at the writer's count, and the model agrees with its own second run at 83%. Lines at a cut are at 91 to 96%.
- In activity footage the output has too few shot lines (1103: 0.69 times), in footage with little talk a few too many (1022: 1.17 times).
- Scene starts: about 70% at 1.3 to 1.7 times the writer's count.
- Speech in footage with several locals who talk to each other (1103).

## Relation to the translator

`preview.json` has the exact start time of each `@@` line. The translator (repository `preview-translation`) finds the speech of a marker between the TCs that a human typed; with a generated preview it can take the time of the line itself.

## Files

| File | Role |
|---|---|
| `run.ts` | CLI: video → document |
| `gen.ts` | `watch()`: windows to the model; CLI for a part of a video (`--from`, `--to`, `--ranges`) |
| `prompt.ts` | The prompt and the response schema of the watch step; the languages of `--language` |
| `clip.ts` | A window as a small mp4 |
| `cuts.ts` | Cuts, loudness, window plan |
| `assemble.ts` | House style: `디렉` lines, shot clean-up, TC rules |
| `cast.ts` | One label for one person |
| `scenes.ts` | Scene headers |
| `limits.ts` | Time limit of a call, wait before a copy and, for the names step with HIGH, the output token limit, for each step and each thinking level |
| `write.ts` | Text and HWPX output |
| `editor.ts` | The editor step (tested, not in `run.ts`): a text model edits the machine log with pairs from another episode |
| `cliplayout.ts` | CLI: the layout with the camera file as the unit (`--by-camera-file`) |
| `gt.ts` | Reads a human preview (`.hwpx`) as lines |
| `score.ts` | CLI: compare an output with a human preview (`--list` shows each difference) |
| `previewgen.test.ts` | `bun test` |
| `README.md`, `HISTORY.md` | The method now; the record of all measurements |

`tools/`: small commands on saved runs. None of them calls a model.

| File | Role |
|---|---|
| `tools/show.ts` | Print an output next to the human preview |
| `tools/rescore.ts` | Score the `preview.json` of a finished run again |
| `tools/retag.ts` | Write a saved document again with another tag for the foreign-language turns |
| `tools/checklayout.ts` | Check the frame of the camera-file layout against the cut list |
| `tools/people.ts` | Print the locals and the count of their turns for each window of a `gen.json` |
| `tools/showprompt.ts` | Print the prompt of the watch step |

`study/`: the scripts behind the numbers in `HISTORY.md`. `study/README.md` has one line for each script.

| Folder | Content |
|---|---|
| `study/` | The test stretches (`dev_run.ts`, `dev_eval.ts`), `peek.ts` (human preview and machine log side by side), `lib.ts` |
| `study/writer/` | The habits of the writer, from the nine human previews: TCs, cuts, shot lines inside a take |
| `study/shots/` | The choice of the shot lines on saved outputs: candidates, selector, rules, votes, the picture-only pass as a filler, two runs against each other |
| `study/scenes/` | The scene step alone, and what stands at the writer's scene starts |
| `study/editor/` | The editor step with example pairs from one or from seven episodes |
| `study/py/` | Python scripts: frame features, speech activity, figures |

The study scripts read data under `exp/previewgen/` that is not in git: `media/<id>.mp4`, `gt/<id>.hwpx` (the human previews), `scores/<id>.txt` (ffmpeg scene score of each frame), `vad/<id>.json`, and the work directories of finished runs.
