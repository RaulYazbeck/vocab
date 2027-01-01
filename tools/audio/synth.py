#!/usr/bin/env python3
"""Step 2 - make one WAV per text with Google's "Chirp 3: HD" AI voice.

    python tools/audio/synth.py --lang de        # key: see "The key" below

    python tools/audio/synth.py --lang fr

The key: either the environment adds it to requests for texttospeech.googleapis.com
(a Claude environment credential with the header X-Goog-Api-Key: the scripts
never see it), or set GOOGLE_TTS_API_KEY yourself (the script then sends that
header). Before making anything, a free call (the voice list) checks that the key
works and that the voice exists in that language.

Reads  work/<lang>/texts.json  (from extract.mjs)
Writes work/<lang>/wav/<key>.wav   one per text. Resumable: clips that exist are
                                   skipped, so stop and re-run any time.
       work/<lang>/failures.json  texts Google refused (they keep the phone voice)
       state/usage.json           characters sent per month (the free-tier guard; in git)

The voice: Google Cloud Text-to-Speech, Chirp 3: HD, voice "Aoede", the same
voice for German (de-DE-Chirp3-HD-Aoede) and French (fr-FR-Chirp3-HD-Aoede).
No GPU, no model download: each text is one HTTPS request.

The second voice: a line a man says in a text to listen to starts with "♂ "
(js/audio.js AUDIO_MAN). Such a line is made with --man (default "Charon", also
Chirp 3: HD: the same price list, the same free characters). The mark is never
sent to Google and never counted; it stays in spoken.json, so the same words in
the other voice are another clip.

Cost guard: Google's free tier for Chirp 3: HD is 1,000,000 characters a month.
Both decks together are about 405,000. Before sending anything this script adds
up what it is about to send plus what this work folder already sent this month,
and refuses to start if that would pass --max-chars-month (default 900,000).
It also stays under Google's default limit of 200 requests a minute.

What is sent for each text: an override (below) if there is one, else the
text's "say" from extract.mjs (French conjugation forms go with their pronoun:
"as" → "tu as"), else the text itself. state/<lang>/spoken.json remembers what
each clip was made from; when that changes (new rule, override added or
removed) the clip is made again automatically.

Fixing individual clips
  overrides/<lang>.json  {"text as written in the deck": "how to say it"}: used for
                         synthesis only; the app still finds the clip under the
                         original text. The clip is re-made by itself.
                         Or {"say": "how to say it", "sounds": {"word": "IPA"}}
                         to also tell Google how a word sounds (e.g. "je": "je"
                         for the German "je", not the French one). Google checks
                         the IPA and refuses symbols it doesn't take (e.g. "ː").
  --redo-file list.txt   one deck text per line: delete those clips and make them again.
                         The app's "Copy voice log" works as it is (its flagged part).

Near-silence guard: for some very short words Google returns a quarter second of
near-silence instead of speech. Every clip is checked (peak level); a near-silent
one is made again as "word.", "Word.", "word!", "Word!" until one is audible
(recorded in state/<lang>/variants.json). If none is, the text is listed as
refused and keeps the phone voice; it never ends up in the pack as silence.

Cut-off guard: Google sometimes stops a clip mid-sound (the last syllable is
clipped: "puissent", "die Standpunkte"). A clip whose last 50 ms is still within
25 dB of its peak is asked for again, then as "text." and "text,"; the cleanest
ending is kept. --redo-cut re-checks every existing clip the same way.

Engines: "google" (the real one) and "tone" (a beep per text, for testing the
pipeline without a key).
"""
import argparse
import array
import base64
import fcntl
import io
import json
import math
import os
import struct
import sys
import threading
import time
import urllib.error
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pace

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
# AUDIO_WORK: keep intermediate files somewhere else (optional).
WORK = os.environ.get("AUDIO_WORK") or os.path.join(HERE, "work")
# Small records that must outlive the work folder (it is not in git): what each
# clip was made from, which needed a variant, characters sent per month. Kept
# in git under tools/audio/state/ (in the work folder when AUDIO_WORK is set).
MAN = "♂ "              # js/audio.js AUDIO_MAN: this line is said by the man's voice


def bare(text):
    """The words themselves, without the man's mark."""
    return text[len(MAN):] if text.startswith(MAN) else text


def google_month(now=None):
    """The month Google counts in: its free characters start again at midnight Pacific time
    (10:00 in Beirut in winter), not at midnight UTC. Counting in UTC would let the first
    hours of a new month spend characters of the old one."""
    now = now or datetime.now(timezone.utc)
    try:
        from zoneinfo import ZoneInfo
        return now.astimezone(ZoneInfo("America/Los_Angeles")).strftime("%Y-%m")
    except Exception:                                # no time zone data: winter time, all year
        return (now - timedelta(hours=8)).strftime("%Y-%m")


STATE = WORK if os.environ.get("AUDIO_WORK") else os.path.join(HERE, "state")
LOCALES = {"de": "de-DE", "fr": "fr-FR"}
ENDPOINT = os.environ.get("GOOGLE_TTS_ENDPOINT", "https://texttospeech.googleapis.com/v1/text:synthesize")
VOICES_URL = ENDPOINT.rsplit("/", 1)[0] + "/voices"
SAMPLE_RATE = 24000


class Fatal(Exception):
    """Stop everything (bad key, API off, budget reached)."""


class Refused(Exception):
    """Google won't say this one text; record it and carry on."""


# ---------------------------------------------------------------- engines

def wav_bytes(pcm, sr):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm)
    return buf.getvalue()


class ToneEngine:
    """A beep whose length follows the text. Pipeline test only."""

    def __init__(self, args):
        pass

    def synth(self, text, sounds=None, man=False, markup=False, rate=None):
        secs = min(8.0, 0.35 + 0.055 * len(text))
        f = (150 if man else 300) + (sum(map(ord, text)) % (150 if man else 400))
        n = int(SAMPLE_RATE * secs)
        pcm = b"".join(struct.pack("<h", int(9000 * min(1.0, i / 800, (n - i) / 800) * math.sin(2 * math.pi * f * i / SAMPLE_RATE))) for i in range(n))
        return wav_bytes(pcm, SAMPLE_RATE)


class GoogleEngine:
    """Google Cloud Text-to-Speech REST API, Chirp 3: HD voices."""

    RETRY = {408, 429, 500, 502, 503, 504}

    NO_KEY = ("No API key reached Google. Add the environment credential (header X-Goog-Api-Key for "
              "texttospeech.googleapis.com) or set GOOGLE_TTS_API_KEY. See tools/audio/README.md.")

    def __init__(self, args):
        self.key = os.environ.get("GOOGLE_TTS_API_KEY", "").strip()   # optional: else the environment adds it
        self.voice = {"languageCode": LOCALES[args.lang], "name": f"{LOCALES[args.lang]}-Chirp3-HD-{args.voice}"}
        self.man = {**self.voice, "name": f"{LOCALES[args.lang]}-Chirp3-HD-{args.man}"}
        self.uses_man = getattr(args, "uses_man", False)     # this run has lines for him
        self.rate = args.speaking_rate
        self.limiter = None          # set by main(): every attempt, retries included, waits its turn
        self.check_voice()
        print(f"Google voice: {self.voice['name']}{' and, for the men, ' + self.man['name'] if self.uses_man else ''} (key {'from GOOGLE_TTS_API_KEY' if self.key else 'added by the environment'})")

    def headers(self):
        h = {"Content-Type": "application/json; charset=utf-8"}
        if self.key:
            h["X-Goog-Api-Key"] = self.key           # in a header: never in a URL or a log
        return h

    def check_voice(self):
        """Free (no characters billed): does the key work, and does the voice exist?"""
        url = VOICES_URL + "?languageCode=" + self.voice["languageCode"]
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=self.headers()), timeout=30) as res:
                names = [v.get("name", "") for v in json.load(res).get("voices", [])]
        except urllib.error.HTTPError as e:
            detail = _error_text(e)
            if e.code in (401, 403):
                raise Fatal(self.NO_KEY if "unregistered callers" in detail else
                            f"Google refused the key (HTTP {e.code}): {detail}\nCheck: the key is right, Cloud "
                            "Text-to-Speech API is enabled, billing is linked, and the key's API restriction allows Text-to-Speech.")
            raise Fatal(f"Couldn't list Google's voices (HTTP {e.code}): {detail}")
        except (urllib.error.URLError, OSError) as e:
            raise Fatal(f"Couldn't reach Google: {e}")
        for v in [self.voice] + ([self.man] if self.uses_man else []):
            if v["name"] in names:
                continue
            chirp = sorted(n for n in names if "Chirp3-HD" in n)
            raise Fatal(f"Voice {v['name']} isn't offered. Chirp 3 HD voices for {self.voice['languageCode']}: "
                        + (", ".join(chirp[:30]) or "none"))

    def synth(self, text, sounds=None, man=False, markup=False, rate=None):
        inp = {"markup" if markup else "text": text}     # markup: Google's own pause marks are obeyed
        if sounds:                                   # Chirp 3: HD custom pronunciations, IPA
            inp["customPronunciations"] = {"pronunciations": [
                {"phrase": w, "phoneticEncoding": "PHONETIC_ENCODING_IPA", "pronunciation": ipa} for w, ipa in sounds.items()]}
        body = json.dumps({
            "input": inp,
            "voice": self.man if man else self.voice,
            "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": SAMPLE_RATE, "speakingRate": rate or self.rate},
        }).encode()
        delay = 2.0
        detail = ""
        for attempt in range(8):
            if self.limiter:
                self.limiter.wait()
            req = urllib.request.Request(ENDPOINT, data=body, method="POST", headers=self.headers())
            try:
                with urllib.request.urlopen(req, timeout=60) as res:
                    audio = base64.b64decode(json.load(res)["audioContent"])
                # LINEAR16 comes back as a WAV file; wrap it if it is bare PCM.
                return audio if audio[:4] == b"RIFF" else wav_bytes(audio, SAMPLE_RATE)
            except urllib.error.HTTPError as e:
                detail = _error_text(e)
                if e.code in (401, 403) and "unregistered callers" in detail:
                    raise Fatal(self.NO_KEY)
                if e.code in (401, 403):
                    raise Fatal(f"Google refused the key (HTTP {e.code}): {detail}\n"
                                "Check: the key is right, Cloud Text-to-Speech API is enabled, billing is linked, "
                                "and the key's API restriction allows Text-to-Speech.")
                if e.code == 400:
                    raise Refused(f"HTTP 400: {detail}")
                if e.code not in self.RETRY:
                    raise Fatal(f"Unexpected HTTP {e.code}: {detail}")
                try:
                    wait = float(e.headers.get("Retry-After") or delay)
                except ValueError:
                    wait = delay
            except (urllib.error.URLError, TimeoutError, ConnectionError, OSError, ValueError, KeyError) as e:
                wait = delay
                detail = f"{type(e).__name__}: {e}"
            time.sleep(min(wait, 60))
            delay = min(delay * 2, 60)
        raise Refused(f"gave up after 8 tries: {detail}")


def _error_text(e):
    try:
        err = json.loads(e.read()).get("error", {})
        return f"{err.get('status', '')} {err.get('message', '')}".strip()[:300]
    except Exception:
        return str(getattr(e, "reason", ""))


ENGINES = {"google": GoogleEngine, "tone": ToneEngine}


# ----------------------------------------------------------------- helpers

SILENT_DB = -30.0      # real speech peaks around -10..0 dBFS; Google's glitch is about -35..-55


def peak_db(wav):
    """Peak level of a 16-bit mono WAV, in dBFS."""
    with wave.open(io.BytesIO(wav)) as w:
        a = array.array("h", w.readframes(w.getnframes()))
    if sys.byteorder == "big":
        a.byteswap()
    peak = max((abs(x) for x in a), default=0)
    return 20 * math.log10(peak / 32768) if peak else -120.0


CUT_DB = -25.0         # a clip that ends this close to its peak was cut off mid-sound


def end_db(wav):
    """Level of the last 50 ms of a 16-bit mono WAV, relative to its peak (dB)."""
    with wave.open(io.BytesIO(wav)) as w:
        rate = w.getframerate()
        a = array.array("h", w.readframes(w.getnframes()))
    if sys.byteorder == "big":
        a.byteswap()
    tail = a[-max(1, rate // 20):]
    peak = max((abs(x) for x in a), default=0)
    rms = math.sqrt(sum(x * x for x in tail) / len(tail)) if tail else 0
    return 20 * math.log10(rms / peak) if rms and peak else -120.0


def start_db(wav):
    """Level of the first 20 ms, relative to the peak (dB): a clip starts with a little quiet."""
    with wave.open(io.BytesIO(wav)) as w:
        rate = w.getframerate()
        a = array.array("h", w.readframes(w.getnframes()))
    if sys.byteorder == "big":
        a.byteswap()
    head = a[:max(1, rate // 50)]
    peak = max((abs(x) for x in a), default=0)
    rms = math.sqrt(sum(x * x for x in head) / len(head)) if head else 0
    return 20 * math.log10(rms / peak) if rms and peak else -120.0


def after_lead(wav):
    """The word alone, out of "Das deutsche Wort heißt: [pause long] Religion.": what follows the
    longest quiet, with 60 ms of it in front. Refused when no clear quiet is found."""
    with wave.open(io.BytesIO(wav)) as w:
        sr = w.getframerate()
        a = array.array("h", w.readframes(w.getnframes()))
    if sys.byteorder == "big":
        a.byteswap()
    h = sr // 100
    peak = max((abs(x) for x in a), default=1)
    loud = [math.sqrt(sum(x * x for x in a[i:i + h]) / h) > peak * 0.01 for i in range(0, len(a) - h, h)]
    on = [i for i, x in enumerate(loud) if x]
    gaps = [(b - c, b) for c, b in zip(on, on[1:])]
    if not gaps or max(gaps)[0] < 35:
        raise Refused("no clear pause after the lead-in")
    a = a[max(0, max(gaps)[1] - 6) * h:]
    if sys.byteorder == "big":
        a.byteswap()
    return wav_bytes(a.tobytes(), sr)


def cut_variants(text):
    """Other ways to send a text whose clip comes back cut off (never shouted)."""
    base = text.rstrip(".,!?… ")
    if text[-1:] in "?!":
        return [text]                            # a question stays a question: plain retries only
    return [v for v in (text, base + ".", base + ",") if v]


def variants(text):
    """Other ways to send a text that comes back near-silent."""
    cap = text[:1].upper() + text[1:]
    out = []
    for v in (text + ".", cap + ".", text + "!", cap + "!"):
        if v != text and v not in out:
            out.append(v)
    return out


class RateLimiter:
    """At most `per_minute` request starts per minute, shared by all threads."""

    def __init__(self, per_minute):
        self.gap = 60.0 / per_minute
        self.next = time.monotonic()
        self.lock = threading.Lock()

    def wait(self):
        with self.lock:
            now = time.monotonic()
            t = max(now, self.next)
            self.next = t + self.gap
        if t > now:
            time.sleep(t - now)


# NEVER SPEND MONEY (the learner's rule, 22 Dec 2026). Past 1,000,000 characters a
# month Google charges by itself (US$30 a million). No option goes past this ceiling.
HARD_CAP = 950_000


class Ledger:
    """Characters sent this month from this work folder (the free-tier guard).

    Safe across processes: every update locks the file and re-reads it, so two
    runs at once (German and French in parallel, say) can't both slip under the
    cap and pass it together."""

    def __init__(self, cap):
        self.path = os.path.join(STATE, "usage.json")
        self.cap = min(cap, HARD_CAP)
        self.month = google_month()
        self.lock = threading.Lock()
        os.makedirs(STATE, exist_ok=True)

    @property
    def used(self):
        return self.read().get(self.month, 0)

    def read(self):
        # A damaged count must never read as "nothing sent yet".
        if not os.path.exists(self.path):
            return {}
        data = load_json(self.path, None)
        if not isinstance(data, dict):
            raise SystemExit(f"STOPPED: {self.path} can't be read, so the month's count is unknown. Restore it from git.")
        return data

    def take(self, n):
        with self.lock, open(self.path + ".lock", "w") as lf:
            fcntl.flock(lf, fcntl.LOCK_EX)
            data = self.read()
            used = data.get(self.month, 0)
            if used + n > self.cap:
                raise Fatal(f"Monthly character cap reached ({used:,} sent + {n} > {self.cap:,}). "
                            "Stopping so this stays inside Google's free tier. Wait for next month: never pay.")
            data[self.month] = used + n
            save_json(self.path, data)


def load_json(path, default):
    try:
        return json.load(open(path, encoding="utf8"))
    except Exception:
        return default


def save_json(path, data):
    tmp = path + ".part"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(data, open(tmp, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    os.replace(tmp, path)


def load_overrides(lang):
    """(text → what to send, text → {word: IPA}, text → words said before it and cut off again)"""
    data = load_json(os.path.join(HERE, "overrides", lang + ".json"), {})
    say, sounds, lead = {}, {}, {}
    for k, v in data.items():
        if k.startswith("_"):
            continue
        if isinstance(v, str):
            say[k] = v
        elif isinstance(v, dict):
            if v.get("say"):
                say[k] = v["say"]
            if v.get("sounds"):
                sounds[k] = v["sounds"]
            if v.get("after"):
                lead[k] = v["after"]
    return say, sounds, lead


# -------------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lang", required=True, choices=sorted(LOCALES))
    ap.add_argument("--engine", default="google", choices=sorted(ENGINES))
    ap.add_argument("--voice", default="Aoede", help="Chirp 3: HD voice name (the same for every language)")
    ap.add_argument("--man", default="Charon", help="Chirp 3: HD voice name for the lines a man says (texts that start with \"♂ \")")
    ap.add_argument("--speaking-rate", type=float, default=1.0)
    ap.add_argument("--limit", type=int, help="only the first N texts")
    ap.add_argument("--kind", choices=["w", "s"], help="only words or only sentences")
    ap.add_argument("--part", help="i/n: do the i-th of n slices")
    ap.add_argument("--skip-deck", default="", help="leave out the texts of these decks (comma separated), e.g. _course:read: the long texts, heard and approved first")
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--per-minute", type=int, default=180, help="request rate (Google's default limit is 200/min)")
    ap.add_argument("--max-chars-month", type=int, default=900_000, help=f"stop before sending more than this per month (never above {HARD_CAP:,}, whatever is asked)")
    ap.add_argument("--retry-failures", action="store_true", help="forget failures.json and try those texts again")
    ap.add_argument("--redo-cut", action="store_true", help="re-check every existing clip and make again the ones cut off mid-sound")
    ap.add_argument("--redo-file", help="text file, one deck text per line: make those clips again")
    ap.add_argument("--published", help="the published pack's manifest.json (default: audio/<lang>/manifest.json; 'none' = ignore it)")
    args = ap.parse_args()

    work = os.path.join(WORK, args.lang)
    texts_path = os.path.join(work, "texts.json")
    if not os.path.exists(texts_path):
        sys.exit(f"{texts_path} not found - run:  node tools/audio/extract.mjs --lang {args.lang}")
    texts = json.load(open(texts_path, encoding="utf8"))
    if args.kind:
        texts = [t for t in texts if t["kind"] == args.kind]
    skip = {d.strip() for d in args.skip_deck.split(",") if d.strip()}
    if skip:                                     # (a text another deck says too is made)
        texts = [t for t in texts if not set(t.get("decks") or [t.get("deck")]) <= skip]
    if args.part:
        i, n = (int(x) for x in args.part.split("/"))
        texts = [t for k, t in enumerate(texts) if k % n == i - 1]
    if args.limit:
        texts = texts[: args.limit]

    wav_dir = os.path.join(work, "wav")
    os.makedirs(wav_dir, exist_ok=True)
    fail_path = os.path.join(work, "failures.json")
    failures = {} if args.retry_failures else {f["key"]: f for f in load_json(fail_path, [])}

    # Clips already in the published pack count as made even when their WAV is
    # gone (the work folder is not kept): pack.mjs reuses them from the pack.
    pub_path = args.published or os.path.join(ROOT, "audio", args.lang, "manifest.json")
    published = set() if pub_path == "none" else set(load_json(pub_path, {}).get("idx", {}))
    has_wav = lambda t: os.path.exists(os.path.join(wav_dir, t["key"] + ".wav"))
    made = lambda t: has_wav(t) or t["key"] in published
    redo_keys = set()
    if args.redo_file:
        # one deck text per line, or the app's "Copy voice log" as it is: then
        # only its "Flagged recordings:" part ("text | note" lines) is used
        lines = [l.strip() for l in open(args.redo_file, encoding="utf8") if l.strip()]
        # (the word edits copied along with it are for the deck files)
        edits_at = next((i for i, l in enumerate(lines) if l.startswith("WORD EDITS — ")), None)
        if edits_at is not None:
            lines = lines[:edits_at]
        if lines and lines[0].startswith("Voice log ("):
            part, keep = None, []
            for l in lines[1:]:
                if l in ("Flagged recordings:", "Phrases without a recording:", "Exercises that said nothing:"):
                    part = l
                elif part == "Flagged recordings:":
                    keep.append(l)
            lines = keep
        want = {l.split(" | ")[0].strip() for l in lines}
        redo = [t for t in texts if t["text"] in want]
        for t in redo:
            p = os.path.join(wav_dir, t["key"] + ".wav")
            if os.path.exists(p):
                os.remove(p)
            failures.pop(t["key"], None)
            redo_keys.add(t["key"])
        print(f"--redo-file: {len(redo)} of {len(want)} listed texts found, will be made again")

    overrides, sounds, lead = load_overrides(args.lang)
    # The typographic "…" makes Google add a stray sound or clip the end ("um … zu");
    # three plain dots give a clean pause.
    # (a man's line: the same words, so the same overrides; the mark is never sent)
    man = lambda t: t["text"].startswith(MAN)
    over = lambda t: overrides.get(t["text"]) or overrides.get(bare(t["text"]))
    plain = lambda t: (over(t) or t.get("say") or bare(t["text"])).replace("…", "...")
    # the long texts (📖 🎧) are said calmly, with a pause at every full stop and comma (pace.py);
    # a word Google says with a foreign accent comes after a few words of the language, cut off again
    calm = lambda t: t["kind"] != "w" and set(t.get("decks") or [t.get("deck")]) <= pace.LONG
    intro = lambda t: lead.get(bare(t["text"]))
    say = lambda t: pace.mark(plain(t)) if calm(t) else f"{intro(t)} [pause long] {plain(t)}" if intro(t) else plain(t)
    # What each existing clip was made from. Clips from before this record
    # existed count as made from the override or the plain text.
    state_dir = os.path.join(STATE, args.lang)
    os.makedirs(state_dir, exist_ok=True)
    spoken_path = os.path.join(state_dir, "spoken.json")
    spoken = load_json(spoken_path, {})
    hint = lambda t: sounds.get(t["text"]) or sounds.get(bare(t["text"]))
    # what a clip is made from: the voice (his is marked), the text sent, plus any pronunciation hints
    ident = lambda t: (MAN if man(t) else "") + say(t) + (" " + json.dumps(hint(t), ensure_ascii=False, sort_keys=True) if hint(t) else "") + (" ¶" if calm(t) else "")
    made_from = lambda t: spoken.get(t["key"], (MAN if man(t) else "") + (over(t) or bare(t["text"])))
    stale = [t for t in texts if made(t) and t["key"] not in redo_keys and made_from(t) != ident(t)]
    if stale:
        print(f"{len(stale)} clips will be made again because what they should say changed "
              f"(e.g. {', '.join(repr(t['text']) + ' → ' + repr(ident(t)) for t in stale[:4])})")
        for t in stale:
            failures.pop(t["key"], None)
    if args.redo_cut and args.engine == "google":
        cut = [t for t in texts if t not in stale and os.path.exists(os.path.join(wav_dir, t["key"] + ".wav"))
               and end_db(open(os.path.join(wav_dir, t["key"] + ".wav"), "rb").read()) > CUT_DB]
        print(f"--redo-cut: {len(cut)} clips end cut off and will be made again"
              + (f" (e.g. {', '.join(repr(t['text']) for t in cut[:4])})" if cut else ""))
        stale += cut
    stale_keys = {t["key"] for t in stale} | redo_keys
    todo = [t for t in texts if (t["key"] in stale_keys or not made(t)) and t["key"] not in failures]
    chars = sum(len(say(t)) for t in todo)
    refused = sum(1 for t in texts if t["key"] in failures)
    for t in texts:                              # record clips that are fine as they are
        if t["key"] not in stale_keys and made(t):
            spoken.setdefault(t["key"], made_from(t))
    save_json(spoken_path, spoken)
    print(f"{len(texts)} texts: {len(texts) - len(todo) - refused} already done, "
          + (f"{refused} refused earlier (see failures.json), " if refused else "")
          + f"{len(todo)} to go ({chars:,} characters"
          + (f", {sum(1 for t in todo if man(t))} of them in the man's voice" if any(man(t) for t in todo) else "") + ")")
    if not todo:
        return

    args.uses_man = any(man(t) for t in todo)
    try:
        engine = ENGINES[args.engine](args)
    except Fatal as e:
        sys.exit(f"\nSTOPPED: {e}")
    ledger = Ledger(args.max_chars_month) if args.engine == "google" else None
    if ledger and ledger.used + chars > ledger.cap:
        sys.exit(f"\nSTOPPED before sending anything: this would send {chars:,} characters and {ledger.used:,} were "
                 f"already sent this month (cap {ledger.cap:,}). The free tier is 1,000,000 a month.")
    if ledger:
        print(f"characters sent this month so far: {ledger.used:,} (cap {ledger.cap:,})")

    engine.limiter = RateLimiter(args.per_minute) if args.engine == "google" else None
    stop = threading.Event()
    fatal = []
    lock = threading.Lock()
    state = {"n": 0, "ok": 0, "bad": 0, "t0": time.time()}
    var_path = os.path.join(state_dir, "variants.json")
    used_variants = load_json(var_path, {})

    def one(t):
        if stop.is_set():
            return
        text = say(t)
        try:
            if ledger:
                ledger.take(len(text))
            if stop.is_set():
                return
            how = {"markup": bool(calm(t) or intro(t)), "rate": (pace.MAN_RATE[args.lang] if man(t) else pace.RATE) if calm(t) else None}
            tell = (lambda x: after_lead(engine.synth(x, None, man(t), **how))) if intro(t) and args.engine == "google" \
                else (lambda x: engine.synth(x, hint(t), man(t), **how))
            audio, used = tell(text), None
            if args.engine == "google" and peak_db(audio) < SILENT_DB:
                for v in variants(text):
                    if ledger:
                        ledger.take(len(v))
                    audio = tell(v)
                    if peak_db(audio) >= SILENT_DB:
                        used = v
                        break
                else:
                    raise Refused("Google returned near-silence for every way of sending it")
            if args.engine == "google" and end_db(audio) > CUT_DB:
                best, best_v = (end_db(audio), audio), used
                for v in cut_variants(used or text):
                    if ledger:
                        ledger.take(len(v))
                    a = tell(v)
                    e = end_db(a)
                    if peak_db(a) >= SILENT_DB and e < best[0]:
                        best, best_v = (e, a), (None if v == text else v)
                    if e <= CUT_DB:
                        break
                audio, used = best[1], best_v
            for _ in range(2):                       # its first sound cut: the same again
                if args.engine != "google" or intro(t) or start_db(audio) <= CUT_DB + 7:
                    break
                if ledger:
                    ledger.take(len(used or text))
                a = tell(used or text)
                if peak_db(a) >= SILENT_DB and end_db(a) <= CUT_DB:
                    audio = a
            path = os.path.join(wav_dir, t["key"] + ".wav")
            with open(path + ".part", "wb") as f:
                f.write(audio)
            os.replace(path + ".part", path)
            with lock:
                spoken[t["key"]] = ident(t)
                if used:
                    used_variants[t["text"]] = used
                else:
                    used_variants.pop(t["text"], None)   # a re-made clip no longer needs its old variant
            ok = True
        except Refused as e:
            ok = False
            with lock:
                failures[t["key"]] = {"key": t["key"], "text": t["text"], "error": str(e)}
        except Fatal as e:
            fatal.append(str(e))
            stop.set()
            return
        with lock:
            state["n"] += 1
            state["ok" if ok else "bad"] += 1
            n = state["n"]
            if n % 50 == 0 or n == len(todo):
                rate = n / max(1e-6, time.time() - state["t0"])
                print(f"  {n}/{len(todo)}  ok {state['ok']}  failed {state['bad']}  ({rate:.1f}/s, ~{(len(todo) - n) / max(rate, 1e-6) / 60:.0f} min left)", flush=True)
                save_json(fail_path, list(failures.values()))
                save_json(spoken_path, spoken)
                save_json(os.path.join(work, "speed.json"), {"per_second": round(rate, 3), "done": n, "of": len(todo), "ok": state["ok"], "failed": state["bad"]})

    try:
        with ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
            list(pool.map(one, todo))
    except KeyboardInterrupt:
        stop.set()
        print("\nstopped - run the same command again to continue")
    save_json(fail_path, list(failures.values()))
    save_json(var_path, used_variants)
    save_json(spoken_path, spoken)
    if fatal:
        sys.exit(f"\nSTOPPED: {fatal[0]}\n(finished clips are kept; fix the problem and run the same command again)")
    if failures:
        print(f"{len(failures)} texts were refused (see {fail_path}); they keep the phone's voice.")


if __name__ == "__main__":
    main()
