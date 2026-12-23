// ── COURSE PACK (FRANÇAIS) · Stage 2 · Prueba: oraciones largas ──
// Opens once every other lesson of Stage 2 is done (the verb lessons too), asks
// the stage's rules mixed — typed where it can — and moves on at 80 %; below
// that the missed rules come back first and the test returns the next day.
cxPack({
  id: "fr-s2-recap",
  sections: {
    "s2.recap": {
      checkpoint: { n: 20, pass: 0.8 },
    },
  },
});
