#!/usr/bin/env python3
"""Tests for bridge.py against a fake Hub (stdlib HTTP server) and the app's docs in a folder.

    python3 tools/hub/test_bridge.py

Covers: the summary pushed once then skipped (heartbeat), texts mapped with what they were about (from the summary's
prompts) and only changed ones re-sent, unknown metadata sent as null, list-in-list decoding, ticks written for texts
the Hub corrected (once; never for texts the app already ticked or doesn't have), texts deleted in the Hub passed on
(once, x; a tombstone in the app is never sent again; an older Hub without the route is fine), dry runs change nothing.
"""
from __future__ import annotations

import json
import os
import sys
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bridge  # noqa: E402


class FakeHub:
    def __init__(self):
        self.calls: list[tuple[str, str, object]] = []
        self.corrected: set[str] = set()
        self.app_ticked: set[str] = set()
        self.texts: dict[str, dict] = {}
        self.deleted: list[str] | None = None  # None: an older Hub without the route (404)
        hub = self

        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def _send(self, code, obj):
                b = json.dumps(obj).encode()
                self.send_response(code)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(b)))
                self.end_headers()
                self.wfile.write(b)

            def _body(self):
                n = int(self.headers.get("Content-Length") or 0)
                return json.loads(self.rfile.read(n) or b"null")

            def do_GET(self):
                hub.calls.append(("GET", self.path, None))
                if self.path == "/api/german/texts":
                    items = [{"id": i, "corrected": i in hub.corrected, "app_corrected_on": "2026-12-01" if i in hub.app_ticked else None} for i in hub.texts]
                    return self._send(200, {"items": items})
                if self.path == "/api/german/texts/deleted" and hub.deleted is not None:
                    return self._send(200, {"items": [{"id": i, "deleted_at": "2026-12-05T08:00:00.000Z"} for i in hub.deleted]})
                self._send(404, {"error": "not_found"})

            def do_PUT(self):
                assert self.headers["Authorization"] == "Bearer tok"
                hub.calls.append(("PUT", self.path, self._body()))
                self._send(200, {"ok": True, "changed": 1})

            def do_POST(self):
                body = self._body()
                hub.calls.append(("POST", self.path, body))
                if self.path == "/api/german/texts/sync":
                    new = 0
                    for t in body["texts"]:
                        new += t["id"] not in hub.texts
                        hub.texts[t["id"]] = t
                    return self._send(200, {"ok": True, "count": len(body["texts"]), "new": new, "changed": len(body["texts"])})
                self._send(200, {"ok": True})

        self.server = HTTPServer(("127.0.0.1", 0), H)
        self.url = f"http://127.0.0.1:{self.server.server_port}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def paths(self, method=None):
        return [p for m, p, _ in self.calls if method is None or m == method]


SUMMARY = {"v": 1, "day": "2026-12-05", "sv": 1, "writing": {"total": 3, "open": 2, "week": 1, "weekTarget": 3, "prompts": {
    "wb.a2.05": {"title": "Ein Abend mit Freunden", "task": "Your last evening with friends.", "lv": "A2", "kind": "me", "theme": ""},
    "drill:s1.pf#dw.pf": {"title": "Perfekt with haben or sein", "task": "", "lv": "A2", "kind": "drill", "theme": ""},
}}}


def write(d: Path, doc_id: str, obj) -> None:
    (d / f"{doc_id}.json").write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8")


class BridgeTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        write(self.dir, "gv5_de_hub", {"v": 1, "j": json.dumps(SUMMARY), "at": 1})
        write(self.dir, "gv5_de_writing_2026", {"wr": [
            {"id": "a1", "d": "2026-12-04", "p": "wb.a2.05", "t": "Letzte Samstag ich war in Bern.", "w": 6},
            {"id": "a2", "d": "2026-12-03", "p": "drill:s1.pf#dw.pf", "t": "Ich habe gefahren.", "w": 3, "q": "Write in the Perfekt."},
            {"id": "a3", "d": "2026-11-01", "p": "wb.old.99", "t": "Alt.", "w": 1, "c": "2026-11-02"},
            {"id": "empty", "d": "2026-11-01", "p": "x", "t": "   ", "w": 0},
        ], "_dev": "d1", "_seen": {"__arr": [["d1", 3]]}})
        self.hub = FakeHub()
        self.client = bridge.Hub(self.hub.url, "tok", "tutor")
        self.src = bridge.DirSource(str(self.dir))
        self.state: dict = {}

    def tearDown(self):
        self.hub.server.shutdown()
        self.tmp.cleanup()

    def test_first_run_pushes_summary_and_texts_with_metadata(self):
        r = bridge.run(self.src, self.client, self.state)
        self.assertEqual(r["snapshot"], "pushed")
        self.assertEqual(r["texts"]["sent"], 3)  # the empty text is skipped
        snap = next(b for m, p, b in self.hub.calls if p == "/api/german/snapshot")
        self.assertEqual(snap["summary"]["day"], "2026-12-05")
        t = {x["id"]: x for x in self.hub.texts.values()}
        self.assertEqual(t["a1"]["title"], "Ein Abend mit Freunden")
        self.assertEqual((t["a1"]["level"], t["a1"]["kind"], t["a1"]["written_on"], t["a1"]["words"]), ("A2", "me", "2026-12-04", 6))
        self.assertEqual(t["a2"]["kind"], "drill")
        self.assertEqual(t["a2"]["task"], "Write in the Perfekt.")  # empty prompt task → the drill's own question
        # an old text the summary no longer describes: null metadata → the Hub keeps what it has
        self.assertEqual((t["a3"]["title"], t["a3"]["level"], t["a3"]["kind"], t["a3"]["task"]), (None, None, None, None))
        self.assertEqual(t["a3"]["app_corrected_on"], "2026-11-02")
        self.assertFalse(r["heartbeat"])

    def test_second_run_sends_nothing_but_a_heartbeat_then_only_changes(self):
        bridge.run(self.src, self.client, self.state)
        self.hub.calls.clear()
        r = bridge.run(self.src, self.client, self.state)
        self.assertEqual((r["snapshot"], r["texts"]["sent"], r["heartbeat"]), ("unchanged", 0, True))
        self.assertIn("/api/sync/heartbeat", self.hub.paths("POST"))
        # the app ticks a1 by hand → only a1 goes again
        doc = json.loads((self.dir / "gv5_de_writing_2026.json").read_text())
        doc["wr"][0]["c"] = "2026-12-05"
        write(self.dir, "gv5_de_writing_2026", doc)
        write(self.dir, "gv5_de_hub", {"v": 1, "j": json.dumps(SUMMARY), "at": 2})  # (the app's save rewrites its hub doc)
        r = bridge.run(self.src, self.client, self.state)
        self.assertEqual(r["texts"]["sent"], 1)
        self.assertEqual(self.hub.texts["a1"]["app_corrected_on"], "2026-12-05")

    def test_ticks_once_for_texts_the_hub_corrected(self):
        bridge.run(self.src, self.client, self.state)
        self.hub.corrected |= {"a1", "a3", "ghost"}
        self.hub.app_ticked |= {"a3"}
        self.hub.texts["ghost"] = {"id": "ghost"}  # corrected in the Hub but not in this app copy
        r = bridge.run(self.src, self.client, self.state)
        self.assertEqual(r["tick_ids"], ["a1"])
        marks = json.loads((self.dir / "gv5_de_hubmarks.json").read_text())["c"]
        self.assertEqual(list(marks), ["a1"])
        self.assertRegex(marks["a1"], r"^\d{4}-\d{2}-\d{2}$")
        # already waiting in the marks doc: not written again
        r = bridge.run(self.src, self.client, self.state)
        self.assertEqual(r["ticks"], 0)

    def test_texts_deleted_in_the_hub_go_to_the_app_once_and_never_come_back(self):
        bridge.run(self.src, self.client, self.state)
        # an older Hub (no route): nothing to do, no error
        self.assertEqual(bridge.run(self.src, self.client, self.state)["deletes"], 0)
        self.hub.deleted = ["a2", "ghost"]  # ghost: not in this app copy
        r = bridge.run(self.src, self.client, self.state)
        self.assertEqual(r["delete_ids"], ["a2"])
        marks = json.loads((self.dir / "gv5_de_hubmarks.json").read_text())
        self.assertEqual(list(marks["x"]), ["a2"])
        self.assertNotIn("c", marks)
        self.assertEqual(bridge.run(self.src, self.client, self.state)["deletes"], 0)  # already waiting
        # the app applies it: a tombstone (x, no words) — the bridge never sends it again
        doc = json.loads((self.dir / "gv5_de_writing_2026.json").read_text())
        doc["wr"][1].update({"x": "2026-12-05", "t": ""})
        write(self.dir, "gv5_de_writing_2026", doc)
        self.assertEqual([t["id"] for t in bridge.texts_of(self.src.writing_docs(), SUMMARY)], ["a1", "a3"])
        write(self.dir, "gv5_de_writing_2026", {"wr": [{"id": "z", "d": "2026-12-05", "p": "x", "t": "Hallo", "x": "2026-12-05"}]})
        self.assertEqual(bridge.texts_of(self.src.writing_docs(), SUMMARY), [])  # x wins even with words left

    def test_dry_run_changes_nothing(self):
        self.hub.corrected |= {"a1"}
        self.hub.texts["a1"] = {"id": "a1"}
        r = bridge.run(self.src, self.client, self.state, dry=True)
        self.assertEqual(r["snapshot"], "pushed")
        self.assertEqual(self.hub.paths("PUT"), [])
        self.assertNotIn("/api/german/texts/sync", self.hub.paths("POST"))
        self.assertFalse((self.dir / "gv5_de_hubmarks.json").exists())
        self.assertEqual(self.state.get("texts"), {})

    def test_unchanged_app_skips_the_writing_docs(self):
        reads = []
        orig = self.src.writing_docs
        self.src.writing_docs = lambda: (reads.append(1), orig())[1]
        bridge.run(self.src, self.client, self.state)
        self.assertEqual(len(reads), 1)
        r = bridge.run(self.src, self.client, self.state)  # the hub doc's `at` didn't move: nothing new in the app
        self.assertEqual((len(reads), r["writing_read"]), (1, False))
        # the app saved (its hub doc's `at` moved) → read again
        write(self.dir, "gv5_de_hub", {"v": 1, "j": json.dumps(SUMMARY), "at": 2})
        r = bridge.run(self.src, self.client, self.state)
        self.assertEqual((len(reads), r["writing_read"]), (2, True))
        # and at least every 6 hours anyway
        self.state["writing_read_at"] -= 7 * 3600
        r = bridge.run(self.src, self.client, self.state)
        self.assertTrue(r["writing_read"])
        # ticks still work on a run that skipped the writing docs (the ids it sent before)
        self.hub.corrected |= {"a1"}
        r = bridge.run(self.src, self.client, self.state)
        self.assertEqual((r["writing_read"], r["tick_ids"]), (False, ["a1"]))

    def test_watch_pushes_within_seconds_of_a_change(self):
        import threading, time as _t
        saved = []
        t = threading.Thread(target=bridge.watch, args=(self.src, self.client, self.state, saved.append, 60, 0.3), kwargs={"max_runs": 2}, daemon=True)
        t.start()
        deadline = _t.time() + 5
        while _t.time() < deadline and len(saved) < 1:
            _t.sleep(0.05)
        self.assertEqual(len(saved), 1)  # the start run
        _t.sleep(1.2)  # (the folder watch compares file times)
        doc = json.loads((self.dir / "gv5_de_writing_2026.json").read_text())
        doc["wr"].append({"id": "a9", "d": "2026-12-05", "p": "wb.a2.05", "t": "Ein neuer Text.", "w": 3})
        write(self.dir, "gv5_de_writing_2026", doc)
        write(self.dir, "gv5_de_hub", {"v": 1, "j": json.dumps(SUMMARY), "at": 3})
        t.join(timeout=8)
        self.assertFalse(t.is_alive(), "the watch should have run again after the change")
        self.assertIn("a9", self.hub.texts)  # well before the 60 s interval

    def test_decode_and_bad_summary(self):
        self.assertEqual(bridge.decode({"x": [{"__arr": [1, 2]}, {"__arr": []}]}), {"x": [[1, 2], []]})
        self.assertIsNone(bridge.summary_of({"j": "not json"}))
        self.assertIsNone(bridge.summary_of({"j": json.dumps({"v": 2})}))
        self.assertIsNone(bridge.summary_of(None))

    def test_cli_needs_hub_settings(self):
        env = {k: v for k, v in os.environ.items() if not k.startswith("HUB_")}
        import subprocess
        p = subprocess.run([sys.executable, str(Path(bridge.__file__)), "--from-dir", str(self.dir)], env=env, capture_output=True, text=True)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn("HUB_API_URL", p.stderr)


if __name__ == "__main__":
    unittest.main(verbosity=2)
