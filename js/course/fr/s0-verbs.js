// ── COURSE PACK (FRANÇAIS) · Stage 0 · los verbos del A1 ──
// No sheets here: the lesson's sheets live in the verb track (pr1–pr7, fp1, fp2,
// ip1, ip2, pc1). These are its drills: the tables made by the verb engine
// (gen), then our own sentences, their forms checked by the engine (vf). Their
// rules are the verb sheets' points ("gs:pr1.r2"): a miss names the sheet's
// rule; the verb track keeps its own reviews. The inventory's 9.1–9.4.
cxPack({
  id: "fr-s0-verbs",
  sections: {
    "s0.verbs": {
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^(suis|es|est|sommes|etes|sont)$", to: "^(ai|as|a|avons|avez|ont)$", rule: "gs:pr3.r3", msg: "La edad, el hambre, el frío… van con **avoir** (tener), no con être: **{right}**." },
        { t: "extra", count: true, tok: "^a$", rule: "gs:fp1.r2", msg: "Entre *aller* y el infinitivo no va nada: je vais **manger**, sin *à*." },
        { t: "missing", tok: "^(de|d')$", rule: "gs:fp2.r1", msg: "*Acabar de* es **venir de** + infinitivo: falta **de**." },
      ],
      drills: [
        // ── the tables, made by the verb engine ──
        { id: "fv.er", t: "type", title: "Verbos en -er", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["parler", "habiter", "travailler", "aimer", "chercher", "regarder", "écouter", "demander", "donner", "étudier"], tense: "pr" }, r: ["gs:pr1.r2"], n: 10 },
        { id: "fv.orth", t: "type", title: "-er con cambio: mangeons, achète", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["manger", "commencer", "acheter", "appeler", "préférer", "espérer", "payer", "nettoyer"], tense: "pr" }, r: ["gs:pr2.r1", "gs:pr2.r2"], n: 10 },
        { id: "fv.etre", t: "type", title: "être y avoir", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["être", "avoir"], tense: "pr" }, r: ["gs:pr3.r1", "gs:pr3.r2"], n: 12 },
        { id: "fv.aller", t: "type", title: "aller, faire, venir, prendre", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["aller", "faire", "venir", "prendre", "apprendre", "comprendre"], tense: "pr" }, r: ["gs:pr4.r1", "gs:pr4.r2", "gs:pr4.r3"], n: 10 },
        { id: "fv.ir", t: "type", title: "Verbos en -ir", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["finir", "choisir", "partir", "dormir", "sortir", "ouvrir"], tense: "pr" }, r: ["gs:pr5.r1", "gs:pr5.r2"], n: 10 },
        { id: "fv.re", t: "type", title: "Verbos en -re", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["vendre", "attendre", "répondre", "entendre", "perdre", "descendre"], tense: "pr" }, r: ["gs:pr6.r2"], n: 10 },
        { id: "fv.mod", t: "type", title: "pouvoir, vouloir, devoir, savoir", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["pouvoir", "vouloir", "devoir", "savoir"], tense: "pr" }, r: ["gs:pr7.r1", "gs:pr7.r2"], n: 12 },
        { id: "fv.ip", t: "type", title: "Órdenes: tu, nous, vous", how: "Escribe la orden, sin pronombre.", gen: { kind: "conj", verbs: ["parler", "regarder", "écouter", "finir", "attendre", "prendre", "venir", "faire", "aller"], tense: "ip" }, r: ["gs:ip1.r1", "gs:ip1.r2"], n: 10 },
        { id: "fv.pc", t: "type", title: "avoir + participio", how: "Escribe la forma del verbo.", gen: { kind: "conj", verbs: ["parler", "manger", "travailler", "finir", "choisir", "vendre", "attendre"], tense: "pc" }, r: ["gs:pc1.r1", "gs:pc1.r2"], n: 10 },
        // ── 9.1: the present in a sentence ──
        { id: "f9.1", ex: "9.1", t: "type", title: "El presente en la oración", how: "Escribe la forma del verbo entre paréntesis.", items: [
          { q: "Tu ___ où ? (habiter)", a: ["habites"], r: ["gs:pr1.r2"], vf: [["habiter", "pr", "tu"]] },
          { q: "Nous ___ à midi. (manger)", a: ["mangeons"], r: ["gs:pr2.r1"], vf: [["manger", "pr", "nous"]] },
          { q: "Elle ___ du pain. (acheter)", a: ["achète"], r: ["gs:pr2.r2"], vf: [["acheter", "pr", "il"]] },
          { q: "Vous ___ mexicains ? (être)", a: ["êtes"], r: ["gs:pr3.r1"], vf: [["être", "pr", "vous"]] },
          { q: "Mes parents ___ au marché. (aller)", a: ["vont"], r: ["gs:pr4.r1"], vf: [["aller", "pr", "ils"]] },
          { q: "Qu'est-ce que vous ___ ? (faire)", a: ["faites"], r: ["gs:pr4.r2"], vf: [["faire", "pr", "vous"]] },
          { q: "Ils ___ le bus. (prendre)", a: ["prennent"], r: ["gs:pr4.r3"], vf: [["prendre", "pr", "ils"]] },
          { q: "Le train ___ à huit heures. (partir)", a: ["part"], r: ["gs:pr5.r2"], vf: [["partir", "pr", "il"]] },
          { q: "Nous ___ le travail à six heures. (finir)", a: ["finissons"], r: ["gs:pr5.r1"], vf: [["finir", "pr", "nous"]] },
          { q: "J'___ le bus. (attendre)", a: ["attends"], r: ["gs:pr6.r2"], vf: [["attendre", "pr", "je"]] },
          { q: "Tu ___ venir ce soir ? (pouvoir)", a: ["peux"], r: ["gs:pr7.r1"], vf: [["pouvoir", "pr", "tu"]] },
          { q: "Les enfants ___ jouer. (vouloir)", a: ["veulent"], r: ["gs:pr7.r2"], vf: [["vouloir", "pr", "ils"]] },
        ] },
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
        // ── 9.2: present → near future ──
        { id: "f9.2", ex: "9.2", t: "transform", title: "Del presente al futuro", how: "Ponlo en futur proche: **aller** + infinitivo.", place: false, items: [
          { q: "Je mange une pomme.", a: ["Je vais manger une pomme."], r: ["gs:fp1.r1"], vf: [["manger", "fp", "je"]] },
          { q: "Nous prenons le train.", a: ["Nous allons prendre le train."], r: ["gs:fp1.r1"], vf: [["prendre", "fp", "nous"]] },
          { q: "Tu fais les courses ?", a: ["Tu vas faire les courses ?"], r: ["gs:fp1.r1"], vf: [["faire", "fp", "tu"]] },
          { q: "Elle appelle sa mère.", a: ["Elle va appeler sa mère."], r: ["gs:fp1.r1"], vf: [["appeler", "fp", "il"]] },
          { q: "Il pleut.", a: ["Il va pleuvoir."], r: ["gs:fp1.r1"] },
          { q: "Ils partent demain.", a: ["Ils vont partir demain."], r: ["gs:fp1.r1"], vf: [["partir", "fp", "ils"]] },
          { q: "Je ne travaille pas samedi.", a: ["Je ne vais pas travailler samedi."], r: ["gs:fp1.r4"], vf: [["travailler", "fp", "je"]] },
          { q: "Je me couche tôt.", a: ["Je vais me coucher tôt."], r: ["gs:fp1.r3"], vf: [["se coucher", "fp", "je"]] },
          { q: "Vous êtes en retard.", a: ["Vous allez être en retard."], r: ["gs:fp1.r1"], vf: [["être", "fp", "vous"]] },
          { q: "On achète une voiture.", a: ["On va acheter une voiture."], r: ["gs:fp1.r1"], vf: [["acheter", "fp", "il"]] },
        ] },
        // ── venir de + infinitive ──
        { id: "fx.vb.2", t: "type", title: "Acabo de…", how: "Escribe lo que falta: **venir de** + infinitivo.", items: [
          { q: "Je ___ de manger. (venir)", a: ["viens"], r: ["gs:fp2.r1"], vf: [["venir", "pr", "je"]] },
          { q: "Le train ___ de partir. (venir)", a: ["vient"], r: ["gs:fp2.r1"], vf: [["venir", "pr", "il"]] },
          { q: "Nous venons ___ arriver.", a: ["d'"], r: ["gs:fp2.r2"] },
          { q: "Ils ___ de téléphoner. (venir)", a: ["viennent"], r: ["gs:fp2.r1"], vf: [["venir", "pr", "ils"]] },
          { q: "Tu viens ___ finir ?", a: ["de"], r: ["gs:fp2.r1"] },
          { q: "Elle vient ___ acheter une maison.", a: ["d'"], r: ["gs:fp2.r2"] },
          { q: "Vous ___ de rentrer ? (venir)", a: ["venez"], r: ["gs:fp2.r1"], vf: [["venir", "pr", "vous"]] },
          { q: "On vient ___ voir Paul.", a: ["de"], r: ["gs:fp2.r1"] },
        ] },
        // ── the imperative ──
        { id: "fx.vb.3", t: "transform", title: "Da la orden", how: "De la oración a la orden: quita el sujeto.", place: false, d: ["tu", "vous"], items: [
          { q: "Tu parles lentement.", a: ["Parle lentement !"], r: ["gs:ip1.r2"], vf: [["parler", "ip", "tu"]] },
          { q: "Vous attendez ici.", a: ["Attendez ici !"], r: ["gs:ip1.r1"], vf: [["attendre", "ip", "vous"]] },
          { q: "Tu finis ta soupe.", a: ["Finis ta soupe !"], r: ["gs:ip1.r1"], vf: [["finir", "ip", "tu"]] },
          { q: "Nous partons maintenant.", a: ["Partons maintenant !"], r: ["gs:ip1.r3"], vf: [["partir", "ip", "nous"]] },
          { q: "Tu regardes la photo.", a: ["Regarde la photo !"], r: ["gs:ip1.r2"], vf: [["regarder", "ip", "tu"]] },
          { q: "Vous prenez le métro.", a: ["Prenez le métro !"], r: ["gs:ip1.r1"], vf: [["prendre", "ip", "vous"]] },
          { q: "Tu ne fumes pas ici.", a: ["Ne fume pas ici !"], r: ["gs:ip1.r4"], vf: [["fumer", "ip", "tu"]] },
          { q: "Tu es gentil.", a: ["Sois gentil !"], r: ["gs:ip2.r1"], vf: [["être", "ip", "tu"]] },
          { q: "Vous n'avez pas peur.", a: ["N'ayez pas peur !"], r: ["gs:ip2.r2"], vf: [["avoir", "ip", "vous"]] },
          { q: "Tu vas à l'école.", a: ["Va à l'école !"], r: ["gs:ip1.r2"], vf: [["aller", "ip", "tu"]] },
        ] },
        // ── the passé composé's structure ──
        { id: "fx.vb.4", t: "type", title: "Lo que hiciste ayer", how: "Escribe el participio, o **avoir** en presente.", items: [
          { q: "Hier, j'ai ___ avec Ana. (parler)", a: ["parlé"], r: ["gs:pc1.r2"] },
          { q: "Nous ___ mangé au restaurant. (avoir)", a: ["avons"], r: ["gs:pc1.r1"] },
          { q: "Elle a ___ ses devoirs. (finir)", a: ["fini"], r: ["gs:pc1.r2"] },
          { q: "Ils ont ___ leur maison. (vendre)", a: ["vendu"], r: ["gs:pc1.r2"] },
          { q: "Tu ___ travaillé samedi ? (avoir)", a: ["as"], r: ["gs:pc1.r1"] },
          { q: "J'ai ___ le bus une heure. (attendre)", a: ["attendu"], r: ["gs:pc1.r2"] },
          { q: "On a ___ un film. (regarder)", a: ["regardé"], r: ["gs:pc1.r2"] },
          { q: "Vous ___ choisi ? (avoir)", a: ["avez"], r: ["gs:pc1.r1"] },
        ] },
        // ── correct the mistake ──
        { id: "fx.vb.5", t: "transform", title: "Corrige el error", how: "Escribe la oración bien.", place: false, fix: true, items: [
          { q: "Je suis vingt ans.", a: ["J'ai vingt ans."], r: ["gs:pr3.r3"], vf: [["avoir", "pr", "je"]] },
          { q: "Je vais à manger.", a: ["Je vais manger."], r: ["gs:fp1.r2"], vf: [["manger", "fp", "je"]] },
          { q: "Elle est faim.", a: ["Elle a faim."], r: ["gs:pr3.r3"], vf: [["avoir", "pr", "il"]] },
          { q: "Ils parle français.", a: ["Ils parlent français.", "Il parle français."], r: ["gs:pr1.r2"] },
          { q: "Nous mangons à midi.", a: ["Nous mangeons à midi."], r: ["gs:pr2.r1"], vf: [["manger", "pr", "nous"]] },
          { q: "Tu veux à sortir ?", a: ["Tu veux sortir ?"], r: ["gs:pr7.r3"], vf: [["vouloir", "pr", "tu"]] },
          { q: "Je viens manger. (acabo de comer)", a: ["Je viens de manger."], r: ["gs:fp2.r1"], vf: [["venir", "pr", "je"]] },
          { q: "Vous faisez quoi ?", a: ["Vous faites quoi ?"], r: ["gs:pr4.r2"], vf: [["faire", "pr", "vous"]] },
          { q: "Je ne vais travailler pas.", a: ["Je ne vais pas travailler."], r: ["gs:fp1.r4"], vf: [["travailler", "fp", "je"]] },
          { q: "Écoutes la question !", a: ["Écoute la question !", "Écoutez la question !"], r: ["gs:ip1.r2"] },
        ] },
        // ── 9.3: production — from Spanish ──
        { id: "f9.3", ex: "9.3", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. Los verbos, uno por uno.", items: [
          { q: "Tengo treinta años.", a: ["J'ai trente ans."], r: ["gs:pr3.r3"], vf: [["avoir", "pr", "je"]] },
          { q: "¿Tienes hambre?", a: ["Tu as faim ?"], r: ["gs:pr3.r3"], vf: [["avoir", "pr", "tu"]] },
          { q: "Voy a trabajar mañana.", a: ["Je vais travailler demain."], r: ["gs:fp1.r1"], vf: [["travailler", "fp", "je"]] },
          { q: "Acabo de comer.", a: ["Je viens de manger.", "Je viens de déjeuner.", "Je viens juste de manger."], r: ["gs:fp2.r1"], vf: [["venir", "pr", "je"]] },
          { q: "Hacemos el súper el sábado.", a: ["On fait les courses samedi.", "On fait les courses le samedi.", "Nous faisons les courses samedi.", "Nous faisons les courses le samedi."], also: ["On va faire les courses samedi.", "On fait nos courses samedi."], r: ["gs:pr4.r2"] },
          { q: "Mis amigos vienen hoy en la noche.", a: ["Mes amis viennent ce soir.", "Ce soir, mes amis viennent.", "Mes copains viennent ce soir."], also: ["Mes amis vont venir ce soir.", "Ce soir, mes copains viennent."], r: ["gs:pr4.r3"], vf: [["venir", "pr", "ils"]] },
          { q: "¡Espera! (a un amigo)", a: ["Attends !"], also: ["Attends-moi !", "Attends un peu !"], r: ["gs:ip1.r1"], vf: [["attendre", "ip", "tu"]] },
          { q: "Comí pan.", a: ["J'ai mangé du pain."], r: ["gs:pc1.r1"], vf: [["manger", "pc", "je"]] },
          { q: "¿Puede usted repetir?", a: ["Vous pouvez répéter ?", "Pourriez-vous répéter ?", "Vous pouvez répéter, s'il vous plaît ?", "Pouvez-vous répéter, s'il vous plaît ?"], also: ["Vous pouvez répéter ça ?", "Pouvez-vous le répéter ?"], r: ["gs:pr7.r3"] },
          { q: "No voy a salir.", a: ["Je ne vais pas sortir."], r: ["gs:fp1.r4"], vf: [["sortir", "fp", "je"]] },
        ] },
        // ── 9.4: production — write your own ──
        { id: "f9.4", ex: "9.4", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Tu día normal: tres cosas que haces.", model: ["Je travaille le matin, je mange à midi et je fais du sport le soir."], check: ["je + -e en los verbos en -er", "je fais, je prends…"], r: ["gs:pr1.r2"] },
          { q: "¿Qué vas a hacer el fin de semana?", model: ["Samedi, je vais dormir et dimanche, je vais voir mes amis."], check: ["aller + infinitivo, sin à"], r: ["gs:fp1.r1"] },
          { q: "¿Qué acabas de hacer?", model: ["Je viens de prendre un café."], check: ["venir de + infinitivo"], r: ["gs:fp2.r1"] },
          { q: "Tres consejos a un amigo que llega a Francia.", model: ["Parle français ! Goûte les fromages ! N'aie pas peur !"], check: ["tu sin -s en los verbos en -er", "sin sujeto"], r: ["gs:ip1.r2"] },
          { q: "Tu edad, y cómo te sientes ahora: hambre, sed, frío, sueño.", model: ["J'ai trente ans et j'ai très faim."], check: ["avoir … ans", "avoir faim, soif, froid, sommeil"], r: ["gs:pr3.r3"] },
          { q: "¿Qué hiciste ayer? Dos oraciones.", model: ["Hier, j'ai travaillé et j'ai regardé un film."], check: ["avoir + participio"], r: ["gs:pc1.r1"] },
          { q: "¿Qué quieres hacer este año? ¿Qué debes hacer?", model: ["Je veux voyager et je dois apprendre le français."], check: ["querer / deber + infinitivo, sin preposición"], r: ["gs:pr7.r3"] },
          { q: "¿Qué hacen tus amigos cuando salen?", model: ["Ils vont au restaurant, ils boivent un verre et ils dansent."], check: ["ils + -ent (mudo)", "ils vont, ils prennent"], r: ["gs:pr1.r2"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({
  "9.1": "f9.1", "9.2": "f9.2", "9.3": "f9.3", "9.4": "f9.4",
});
