// ── COURSE PACK (FRANÇAIS) · Stage 0 · Prueba: lo básico ──
// Opens once every other lesson of Stage 0 is done (the verb lesson too), asks
// the stage's rules mixed — typed where it can — and moves on at 80 %; below
// that the missed rules come back first and the test returns the next day.
cxPack({
  id: "fr-s0-recap",
  sections: {
    "s0.recap": {
      checkpoint: { n: 20, pass: 0.8 },
    },
  },
});
