"""Frames whose scene score stands out from the frames around them.
Usage: python3 -I spikes.py <scores.txt> <from s> <to s> [min ratio] [min score]"""
import sys

import numpy as np

path, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
ratio = float(sys.argv[4]) if len(sys.argv) > 4 else 4.0
floor = float(sys.argv[5]) if len(sys.argv) > 5 else 0.01
ts, ss = [], []
cur = 0.0
for line in open(path, encoding="utf-8"):
    if line.startswith("frame:"):
        cur = float(line[line.rindex("pts_time:") + 9 :])
    elif line.startswith("lavfi.scene_score="):
        ts.append(cur)
        ss.append(float(line[18:]))
t = np.array(ts)
s = np.array(ss)
for i in np.where((t >= a) & (t < b))[0]:
    lo, hi = max(0, i - 15), min(len(s), i + 16)
    nb = np.delete(s[lo:hi], i - lo)
    base = np.sort(nb)[-2] if len(nb) > 1 else 0  # the second highest neighbour
    if s[i] >= floor and s[i] >= ratio * max(base, 1e-4):
        m, sec = divmod(t[i], 60)
        print(f"{int(m):3d}:{sec:05.2f}  score {s[i]:.3f}  neighbours {base:.3f}  ratio {s[i] / max(base, 1e-4):.1f}")
