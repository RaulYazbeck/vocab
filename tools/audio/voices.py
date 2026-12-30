#!/usr/bin/env python3
"""Which man's voice? The same dialogue with several, to choose by ear before recording.

    python tools/audio/voices.py                              # what it would send (nothing is sent)
    python tools/audio/voices.py --go                         # make it: work/voices.html
    python tools/audio/voices.py --go --men Charon,Puck --text ls.lost --langs de

The woman's lines (Aoede) are made once a language, the man's once a voice. About 2,300
characters in all, counted in state/usage.json like every other one (synth.py's Ledger:
never past the month's cap). Clips are kept in work/voices/: a second run sends nothing.
The voice chosen is then the default of synth.py --man, before the full run.
"""
import argparse
import base64
import html
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from synth import WORK, ENGINES, Fatal, Ledger, RateLimiter  # noqa: E402

NAMES = {"de": "German", "fr": "French"}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--langs", default="de,fr")
    ap.add_argument("--men", default="Charon,Puck,Achird")
    ap.add_argument("--text", default="ls.lost", help="the dialogue (its id in js/course/…/listening.js)")
    ap.add_argument("--voice", default="Aoede")
    ap.add_argument("--speaking-rate", type=float, default=1.0)
    ap.add_argument("--max-chars-month", type=int, default=900_000)
    ap.add_argument("--engine", default="google", choices=sorted(ENGINES))
    ap.add_argument("--go", action="store_true", help="really make them")
    args = ap.parse_args()
    men = [m.strip() for m in args.men.split(",") if m.strip()]
    folder = os.path.join(WORK, "voices")
    jobs, pages = [], []
    for lang in [x.strip() for x in args.langs.split(",") if x.strip()]:
        out = subprocess.run(["node", os.path.join(HERE, "voices.mjs"), "--lang", lang, "--text", args.text], capture_output=True, text=True)
        if out.returncode != 0:
            sys.exit(out.stderr.strip() or "voices.mjs failed")
        d = json.loads(out.stdout)
        name = lambda who, i: os.path.join(folder, f"{lang}-{args.text}-{who}-{i}.wav")
        for m in men:
            row = []
            for i, l in enumerate(d["lines"]):
                p = name(m if l["man"] else args.voice, i)
                row.append((l["who"], l["text"], p))
                if not os.path.exists(p) and all(p != j[3] for j in jobs):
                    jobs.append((lang, m if l["man"] else "", l["text"], p))
            pages.append((lang, m, d["title"], row))
    chars = sum(len(j[2]) for j in jobs)
    print(f"{len(jobs)} clips to make, {chars:,} characters")
    if not args.go:
        print("nothing sent (add --go)")
        return
    os.makedirs(folder, exist_ok=True)
    try:
        ledger = Ledger(args.max_chars_month) if args.engine == "google" else None
        if ledger and ledger.used + chars > ledger.cap:
            sys.exit(f"STOPPED before sending anything: {ledger.used:,} characters already sent this month (cap {ledger.cap:,}).")
        engines = {}
        for lang, m, text, p in jobs:
            if (lang, m) not in engines:
                a = argparse.Namespace(**{**vars(args), "lang": lang, "man": m or men[0], "uses_man": bool(m)})
                engines[lang, m] = ENGINES[args.engine](a)
                engines[lang, m].limiter = RateLimiter(120)
            if ledger:
                ledger.take(len(text))
            audio = engines[lang, m].synth(text, None, bool(m))
            with open(p + ".part", "wb") as f:
                f.write(audio)
            os.replace(p + ".part", p)
    except Fatal as e:
        sys.exit(f"\nSTOPPED: {e}")
    data = lambda p: "data:audio/wav;base64," + base64.b64encode(open(p, "rb").read()).decode()
    body = "".join(
        f'<section><h2>{NAMES.get(lang, lang)} · {html.escape(m)}</h2><p>{html.escape(title)}</p><button onclick="all_(this)">▶ The whole dialogue</button>'
        + "".join(f'<p><b>{html.escape(who)}</b> {html.escape(text)}<br><audio controls preload="none" src="{data(p)}"></audio></p>' for who, text, p in row) + "</section>"
        for lang, m, title, row in pages)
    out = os.path.join(WORK, "voices.html")
    with open(out, "w", encoding="utf8") as f:
        f.write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Which man\'s voice?</title>'
                '<style>body{font:17px/1.5 system-ui;max-width:640px;margin:0 auto;padding:16px;color-scheme:light dark}section{border-top:1px solid #8886;padding:8px 0}audio{width:100%}button{font:inherit;padding:10px 18px}</style>'
                '<h1>Which man\'s voice?</h1>' + body +
                '<script>function all_(b){document.querySelectorAll("audio").forEach(a=>{a.pause();a.currentTime=0;a.onended=null});const l=[...b.parentElement.querySelectorAll("audio")];'
                'l.forEach((a,i)=>a.onended=()=>l[i+1]&&setTimeout(()=>l[i+1].play(),450));l[0].play()}</script>')
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
