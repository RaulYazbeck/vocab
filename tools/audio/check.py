#!/usr/bin/env python3
"""Listen to the new clips before they are packed (Whisper, on this machine, free: see listen.py).

    WHISPER_DIR=… python3 tools/audio/check.py --lang de [--all] [--deck _course:read] [--part 1/2]

Every clip: does one hear the words of its text? is a start or an end cut? a hole in the middle?
too fast or too slow? Prints what deserves an ear and writes work/<lang>/check.json. New clips only
(not in the published pack) unless --all.
"""
import argparse
import difflib
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import listen

ap = argparse.ArgumentParser()
ap.add_argument("--lang", required=True)
ap.add_argument("--all", action="store_true")
ap.add_argument("--deck", default="")
ap.add_argument("--part", default="1/1")
ap.add_argument("--threads", type=int, default=4)
ap.add_argument("--no-ear", action="store_true", help="the sound only, not the words")
a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__))
W = os.path.join(here, "work", a.lang)
T = json.load(open(W + "/texts.json"))
made = json.load(open(os.path.join(here, "..", "..", "audio", a.lang, "manifest.json")))["idx"]
T = [t for t in T if (a.all or t["key"] not in made) and os.path.exists(f"{W}/wav/{t['key']}.wav")
     and (not a.deck or a.deck in (t.get("decks") or [t.get("deck")]))]
k, n = map(int, a.part.split("/"))
T = T[k - 1::n]
found = {}


def note(t, what):
    found.setdefault(t["text"], []).append(what)


def sound(t, x, sr):
    h = sr // 100
    m = len(x) // h
    r = np.sqrt((x[:m * h].reshape(m, h) ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(r / np.percentile(r, 95))
    on = np.where(db > -40)[0]
    if not len(on):
        return note(t, "silent")
    if db[:2].max() > -18:
        note(t, f"starts abruptly ({db[:2].max():.0f} dB)")
    if db[-2:].max() > -18:
        note(t, f"ends abruptly ({db[-2:].max():.0f} dB)")
    gap = np.diff(on).max() / 100 if len(on) > 1 else 0
    if gap > 1.6:
        note(t, f"a hole of {gap:.1f} s")
    said = re.sub(r"[^\w]", "", t["text"])
    v = len(said) / (np.sum(db > -35) / 100)
    if len(said) > 12 and not 8 < v < 23:
        note(t, f"speed {v:.0f} letters/s")
    flat = np.convolve(np.abs(x) > 0.998, np.ones(24), "valid").max() if len(x) > 24 else 0
    if flat >= 24:                                      # (a few samples at the top can't be heard)
        note(t, "distorted")


X = []
for t in T:
    x, sr = listen.read(f"{W}/wav/{t['key']}.wav")
    sound(t, x, sr)
    X.append(listen.to16k(x, sr) if not a.no_ear else None)

if not a.no_ear:
    ear = listen.Ear(a.threads)
    say = lambda t: listen.plain(t["text"].lstrip("♂ "))
    gap = np.zeros(listen.SR, np.float32)
    groups, cur, size = [], [], 0                       # several clips in one 28 s listening
    for i, x in enumerate(X):
        d = len(x) + len(gap)
        if cur and size + d > 28 * listen.SR:
            groups.append(cur)
            cur, size = [], 0
        cur.append(i)
        size += d
    if cur:
        groups.append(cur)
    alone = []
    for gi, g in enumerate(groups):
        h = listen.plain(ear.hear(np.concatenate([p for i in g for p in (X[i], gap)]), a.lang))
        want = [(w, i) for i in g for w in say(T[i])]
        ok = set()
        for m in difflib.SequenceMatcher(None, [w for w, _ in want], h, autojunk=False).get_matching_blocks():
            ok |= set(range(m.a, m.a + m.size))
        alone += sorted({i for j, (_, i) in enumerate(want) if j not in ok})
        if gi % 10 == 9:
            print(f"  {gi + 1}/{len(groups)} listened, {len(alone)} to hear alone", flush=True)
    for i in alone:
        h = ear.hear(X[i], a.lang)
        if "".join(listen.plain(h)) != "".join(say(T[i])):
            note(T[i], "heard: " + h)
json.dump(found, open(f"{W}/check{'' if n == 1 else k}.json", "w"), ensure_ascii=False, indent=1)
print(f"{a.lang}: {len(T)} clips, {len(found)} to look at")
for t, w in found.items():
    print(f"  {t}  →  {'; '.join(w)}")
