"""Cross tables of the machine shot-line candidates. Usage: python3 -I cands_cross.py <cands.json> ..."""
import json
import sys

for p in sys.argv[1:]:
    c = [x for x in json.load(open(p, encoding="utf-8")) if not x["atCut"]]
    print(p.split("/")[-1], len(c), "notes inside a take")

    def rate(name, f):
        x = [y for y in c if f(y)]
        h = sum(1 for y in x if y["human"])
        print(f"  {name:58s} {h}/{len(x)} ({round(100 * h / len(x)) if x else 0}%)")

    quiet = lambda y: y["talkBefore"] == 0 and y["talkAfter"] == 0
    both = lambda y: y["inMain"] and y["inPicture"]
    ponly = lambda y: y["inPicture"] and not y["inMain"]
    monly = lambda y: y["inMain"] and not y["inPicture"]
    rate("both passes, no talk around", lambda y: both(y) and quiet(y))
    rate("both passes, talk around", lambda y: both(y) and not quiet(y))
    rate("pass with sound only, no talk around", lambda y: monly(y) and quiet(y))
    rate("pass with sound only, talk around", lambda y: monly(y) and not quiet(y))
    rate("picture-only pass only, no talk around", lambda y: ponly(y) and quiet(y))
    rate("picture-only pass only, talk around", lambda y: ponly(y) and not quiet(y))
    dense = lambda y: y["talkBefore"] + y["talkAfter"] >= 4
    rate("talk around: 1 to 3 speech lines in 20 s", lambda y: not quiet(y) and not dense(y))
    rate("talk around: 4 and more speech lines in 20 s", dense)
