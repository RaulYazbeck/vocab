// ── COURSE PACK (FRANÇAIS) · Stage 0 · Sonidos y ortografía ──
// Spelling is not sound: the first shock for a Spanish speaker, who reads every
// letter. One sheet (silent letters, liaison, ou / u and the nasals, accents);
// the inventory's 1.1–1.5. The 🎧 set (ear) plays the word before the question:
// the spelling is picked by ear (course-ui.js cxEarHtml).
cxPack({
  id: "fr-s0-sounds",
  sections: {
    "s0.sounds": {
      testout: { n: 8, miss: 1 },
      rules: {
        "snd.mute": "las consonantes del final casi nunca suenan",
        "snd.liais": "liaison: les‿amis se dice todo junto",
        "snd.vow": "ou no es u · las nasales an, on, in",
        "snd.acc": "é, è, ê, ç: qué cambia cada acento",
      },
      sheets: [
        { id: "cxf.snd1", title: "Se escribe una cosa, se dice otra", qn: 3,
          struct: [["peti", "who"], ["t", "mid"], ["→ «ptí»", "verb"], ["les‿amis", "end"], ["→ «lezamí»", "verb"]],
          why: "En español lees lo que ves. El francés guarda letras que **ya no suenan**. No son muchas reglas: con estas cuatro puedes leer casi cualquier palabra en voz alta.",
          rid: ["snd.mute", "snd.liais", "snd.vow", "snd.acc"],
          rules: [
            "Al final, casi ninguna consonante suena: peti~~t~~, gran~~d~~, vou~~s~~. Tampoco la **e** (tabl~~e~~) ni el **-ent** de los verbos: ils parl~~ent~~ = il parl~~e~~. Sí suelen sonar **c, r, f, l**: ave**c**, me**r**, neu**f**, se**l** (pero no la **r** de los verbos en -er: parle~~r~~).",
            "Antes de vocal, esa consonante despierta y se une: les**‿a**mis, vous**‿a**vez (**s** y **x** suenan como un zumbido, *z*). La **h** nunca suena. Con h muda hay unión (les‿**h**ommes); con h aspirada, no (les **h**aricots).",
            "**ou** es nuestra *u* (vous); **u** es una *i* dicha con labios de *u* (tu, rue). En **an / en**, **on**, **in / ain** la vocal sale por la nariz y la *n* no se pronuncia: v**en**t, b**on**, v**in**, p**ain**.",
            "**é** es cerrada, como nuestra *e* (café); **è** y **ê** son abiertas (mère, fête). **ç** suena *s* (ça). En **où** o **à**, el acento no cambia el sonido, sino la palabra: **où** es *dónde*, **ou** es *o*.",
          ],
          table: { head: ["Letras", "Suenan", "Ejemplo"], rows: [
            ["ou", "u", "v**ou**s · r**ou**ge"],
            ["u", "i con labios de u", "t**u** · r**u**e"],
            ["oi", "ua", "m**oi** · tr**oi**s"],
            ["eau · au", "o", "**eau** · **au**ssi"],
            ["ai · è · ê", "e abierta", "l**ai**t · m**è**re"],
            ["an · en", "a nasal", "v**en**t · s**an**s"],
            ["on", "o nasal", "b**on** · m**on**"],
            ["in · ain", "e nasal", "v**in** · p**ain**"],
            ["ch · gn", "sh · ñ", "**ch**at · monta**gn**e"],
          ] },
          ex: [
            ["Vous avez deux enfants ?", "¿Tiene usted dos hijos?"],
            ["Le peti**t** cha**t** es**t** dan**s** la rue.", "El gatito está en la calle."],
            ["Ils parl**ent** beaucou**p**.", "Hablan mucho."],
            ["J'aime le v**in** et le p**ain**.", "Me gustan el vino y el pan."],
          ],
          trap: "No leas el **-ent** de los verbos: *ils parlent* no termina en «ent», suena igual que *il parle*. Y cuida **ou / u**: *au-dess**ou**s* es *debajo* y *au-dess**u**s* es *encima*.",
          quiz: [
            { at: "r1", k: "pick", q: "¿Qué palabra se pronuncia con su consonante final?", o: ["avec", "petit", "vous"], a: 0, why: "**c, r, f, l** sí suelen sonar al final: avec." },
            { at: "r1", k: "pick", q: "*ils parlent* suena igual que…", o: ["il parle", "il parlait", "il parla"], a: 0, why: "El **-ent** de los verbos es mudo." },
            { at: "r2", k: "pick", q: "¿Dónde hay liaison?", o: ["les amis", "les livres", "les haricots"], a: 0, why: "amis empieza con vocal: les‿amis. La h de haricots es aspirada: sin unión." },
            { at: "r2", k: "pick", q: "En *vous avez*, la **s** suena…", o: ["como un zumbido (z)", "como s fuerte", "no suena"], a: 0, why: "Al unirse con la vocal, la s suena *z*: vou**z**avez." },
            { at: "r3", k: "pick", q: "¿Cuál se dice con nuestra *u*?", o: ["rouge", "rue", "tu"], a: 0, why: "**ou** es la u del español; **u** es otro sonido." },
            { at: "r3", k: "type", cx: true, q: "p___ (pan) — ¿ain u on?", a: ["ain"], r: ["snd.vow"], why: "p**ain**: la e nasal se escribe ain." },
            { at: "r4", k: "pick", q: "*ça*: ¿cómo suena la **ç**?", o: ["s", "k", "ch"], a: 0, why: "La cedilla la vuelve *s* antes de a, o, u." },
            { at: "r4", k: "pick", q: "¿Cuál quiere decir *dónde*?", o: ["où", "ou"], a: 0, why: "**où**, con acento, es *dónde*; **ou** es *o*." },
            { at: "table", k: "pick", q: "**oi** en *trois* suena…", o: ["ua", "oi", "o"], a: 0, why: "oi se dice *ua*: *truá*." },
            { at: "table", k: "pick", q: "**eau** suena…", o: ["o", "eau", "u"], a: 0, why: "Tres letras, un solo sonido: *o*." },
            { at: "trap", k: "pick", q: "El gato está *debajo* de la mesa: está…", o: ["en dessous", "en dessus"], a: 0, why: "dess**ou**s es *debajo*; dess**u**s, *encima*." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^(la|une)$", to: "^(le|un)$", rule: "", msg: "Aquí es **{right}**, no {typed}: el género no siempre es el del español." },
        { t: "swap", from: "^(le|un)$", to: "^(la|une)$", rule: "", msg: "Aquí es **{right}**, no {typed}: el género no siempre es el del español." },
        { t: "grow", add: "^(s|t|d|e|p|x|z|es|ent|nt|ts|ds)$", rule: "snd.mute", msg: "Falta lo que no se oye: se escribe **{right}**, aunque el final sea mudo.", hard: true },
      ],
      drills: [
        // ── 1.1: does the end sound? ──
        { id: "f1.1", ex: "1.1", t: "pick", title: "¿Suena el final?", how: "Di la palabra en voz baja y elige.", o: ["sí", "no"], items: [
          { q: "petit — ¿suena la t del final? ___", a: ["no"], r: ["snd.mute"] },
          { q: "avec — ¿suena la c del final? ___", a: ["sí"], r: ["snd.mute"] },
          { q: "ils parlent — ¿suena -ent? ___", a: ["no"], r: ["snd.mute"] },
          { q: "grand — ¿suena la d del final? ___", a: ["no"], r: ["snd.mute"] },
          { q: "la mer — ¿suena la r del final? ___", a: ["sí"], r: ["snd.mute"] },
          { q: "vous — ¿suena la s del final? ___", a: ["no"], r: ["snd.mute"] },
          { q: "la table — ¿suena la e del final? ___", a: ["no"], r: ["snd.mute"] },
          { q: "le sel — ¿suena la l del final? ___", a: ["sí"], r: ["snd.mute"] },
          { q: "beaucoup — ¿suena la p del final? ___", a: ["no"], r: ["snd.mute"] },
          { q: "neuf — ¿suena la f del final? ___", a: ["sí"], r: ["snd.mute"] },
          { q: "le temps — ¿suenan la p y la s? ___", a: ["no"], r: ["snd.mute"] },
          { q: "elles mangent — ¿suena -ent? ___", a: ["no"], r: ["snd.mute"] },
        ] },
        // ── 1.2: liaison or not ──
        { id: "f1.2", ex: "1.2", t: "pick", title: "¿Se unen?", how: "¿Hay liaison entre las dos palabras?", o: ["sí", "no"], items: [
          { q: "les amis — ¿se unen? ___", a: ["sí"], r: ["snd.liais"] },
          { q: "les livres — ¿se unen? ___", a: ["no"], r: ["snd.liais"] },
          { q: "vous avez — ¿se unen? ___", a: ["sí"], r: ["snd.liais"] },
          { q: "nous parlons — ¿se unen? ___", a: ["no"], r: ["snd.liais"] },
          { q: "deux enfants — ¿se unen? ___", a: ["sí"], r: ["snd.liais"] },
          { q: "les haricots — ¿se unen? ___", a: ["no"], r: ["snd.liais"] },
          { q: "les hommes — ¿se unen? ___", a: ["sí"], r: ["snd.liais"] },
          { q: "trois heures — ¿se unen? ___", a: ["sí"], r: ["snd.liais"] },
          { q: "les héros — ¿se unen? ___", a: ["no"], r: ["snd.liais"] },
          { q: "un ami — ¿se unen? ___", a: ["sí"], r: ["snd.liais"] },
          { q: "mes parents — ¿se unen? ___", a: ["no"], r: ["snd.liais"] },
          { q: "ils habitent — ¿se unen? ___", a: ["sí"], r: ["snd.liais"] },
        ] },
        // ── the accents ──
        { id: "fx.snd.1", t: "pick", title: "¿Qué hace el acento?", how: "Elige cómo suena o qué quiere decir.", items: [
          { q: "ça — ¿cómo suena la ç? ___", o: ["s", "k", "ch"], a: ["s"], r: ["snd.acc"] },
          { q: "le café — ¿cómo suena la é? ___", o: ["cerrada, como en español", "abierta", "no suena"], a: ["cerrada, como en español"], r: ["snd.acc"] },
          { q: "la mère — ¿cómo suena la è? ___", o: ["abierta", "cerrada", "no suena"], a: ["abierta"], r: ["snd.acc"] },
          { q: "la table — ¿y la e del final, sin acento? ___", o: ["no suena", "suena cerrada", "suena abierta"], a: ["no suena"], r: ["snd.acc"] },
          { q: "la fête — ¿cómo suena la ê? ___", o: ["abierta", "cerrada", "no suena"], a: ["abierta"], r: ["snd.acc"] },
          { q: "le garçon — ¿cómo suena la ç? ___", o: ["s", "k", "g"], a: ["s"], r: ["snd.acc"] },
          { q: "où — ¿qué quiere decir, con acento? ___", o: ["dónde", "o"], a: ["dónde"], r: ["snd.acc"] },
          { q: "ou — ¿qué quiere decir, sin acento? ___", o: ["o", "dónde"], a: ["o"], r: ["snd.acc"] },
          { q: "très — ¿cómo suena la è? ___", o: ["abierta", "cerrada", "no suena"], a: ["abierta"], r: ["snd.acc"] },
          { q: "l'école — ¿cómo suena la é? ___", o: ["cerrada, como en español", "abierta", "no suena"], a: ["cerrada, como en español"], r: ["snd.acc"] },
        ] },
        // ── 1.3: 🎧 the spelling of what you hear ──
        { id: "f1.3", ex: "1.3", t: "pick", title: "🎧 ¿Qué escuchas?", how: "Escucha y elige cómo se escribe.", items: [
          { q: "¿**vous** o **vu**?", o: ["vous", "vu"], a: ["vous"], r: ["snd.vow"], ear: true },
          { q: "¿**rue** o **roue**?", o: ["rue", "roue"], a: ["rue"], r: ["snd.vow"], ear: true },
          { q: "¿**dessous** o **dessus**?", o: ["dessous", "dessus"], a: ["dessous"], r: ["snd.vow"], ear: true },
          { q: "¿**tout** o **tu**?", o: ["tout", "tu"], a: ["tout"], r: ["snd.vow"], ear: true },
          { q: "¿**bon** o **beau**?", o: ["bon", "beau"], a: ["bon"], r: ["snd.vow"], ear: true },
          { q: "¿**vin** o **vent**?", o: ["vin", "vent"], a: ["vin"], r: ["snd.vow"], ear: true },
          { q: "¿**cent** o **son**?", o: ["cent", "son"], a: ["cent"], r: ["snd.vow"], ear: true },
          { q: "¿**bain** o **banc**?", o: ["bain", "banc"], a: ["bain"], r: ["snd.vow"], ear: true },
          { q: "¿**ils ont** o **ils sont**?", o: ["ils ont", "ils sont"], a: ["ils ont"], r: ["snd.liais"], ear: true },
          { q: "¿**deux heures** o **douze heures**?", o: ["deux heures", "douze heures"], a: ["deux heures"], r: ["snd.liais", "snd.vow"], ear: true },
        ] },
        // ── the letters you type ──
        { id: "fx.snd.2", t: "type", title: "Las letras que faltan", how: "Escribe las letras del hueco.", items: [
          { q: "v___s (usted) — ¿ou o u?", a: ["ou"], r: ["snd.vow"] },
          { q: "r___e (calle) — ¿ou o u?", a: ["u"], r: ["snd.vow"] },
          { q: "r___ge (rojo) — ¿ou o u?", a: ["ou"], r: ["snd.vow"] },
          { q: "tr___s (tres) — ¿oi o ua?", a: ["oi"], r: ["snd.vow"] },
          { q: "p___ (pan) — ¿ain o an?", a: ["ain"], r: ["snd.vow"] },
          { q: "v___t (viento) — ¿en u on?", a: ["en"], r: ["snd.vow"] },
          { q: "b___jour (hola) — ¿on o an?", a: ["on"], r: ["snd.vow"] },
          { q: "___at (gato) — ¿ch o sh?", a: ["ch"], r: ["snd.vow"] },
          { q: "monta___e (montaña) — ¿gn o ni?", a: ["gn"], r: ["snd.vow"] },
          { q: "beauc___ (mucho) — ¿oup o ou?", a: ["oup"], r: ["snd.mute"] },
          { q: "ils parl___ (ellos hablan) — ¿ent o e?", a: ["ent"], r: ["snd.mute"] },
          { q: "gran___ (grande) — ¿d o t?", a: ["d"], r: ["snd.mute"] },
        ] },
        // ── which spelling is right? ──
        { id: "fx.snd.3", t: "pick", title: "¿Cuál está bien escrita?", how: "Elige la que lleva todas sus letras.", items: [
          { q: "mucho", o: ["beaucoup", "bocoup", "beaucou"], a: ["beaucoup"], r: ["snd.mute"] },
          { q: "tres", o: ["trois", "troi", "trua"], a: ["trois"], r: ["snd.mute"] },
          { q: "siempre", o: ["toujours", "tujours", "toujour"], a: ["toujours"], r: ["snd.mute", "snd.vow"] },
          { q: "el tiempo", o: ["le temps", "le tems", "le tem"], a: ["le temps"], r: ["snd.mute"] },
          { q: "ayer", o: ["hier", "ier", "yer"], a: ["hier"], r: ["snd.liais"] },
          { q: "ellos hablan", o: ["ils parlent", "ils parle", "ils parlen"], a: ["ils parlent"], r: ["snd.mute"] },
          { q: "hoy", o: ["aujourd'hui", "aujourdui", "ojourdui"], a: ["aujourd'hui"], r: ["snd.mute", "snd.vow"] },
          { q: "el hijo", o: ["le fils", "le fis", "le fil"], a: ["le fils"], r: ["snd.mute"] },
          { q: "demasiado", o: ["trop", "tro", "trot"], a: ["trop"], r: ["snd.mute"] },
          { q: "el hombre", o: ["l'homme", "l'omme", "le omme"], a: ["l'homme"], r: ["snd.liais"] },
        ] },
        // ── 1.4: production — spell it ──
        { id: "f1.4", ex: "1.4", t: "translate", end: true, title: "Escríbelo en francés", how: "Escribe con todas sus letras, también las que no suenan.", items: [
          { q: "el pan", a: ["le pain"], r: ["snd.vow"] },
          { q: "la calle", a: ["la rue"], r: ["snd.vow"] },
          { q: "el café", a: ["le café"], r: ["snd.acc"] },
          { q: "la escuela", a: ["l'école"], r: ["snd.acc"] },
          { q: "el gato", a: ["le chat"], r: ["snd.mute"] },
          { q: "el tiempo", a: ["le temps"], r: ["snd.mute"] },
          { q: "la mamá de Paul", a: ["la mère de Paul", "la maman de Paul"], r: ["snd.acc"] },
          { q: "Tengo tres gatos.", a: ["J'ai trois chats."], r: ["snd.mute", "snd.vow"] },
          { q: "Tú hablas mucho.", a: ["Tu parles beaucoup."], r: ["snd.mute", "snd.vow"] },
          { q: "Ellos hablan francés.", a: ["Ils parlent français.", "Elles parlent français."], r: ["snd.mute", "snd.acc"] },
          { q: "Usted tiene dos hijos.", a: ["Vous avez deux enfants.", "Vous avez deux fils."], r: ["snd.liais"] },
          { q: "el vino rojo (tinto)", a: ["le vin rouge"], r: ["snd.vow"] },
        ] },
        // ── 1.5: production — your own words ──
        { id: "f1.5", ex: "1.5", t: "write", end: true, title: "Escribe y lee en voz alta", how: "Escríbelo y luego léelo en voz alta. Se guarda para que Claude lo corrija.", items: [
          { q: "Tres palabras que terminan en una consonante que no suena.", model: ["Petit, grand, beaucoup."], check: ["la consonante final está escrita", "al leerlas, no la dices"], r: ["snd.mute"] },
          { q: "Una oración con *ils* y un verbo en -ent.", model: ["Ils habitent à Lyon."], check: ["el verbo termina en -ent", "al leerla, -ent no suena"], r: ["snd.mute"] },
          { q: "Preséntate: tu nombre y dónde vives.", model: ["Je m'appelle Lucía et j'habite à Paris."], check: ["m' y j' con apóstrofo", "la h de habite no suena"], r: ["snd.liais"] },
          { q: "Dos cosas de comer con vocal nasal (an, on, in, ain).", model: ["Du pain et du jambon."], check: ["an, on, in o ain en cada palabra", "al leerlas, la n no suena"], r: ["snd.vow"] },
          { q: "Una oración con *vous* y *tu*.", model: ["Tu parles et vous écoutez."], check: ["ou en vous, u en tu", "la s de vous se une: vous‿écoutez"], r: ["snd.vow"] },
          { q: "Di qué tienes: usa dos números y una liaison.", model: ["J'ai deux amis et trois enfants."], check: ["deux‿amis, trois‿enfants se leen juntos"], r: ["snd.liais"] },
          { q: "Tres palabras con é, è o ç.", model: ["Le café, la mère, le garçon."], check: ["cada acento en su lugar", "é cerrada, è abierta, ç como s"], r: ["snd.acc"] },
          { q: "Una pregunta con *où*.", model: ["Où est la gare ?"], check: ["où con acento: es «dónde»"], r: ["snd.acc"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({
  "1.1": "f1.1", "1.2": "f1.2", "1.3": "f1.3", "1.4": "f1.4", "1.5": "f1.5",
});
