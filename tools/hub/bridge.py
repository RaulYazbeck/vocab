#!/usr/bin/env python3
"""bridge.py — the German app ↔ Personal Hub bridge. The box agent runs it, e.g. every 10 minutes.

  app's Firestore (users/<uid>/apps/…)                    Personal Hub (/api/german)
    gv5_de_hub          the app's own summary   ───────►   PUT  /german/snapshot      (only when it changed)
    gv5_de_writing_<y>  every written text      ───────►   POST /german/texts/sync    (only new / changed texts)
    gv5_de_hubmarks     "corrected" ticks       ◄───────   GET  /german/texts         (corrected in the Hub, not ticked in the app)

Nothing changed → a heartbeat, so the Hub's status line stays honest. The app applies the ticks itself on its next
sync (js/hub-summary.js); the bridge never edits the app's writing docs (a copy of the app would write its own list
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

    def add_marks(self, marks: dict[str, str]) -> None:
        f = self.dir / f"{MARKS_DOC}.json"
        cur = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
        cur.setdefault("c", {}).update(marks)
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

    def add_marks(self, marks: dict[str, str]) -> None:
        # merge=True merges the nested map: ticks already there stay.
        self.col.document(MARKS_DOC).set({"c": marks}, merge=True)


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
            if not isinstance(e, dict) or not e.get("id") or not str(e.get("t") or "").strip() or e["id"] in seen:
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


def digest(x: Any) -> str:
    return hashlib.sha256(json.dumps(x, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]


# ───────────────────────────── one run ─────────────────────────────
def run(src, hub: Hub, state: dict, dry: bool = False, full: bool = False, marks: bool = True) -> dict:
    report: dict[str, Any] = {"snapshot": "missing", "texts": {"sent": 0, "new": 0, "changed": 0}, "ticks": 0, "heartbeat": False}

    summary = summary_of(src.get(HUB_DOC))
    if summary:
        h = digest(summary)
        if full or state.get("snapshot") != h:
            if not dry:
                hub.call("PUT", "/german/snapshot", {"summary": summary})
                state["snapshot"] = h
            report["snapshot"] = "pushed"
        else:
            report["snapshot"] = "unchanged"

    texts = texts_of(src.writing_docs(), summary)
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
        app_ids = {t["id"] for t in texts}
        rows = hub.call("GET", "/german/texts").get("items", [])
        have = ((src.get(MARKS_DOC) or {}).get("c") or {}) if rows else {}
        today = datetime.now(ZRH).date().isoformat()
        new = {r["id"]: today for r in rows if r.get("corrected") and not r.get("app_corrected_on") and r["id"] in app_ids and r["id"] not in have}
        if new and not dry:
            src.add_marks(new)
        report["ticks"] = len(new)
        report["tick_ids"] = sorted(new)
    state["last_run"] = datetime.now(ZRH).isoformat(timespec="seconds")
    return report


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--from-dir")
    ap.add_argument("--full", action="store_true")
    ap.add_argument("--no-ticks", action="store_true", help="don't write the corrected ticks back to the app")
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
    try:
        report = run(src, hub, state, dry=a.dry_run, full=a.full, marks=not a.no_ticks)
    except HubError as e:
        print(json.dumps({"ok": False, "error": str(e)}))
        sys.exit(2)
    except Exception as e:  # Firestore / IO
        print(json.dumps({"ok": False, "error": f"{type(e).__name__}: {e}"}))
        sys.exit(3)
    if not a.dry_run:
        state_file.parent.mkdir(parents=True, exist_ok=True)
        tmp = state_file.with_suffix(".tmp")
        tmp.write_text(json.dumps(state), encoding="utf-8")
        os.replace(tmp, state_file)
    print(json.dumps({"ok": True, "dry_run": a.dry_run, **report}, ensure_ascii=False))


if __name__ == "__main__":
    main()
