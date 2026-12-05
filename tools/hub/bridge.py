#!/usr/bin/env python3
"""bridge.py — the German app ↔ Personal Hub bridge. The box agent runs it, e.g. every 10 minutes.

  app's Firestore (users/<uid>/apps/…)                    Personal Hub (/api/german)
    gv5_de_hub          the app's own summary   ───────►   PUT  /german/snapshot      (only when it changed)
    gv5_de_writing_<y>  every written text      ───────►   POST /german/texts/sync    (only new / changed texts)
    gv5_de_hubmarks     "corrected" ticks  (c)  ◄───────   GET  /german/texts         (corrected in the Hub, not ticked in the app)
                        deleted texts      (x)  ◄───────   GET  /german/texts/deleted (deleted in the Hub, once Undo is over)

Nothing changed → a heartbeat, so the Hub's status line stays honest. The app applies the ticks and the deletes itself
on its next sync (js/hub-summary.js); the bridge never edits the app's writing docs (a copy of the app would write its own list
back over them and the tick would be lost). The Hub never talks to Firestore: this script is the only link.

Environment:
  HUB_API_URL       e.g. https://personal-hub.<you>.workers.dev   (as hub_cli.py)
  HUB_AGENT_TOKEN   the Hub's AGENT_API_TOKEN
  HUB_AGENT_NAME    default "tutor"
  GERMAN_UID        the Firebase user id whose app data to read (users/<uid>)
  GOOGLE_APPLICATION_CREDENTIALS   service-account JSON with Firestore access (pip install firebase-admin)
  HUB_BRIDGE_STATE  state file (default ~/.cache/german-hub-bridge.json): what was last pushed, to skip unchanged data

Usage:
  python3 bridge.py                 # one run
  python3 bridge.py --dry-run       # read everything, print what it would push / tick, change nothing
  python3 bridge.py --from-dir DIR  # read the app's docs from DIR/<doc id>.json (tests, or another way to fetch them);
                                    # ticks are written to DIR/gv5_de_hubmarks.json
  python3 bridge.py --full          # push every text again (ignores the state file; the Hub stays change-only)
  python3 bridge.py --watch         # keep running (systemd / tmux): Firestore pushes each app save → the Hub within
                                    # ~20 s (--debounce); a run every 10 min anyway (--interval) for the tutor's ticks
Prints one JSON line with what it did. Exit codes: 0 ok · 1 setup error · 2 Hub error · 3 Firestore error.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

APP = "gv5_de"
HUB_DOC = f"{APP}_hub"
MARKS_DOC = f"{APP}_hubmarks"
WRITING_PREFIX = f"{APP}_writing_"
SYNC_ARR = "__arr"  # js/sync-merge.js: how the app stores a list inside a list
ZRH = ZoneInfo("Europe/Zurich")
LEVELS = {"A1", "A2", "B1", "B2"}
KINDS = {"task", "me", "theme", "drill"}
CHUNK = 200
FULL_READ_EVERY_S = 6 * 3600
VERSION = "1.0.0"


class HubError(Exception):
    def __init__(self, status: int, body: Any):
        super().__init__(f"HTTP {status}: {str(body)[:400]}")
        self.status = status


# ───────────────────────────── the app's docs ─────────────────────────────
def decode(v: Any) -> Any:
    """Undo the app's list-in-list encoding ({"__arr": [...]}) anywhere in a doc."""
    if isinstance(v, list):
        return [decode(x) for x in v]
    if isinstance(v, dict):
        if len(v) == 1 and SYNC_ARR in v and isinstance(v[SYNC_ARR], list):
            return [decode(x) for x in v[SYNC_ARR]]
        return {k: decode(x) for k, x in v.items()}
    return v


class DirSource:
    """The app's docs as JSON files: DIR/gv5_de_hub.json, DIR/gv5_de_writing_2026.json, DIR/gv5_de_hubmarks.json."""

    def __init__(self, path: str):
        self.dir = Path(path)

    def get(self, doc_id: str) -> dict | None:
        f = self.dir / f"{doc_id}.json"
        return decode(json.loads(f.read_text(encoding="utf-8"))) if f.exists() else None

    def writing_docs(self) -> dict[str, dict]:
        return {f.stem: decode(json.loads(f.read_text(encoding="utf-8"))) for f in sorted(self.dir.glob(f"{WRITING_PREFIX}*.json"))}

    def watch(self, on_change, poll_s: float = 1.0):
        """Poll the folder's files (tests, or docs fetched another way): any new / changed file → on_change()."""
        import threading

        stop = threading.Event()

        def stamp():
            return {f.name: f.stat().st_mtime_ns for f in self.dir.glob("*.json") if f.name != f"{MARKS_DOC}.json"}

        def loop():
            last = stamp()
            while not stop.wait(poll_s):
                now = stamp()
                if now != last:
                    last = now
                    on_change()

        threading.Thread(target=loop, daemon=True).start()
        return stop.set

    def add_marks(self, marks: dict[str, str], key: str = "c") -> None:
        f = self.dir / f"{MARKS_DOC}.json"
        cur = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
        cur.setdefault(key, {}).update(marks)
        f.write_text(json.dumps(cur, ensure_ascii=False, indent=2), encoding="utf-8")


class FirestoreSource:
    """users/<uid>/apps/<doc> through firebase-admin (service account from GOOGLE_APPLICATION_CREDENTIALS)."""

    def __init__(self, uid: str):
        try:
            import firebase_admin  # type: ignore
            from firebase_admin import firestore  # type: ignore
        except ImportError:
            sys.exit("error: pip install firebase-admin (or use --from-dir)")
        if not firebase_admin._apps:
            firebase_admin.initialize_app()
        self.col = firestore.client().collection("users").document(uid).collection("apps")

    def get(self, doc_id: str) -> dict | None:
        snap = self.col.document(doc_id).get()
        return decode(snap.to_dict()) if snap.exists else None

    def writing_docs(self) -> dict[str, dict]:
        # One doc a year since the journal began (2026): read them by id — never the whole collection (the word docs are big).
        out = {}
        for year in range(2026, datetime.now(ZRH).year + 2):
            doc = self.get(f"{WRITING_PREFIX}{year}")
            if doc is not None:
                out[f"{WRITING_PREFIX}{year}"] = doc
        return out

    def watch(self, on_change):
        """Firestore pushes every change of the hub doc (each app save that changes anything) and of this year's
        writing doc (an older app copy that writes no hub doc): event-driven, no polling, no reads in between."""
        year = datetime.now(ZRH).year
        watches = [self.col.document(d).on_snapshot(lambda *_: on_change()) for d in (HUB_DOC, f"{WRITING_PREFIX}{year}")]
        return lambda: [w.unsubscribe() for w in watches]

    def add_marks(self, marks: dict[str, str], key: str = "c") -> None:
        # merge=True merges the nested map: ticks (c) and deletes (x) already there stay.
        self.col.document(MARKS_DOC).set({key: marks}, merge=True)


# ───────────────────────────── the Hub ─────────────────────────────
class Hub:
    def __init__(self, url: str, token: str, name: str):
        self.base = url.rstrip("/").removesuffix("/api")
        self.token = token
        self.name = name

    def call(self, method: str, path: str, body: Any = None, retries: int = 3) -> Any:
        data = json.dumps(body).encode() if body is not None else None
        headers = {"Accept": "application/json", "Authorization": f"Bearer {self.token}", "X-Agent-Name": self.name, "User-Agent": f"german-hub-bridge/{VERSION}"}
        if data is not None:
            headers["Content-Type"] = "application/json"
        delay = 1.5
        for attempt in range(retries + 1):
            req = urllib.request.Request(f"{self.base}/api{path}", data=data, method=method, headers=headers)
            try:
                with urllib.request.urlopen(req, timeout=60) as r:
                    if "application/json" not in r.headers.get("Content-Type", ""):
                        raise HubError(r.status, "non-JSON answer (login page?): check HUB_API_URL and HUB_AGENT_TOKEN")
                    return json.loads(r.read().decode() or "null")
            except urllib.error.HTTPError as e:
                raw = e.read().decode(errors="replace")
                if (e.code >= 500 or e.code == 429) and attempt < retries:
                    time.sleep(delay)
                    delay *= 2
                    continue
                raise HubError(e.code, raw) from None
            except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
                if attempt < retries:
                    time.sleep(delay)
                    delay *= 2
                    continue
                raise HubError(0, f"network error: {e}") from None
        raise HubError(0, "unreachable")


# ───────────────────────────── mapping ─────────────────────────────
def summary_of(hub_doc: dict | None) -> dict | None:
    if not hub_doc or not isinstance(hub_doc.get("j"), str):
        return None
    try:
        s = json.loads(hub_doc["j"])
    except ValueError:
        return None
    return s if isinstance(s, dict) and s.get("v") == 1 else None


def texts_of(writing: dict[str, dict], summary: dict | None) -> list[dict]:
    """Every text of the app's journal → the Hub's GermanTextIn. What a text was about comes from the summary's prompts
    (the app's code knows them, the writing docs don't); unknown → null, and the Hub keeps what it already has."""
    prompts = ((summary or {}).get("writing") or {}).get("prompts") or {}
    out, seen = [], set()
    for _doc_id, doc in sorted(writing.items()):
        for e in doc.get("wr") or []:
            # (x: deleted — in the Hub, passed on through the marks doc; the app keeps only a tombstone)
            if not isinstance(e, dict) or not e.get("id") or e.get("x") or not str(e.get("t") or "").strip() or e["id"] in seen:
                continue
            seen.add(e["id"])
            p = prompts.get(e.get("p")) or {}
            lv = p.get("lv") if p.get("lv") in LEVELS else None
            kind = p.get("kind") if p.get("kind") in KINDS else ("drill" if str(e.get("p", "")).startswith("drill:") else None)
            out.append({
                "id": str(e["id"]),
                "written_on": str(e.get("d"))[:10],
                "prompt_id": str(e.get("p") or "?")[:200],
                "title": (p.get("title") or None) and str(p["title"])[:200],
                "task": (str(p.get("task") or e.get("q") or "")[:500]) if (p or e.get("q")) else None,
                "level": lv,
                "kind": kind,
                "theme": (p.get("theme") or None) and str(p["theme"])[:80],
                "body": str(e["t"])[:6000],
                "words": int(e.get("w") or len(str(e["t"]).split())),
                "app_corrected_on": e.get("c") if isinstance(e.get("c"), str) and len(e["c"]) == 10 else None,
            })
    return out


def deleted_in_hub(hub: "Hub") -> list[str]:
    """The texts I deleted in the Hub (once Undo is over). An older Hub without the route answers 404: nothing to do."""
    try:
        return [str(x["id"]) for x in hub.call("GET", "/german/texts/deleted").get("items", []) if x.get("id")]
    except HubError as e:
        if e.status == 404:
            return []
        raise


def digest(x: Any) -> str:
    return hashlib.sha256(json.dumps(x, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]


# ───────────────────────────── one run ─────────────────────────────
def run(src, hub: Hub, state: dict, dry: bool = False, full: bool = False, marks: bool = True) -> dict:
    report: dict[str, Any] = {"snapshot": "missing", "texts": {"sent": 0, "new": 0, "changed": 0}, "ticks": 0, "heartbeat": False}

    hub_doc = src.get(HUB_DOC)
    summary = summary_of(hub_doc)
    if summary:
        h = digest(summary)
        if full or state.get("snapshot") != h:
            if not dry:
                hub.call("PUT", "/german/snapshot", {"summary": summary})
                state["snapshot"] = h
            report["snapshot"] = "pushed"
        else:
            report["snapshot"] = "unchanged"

    # The writing docs are read only when the app has saved since the last run (its hub doc's `at` moved: every save
    # that adds or ticks a text changes the summary) — else nothing in them can have changed. A full read at least
    # every 6 hours covers an app copy too old to write the hub doc. Typical run: 2 Firestore reads (hub + marks).
    hub_at = (hub_doc or {}).get("at")
    read_writing = full or hub_at is None or state.get("hub_at") != hub_at or time.time() - float(state.get("writing_read_at") or 0) > FULL_READ_EVERY_S
    report["writing_read"] = read_writing
    texts = texts_of(src.writing_docs(), summary) if read_writing else []
    sent = state.setdefault("texts", {})
    todo = [t for t in texts if full or sent.get(t["id"]) != digest(t)]
    report["texts"]["sent"] = len(todo)
    if todo and not dry:
        for i in range(0, len(todo), CHUNK):
            part = todo[i : i + CHUNK]
            res = hub.call("POST", "/german/texts/sync", {"texts": part})
            report["texts"]["new"] += int(res.get("new") or 0)
            report["texts"]["changed"] += int(res.get("changed") or 0)
            for t in part:
                sent[t["id"]] = digest(t)

    if report["snapshot"] != "pushed" and not todo and not dry:
        hub.call("POST", "/sync/heartbeat", {"module": "german"})
        report["heartbeat"] = True

    # Ticks: corrected in the Hub, not ticked in the app (and not already waiting in the marks doc).
    if marks:
        app_ids = {t["id"] for t in texts} if read_writing else set(sent)
        rows = hub.call("GET", "/german/texts").get("items", [])
        gone = deleted_in_hub(hub)
        # (the marks doc is read only when there is something to compare with: a typical run costs no read for it)
        doc = (src.get(MARKS_DOC) or {}) if rows or gone else {}
        have, have_x = doc.get("c") or {}, doc.get("x") or {}
        today = datetime.now(ZRH).date().isoformat()
        new = {r["id"]: today for r in rows if r.get("corrected") and not r.get("app_corrected_on") and r["id"] in app_ids and r["id"] not in have}
        if new and not dry:
            src.add_marks(new)
        report["ticks"] = len(new)
        report["tick_ids"] = sorted(new)
        # Deletes: deleted in the Hub (Undo over), still in the app, not already waiting in the marks doc.
        dels = {i: today for i in gone if i in app_ids and i not in have_x}
        if dels and not dry:
            src.add_marks(dels, key="x")
        report["deletes"] = len(dels)
        report["delete_ids"] = sorted(dels)
    if not dry:
        state["hub_at"] = hub_at
        if read_writing:
            state["writing_read_at"] = time.time()
    state["last_run"] = datetime.now(ZRH).isoformat(timespec="seconds")
    return report


def watch(src, hub: Hub, state: dict, save, interval_s: float, debounce_s: float, marks: bool = True, max_runs: int | None = None) -> None:
    """Run once now, then on every change Firestore pushes (after `debounce_s` of quiet, so a study session's burst
    of saves is one run), and at least every `interval_s` (the Hub's corrections → ticks: the Hub can't push here).
    A failing run is logged and retried on the next trigger — the watch never dies on a network blip."""
    import threading

    changed = threading.Event()
    stop_watch = src.watch(changed.set)
    runs = 0
    try:
        while True:
            try:
                trigger = "start" if not runs else "change" if changed.is_set() else "timer"
                report = {"ok": True, "trigger": trigger, **run(src, hub, state, marks=marks)}
                save(state)
            except HubError as e:
                report = {"ok": False, "error": str(e)}
            except Exception as e:  # Firestore / IO
                report = {"ok": False, "error": f"{type(e).__name__}: {e}"}
            print(json.dumps(report, ensure_ascii=False), flush=True)
            runs += 1
            if max_runs is not None and runs >= max_runs:
                return
            changed.clear()
            if changed.wait(timeout=interval_s):
                # a change: wait until the app has been quiet for debounce_s (a session saves many times)
                while True:
                    changed.clear()
                    if not changed.wait(timeout=debounce_s):
                        break
                changed.set()
    finally:
        stop_watch()


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--from-dir")
    ap.add_argument("--full", action="store_true")
    ap.add_argument("--no-ticks", action="store_true", help="don't write the corrected ticks back to the app")
    ap.add_argument("--watch", action="store_true", help="keep running: push within seconds of each app save, and every --interval for ticks")
    ap.add_argument("--interval", type=float, default=600, help="--watch: seconds between runs without a change (default 600)")
    ap.add_argument("--debounce", type=float, default=20, help="--watch: seconds of quiet after a change before a run (default 20)")
    ap.add_argument("--max-runs", type=int, help=argparse.SUPPRESS)  # tests
    a = ap.parse_args(argv)

    url, token = os.environ.get("HUB_API_URL", "").strip(), os.environ.get("HUB_AGENT_TOKEN", "").strip()
    if not url or not token:
        sys.exit("error: set HUB_API_URL and HUB_AGENT_TOKEN")
    hub = Hub(url, token, os.environ.get("HUB_AGENT_NAME", "").strip() or "tutor")
    if a.from_dir:
        src = DirSource(a.from_dir)
    else:
        uid = os.environ.get("GERMAN_UID", "").strip()
        if not uid:
            sys.exit("error: set GERMAN_UID (or use --from-dir)")
        src = FirestoreSource(uid)
    state_file = Path(os.environ.get("HUB_BRIDGE_STATE") or Path.home() / ".cache" / "german-hub-bridge.json")
    try:
        state = json.loads(state_file.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        state = {}
    def save(st: dict) -> None:
        state_file.parent.mkdir(parents=True, exist_ok=True)
        tmp = state_file.with_suffix(".tmp")
        tmp.write_text(json.dumps(st), encoding="utf-8")
        os.replace(tmp, state_file)

    if a.watch:
        if a.dry_run:
            sys.exit("error: --watch and --dry-run don't mix")
        try:
            watch(src, hub, state, save, a.interval, a.debounce, marks=not a.no_ticks, max_runs=a.max_runs)
        except KeyboardInterrupt:
            pass
        return
    try:
        report = run(src, hub, state, dry=a.dry_run, full=a.full, marks=not a.no_ticks)
    except HubError as e:
        print(json.dumps({"ok": False, "error": str(e)}))
        sys.exit(2)
    except Exception as e:  # Firestore / IO
        print(json.dumps({"ok": False, "error": f"{type(e).__name__}: {e}"}))
        sys.exit(3)
    if not a.dry_run:
        save(state)
    print(json.dumps({"ok": True, "dry_run": a.dry_run, **report}, ensure_ascii=False))


if __name__ == "__main__":
    main()
