# 🎯 The placement test

`js/placement.js` (what it asks, where it puts the learner, what it changes, undo) and `js/placement-ui.js`
(its screens), in both apps. The comment at the top of `js/placement.js` explains how it works.

    node ../day/run-suite.mjs t-place.mjs      # simulated learners, the result in place, its checks, undo, two devices
    node ../day/run-suite.mjs t-place-ui.mjs   # its screens played by hand (SHOTS=dir: screenshots)
    node ../day/run-suite.mjs "../course/sim-app.mjs --place 1.5 --days 60"   # the weeks after it: here half-way through A2

`APP=fr` for the French app (`--lang fr` for the simulation). All of them run in `tools/check-all.mjs` (`place.*`).
