// ── COURSE PACK (FRANÇAIS) · Stage 2 · Faire réparer, laisser parler ──
// Spanish: mandé arreglar el coche, me hace reír, déjame hablar. French keeps
// faire + infinitive glued together (je fais réparer ma voiture, never je
// fais ma voiture réparer), and the
// pronoun goes before faire (je la fais réparer).
// The inventory's 13.8–13.12.
cxPack({
  id: "fr-s2-faire",
  sections: {
    "s2.faire": {
      rules: {
        "fai.inf": "faire + infinitivo, juntos: je fais réparer ma voiture",
        "fai.pron": "el pronombre va antes de faire: je la fais réparer",
        "fai.se": "se faire + infinitivo: je me fais couper les cheveux",
        "fai.laisser": "laisser + infinitivo: laisse-moi parler",
      },
      sheets: [
        { id: "cxf.fai1", title: "Je fais réparer ma voiture · Laisse-moi parler", qn: 3,
          struct: [["Je", "who"], ["fais", "verb"], ["réparer", "inf"], ["ma voiture", "obj"], ["·", "mid"], ["Je", "who"], ["la", "obj"], ["fais", "verb"], ["réparer", "inf"]],
          why: "*Mando arreglar el coche, me hace reír*: cuando otro hace la acción, el francés usa **faire + infinitivo**. Los dos verbos van **pegados**, sin nada en medio.",
          rid: ["fai.inf", "fai.pron", "fai.se", "fai.laisser"],
          rules: [
            "**faire** + infinitivo, y la cosa o la persona **después**: Je **fais réparer** ma voiture (*mando arreglar mi coche*) · Il **fait rire** les enfants.",
            "El pronombre va **antes de faire**, no en medio: Je **la fais réparer** · Il **me fait rire** · Je **l'ai fait réparer** (*fait* no cambia).",
            "Para uno mismo → **se faire** + infinitivo, y en pasado con **être**: Je **me fais couper** les cheveux · Je **me suis fait couper** les cheveux.",
            "*Dejar* → **laisser** + infinitivo: **Laisse-moi parler** · Je **laisse** les enfants **jouer** (o *je laisse jouer les enfants*).",
          ],
          table: { head: ["Español", "Francés"], rows: [
            ["**mando arreglar** el techo", "je **fais réparer** le toit"],
            ["lo **mando arreglar**", "je **le fais réparer**"],
            ["me **hace llorar**", "ça **me fait pleurer**"],
            ["**me corté** el pelo", "je **me suis fait couper** les cheveux"],
            ["**déjame** dormir", "**laisse-moi** dormir"],
            ["no los **dejes salir**", "**ne les laisse pas sortir**"],
          ] },
          ex: [
            ["Ce film m'a fait **pleurer**.", "Esa película me hizo llorar."],
            ["Nous faisons **construire** une maison.", "Estamos mandando construir una casa."],
            ["Laissez-moi **réfléchir** un peu.", "Déjeme pensar un poco."],
          ],
          trap: "~~je fais ma voiture réparer~~ → je **fais réparer** ma voiture. Y *me corté el pelo* en el salón es je me suis **fait couper** les cheveux: sin *fait*, te lo cortaste tú.",
          quiz: [
            { at: "r1", k: "pick", q: "Mandé pintar la cocina.", o: ["J'ai fait peindre la cuisine.", "J'ai fait la cuisine peindre.", "J'ai fait peinte la cuisine."], a: 0, why: "**fait peindre**, pegados." },
            { at: "r1", k: "order", q: "Arma: Esa historia hace reír a los niños.", a: ["Cette histoire", "fait", "rire", "les enfants"], why: "**fait rire** + la persona, sin *à*." },
            { at: "r2", k: "pick", q: "¿El coche? Lo mando reparar mañana.", o: ["La voiture ? Je la fais réparer demain.", "La voiture ? Je fais la réparer demain.", "La voiture ? Je fais réparer la demain."], a: 0, why: "El pronombre, antes de **faire**." },
            { at: "r2", k: "type", cx: true, q: "Mon frère est drôle : il ___ fait rire. (a mí)", a: ["me"], r: ["fai.pron"], why: "Antes de *faire*: il **me** fait rire." },
            { at: "r3", k: "pick", q: "Me hice un vestido. (me lo hizo una costurera)", o: ["Je me suis fait faire une robe.", "J'ai me fait faire une robe.", "Je me suis faite faite une robe."], a: 0, why: "**se faire faire**: je me suis **fait faire**." },
            { at: "r4", k: "pick", q: "Déjame ver.", o: ["Laisse-moi voir.", "Laisse-me voir.", "Laisse-moi à voir."], a: 0, why: "**laisse-moi** + infinitivo." },
            { at: "r4", k: "type", cx: true, q: "Je laisse le chat ___ sur le lit. (dormir)", a: ["dormir"], r: ["fai.laisser"], why: "laisser + **infinitivo**." },
            { at: "table", k: "pick", q: "no los dejes salir", o: ["ne les laisse pas sortir", "ne laisse les pas sortir", "ne laisse pas les sortir"], a: 0, why: "En negativo, el pronombre va antes del verbo." },
            { at: "trap", k: "pick", q: "Mando reparar mi coche.", o: ["Je fais réparer ma voiture.", "Je fais ma voiture réparer.", "Je fais réparer à ma voiture."], a: 0, why: "**faire + infinitivo**, juntos, y luego la cosa." },
          ] },
      ],
      diag: [
        { t: "seq", seq: ["(laisse|laissez|fais|faites)", "(me|te)"], ifA: "^(moi|toi)$", rule: "", msg: "En una orden, el pronombre va detrás y es **moi**: laisse-**moi** parler.", hard: true },
        { t: "seq", seq: ["(fais|fait|faites|font|faire|ferai|faisait|faisons|laisse|laissez|laisser|laisses)", "(me|m'|te|t'|le|la|les|l'|lui|leur)"], rule: "fai.pron", msg: "El pronombre va **antes** de *faire* o *laisser*: je **la** fais réparer, il **me** laisse dormir." },
        { t: "seq", seq: ["(suis|es|est|sommes|etes|sont|ai|as|a|avons|avez|ont)", "(faite|faits|faites|fais)"], rule: "", msg: "**fait** no cambia delante de un infinitivo: *elle s'est **fait** couper, je l'ai **fait** réparer*." },
        { t: "swap", from: "^\\w+(e|ee|es|ees|ez|u|i|it|is|ie|ue)$", to: "^(?!(mere|pere|frere|faire|laisser)$)\\w+(er|ir|re|oir)$", rule: "", msg: "Después de *faire* y *laisser* va un **infinitivo**: **{right}**.", hard: true },
        { t: "swap", from: "^(ai|as|a|avons|avez|ont)$", to: "^(suis|es|est|sommes|etes|sont)$", rule: "fai.se", msg: "*Se faire* va con **être**: je me **suis** fait couper les cheveux.", hard: true },
        { t: "missing", lone: true, no: "^(faites?|faits|ferons|ferai|fera|feras|ferez|feront|faisait|faisais|faisaient|fasse|laisse)$", tok: "^(fait|fais|faire|faisons|faites|font)$", rule: "", msg: "Lo hace otra persona: falta **faire** (*me corté el pelo* → je me suis **fait** couper…)." },
        { t: "extra", tok: "^(a|au|aux|de|d'|que|qu')$", rule: "", msg: "Nada en medio ni *a*: **faire / laisser** + infinitivo + la persona o la cosa → *il fait rire **les enfants***." },
        { t: "swap", from: "^(me|te)$", to: "^(moi|toi)$", rule: "fai.laisser", msg: "En una orden, el pronombre va detrás y es **{right}**: laisse-**moi** parler.", hard: true },
        { t: "swap", from: "^(faire|fais|fait|quitte|quittez|permets)$", to: "^(laisser|laisse|laisses|laissez)$", rule: "fai.laisser", msg: "*Dejar* que alguien haga algo es **laisser**: **{right}**.", hard: true },
        { t: "swap", from: "^(mande|demande|commande|laisse|laisses|laissez|envoie)$", to: "^(fais|fait|faites|faisons|faire|font)$", rule: "fai.inf", msg: "*Mandar arreglar, hacer reír* → **faire** + infinitivo: **{right}**.", hard: true },
        { t: "pos", tok: "^\\w+(er|ir|re|oir)$", rule: "fai.inf", msg: "**faire** + infinitivo van pegados, y la cosa después: je fais **réparer** ma voiture." },
        { t: "pos", tok: "^(me|m'|te|t'|se|s')$", rule: "fai.pron", msg: "El pronombre va antes de *faire / laisser*: je **me** fais couper les cheveux, il **m'**a fait rire." },
      ],
      drills: [
        { id: "fx.fai.1", t: "pick", title: "¿Lo haces tú o lo hace otro?", how: "Elige la forma correcta.", items: [
          { q: "La machine à laver est en panne : je la ___ réparer.", o: ["fais", "laisse à", "mande"], a: ["fais"], r: ["fai.inf", "fai.pron"] },
          { q: "Tu me fais ___ avec tes histoires !", o: ["rire", "ris", "à rire"], a: ["rire"], r: ["fai.inf"] },
          { q: "___ tranquille, je travaille !", o: ["Laisse-moi", "Laisse-me", "Me laisse"], a: ["Laisse-moi"], r: ["fai.laisser"] },
          { q: "Elle s'est ___ couper les cheveux très courts.", o: ["fait", "faite", "faites"], a: ["fait"], r: ["fai.se"] },
          { q: "Nos vieilles photos ? Nous ___ agrandir.", o: ["les faisons", "faisons les", "faisons leur"], a: ["les faisons"], r: ["fai.pron"] },
          { q: "Le professeur nous ___ sortir plus tôt le vendredi. (nos deja)", o: ["laisse", "quitte", "laisse de"], a: ["laisse"], r: ["fai.laisser"] },
          { q: "Le fromage fait ___ certaines personnes.", o: ["grossir", "grossi", "à grossir"], a: ["grossir"], r: ["fai.inf"] },
          { q: "Je me ___ livrer les courses à la maison.", o: ["fais", "faire", "laisse à"], a: ["fais"], r: ["fai.se"] },
        ] },
        // ── 13.8: the verb ──
        { id: "f13.8", ex: "13.8", t: "type", title: "Escribe el verbo", how: "Escribe **faire** o **laisser** en la forma que hace falta (presente, si no dice otra cosa).", items: [
          { q: "Je ___ réparer mon ordinateur par un ami. (faire)", a: ["fais"], r: ["fai.inf"], vf: [["faire", "pr", "je"]] },
          { q: "Ces chansons me ___ penser à mon enfance. (faire)", a: ["font"], r: ["fai.inf", "fai.pron"], vf: [["faire", "pr", "ils"]] },
          { q: "Ils ___ leur fille sortir le samedi soir. (laisser)", a: ["laissent"], r: ["fai.laisser"], vf: [["laisser", "pr", "ils"]] },
          { q: "Ma grand-mère s'est ___ opérer des yeux. (faire)", a: ["fait"], r: ["fai.se"] },
          { q: "La semaine prochaine, nous ___ peindre le salon. (faire, futur)", a: ["ferons"], r: ["fai.inf"], vf: [["faire", "fu", "nous"]] },
          { q: "___-moi t'expliquer ! (laisser, tu)", a: ["Laisse"], r: ["fai.laisser"], vf: [["laisser", "ip", "tu"]] },
          { q: "Je me ___ masser le dos une fois par mois. (faire)", a: ["fais"], r: ["fai.se"], vf: [["faire", "pr", "je"]] },
          { q: "Les oignons ? Ils me ___ toujours pleurer. (faire)", a: ["font"], r: ["fai.inf", "fai.pron"], vf: [["faire", "pr", "ils"]] },
          { q: "Il ne m'a pas ___ finir ma phrase. (laisser)", a: ["laissé"], r: ["fai.laisser"] },
        ] },
        // ── 13.9: somebody else does it · a pronoun for the thing ──
        { id: "f13.9", ex: "13.9", t: "transform", title: "Que lo haga otro", how: "No lo haces tú: dilo con **faire** + infinitivo. El tiempo no cambia.", place: false, d: ["à", "la"], items: [
          { q: "Je répare mon vélo.", a: ["Je fais réparer mon vélo."], r: ["fai.inf"], vf: [["faire", "pr", "je"]] },
          { q: "Nous construisons une piscine.", a: ["Nous faisons construire une piscine."], r: ["fai.inf"], vf: [["faire", "pr", "nous"]] },
          { q: "Elle a traduit la lettre.", a: ["Elle a fait traduire la lettre."], r: ["fai.inf"], vf: [["faire", "pc", "il"]] },
          { q: "Vous nettoyez les vitres ?", a: ["Vous faites nettoyer les vitres ?"], r: ["fai.inf"], vf: [["faire", "pr", "vous"]] },
          { q: "Je me coupe les cheveux.", a: ["Je me fais couper les cheveux."], r: ["fai.se"], vf: [["faire", "pr", "je"]] },
          { q: "Il s'est préparé un café.", a: ["Il s'est fait préparer un café."], r: ["fai.se"] },
          { q: "Ils ont changé la serrure.", a: ["Ils ont fait changer la serrure."], r: ["fai.inf"], vf: [["faire", "pc", "ils"]] },
          { q: "Je vais laver la voiture.", a: ["Je vais faire laver la voiture."], also: ["Je vais faire laver ma voiture."], r: ["fai.inf"] },
        ] },
        { id: "fx.fai.2", t: "transform", title: "Con un pronombre", how: "Cambia lo marcado por un pronombre: *je fais réparer ma voiture* → *je **la** fais réparer*.", place: false, d: ["lui", "en"], items: [
          { q: "Je fais réparer ma montre.", hl: "ma montre", a: ["Je la fais réparer."], r: ["fai.pron"], vf: [["faire", "pr", "je"]] },
          { q: "Il fait rire ses collègues.", hl: "ses collègues", a: ["Il les fait rire."], r: ["fai.pron"], vf: [["faire", "pr", "il"]] },
          { q: "Nous avons fait venir le médecin.", hl: "le médecin", a: ["Nous l'avons fait venir."], r: ["fai.pron"] },
          { q: "Je laisse dormir les enfants.", hl: "les enfants", a: ["Je les laisse dormir."], r: ["fai.laisser", "fai.pron"], vf: [["laisser", "pr", "je"]] },
          { q: "Vous faites attendre le client ?", hl: "le client", a: ["Vous le faites attendre ?"], r: ["fai.pron"], vf: [["faire", "pr", "vous"]] },
          { q: "Elle ne laisse pas entrer le chien.", hl: "le chien", a: ["Elle ne le laisse pas entrer."], r: ["fai.laisser", "fai.pron"], vf: [["laisser", "pr", "il"]] },
          { q: "J'ai fait encadrer les photos.", hl: "les photos", a: ["Je les ai fait encadrer."], r: ["fai.pron"] },
          { q: "On va faire goûter la soupe à Léo.", hl: "la soupe", a: ["On va la faire goûter à Léo."], also: ["On va lui faire goûter la soupe.", "On va la lui faire goûter."], r: ["fai.pron"] },
        ] },
        { id: "fx.fai.3", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: el orden, el pronombre o *fait* no está bien.", place: false, fix: true, items: [
          { q: "Je fais ma voiture réparer.", a: ["Je fais réparer ma voiture."], r: ["fai.inf"], vf: [["faire", "pr", "je"]] },
          { q: "Il fait me rire.", a: ["Il me fait rire."], r: ["fai.pron"], vf: [["faire", "pr", "il"]] },
          { q: "Elle s'est faite couper les cheveux.", a: ["Elle s'est fait couper les cheveux."], r: ["fai.se"] },
          { q: "Laisse-me dormir !", a: ["Laisse-moi dormir !"], r: ["fai.laisser"], vf: [["laisser", "ip", "tu"]] },
          { q: "Ce livre fait réfléchir à les gens.", a: ["Ce livre fait réfléchir les gens."], r: ["fai.inf"], vf: [["faire", "pr", "il"]] },
          { q: "J'ai me fait livrer une pizza.", a: ["Je me suis fait livrer une pizza."], r: ["fai.se"] },
          { q: "Ne laisse-le pas sortir !", a: ["Ne le laisse pas sortir !"], r: ["fai.laisser", "fai.pron"] },
          { q: "Nous faisons la réparer demain.", a: ["Nous la faisons réparer demain."], r: ["fai.pron"], vf: [["faire", "pr", "nous"]] },
        ] },
        // ── 13.10: production — answer ──
        { id: "f13.10", ex: "13.10", t: "answer", end: true, title: "¿Quién lo hace?", how: "Contesta con una oración completa, con **faire** o **laisser** y lo del paréntesis.", items: [
          { q: "Tu répares toi-même ta voiture ? (non / faire réparer au garage)", a: ["Non, je la fais réparer au garage.", "Non, je fais réparer ma voiture au garage."], also: ["Non, je la fais réparer par un garagiste.", "Non, je la fais toujours réparer au garage.", "Non, je la fais réparer dans un garage."], r: ["fai.pron", "fai.inf"] },
          { q: "Pourquoi tu pleures ? (ce film / me faire pleurer)", a: ["Ce film me fait pleurer.", "Parce que ce film me fait pleurer.", "C'est ce film qui me fait pleurer.", "Ce film m'a fait pleurer."], also: ["Il me fait pleurer, ce film.", "C'est le film qui me fait pleurer.", "C'est à cause de ce film, il me fait pleurer."], r: ["fai.pron", "fai.inf"] },
          { q: "Où est-ce que tu te fais couper les cheveux ? (chez Marco)", a: ["Je me fais couper les cheveux chez Marco.", "Je me les fais couper chez Marco.", "Chez Marco."], also: ["C'est chez Marco que je me fais couper les cheveux.", "Je me fais toujours couper les cheveux chez Marco."], r: ["fai.se"] },
          { q: "Tes parents te laissaient sortir le soir ? (non, jamais)", a: ["Non, ils ne me laissaient jamais sortir.", "Non, ils ne me laissaient jamais sortir le soir.", "Non, mes parents ne me laissaient jamais sortir.", "Non, mes parents ne me laissaient jamais sortir le soir.", "Non, jamais."], also: ["Non, ils ne m'ont jamais laissé sortir."], r: ["fai.laisser"] },
          { q: "Elle a cousu sa robe elle-même ? (non / se la faire faire)", a: ["Non, elle se l'est fait faire.", "Non, elle l'a fait faire."], also: ["Non, elle s'est fait faire sa robe.", "Non, elle a fait faire sa robe.", "Non, elle se l'est fait faire par une couturière."], r: ["fai.se"] },
          { q: "Vous peignez la cuisine vous-mêmes ? (non, nous / faire venir un peintre)", a: ["Non, nous faisons venir un peintre.", "Non, on fait venir un peintre.", "Non, nous allons faire venir un peintre.", "Non, on va faire venir un peintre."], also: ["Non, nous avons fait venir un peintre.", "Non, nous ferons venir un peintre.", "Non, on a fait venir un peintre."], r: ["fai.inf"] },
          { q: "Je peux dire quelque chose ? (non / me laisser finir)", a: ["Non, laisse-moi finir !", "Non, laisse-moi finir d'abord !", "Non, laissez-moi finir !", "Non, laissez-moi finir d'abord !"], also: ["Non, attends, laisse-moi finir !", "Non, laisse-moi terminer !"], r: ["fai.laisser"] },
          { q: "Qu'est-ce qui te fait rire ? (les vidéos de chats)", a: ["Les vidéos de chats me font rire.", "Ce sont les vidéos de chats qui me font rire.", "Ce qui me fait rire, ce sont les vidéos de chats.", "Les vidéos de chats."], also: ["Ce sont les vidéos de chats.", "C'est les vidéos de chats.", "Les vidéos de chats, ça me fait rire."], r: ["fai.pron", "fai.inf"] },
        ] },
        // ── 13.11: production — from Spanish ──
        { id: "f13.11", ex: "13.11", t: "translate", end: true, title: "Dilo en francés", how: "Traduce con **faire** o **laisser** + infinitivo.", items: [
          { q: "Me haces reír.", a: ["Tu me fais rire.", "Vous me faites rire."], also: ["Tu me fais rigoler.", "Toi, tu me fais rire."], r: ["fai.pron", "fai.inf"] },
          { q: "Tengo que mandar arreglar mi bicicleta.", a: ["Je dois faire réparer mon vélo.", "Il faut que je fasse réparer mon vélo.", "Je dois faire réparer ma bicyclette.", "Il faut que je fasse réparer ma bicyclette.", "J'ai besoin de faire réparer mon vélo."], also: ["Faut que je fasse réparer mon vélo."], r: ["fai.inf"] },
          { q: "Déjame hablar.", a: ["Laisse-moi parler.", "Laissez-moi parler."], r: ["fai.laisser"] },
          { q: "Me corté el pelo ayer. (en el salón)", a: ["Je me suis fait couper les cheveux hier.", "Je me suis fait couper les cheveux hier au salon.", "Je me suis fait couper les cheveux hier chez le coiffeur."], also: ["Je suis allé me faire couper les cheveux hier.", "Je suis allée me faire couper les cheveux hier.", "Je me suis fait couper les cheveux au salon hier."], r: ["fai.se"] },
          { q: "¿El coche? Lo mandé lavar.", a: ["La voiture ? Je l'ai fait laver.", "Je l'ai fait laver."], also: ["Ma voiture ? Je l'ai fait laver."], r: ["fai.pron"] },
          { q: "No lo dejes salir. (al perro)", a: ["Ne le laisse pas sortir.", "Ne le laissez pas sortir."], r: ["fai.laisser"] },
          { q: "La lluvia hace crecer las plantas.", a: ["La pluie fait pousser les plantes.", "La pluie fait grandir les plantes."], also: ["La pluie, ça fait pousser les plantes."], r: ["fai.inf"], vf: [["faire", "pr", "il"]] },
          { q: "Se hizo construir una casa en la playa. (él)", a: ["Il s'est fait construire une maison à la plage.", "Il s'est fait construire une maison sur la plage.", "Il s'est fait construire une maison près de la plage.", "Il s'est fait construire une maison au bord de la mer.", "Il s'est fait construire une maison à la mer.", "Il a fait construire une maison à la plage.", "Il a fait construire une maison sur la plage.", "Il a fait construire une maison près de la plage.", "Il a fait construire une maison au bord de la mer.", "Il a fait construire une maison à la mer."], also: ["Il s'est fait construire une maison en bord de mer.", "Il s'est fait bâtir une maison au bord de la mer."], r: ["fai.se"] },
        ] },
        // ── 13.12: production — write your own ──
        { id: "f13.12", ex: "13.12", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "¿Qué haces tú mismo en tu casa y qué mandas hacer?", model: ["Je peins les murs moi-même, mais je fais réparer la machine à laver."], check: ["faire + infinitivo, pegados"], r: ["fai.inf"] },
          { q: "¿Qué te hace reír? ¿Qué te hace llorar?", model: ["Mon neveu me fait rire. Les vieilles chansons mexicaines me font pleurer."], check: ["me antes de faire"], r: ["fai.pron"] },
          { q: "¿Cuándo te cortaron el pelo por última vez? ¿Te gustó?", model: ["Je me suis fait couper les cheveux en mai. C'était trop court !"], check: ["je me suis fait + infinitivo"], r: ["fai.se"] },
          { q: "¿Qué te dejaban hacer tus papás a los quince años? ¿Qué no?", model: ["Ils me laissaient voir mes amis, mais ils ne me laissaient pas rentrer tard."], check: ["ils me laissaient + infinitivo"], r: ["fai.laisser"] },
          { q: "Una persona que te hace pensar mucho: ¿por qué?", model: ["Ma grand-mère me fait réfléchir parce qu'elle pose toujours de bonnes questions."], check: ["me fait + infinitivo"], r: ["fai.pron"] },
          { q: "Algo que mandaste hacer a tu gusto: un vestido, un mueble, un pastel.", model: ["Pour mon mariage, je me suis fait faire un costume chez un tailleur de Puebla."], check: ["se faire faire"], r: ["fai.se"] },
          { q: "Alguien te interrumpe siempre. ¿Qué le dices?", model: ["Laisse-moi finir, s'il te plaît ! Tu ne me laisses jamais parler."], check: ["laisse-moi + infinitivo"], r: ["fai.laisser"] },
          { q: "Si tuvieras dinero, ¿qué mandarías hacer en tu casa?", model: ["Je ferais construire une grande terrasse et je ferais changer toutes les fenêtres."], check: ["je ferais + infinitivo"], r: ["fai.inf"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "13.8": "f13.8", "13.9": "f13.9", "13.10": "f13.10", "13.11": "f13.11", "13.12": "f13.12" });
