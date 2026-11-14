"""The frames with the highest scene score in a stretch. Usage: python3 -I topscores.py <scores.txt> <from s> <to s> [count]"""
import sys

import numpy as np

path, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
n = int(sys.argv[4]) if len(sys.argv) > 4 else 12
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
k = np.where((t >= a) & (t < b))[0]
print(f"{len(k)} frames, median {np.median(s[k]):.4f}, p90 {np.percentile(s[k], 90):.4f}, max {s[k].max():.4f}")
for i in sorted(k[np.argsort(s[k])[-n:]]):
    m, sec = divmod(t[i], 60)
    print(f"{int(m):3d}:{sec:05.2f}  {s[i]:.4f}   before {s[i-1]:.4f}  after {s[i+1]:.4f}")
