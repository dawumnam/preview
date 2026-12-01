# CLAUDE.md

Guidance for Claude Code in this repository.

## What this is

The preview writer: the video of a day of raw footage goes in, the preview document (프리뷰 노트, HWPX and text) comes out. It is an experiment. Read `previewgen/README.md` (the method now, the files) and `previewgen/HISTORY.md` before you change the method. `HISTORY.md` has every measurement of four rounds of work and of the runs of 1125 and 1129. `previewgen/study/` has the scripts that made them, and `previewgen/study/README.md` has one line for each script.

## Commands

Run all commands from the project root. Bun reads `GEMINI_API_KEY` from `.env` (a link to `../preview-translation/.env`). Never print the content of `.env`.

```bash
bun previewgen/run.ts <video>.mp4 --template <earlier preview .hwp|.hwpx> --out <dir> [--reference <human preview .hwpx>] [--thinking LOW|MEDIUM|HIGH] [--language ka|it]
bun test                                    # 22 tests
bunx tsc --noEmit -p .                      # type check
bun previewgen/score.ts <windows.json> <human preview .hwpx> [--list]             # score a saved run, no model call
bun previewgen/study/peek.ts <id> <work dir | gen.json> <from s> <to s> [--shots]   # human preview and machine log side by side
bun previewgen/study/dev_run.ts <tag>                                             # the watch step on the test stretches (about 5.7 USD)
bun previewgen/study/dev_eval.ts <tag>=<id>:<file>,...                            # score those runs
bun previewgen/tools/retag.ts <out dir> <id> <template .hwpx> <old tag> <new tag>   # write a saved document again with another language tag, no model call
```

A run of `run.ts` costs about 4.2 USD for each hour of video with `gemini-4-neon` and the thinking level HIGH (the default). This is the token count of one run: 1125, 183 minutes, 12.80 USD (12.24 USD for the watch step, 0.56 USD for the two text calls). Thinking tokens are 83% of the output.

- The count has only the requests that gave an answer. In the 1125 run, 35 of the 38 windows had a first try with no answer. It is not checked if Gemini bills such requests. The cost line of a run shows how many requests gave no answer, and why.
- The 5.7 USD for `dev_run.ts` is an estimate: 85 minutes at the 4.0 USD for each hour that the watch step of the 1125 run cost. It was about 1.6 USD with `gemini-4-argon` and the level LOW.
- With `--thinking LOW` the estimate is 1.8 USD for each hour (the token counts of the `gemini-4-argon` runs at the price of `gemini-4-neon`; no run was made).
- A second run on the same output directory with the same settings uses the saved windows and makes only the two text calls.
- The 1129 run (183 minutes, 1 December 2026): 11.91 USD for the watch step. The names step got no answer with the limits of that time, and the text steps cost 3.85 USD. With the new limits the two text calls cost 0.91 USD.
- The prompt of the watch step names Georgian if `--language` is not given. For footage of another country give `--language` (now only `it`); a new language is one line in `LANGUAGES` in `previewgen/prompt.ts`. The tag `이` for Italian is not from a human preview.
- A call stops after two answers that were cut at the output limit (`finishReason=MAX_TOKENS`), and the error names the limit.
- The time limits of the calls for each thinking level are in `previewgen/limits.ts`, and the output token limit of the names step with HIGH (65536). The run of 1129 (1 December 2026) used the values for HIGH of the watch step, the names step and the scenes step. No run has used the value for HIGH of the editor step.

## Layout

- `previewgen/*.ts`: the steps of `run.ts`, and the modules that the tests and the study scripts use (`gt.ts`, `score.ts`, `editor.ts`, `cliplayout.ts`).
- `previewgen/tools/`: small commands on saved runs, with no model call (`show.ts`, `rescore.ts`, `retag.ts`, `checklayout.ts`, `people.ts`, `showprompt.ts`).
- `previewgen/study/`: `dev_run.ts`, `dev_eval.ts`, `peek.ts` and `lib.ts`, and one folder for each subject: `writer/` (the habits of the writer), `shots/` (the choice of the shot lines), `scenes/`, `editor/`, `py/`.
- A new study script goes into the folder of its subject, with one line in `previewgen/study/README.md`.

## Data (not in git)

- `exp/previewgen/media/<id>.mp4`: links to the nine Georgia videos in `~/Downloads/georgia_before_translation/` (24.4 hours).
- `exp/previewgen/gt/<id>.hwpx`: the human previews. `scores/<id>.txt`: the ffmpeg scene score of each frame.
- `exp/previewgen/out4/`: the current full runs of 1022 and 1103. `out/`, `out2/`: runs of the earlier rounds. `p5/`: the test stretches of the fourth round. `p6/`: the picture-only pass of 1103 and the editor outputs.
- `exp/previewgen/out_1125/`: the run of `1125아부루초 양치기.mp4` (30 November 2026). It is not a Georgia video, it has no human preview, and its template was the 1103 preview.
- `exp/previewgen/out_1129/`: the run of `1129트라보키.mp4` (1 December 2026), also Italian footage with no human preview and with the 1103 template. `first_try/`: the output before the names step got an answer. `language_check/`: two windows with the Italian prompt.
- The watch step of 1125 and 1129 had the Georgian prompt. Their documents were written again with the tag `@@(이)` (`retag.ts`; the copies with `@@(조)` are in `before_tag/`). Their `windows.json` still have `조`: a new run of `run.ts` on them with no `--language` gives `@@(조)` again, and a run with `--language it` makes the watch step again.
- The decoded sound (`audio.pcm`) and the clips of the runs before `out4/` were deleted on 30 November 2026. A new run makes them again from the video with ffmpeg, with no model call.
- `auto_preview/`: sample documents for the user.
- Python study scripts (`previewgen/study/py/`): run them with `python3 -I`; the packages are in `requirements.txt` there.

## What the user decided (November 2026)

- The target is 95% alignment of the scene titles and of the shot lines with a timecode. Below that, the user does not call the tool fully automated.
- One writer made all nine previews. There is no written guideline, and no footage that two writers previewed.
- Editors do not accept more shot lines than the writer makes.
- Timecode lines must stand where the writer puts them. The layout with one head line for each camera file (`--by-camera-file`) is not the target.
- Mind the cost. About 62.2 USD are spent on the user's Gemini key (31.5 USD before the 1125 run, 12.80 USD for it by the count of the run, and 17.94 USD for the 1129 run: 15.76 USD and 0.91 USD by the count of its two runs, and 1.27 USD for two checks, calculated from their token counts). Say the expected cost before a run above a few USD, and report what was spent.
- The thinking level stays HIGH (30 November 2026, after the 1125 run cost 12.80 USD against an estimate of 5.5 USD).

## What is known

- How the writer works: in talk (interview, tour, host to camera) the speech lines carry the timecodes and there are nearly no shot lines; in an activity the writer makes a shot line with the timecode first, then the speech lines with no timecode, about every 10 to 20 s; after a camera cut a shot line comes in 88% of the cases.
- At about the writer's count of shot lines, 70 to 77% of the lines stand at the writer's places. Two runs of the same prompt agree with each other at 83%. Lines at a camera cut: 87 to 94% found.
- No gain from: a learned line selector, rules by hand, votes of two runs, a picture-only pass as a filler, an editor step with example pairs from one or from seven episodes, example clips in the request.
- Scene starts: about 70% found, with 1.3 to 1.7 times the writer's count of scenes.

## Test discipline

- Tuning material: 1023, and the stretches in `previewgen/study/dev_eval.ts` (85 minutes from seven episodes).
- 1022: test episode of rounds 2 to 4. Do not read its differences line by line when you tune.
- 1103: clean test of round 4 (used once). Its misses were read after that.
- 1024, 1025, 1028, 1029, 1104, 1105: only 10 minutes of each went through the model (17.7 hours did not). Use them for the next clean test.
- Examples in prompts are made up. Do not copy lines of a human preview into a prompt that is tested on that preview.

## Open

1. The bar for the shot lines inside a recording. The proposal to the user: a person previews 15 minutes of one episode again without the first preview; the agreement of the two previews is the real bar.
2. Activity footage gets too few shot lines (1103: 0.69 times the writer's count).
3. Scene starts and their count.
4. Speech in footage where several locals talk to each other (1103: 68% of the Korean lines found).

## Origin

The code comes from the repository `preview-translation`, branch `preview-gen-experiment` (last commit `760d0c9`); the commit history of the experiment is there. `src/` has the four files that the code shares with the translator. A change to one of them does not reach the translator.
