// Every check of both apps, for check-all.mjs: its name, the app it is about
// ("de" · "fr" · "both"), the script (from the repo root) with its arguments,
// env, and slow (left out by --fast). A new test goes in here, or nothing
// ever runs it (check-all says so: "not in the list").
//
// A long script is split into parts here, by its own arguments: parts run
// side by side, so no single one holds up the whole run.
const C = (name, app, script, args = [], o = {}) => ({ name, app, script, args, env: o.env || {}, slow: !!o.slow });
const course = lang => {
  const L = lang === "fr" ? ["--lang", "fr"] : [], p = lang + ".";
  return [
    C(p + "validate", lang, "tools/course/validate.mjs", L),
    C(p + "t-unit", lang, "tools/course/t-unit.mjs", L),
    ...(lang === "fr" ? ["1/2", "2/2"].map(n => C(p + "keys-" + n[0], lang, "tools/course/keys.mjs", [...L, "--part", n])) : [C(p + "keys", lang, "tools/course/keys.mjs", L)]),
    C(p + "t-course", lang, "tools/course/t-course.mjs", L),
    // ▶ the player of the long recordings with real sound, and under spam
    C(p + "t-player", lang, "tools/course/t-player.mjs", L, { slow: true }),
    C(p + "t-spam", lang, "tools/course/t-spam.mjs", L, { slow: true }),
    C(p + "t-width", lang, "tools/course/t-width.mjs", L),
    C(p + "t-read", lang, "tools/course/t-read.mjs", L),
    // 🎓 the mock with its listening, Today's texts: the engine, then the screens and the logs
    C(p + "t-mock", lang, "tools/course/t-mock.mjs", L),
    C(p + "t-mock-ui", lang, "tools/course/t-mock-ui.mjs", L),
    C(p + "t-stuck", lang, "tools/course/t-stuck.mjs", [], { env: lang === "fr" ? { APP: "fr" } : {} }),
    C(p + "t-sides", lang, "tools/course/t-sides.mjs", [], { env: lang === "fr" ? { APP: "fr" } : {} }),
    ...(lang === "de" ? [
      C(p + "t-ux", lang, "tools/course/t-ux.mjs", []),
      C(p + "t-edge", lang, "tools/course/t-edge.mjs", []),
      C(p + "t-fixes", lang, "tools/course/t-fixes.mjs", []),
      C(p + "t-fixes2", lang, "tools/course/t-fixes2.mjs", []),
      C(p + "t-fixes3", lang, "tools/course/t-fixes3.mjs", []),
      C(p + "t-stage1", lang, "tools/course/t-stage1.mjs", [], { slow: true }),
      C(p + "t-writing", lang, "tools/course/t-writing.mjs", []),
    ] : [
      C(p + "t-edge", lang, "tools/course-fr/t-edge-fr.mjs", []),
      C(p + "t-upgrade", lang, "tools/course-fr/t-upgrade-fr.mjs", []),
    ]),
    C(p + "sim", lang, "tools/course/sim.mjs", lang === "fr" ? ["--app", "fr", "--on"] : [], { slow: true }),
    C(p + "sim-app", lang, "tools/course/sim-app.mjs", [...L, "--days", "45"], { slow: true }),
    // (words mixed up with one another and days skipped: fuller, odder sessions)
    C(p + "sim-app-mix", lang, "tools/course/sim-app.mjs", [...L, "--days", "45", "--mix", "0.4", "--skip", "0.2"], { slow: true }),
    // (45 days end at the first Stage 1 lessons: a longer run, to the finish date, plays every lesson and the bonus)
    ...(lang === "fr" ? [C(p + "sim-app-long", lang, "tools/course/sim-app.mjs", [...L, "--days", "245", "--must", "s0.etre,s1.order,s1.neg2,s1.resp,s1.pc,s1.cod,s1.coi,s1.verbcod,s1.codcoi,s1.yen,s1.quel,s1.prep,s1.time,s1.conj,s1.modal,s1.savoir,s1.refl,s1.im,s1.pcim,s1.verbprep,s1.fu,s1.comp,s1.adv,s1.adj,s1.inf,s1.co,s1.tout,s1.impron,s1.recap,s2.rel,s2.relprep,s2.yen,s2.dpron,s2.sj,s2.sjuse,s2.conj,s2.quand,s2.indq,s2.disc,s2.pq,s2.cond,s2.cp,s2.ge,s2.pv,s2.on,s2.faire,s2.modpf,s2.connect,s2.oral,s2.relief,s2.neg3,s2.indef,s2.recap,s3.greet,s3.way,s3.shop,s3.food,s3.health,s3.travel,s3.opinion,s4.ps,s4.sjp,s4.fa,s4.ppacc,s4.nom,s4.pvx,s4.ne"], { slow: true })] : []),
  ];
};
export const CHECKS = [
  ...course("de"),
  ...course("fr"),
  // the verb track (both apps)
  C("vt.t-french", "fr", "tools/verb-track/t-french.mjs", []),
  C("vt.t-french-parity", "fr", "tools/verb-track/t-french-parity.mjs", []),
  C("vt.t-french-repair", "fr", "tools/verb-track/t-french-repair.mjs", []),
  C("vt.test-content", "de", "tools/verb-track/test-content.mjs"),
  C("vt.test-content-fr", "fr", "tools/verb-track/test-content-fr.mjs"),
  // the achievements' counts, asked after every right answer
  C("vt.t-ladders", "de", "tools/verb-track/t-ladders.mjs"),
  C("vt.t-ladders-fr", "fr", "tools/verb-track/t-ladders.mjs", [], { env: { APP: "fr" } }),
  C("vt.t-screens", "de", "tools/verb-track/t-screens.mjs", []),
  C("vt.t-buttons", "de", "tools/verb-track/t-buttons.mjs", []),
  C("vt.t-ui", "de", "tools/verb-track/t-ui.mjs", []),
  // the study day: home, travel (both apps), the freeze across devices, the report
  ...["de", "fr"].flatMap(app => [["", ["mexico", "untouched", "plane", "reviews", "frankfurt", "wrongonly", "tokyo", "dateline", "wrongclock"]], ["-home", ["home", "twelve"]], ["-fuzz", ["fuzz"]]]
    .map(([n, s]) => C(`day.t-travel${n}${app === "fr" ? "-fr" : ""}`, app, "tools/day/t-travel.mjs", s, { env: app === "fr" ? { APP: "fr" } : {} }))),
  ...[["east", "wifi"], ["offline", "west"], ["home2", "flip"]].map((s, i) => C(`day.t-trips-${i + 1}`, "de", "tools/day/t-trips.mjs", s, { slow: true })),
  C("day.t-freeze-fuzz-1", "de", "tools/day/t-freeze-fuzz.mjs", [], { env: { RUNS: "30", SEED: "1" } }),
  C("day.t-freeze-fuzz-2", "de", "tools/day/t-freeze-fuzz.mjs", [], { env: { RUNS: "30", SEED: "31", EARN: "1" } }),
  C("day.t-freeze-sync", "de", "tools/day/t-freeze-sync.mjs", []),
  C("day.t-dayend", "de", "tools/day/t-dayend.mjs", []),
  // a Quick session never brings the text while anything else is left; build-it shows its words once
  C("day.t-quick", "de", "tools/day/t-quick.mjs", []),
  C("day.t-quick-fr", "fr", "tools/day/t-quick.mjs", [], { env: { APP: "fr" } }),
  // a double tap on Next never answers the next card
  C("day.t-stray-tap", "de", "tools/day/t-stray-tap.mjs", []),
  C("day.t-stray-tap-fr", "fr", "tools/day/t-stray-tap.mjs", [], { env: { APP: "fr" } }),
  // the tabs, the phone's back, the resets' question (js/nav.js)
  C("day.t-nav", "de", "tools/day/t-nav.mjs", []),
  C("day.t-nav-fr", "fr", "tools/day/t-nav.mjs", [], { env: { APP: "fr" } }),
  // 👵 Grandma mode, every tab of it (js/grandma.js)
  C("day.t-grandma", "de", "tools/day/t-grandma.mjs", []),
  C("day.t-grandma-fr", "fr", "tools/day/t-grandma.mjs", [], { env: { APP: "fr" } }),
  // 🎯 the placement test (js/placement.js): where it puts simulated learners, its screens, the weeks after it
  ...["t-place", "t-place-ui"].flatMap(n => [C("place." + n, "de", `tools/placement/${n}.mjs`, []), C(`place.${n}-fr`, "fr", `tools/placement/${n}.mjs`, [], { env: { APP: "fr" } })]),
  ...["0", "0.5", "1.5", "2.5"].flatMap(x => [["de", []], ["fr", ["--lang", "fr"]]].map(([a, L]) => C(`place.sim-${x}${a === "fr" ? "-fr" : ""}`, a, "tools/course/sim-app.mjs", [...L, "--place", x, "--days", "60"], { slow: true }))),
  C("day.t-report", "de", "tools/day/t-report.mjs", []),
  // a new word's typed checks survive leaving the session, at every card (in parts, so no one part is long)
  ...["de", "fr"].flatMap(app => ["quick", "regular", "long", "mess", "rest", "dues", "reload"].map(p => C(`day.t-unfinished-${p}${app === "fr" ? "-fr" : ""}`, app, "tools/day/t-unfinished.mjs", ["--part", p], { env: app === "fr" ? { APP: "fr" } : {} }))),
  // quests
  // (every quest played to its end, morning and evening; in parts, so no one part is long)
  ...["de", "fr"].flatMap(app => ["morning", "evening"].flatMap(w => [1, 2, 3, 4, 5, 6].map(i => C(`quests.t-natural-${w}-${i}${app === "fr" ? "-fr" : ""}`, app, "tools/quests/t-natural.mjs", ["--when", w, "--part", `${i}/6`], { slow: true, env: app === "fr" ? { APP: "fr" } : {} })))),
  C("quests.t-cosmetics", "de", "tools/quests/t-cosmetics.mjs", []),
  C("quests.t-cosmetics-fr", "fr", "tools/quests/t-cosmetics.mjs", [], { env: { APP: "fr" } }),
  C("quests.t-quests", "de", "tools/quests/t-quests.mjs", [], { slow: true }),
  C("quests.t-quests-fr", "fr", "tools/quests/t-quests.mjs", [], { slow: true, env: { APP: "fr" } }),
  // sync
  C("sync.test-merge", "both", "tools/sync/test-merge.mjs"),
  C("sync.test-local-pack", "both", "tools/sync/test-local-pack.mjs"),
  ...[["plain", "damaged", "tap"], ["timeout", "offline", "outdated"], ["repair", "course"], ["voice", "resume", "resume-touched"]].map((s, i) => C(`sync.sim-two-devices-${i + 1}`, "both", "tools/sync/sim-two-devices.mjs", s)),
  C("sync.sim-two-devices-fr", "fr", "tools/sync/sim-two-devices.mjs", [], { env: { APP: "fr" } }),
  // the French decks: append-only and no gap with the German decks (tools/decks)
  C("decks.parity", "fr", "tools/decks/parity.mjs", ["--check"]),
  C("decks.append", "fr", "tools/decks/append.mjs", ["--check"]),
  // the German decks: no hint gives its card's answer while it is asked
  C("decks.hints", "de", "tools/decks/hints.mjs"),
  C("decks.hints-fr", "fr", "tools/decks/hints.mjs", ["fr"]),
  // the rest of the browser and sync tests, one name a script — here so none
  // goes stale unseen (three had, 22 Dec 2026)
  C("day.t-reverse-fr", "fr", "tools/day/t-reverse.mjs", [], { env: { APP: "fr" } }),
  C("day.t-reverse", "de", "tools/day/t-reverse.mjs", []),
  C("day.t-also-fr", "fr", "tools/day/t-also.mjs", [], { slow: true, env: { APP: "fr" } }),
  ...["t-also", "t-bonus", "t-leave", "t-mixup", "t-scroll", "t-sounds"].map(n => C("day." + n, "de", `tools/day/${n}.mjs`, [], { slow: true })),
  ...["t-bonus-reroll", "t-daycomplete-shield", "t-lucky", "t-stuck", "t-rules"].map(n => C("quests." + n, "de", `tools/quests/${n}.mjs`, [], { slow: true })),
  ...["test-hub", "test-hub-marks", "test-usage-archive", "test-voice-log"].map(n => C("sync." + n, "de", `tools/sync/${n}.mjs`, [], { slow: true })),
  ...["t-adopt", "t-alwayson", "t-drill", "t-drillsweep", "t-flows", "t-forms", "t-gameverbs", "t-logs", "t-plan", "t-plural", "t-quiz", "t-review", "t-sentences", "t-session", "t-sheetday", "t-slots-edge", "t-slots-tense", "t-strays", "t-switch", "t-tense", "t-typing", "t-umlaut", "test-sync"].map(n => C("vt." + n, "de", `tools/verb-track/${n}.mjs`, [], { slow: true })),
  ...["t-adopt", "t-alwayson", "t-drill", "t-drillsweep", "t-forms", "t-gameverbs", "t-plan", "t-session", "t-sheetday", "t-tense"].map(n => C(`vt.${n}-fr`, "fr", `tools/verb-track/${n}.mjs`, [], { slow: true, env: { APP: "fr" } })),
  C("sync.test-hub-fr", "fr", "tools/sync/test-hub.mjs", [], { slow: true, env: { APP: "fr" } }),
  // the German app's own tests that hold as they are on the French one (Session 12) —
  // the rest of them play German words, and the French app has its own (t-french…)
  ...["t-screens", "t-switch", "t-typing"].map(n => C(`vt.${n}-fr`, "fr", `tools/verb-track/${n}.mjs`, [], { env: { APP: "fr" } })),
  ...["t-slots-edge", "t-slots-tense"].map(n => C(`vt.${n}-fr`, "fr", `tools/verb-track/${n}.mjs`, [], { slow: true, env: { APP: "fr" } })),
  ...["t-bonus", "t-dayend", "t-leave", "t-report", "t-scroll"].map(n => C(`day.${n}-fr`, "fr", `tools/day/${n}.mjs`, [], { slow: true, env: { APP: "fr" } })),
  ...["t-bonus-reroll", "t-daycomplete-shield", "t-lucky", "t-stuck", "t-rules"].map(n => C(`quests.${n}-fr`, "fr", `tools/quests/${n}.mjs`, [], { slow: true, env: { APP: "fr" } })),
  ...["test-usage-archive", "test-voice-log"].map(n => C(`sync.${n}-fr`, "fr", `tools/sync/${n}.mjs`, [], { slow: true, env: { APP: "fr" } })),
  // the bridge to the Personal Hub, against a pretend Hub
  C("hub.bridge", "both", "tools/hub/test_bridge.py"),
  // every game: every rank, twist, bonus, a perfect round — each answer watched (in parts, by game)
  ...["de", "fr"].flatMap(app => ["blitz,plural,cloze", "rain,match,cases", "gender,truefalse,scramble", "typerush,timer", "listen,builder,boss", "conj,thread,timeline"].map((g, i) =>
    C(`games.${app}-${i + 1}`, app, "tools/games/t-games.mjs", [], { env: { APP: app, PART: "ranks,twists,bonus,perfect", ONLY: g } }))),
  ...["de", "fr"].map(app => C(`games.${app}-menu`, app, "tools/games/t-games.mjs", [], { env: { APP: app, PART: "menu,runs" } })),
  // both apps side by side: every screen has the same parts, and none speaks of the other's language
  C("parity.screens", "both", "tools/fr-parity/t-screens-parity.mjs", []),
  // voice (both apps)
  ...["de", "fr"].map(app => C(`audio.pack-${app}`, app, "tools/audio/tests/run.mjs", ["pack"], { slow: true, env: { LANGS: app } })),
  ...["flag", "flagspam", "say", "heal", "logs", "runtime", "update"].map(n => C("audio." + n, "both", "tools/audio/tests/run.mjs", [n], { slow: true })),
];

