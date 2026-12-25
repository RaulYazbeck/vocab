// ── COURSE PACK (FRANÇAIS) · Stage 0 · être, avoir y los verbos de todos los días ──
// The second lesson of the course: every lesson after it asks for whole
// sentences, and a sentence needs its verb. No sheets here: they live in the
// verb track (pr3 être and avoir, pr1 and pr2 -er, pr4 aller faire venir
// prendre, pr7 pouvoir vouloir devoir savoir). Its sentences keep to what a
// beginner has: no negative, no partitive to choose, no question to build.
// The inventory's 9.69–9.73.
cxPack({
  id: "fr-s0-etre",
  sections: {
    "s0.etre": {
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^(suis|es|est|sommes|etes|sont)$", to: "^(ai|as|a|avons|avez|ont)$", if: "^(faim|soif|ans|froid|chaud|peur|sommeil)$", rule: "gs:pr3.r3", msg: "La edad, el hambre, el frío… van con **avoir** (tener), no con être: **{right}**.", hard: true },
        { t: "swap", from: "^sont$", to: "^ont$", rule: "gs:pr3.r2", msg: "**ils ont** es *tienen*; **ils sont**, *son* o *están*.", hard: true },
        { t: "swap", from: "^ont$", to: "^sont$", rule: "gs:pr3.r1", msg: "**ils sont** es *son* o *están*; **ils ont**, *tienen*.", hard: true },
        { t: "swap", from: "^(ai|as|a|avons|avez|ont)$", to: "^(suis|es|est|sommes|etes|sont)$", rule: "gs:pr3.r1", msg: "*Ser* y *estar* son **être**: **{right}**.", hard: true },
        { t: "swap", from: "^faisez$", to: "^faites$", rule: "gs:pr4.r2", msg: "Con *vous*, faire es irregular: vous **faites**.", hard: true },
        { t: "missing", tok: "^(je|j'|tu|il|elle|on|nous|vous|ils|elles)$", rule: "", msg: "Falta el sujeto: en francés nunca se omite." },
      ],
      drills: [
        // ── the tables, made by the verb engine ──
        { id: "fv.etre", t: "type", title: "être y avoir", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["être", "avoir"], tense: "pr" }, r: ["gs:pr3.r1", "gs:pr3.r2"], n: 12 },
        { id: "fv.er", t: "type", title: "Verbos en -er", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["parler", "habiter", "travailler", "aimer", "chercher", "regarder", "écouter", "demander", "donner", "étudier"], tense: "pr" }, r: ["gs:pr1.r2"], n: 10 },
        { id: "fv.orth", t: "type", title: "-er con cambio: mangeons, achète", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["manger", "commencer", "acheter", "appeler", "préférer", "espérer", "payer", "nettoyer"], tense: "pr" }, r: ["gs:pr2.r1", "gs:pr2.r2"], n: 10 },
        { id: "fv.aller", t: "type", title: "aller, faire, venir, prendre", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["aller", "faire", "venir", "prendre", "apprendre", "comprendre"], tense: "pr" }, r: ["gs:pr4.r1", "gs:pr4.r2", "gs:pr4.r3"], n: 10 },
        { id: "fv.mod", t: "type", title: "pouvoir, vouloir, devoir, savoir", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["pouvoir", "vouloir", "devoir", "savoir"], tense: "pr" }, r: ["gs:pr7.r1", "gs:pr7.r2"], n: 12 },
        // ── être or avoir ──
        { id: "fx.vb.1", t: "pick", title: "¿être o avoir?", how: "Cuidado con la edad, el hambre y el frío.", items: [
          { q: "J'___ vingt ans.", o: ["ai", "suis", "est"], a: ["ai"], r: ["gs:pr3.r3"] },
          { q: "Elle ___ mexicaine.", o: ["est", "a"], a: ["est"], r: ["gs:pr3.r1"] },
          { q: "Tu ___ faim ?", o: ["as", "es"], a: ["as"], r: ["gs:pr3.r3"] },
          { q: "Nous ___ fatigués.", o: ["sommes", "avons"], a: ["sommes"], r: ["gs:pr3.r1"] },
          { q: "Il ___ froid : il met un pull.", o: ["a", "est"], a: ["a"], r: ["gs:pr3.r3"] },
          { q: "Vous ___ soif ?", o: ["avez", "êtes"], a: ["avez"], r: ["gs:pr3.r3"] },
          { q: "Ils ___ deux enfants.", o: ["ont", "sont"], a: ["ont"], r: ["gs:pr3.r2"] },
          { q: "Ma grand-mère ___ quatre-vingts ans.", o: ["a", "est"], a: ["a"], r: ["gs:pr3.r3"] },
          { q: "Les magasins ___ fermés.", o: ["sont", "ont"], a: ["sont"], r: ["gs:pr3.r1"] },
          { q: "J'___ peur des chiens.", o: ["ai", "suis", "a"], a: ["ai"], r: ["gs:pr3.r3"] },
        ] },
        // ── 9.69: the verb in a sentence ──
        { id: "f9.69", ex: "9.69", t: "type", title: "El verbo en la oración", how: "Escribe la forma del verbo entre paréntesis.", items: [
          { q: "Je ___ fatigué. (être)", a: ["suis"], r: ["gs:pr3.r1"], vf: [["être", "pr", "je"]] },
          { q: "Nous ___ une petite maison. (avoir)", a: ["avons"], r: ["gs:pr3.r2"], vf: [["avoir", "pr", "nous"]] },
          { q: "Tu ___ à Paris ? (habiter)", a: ["habites"], r: ["gs:pr1.r2"], vf: [["habiter", "pr", "tu"]] },
          { q: "Elles ___ beaucoup. (travailler)", a: ["travaillent"], r: ["gs:pr1.r2"], vf: [["travailler", "pr", "elles"]] },
          { q: "Mes amis ___ soif. (avoir)", a: ["ont"], r: ["gs:pr3.r3"], vf: [["avoir", "pr", "ils"]] },
          { q: "Je ___ au travail à pied. (aller)", a: ["vais"], r: ["gs:pr4.r1"], vf: [["aller", "pr", "je"]] },
          { q: "Il ___ du sport le samedi. (faire)", a: ["fait"], r: ["gs:pr4.r2"], vf: [["faire", "pr", "il"]] },
          { q: "Vous ___ le bus ? (prendre)", a: ["prenez"], r: ["gs:pr4.r3"], vf: [["prendre", "pr", "vous"]] },
          { q: "Ils ___ du Mexique. (venir)", a: ["viennent"], r: ["gs:pr4.r3"], vf: [["venir", "pr", "ils"]] },
          { q: "Nous ___ à huit heures. (commencer)", a: ["commençons"], r: ["gs:pr2.r1"], vf: [["commencer", "pr", "nous"]] },
          { q: "Elle s'___ Ana. (appeler)", a: ["appelle"], r: ["gs:pr2.r2"], vf: [["appeler", "pr", "il"]] },
          { q: "Je ___ un café. (vouloir)", a: ["veux"], r: ["gs:pr7.r1"], vf: [["vouloir", "pr", "je"]] },
          { q: "Vous ___ parler plus lentement ? (pouvoir)", a: ["pouvez"], r: ["gs:pr7.r2"], vf: [["pouvoir", "pr", "vous"]] },
          { q: "On ___ partir. (devoir)", a: ["doit"], r: ["gs:pr7.r1"], vf: [["devoir", "pr", "il"]] },
        ] },
        { id: "fx.etr.1", t: "pick", title: "¿Cuál está bien?", how: "Solo una de estas oraciones es posible.", items: [
          { q: "Ellos tienen hambre.", o: ["Ils ont faim.", "Ils sont faim.", "Ils avons faim."], a: ["Ils ont faim."], r: ["gs:pr3.r3"] },
          { q: "Estamos en la casa.", o: ["Nous sommes à la maison.", "Nous avons à la maison.", "Nous êtes à la maison."], a: ["Nous sommes à la maison."], r: ["gs:pr3.r1"] },
          { q: "Usted habla muy bien.", o: ["Vous parlez très bien.", "Vous parle très bien.", "Vous parles très bien."], a: ["Vous parlez très bien."], r: ["gs:pr1.r2"] },
          { q: "Ellas trabajan aquí.", o: ["Elles travaillent ici.", "Elles travaille ici.", "Elles travaillez ici."], a: ["Elles travaillent ici."], r: ["gs:pr1.r2"] },
          { q: "Compramos el pan.", o: ["Nous achetons le pain.", "Nous achète le pain.", "Nous achetez le pain."], a: ["Nous achetons le pain."], r: ["gs:pr2.r2"] },
          { q: "Ellos van al cine.", o: ["Ils vont au cinéma.", "Ils ont au cinéma.", "Ils va au cinéma."], a: ["Ils vont au cinéma."], r: ["gs:pr4.r1"] },
          { q: "Quiero dormir.", o: ["Je veux dormir.", "Je veut dormir.", "Je veux de dormir."], a: ["Je veux dormir."], r: ["gs:pr7.r1", "gs:pr7.r3"] },
          { q: "¿Qué hacen ustedes?", o: ["Vous faites quoi ?", "Vous faisez quoi ?", "Vous font quoi ?"], a: ["Vous faites quoi ?"], r: ["gs:pr4.r2"] },
          { q: "Ella toma el tren.", o: ["Elle prend le train.", "Elle prends le train.", "Elle prendre le train."], a: ["Elle prend le train."], r: ["gs:pr4.r3"] },
          { q: "¿Puedes venir?", o: ["Tu peux venir ?", "Tu peut venir ?", "Tu pouvoir venir ?"], a: ["Tu peux venir ?"], r: ["gs:pr7.r1"] },
        ] },
        // ── 9.70: another person ──
        { id: "f9.70", ex: "9.70", t: "transform", title: "Cambia la persona", how: "Di lo mismo con el sujeto del paréntesis. El verbo cambia con él.", place: false, items: [
          { q: "J'ai faim. (nous)", a: ["Nous avons faim."], r: ["gs:pr3.r2"], vf: [["avoir", "pr", "nous"]] },
          { q: "Il est en retard. (vous)", a: ["Vous êtes en retard."], r: ["gs:pr3.r1"], vf: [["être", "pr", "vous"]] },
          { q: "Je vais au marché. (ils)", a: ["Ils vont au marché."], r: ["gs:pr4.r1"], vf: [["aller", "pr", "ils"]] },
          { q: "Tu fais la cuisine ? (vous)", a: ["Vous faites la cuisine ?"], r: ["gs:pr4.r2"], vf: [["faire", "pr", "vous"]] },
          { q: "Nous habitons ici. (je)", a: ["J'habite ici."], r: ["gs:pr1.r2"], vf: [["habiter", "pr", "je"]] },
          { q: "Tu manges à midi. (nous)", a: ["Nous mangeons à midi."], r: ["gs:pr2.r1"], vf: [["manger", "pr", "nous"]] },
          { q: "Je prends le métro. (elles)", a: ["Elles prennent le métro."], r: ["gs:pr4.r3"], vf: [["prendre", "pr", "elles"]] },
          { q: "Nous achetons une voiture. (elle)", a: ["Elle achète une voiture."], r: ["gs:pr2.r2"], vf: [["acheter", "pr", "elle"]] },
          { q: "Je veux partir. (ils)", a: ["Ils veulent partir."], r: ["gs:pr7.r2"], vf: [["vouloir", "pr", "ils"]] },
          { q: "Tu peux entrer. (vous)", a: ["Vous pouvez entrer."], r: ["gs:pr7.r2"], vf: [["pouvoir", "pr", "vous"]] },
          { q: "On doit travailler. (je)", a: ["Je dois travailler."], r: ["gs:pr7.r1"], vf: [["devoir", "pr", "je"]] },
          { q: "Je viens demain. (il)", a: ["Il vient demain."], r: ["gs:pr4.r3"], vf: [["venir", "pr", "il"]] },
        ] },
        // ── 9.71: production — answer ──
        { id: "f9.71", ex: "9.71", t: "answer", end: true, title: "Contesta", how: "Oración completa, con las palabras del paréntesis.", items: [
          { q: "Tu as quel âge ? (vingt-cinq ans)", a: ["J'ai vingt-cinq ans."], r: ["gs:pr3.r3"], vf: [["avoir", "pr", "je"]] },
          { q: "Tu es où ? (à la maison)", a: ["Je suis à la maison."], also: ["Je suis chez moi."], r: ["gs:pr3.r1"], vf: [["être", "pr", "je"]] },
          { q: "Vous avez faim ? (oui, nous)", a: ["Oui, nous avons faim.", "Oui, on a faim."], also: ["Oui, nous avons très faim.", "Oui, on a très faim."], r: ["gs:pr3.r3", "gs:pr3.r2"] },
          { q: "Où habitent tes parents ? (à Puebla)", a: ["Ils habitent à Puebla.", "Mes parents habitent à Puebla."], also: ["Ils vivent à Puebla."], r: ["gs:pr1.r2"], vf: [["habiter", "pr", "ils"]] },
          { q: "Tu vas où ? (au travail)", a: ["Je vais au travail."], r: ["gs:pr4.r1"], vf: [["aller", "pr", "je"]] },
          { q: "Vous faites quoi ? (la cuisine, nous)", a: ["Nous faisons la cuisine.", "On fait la cuisine."], r: ["gs:pr4.r2"] },
          { q: "Ils viennent quand ? (demain)", a: ["Ils viennent demain."], also: ["Ils arrivent demain."], r: ["gs:pr4.r3"], vf: [["venir", "pr", "ils"]] },
          { q: "Elle travaille où ? (dans un hôtel)", a: ["Elle travaille dans un hôtel."], r: ["gs:pr1.r2"], vf: [["travailler", "pr", "elle"]] },
          { q: "Tu prends le bus ou le métro ? (le métro)", a: ["Je prends le métro."], r: ["gs:pr4.r3"], vf: [["prendre", "pr", "je"]] },
          { q: "Tu veux un café ? (oui)", a: ["Oui, je veux un café.", "Oui, je veux bien.", "Oui, je voudrais un café."], also: ["Oui, je veux bien un café.", "Oui, merci."], r: ["gs:pr7.r1"] },
        ] },
        // ── 9.72: production — from Spanish ──
        { id: "f9.72", ex: "9.72", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. El sujeto siempre se dice: *vivo* → **j'habite**.", items: [
          { q: "Estoy cansado.", a: ["Je suis fatigué.", "Je suis fatiguée."], r: ["gs:pr3.r1"], vf: [["être", "pr", "je"]] },
          { q: "Tenemos dos hijos.", a: ["Nous avons deux enfants.", "On a deux enfants."], r: ["gs:pr3.r2"] },
          { q: "Tienes sueño.", a: ["Tu as sommeil."], also: ["Vous avez sommeil."], r: ["gs:pr3.r3"] },
          { q: "Vivo aquí.", a: ["J'habite ici.", "Je vis ici."], r: ["gs:pr1.r2"] },
          { q: "Ellos hablan español.", a: ["Ils parlent espagnol."], r: ["gs:pr1.r2"], vf: [["parler", "pr", "ils"]] },
          { q: "¿Vienes?", a: ["Tu viens ?", "Est-ce que tu viens ?"], also: ["Vous venez ?"], r: ["gs:pr4.r3"] },
          { q: "Voy al trabajo.", a: ["Je vais au travail."], also: ["Je vais travailler.", "Je vais au boulot."], r: ["gs:pr4.r1"], vf: [["aller", "pr", "je"]] },
          { q: "Queremos comer.", a: ["Nous voulons manger.", "On veut manger."], r: ["gs:pr7.r2"] },
          { q: "Debo trabajar.", a: ["Je dois travailler."], also: ["Il faut que je travaille.", "Je dois bosser."], r: ["gs:pr7.r1"], vf: [["devoir", "pr", "je"]] },
          { q: "Ella toma el metro.", a: ["Elle prend le métro."], r: ["gs:pr4.r3"], vf: [["prendre", "pr", "elle"]] },
          { q: "Ustedes hacen mucho ruido.", a: ["Vous faites beaucoup de bruit."], r: ["gs:pr4.r2"], vf: [["faire", "pr", "vous"]] },
          { q: "¿Puedes esperar?", a: ["Tu peux attendre ?", "Est-ce que tu peux attendre ?"], also: ["Vous pouvez attendre ?"], r: ["gs:pr7.r1"] },
        ] },
        // ── 9.73: production — write your own ──
        { id: "f9.73", ex: "9.73", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Preséntate: quién eres, cuántos años tienes, dónde vives.", model: ["Je suis Ana. J'ai trente ans et j'habite à Lyon."], check: ["je suis", "j'ai … ans", "j'habite"], r: ["gs:pr3.r1", "gs:pr3.r3"] },
          { q: "¿Cómo te sientes ahora? Dos cosas.", model: ["Je suis content, mais j'ai sommeil."], check: ["cansado, contento → être", "hambre, sueño, frío → avoir"], r: ["gs:pr3.r3"] },
          { q: "Una persona de tu familia: dónde vive y en qué trabaja.", model: ["Mon frère habite à Puebla. Il travaille dans une banque."], check: ["il o elle + -e"], r: ["gs:pr1.r2"] },
          { q: "¿A dónde vas hoy, y cómo?", model: ["Je vais au travail. Je prends le bus."], check: ["je vais", "je prends"], r: ["gs:pr4.r1", "gs:pr4.r3"] },
          { q: "¿Qué quieres hacer hoy? ¿Qué debes hacer?", model: ["Je veux regarder un film, mais je dois travailler."], check: ["je veux, je dois + infinitivo"], r: ["gs:pr7.r1", "gs:pr7.r3"] },
          { q: "Tú y tus amigos: dos cosas que hacen juntos. Usa **nous**.", model: ["Nous mangeons ensemble et nous jouons au foot."], check: ["nous + -ons", "nous mangeons"], r: ["gs:pr2.r1"] },
          { q: "Dos amigos tuyos: qué hacen y qué tienen. Usa **ils** o **elles**.", model: ["Ils travaillent beaucoup et ils ont trois chats."], check: ["ils + -ent (mudo)", "ils ont ≠ ils sont"], r: ["gs:pr3.r2", "gs:pr1.r2"] },
          { q: "Pregúntales a unos vecinos dos cosas. Usa **vous**.", model: ["Vous êtes français ? Vous avez des enfants ?"], check: ["vous êtes, vous avez, vous faites"], r: ["gs:pr3.r1", "gs:pr3.r2"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.69": "f9.69", "9.70": "f9.70", "9.71": "f9.71", "9.72": "f9.72", "9.73": "f9.73" });
