#!/usr/bin/env python3
"""The long texts (📖 reading, 🎧 listening): said calmly, with every full stop and comma heard.

Google reads a paragraph at about 170 words a minute and hardly stops at a comma. Here a line is
  1. sent a little slower (RATE) and with Google's own pause marks after its punctuation (mark());
  2. aligned with its text by Whisper (listen.py), which says where each word starts and ends;
  3. given the pause its punctuation asks for (GAP), only where the recording's own pause is
     shorter: silence is added in the quietest spot between the two words. Nothing is cut, and
     where the voice runs straight on (no quiet spot) nothing is added: a word is never split.

Step 1 is done by synth.py for the decks in LONG. Steps 2 and 3, before packing:

    WHISPER_DIR=… python3 tools/audio/pace.py --lang de

Each new clip once (work/<lang>/paced.json remembers which, by its content). The same listening notes the
words Whisper hears differently, clip by clip (work/<lang>/odd.json): numbers and silent letters, mostly.
"""
import re

LONG = {"_course:read"}
RATE = 0.9
MAN_RATE = {"de": 1.0, "fr": 0.9}   # (slowed down, the men's German loses its melody: the learner heard a robot)
# seconds between two words: full stop, colon or semicolon, comma
GAP = {"stop": 1.05, "colon": 0.7, "comma": 0.38}      # (the learner, 1 Jan 2027: between 0.9 and 1.2)
TAG = {"stop": "[pause]", "colon": "[pause]", "comma": "[pause short]"}

MONTH = "Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember"
ABBR = {"St.", "Dr.", "M.", "Nr.", "Str.", "bzw.", "ca.", "z.B.", "usw."}
CLOSE = "»“”\")’"


def breaks(text):
    """[(index of the word before the pause, kind)], words = text.split()"""
    w = text.split()
    out = []
    for i, x in enumerate(w[:-1]):
        nxt = w[i + 1]
        if not re.search(r"\w", nxt) and i + 2 >= len(w):
            continue                                    # French: the closing "!" or "»" stands alone
        core = x.rstrip(CLOSE) or x
        last = core[-1]
        if nxt[0] in "!?:;»":                           # French: the sign comes after a space
            continue
        after = nxt.lstrip("«„“\"(–—") or (w[i + 2] if i + 2 < len(w) else "")
        if last in ".!?…":
            if x in ABBR or (re.fullmatch(r"\d+\.", core) and re.match(MONTH, after)):
                continue
            if after[:1].islower():                     # «Sofort!», sagte …: one sentence
                continue
            out.append((i, "stop"))
        elif last in ":;" or x in ("–", "—"):
            out.append((i, "colon"))
        elif x.endswith(","):
            out.append((i, "comma"))
    return out


def mark(text):
    """The text with Google's pause marks (sent as "markup", not "text")."""
    w = text.replace("…", "...").split()
    at = dict(breaks(text))
    return " ".join(x + (" " + TAG[at[i]] if i in at else "") for i, x in enumerate(w))


def spread(x, sr, times, text, gap=GAP):
    """x: the samples (numpy, -1..1). times: [(start, end)] of every text.split() word, None = no time
    (a lone sign). → (samples, [(kind, had, has)])"""
    import numpy as np
    h = sr // 100
    n = len(x) // h
    rms = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    smooth = np.convolve(rms, np.ones(3) / 3, "same")
    db = 20 * np.log10(smooth / np.percentile(rms, 95))
    cuts, told = [], []
    for i, kind in breaks(text):
        if "?" in times[max(0, i - 1):i + 3]:               # no sure time next to it: left alone
            continue
        a = next((times[j][1] for j in range(i, -1, -1) if times[j]), None)
        b = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), None)
        if a is None or b is None:
            continue
        lo, hi = max(0, int((min(a, b) - 0.18) * 100)), min(n, int((max(a, b) + 0.18) * 100) + 1)
        if hi - lo < 3:
            continue
        m = lo + int(np.argmin(db[lo:hi]))
        if db[m] > -24:                                 # said in one breath: left alone
            told.append((kind, 0.0, 0.0))
            continue
        l = r = m
        while l > 0 and db[l - 1] < -24:
            l -= 1
        while r < n - 1 and db[r + 1] < -24:
            r += 1
        had = (r - l + 1) / 100
        add = max(0.0, gap[kind] - had)
        told.append((kind, round(had, 2), round(had + add, 2)))
        if add >= 0.02:
            cuts.append((m * h + h // 2, int(add * sr)))
    f = int(0.006 * sr)
    out, at = [], 0
    for p, k in sorted(cuts):
        s = x[at:p].copy()
        if len(s) > f:
            s[-f:] *= np.linspace(1, 0, f)
        if out and len(s) > f:
            s[:f] *= np.linspace(0, 1, f)
        out += [s, np.zeros(k, dtype=x.dtype)]
        at = p
    s = x[at:].copy()
    if out and len(s) > f:
        s[:f] *= np.linspace(0, 1, f)
    return np.concatenate(out + [s]), told


def main():
    import argparse
    import hashlib
    import json
    import os
    import sys
    import numpy as np
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import listen
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lang", required=True)
    ap.add_argument("--threads", type=int, default=2)
    a = ap.parse_args()
    W = os.path.join(os.path.dirname(os.path.abspath(__file__)), "work", a.lang)
    log = os.path.join(W, "paced.json")
    done = json.load(open(log)) if os.path.exists(log) else {}
    sha = lambda p: hashlib.sha1(open(p, "rb").read()).hexdigest()
    todo = []
    for t in json.load(open(W + "/texts.json")):
        p = f"{W}/wav/{t['key']}.wav"
        text = t["text"].lstrip("♂ ")
        if set(t.get("decks") or [t.get("deck")]) <= LONG and os.path.exists(p) and done.get(t["key"]) != sha(p):
            todo.append((t["key"], text, p))
    print(f"{a.lang}: {len(todo)} long texts to pace and check", flush=True)
    if not todo:
        return
    import difflib
    oddp = os.path.join(W, "odd.json")
    odd = json.load(open(oddp)) if os.path.exists(oddp) else {}
    for _, text, _ in todo:
        odd.pop(text, None)
    ear, had, longer = listen.Ear(a.threads), {}, 0
    same = lambda t: "".join(listen.plain(t))
    gap = np.zeros(int(0.7 * listen.SR), np.float32)
    groups, size = [[]], 0                              # short ones together, 28 s at a time
    for key, text, p in todo:
        x, sr = listen.read(p)
        y = listen.to16k(x, sr)
        if groups[-1] and size + len(y) > 28 * listen.SR:
            groups.append([])
            size = 0
        groups[-1].append((key, text, p, x, sr, y))
        size += len(y) + len(gap)
    n = 0
    for g in groups:
        whole = " ".join(text for _, text, *_ in g)
        x16 = np.concatenate([part for c in g for part in (c[5], gap)])
        times, heard = ear.both(x16, whole, a.lang) if len(x16) <= 30 * listen.SR else ear.far(x16, whole, a.lang)
        at = wi = 0
        for key, text, p, x, sr, y in g:
            k = len(text.split())
            mine = [(t[0] - at, t[1] - at) if isinstance(t, tuple) else t for t in times[wi:wi + k]]
            wi, at = wi + k, at + (len(y) + len(gap)) / listen.SR
            z, told = spread(x, sr, mine, text)
            if len(z) != len(x):
                listen.write(p, z, sr)
                longer += 1
            for kind, h, _ in told:
                had.setdefault(kind, []).append(h)
            done[key] = sha(p)
        if same(heard) != same(whole):                  # which one? the words that differ, with their clip
            want = [(w, c[1]) for c in g for w in listen.plain(c[1])]
            got = listen.plain(heard)
            for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [w for w, _ in want], got, autojunk=False).get_opcodes():
                if op != "equal":
                    odd.setdefault(want[min(i1, len(want) - 1)][1], []).append(f"{' '.join(w for w, _ in want[i1:i2]) or '-'} → {' '.join(got[j1:j2]) or '-'}")
        n += len(g)
        json.dump(done, open(log, "w"))
        json.dump(odd, open(oddp, "w"), ensure_ascii=False, indent=1)
        print(f"  {n}/{len(todo)}  {longer} made longer, {len(odd)} with a word heard differently", flush=True)
    for kind, v in had.items():
        v.sort()
        print(f"  {kind}: {len(v)} pauses, Google's own: middle {v[len(v) // 2]:.2f} s, 1 in 10 under {v[len(v) // 10]:.2f} s, "
              f"said in one breath {sum(not h for h in v)}; now at least {GAP[kind]} s")


if __name__ == "__main__":
    main()
