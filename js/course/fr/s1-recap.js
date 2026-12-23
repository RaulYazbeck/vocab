// ── COURSE PACK (FRANÇAIS) · Stage 1 · Prueba: lo básico, parte 2 ──
// Opens once every other lesson of Stage 1 is done (the verb lessons too), asks
// the stage's rules mixed — typed where it can — and moves on at 80 %; below
// that the missed rules come back first and the test returns the next day.
cxPack({
  id: "fr-s1-recap",
  sections: {
    "s1.recap": {
      checkpoint: { n: 20, pass: 0.8 },
    },
  },
});
