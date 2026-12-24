// ── BACKUP (whole-device snapshot) ────────────
// Settings → For developers → "Download backup": saves everything the
// app keeps in this browser as one JSON file, exactly as it is stored at
// that moment: progress for both apps (gv5_de / gv5_fr), the usage event
// buffer, sync record, day-undo, sound/voice prefs, voice-log flags,
// the unsent journal draft… Login tokens (Firebase's own keys) are left
// out: only keys starting "gv" or "cx-" are taken.
//
// Unlike the usage report and the learning log (summaries written for
// reading), this is the raw state: for restoring progress, or for
// debugging a bug that only shows with the real data (replay a day,
// a sync merge, a quest count…). Nothing is sent anywhere: it's a file.
//
// Format (the same as the console snippet it replaces):
//   { exportedAt, page, app, localTime, userAgent, standalone, data: { key: rawString } }

const BACKUP_LAST_KEY = "gv_backup_last_" + (typeof WORD_KEY === "string" ? WORD_KEY : "x");
const BACKUP_KEY_RE = /^(gv|cx-)/;

// (a big progress copy is stored packed — state.js localPack —: the file has it as plain JSON)
function backupRaw(v) { try { return typeof localUnpack === "function" ? localUnpack(v) : v; } catch (e) { return v; } }
function buildBackup() {
  const now = new Date();
  const out = {
    exportedAt: now.toISOString(),
    localTime: now.toString(),
    page: location.href,
    app: typeof WORD_KEY === "string" ? WORD_KEY : "",
    userAgent: navigator.userAgent,
    standalone: typeof IS_STANDALONE !== "undefined" ? !!IS_STANDALONE : null,
    data: {},
  };
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && BACKUP_KEY_RE.test(k)) out.data[k] = backupRaw(localStorage.getItem(k));
  }
  // The usage event buffer is saved 1.5 s after the last event: take it from memory.
  if (typeof _usageBuf !== "undefined" && Array.isArray(_usageBuf) && typeof USAGE_LOG_KEY === "string")
    out.data[USAGE_LOG_KEY] = JSON.stringify(_usageBuf);
  return out;
}

function _backupFileName(d) {
  const p = n => String(n).padStart(2, "0");
  return `vocab-backup-${typeof WORD_KEY === "string" ? WORD_KEY : "app"}-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
}

// A double tap makes one file, not two: ignore taps while the share
// sheet is open and for a moment after.
let _backupBusy = false, _backupEnd = 0;
async function downloadBackup() {
  if (_backupBusy || Date.now() - _backupEnd < 1500) return;
  _backupBusy = true;
  try { await _downloadBackup(); } finally { _backupBusy = false; _backupEnd = Date.now(); }
}
async function _downloadBackup() {
  let out;
  try {
    // The moment as it is now: progress is written locally a beat after
    // each change, so flush what's pending (local only, no cloud write).
    if (typeof flushLocalSave === "function") flushLocalSave();
    out = buildBackup();
  } catch (e) {
    console.warn("backup failed", e);
    showCelebrateToast("⚠️", "Backup failed", escapeHtml(String(e && e.message || e)));
    return;
  }
  const name = _backupFileName(new Date());
  const json = JSON.stringify(out, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const keys = Object.keys(out.data).length;
  const kb = Math.round(blob.size / 1024);
  const done = () => {
    try { localStorage.setItem(BACKUP_LAST_KEY, JSON.stringify({ at: Date.now(), keys, kb })); } catch (e) {}
    showCelebrateToast("💾", "Backup saved", `${name} · ${keys} keys · ${kb} KB`);
    // Show the new "Last backup" time, keeping "For developers" open.
    const dev = document.querySelector("#settings-panel details.set-dev");
    if (dev && dev.open && typeof renderSettingsPanel === "function") {
      renderSettingsPanel();
      const again = document.querySelector("#settings-panel details.set-dev");
      if (again) again.open = true;
    }
  };
  // Installed on the home screen (iPhone especially), a download link
  // often does nothing: hand the file to the share sheet instead
  // (Save to Files, AirDrop, Mail…).
  try {
    const file = typeof File === "function" ? new File([blob], name, { type: "application/json" }) : null;
    if (IS_STANDALONE && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file] });
      done();
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return; // closed the share sheet
    console.warn("backup share failed, downloading instead", e);
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  console.log("Backup saved", keys, "keys:", Object.keys(out.data));
  done();
}

function backupRowHtml() {
  let last = null;
  try { last = JSON.parse(localStorage.getItem(BACKUP_LAST_KEY) || "null"); } catch (e) {}
  const sub = "Everything this app keeps on this device, right now, as a file — to restore progress or to send Claude when a bug needs your real data."
    + (last && last.at ? ` Last backup ${new Date(last.at).toLocaleString()}.` : "");
  return setNavHtml("💾", "Download backup", sub, "downloadBackup()");
}
