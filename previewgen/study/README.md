# Study scripts

The scripts behind the numbers in `../HISTORY.md`. Run each script from the project root. The first lines of a script show its arguments. A script calls a model only where this list says so.

The scripts read data under `exp/previewgen/` that is not in git: `media/<id>.mp4`, `gt/<id>.hwpx` (the human previews), `scores/<id>.txt` (the ffmpeg scene score of each frame), `vad/<id>.json`, and the work directories of finished runs.

## This folder: the test stretches

| Script | Question or function |
|---|---|
| `dev_run.ts` | Runs the watch step on the test stretches (85 minutes from seven episodes). Model calls. |
| `dev_eval.ts` | Scores variants of the watch step on the test stretches. It has the list of the stretches. |
| `peek.ts` | The human preview and the machine log side by side, in time order. |
| `lib.ts` | Shared by the study scripts: the episode ids, the camera cuts of an episode. |

## `writer/`: the habits of the writer

All scripts read the human previews. `tchazard.ts` and `flaws.ts` also read saved outputs.

| Script | Question or function |
|---|---|
| `tcstudy.ts` | Where does the writer put a line with a timecode? |
| `tchazard.ts` | When does the writer put a TC on a speech line? |
| `silence_study.ts` | Do the TC lines follow the speech activity of the sound? |
| `lag.ts` | How many seconds after a camera cut is the TC of the shot line? |
| `takes.ts` | Does the writer make a shot line after each camera cut? By the length of the take and the talk around the cut. |
| `cutscore.ts` | Does the size of the picture jump at a cut tell if the writer has a shot line there? |
| `cutstudy.ts` | How well do cut detectors on the scene score explain the shot lines? |
| `shotstudy.ts` | A cut detector that adapts to the footage; the shot lines by what they describe. |
| `inside.ts` | The shot lines that are not at a camera cut: in talk or in silence, and how long after the line before. |
| `inside_sample.ts` | Prints samples of those lines with the lines around them. |
| `rhythm.ts` | Where do the shot lines stand that are not at a cut? |
| `annot.ts` | Prints a human preview with a mark at each TC line that has a cut before it. |
| `shot_vocab.ts` | The words of the shot lines, their length, and the gaps between TC lines. |
| `flaws.ts` | Facts about the structure of the human previews, and how far two runs of the model agree. |

## `shots/`: the choice of the shot lines

All scripts read saved outputs and the human previews.

| Script | Question or function |
|---|---|
| `candidates.ts` | Each shot line of the machine log as a candidate: does the writer have a shot line at its place? |
| `selector.ts` | A learned choice of the shot lines (logistic regression on the features of `candidates.ts`). |
| `rules_eval.ts` | Rules by hand that follow the measured habits of the writer. |
| `rhythm_eval.ts` | The TC rhythm rule (`placeTc`) against the human preview. |
| `shotbreak.ts` | Human shot lines found or not, apart for lines at a cut and lines inside a take. |
| `shotunion.ts` | The shot lines of several runs joined: how many human shot lines are found, at what count of lines? |
| `vote_eval.ts` | Votes of several runs: a note inside a take stays when at least k runs have it. |
| `gate_eval.ts` | The picture-only pass as a filler, only where the footage is an activity. |
| `self_agree.ts` | Two runs of the watch step on the test stretches against each other. |
| `coverage.ts` | Does the output have a shot line about the same picture as the writer's line? A text model judges. Model calls. |

## `scenes/`: scene starts

| Script | Question or function |
|---|---|
| `scenes_eval.ts` | The scene step alone, on the body lines of a human preview. Model calls. |
| `scene_prompts.ts` | The prompt variants for `scenes_eval.ts`. |
| `scenes_machine.ts` | The scene step on the finished lines of a run. Model calls. |
| `scene_signals.ts` | What stands at the writer's scene starts: a slate, a cut, a long take, a change of the kind of footage? |
| `scenestats.ts` | How long are the scenes of the human previews, and what is at a scene start? |

## `editor/`: the editor step (`../editor.ts`)

| Script | Question or function |
|---|---|
| `editor_eval.ts` | The editor step on a finished run, with examples from another finished run. Model calls. |
| `editor_many.ts` | Does the editor step get better with example pairs from seven episodes? Model calls. |

## `py/`: Python scripts

Run them with `python3 -I`. The packages are in `py/requirements.txt`.

| Script | Question or function |
|---|---|
| `histcuts.py` | Frame features for cut and change detection at 10 fps. |
| `histstudy.py` | Cut detection from the colour-histogram distance. |
| `changestudy.py` | How many human shot lines stand at a picture change (a cut or a new framing)? |
| `vad.py` | The speech activity of a video, from a voice-activity detector. |
| `cands_cross.py` | Cross tables of the machine shot-line candidates. |
| `scorepeek.py`, `spikes.py`, `topscores.py` | The scene scores near a time, the frames that stand out, the highest scores in a stretch. |
| `sheet.py` | A contact sheet of frames with labels. |
| `cutfigure.py` | The figure that explains the camera-file layout (1022, 16:00 to 17:20). |
