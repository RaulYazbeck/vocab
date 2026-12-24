// ── COURSE PACK (FRANÇAIS) · Stage 1 · El passé composé completo ──
// No sheets here: they live in the verb track (pc2 irregular participles, pc3
// être and its agreement, pr8 pronominal verbs, pc4 in the passé composé, ip3
// in commands). These are their drills: tables made by the engine (gen), then
// our own sentences, their forms checked by it (vf). Rules: the sheets' points
// ("gs:pc3.r2"). The inventory's 9.5–9.8.
cxPack({
  id: "fr-s1-passe",
  sections: {
    "s1.pc": {
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^ete$", to: "^allee?s?$", rule: "", msg: "*J'ai été au cinéma* se oye mucho; aquí practicas **aller**: je suis **{right}**.", hard: true },
        { t: "swap", from: "^regarde$", to: "^vu$", rule: "", msg: "*Regarder* también sirve para la tele; una película la *ves* con **voir**: **vu**.", hard: true },
        { t: "swap", from: "^(ai|as|a|avons|avez|ont)$", to: "^(suis|es|est|sommes|etes|sont)$", rule: "", msg: "Este verbo va con **être**: **{right}**, no {typed}. (Van con él algunos verbos de movimiento, los de cambio de estado y todos los pronominales.)", hard: true },
        { t: "swap", from: "^(suis|es|est|sommes|etes|sont)$", to: "^(ai|as|a|avons|avez|ont)$", rule: "gs:pc3.r3", msg: "Este verbo va con **avoir**: **{right}**, no {typed}.", hard: true },
        { t: "missing", whole: true, tok: "^(me|m'|te|t'|se|s')$", rule: "", msg: "Falta el pronombre del verbo pronominal (me, te, se…): va antes del verbo, o antes de être." },
        { t: "grow", add: "e|s|es", tok: "^(all|venu|revenu|devenu|arriv|parti|sorti|rest|tomb|n|entr|rentr|mont|retourn|descendu|lev|couch|reveill|habill|repos|amus|promen|depech|douch)e?e?s?$", rule: "gs:pc3.r2", msg: "Con **être** el participio concuerda con el sujeto: **{right}** (+e femenino, +s plural).", hard: true },
        { t: "swap", from: "^\\w+(e|i|u)s$", to: "^\\w+(e|i|u)es$", rule: "gs:pc3.r2", msg: "Son todas mujeres (o cosas femeninas): **{right}**, con -es.", hard: true },
        { t: "swap", from: "^te$", to: "^toi$", rule: "gs:ip3.r2", msg: "Después del verbo, *te* se vuelve **toi**." },
        { t: "swap", from: "^toi$", to: "^(te|t')$", rule: "gs:ip3.r3", msg: "En una orden negativa el pronombre vuelve adelante: **{right}**." },
        { t: "pos", tok: "^(ne|n')$", rule: "", msg: "**ne** va antes del pronombre y del auxiliar: aquí, {where}." },
        { t: "pos", tok: "^pas$", rule: "", msg: "**pas** va justo después del auxiliar: aquí, {where}." },
        { t: "swap", same: true, from: "^\\w+[eiu]$", to: "^(pris|mis|dit|fait|ecrit|ouvert|vu|lu|bu|eu|pu|du|voulu|ete)$", rule: "", msg: "Participio irregular: **{right}**, no {typed}.", hard: true },
      ],
      drills: [
        // ── the tables, made by the verb engine ──
        { id: "fv.pc2", t: "type", title: "Participios irregulares", how: "Escribe la forma del verbo en passé composé.", gen: { kind: "conj", verbs: ["prendre", "faire", "voir", "mettre", "dire", "écrire", "boire", "lire", "avoir", "être", "pouvoir", "vouloir", "devoir", "ouvrir"], tense: "pc" }, r: ["gs:pc2.r1", "gs:pc2.r2", "gs:pc2.r3"], n: 12 },
        { id: "fv.pc3", t: "type", title: "Con être", how: "Escribe la forma del verbo en passé composé.", gen: { kind: "conj", verbs: ["aller", "venir", "arriver", "partir", "entrer", "sortir", "rester", "tomber", "naître", "rentrer"], tense: "pc", persons: ["je", "tu", "il", "elle", "nous", "ils", "elles"] }, r: ["gs:pc3.r1", "gs:pc3.r2"], n: 12 },
        { id: "fv.pr8", t: "type", title: "Pronominales en presente", how: "Escribe el pronombre y el verbo.", gen: { kind: "conj", verbs: ["se lever", "se coucher", "s'appeler", "se doucher", "s'habiller", "se reposer"], tense: "pr" }, r: ["gs:pr8.r1", "gs:pr8.r2"], n: 10 },
        { id: "fv.pc4", t: "type", title: "Pronominales en passé composé", how: "Escribe la forma completa.", gen: { kind: "conj", verbs: ["se lever", "se coucher", "se doucher", "s'habiller", "se reposer", "se dépêcher"], tense: "pc" }, r: ["gs:pc4.r1", "gs:pc4.r2"], n: 10 },
        // ── être or avoir ──
        { id: "fx.pc.1", t: "pick", title: "¿être o avoir?", how: "En español siempre es *haber*; en francés depende del verbo.", items: [
          { q: "Je ___ allé au marché.", o: ["suis", "ai"], a: ["suis"], r: ["gs:pc3.r1"] },
          { q: "Nous ___ mangé au restaurant.", o: ["avons", "sommes"], a: ["avons"], r: ["gs:pc3.r3"] },
          { q: "Elle ___ née à Puebla.", o: ["est", "a"], a: ["est"], r: ["gs:pc3.r1"] },
          { q: "Ils ___ voyagé en train.", o: ["ont", "sont"], a: ["ont"], r: ["gs:pc3.r3"] },
          { q: "Tu ___ tombé dans l'escalier ?", o: ["es", "as"], a: ["es"], r: ["gs:pc3.r1"] },
          { q: "On ___ marché deux heures.", o: ["a", "est"], a: ["a"], r: ["gs:pc3.r3"] },
          { q: "Mes amis ___ restés chez nous.", o: ["sont", "ont"], a: ["sont"], r: ["gs:pc3.r1"] },
          { q: "Je me ___ couché tard.", o: ["suis", "ai"], a: ["suis"], r: ["gs:pc4.r1"] },
          { q: "Il ___ été malade.", o: ["a", "est"], a: ["a"], r: ["gs:pc2.r3"] },
          { q: "Elles se ___ promenées au parc.", o: ["sont", "ont"], a: ["sont"], r: ["gs:pc4.r1"] },
        ] },
        // ── 9.5: the passé composé in a sentence ──
        { id: "f9.5", ex: "9.5", t: "type", title: "El passé composé en la oración", how: "Escribe el verbo entre paréntesis en passé composé: auxiliar y participio.", items: [
          { q: "Hier, elle ___ au cinéma. (aller)", a: ["est allée"], r: ["gs:pc3.r1", "gs:pc3.r2"], vf: [["aller", "pc", "elle"]] },
          { q: "Nous ___ le métro. (prendre)", a: ["avons pris"], r: ["gs:pc2.r2"], vf: [["prendre", "pc", "nous"]] },
          { q: "Mes parents ___ hier soir. (arriver)", a: ["sont arrivés"], r: ["gs:pc3.r1", "gs:pc3.r2"], vf: [["arriver", "pc", "ils"]] },
          { q: "Qu'est-ce que tu ___ samedi ? (faire)", a: ["as fait"], r: ["gs:pc2.r2"], vf: [["faire", "pc", "tu"]] },
          { q: "Elles ___ à huit heures. (partir)", a: ["sont parties"], r: ["gs:pc3.r2"], vf: [["partir", "pc", "elles"]] },
          { q: "Vous ___ ce film ? (voir)", a: ["avez vu"], r: ["gs:pc2.r1"], vf: [["voir", "pc", "vous"]] },
          { q: "Mon grand-père ___ à Mexico. (naître)", a: ["est né"], r: ["gs:pc3.r1"], vf: [["naître", "pc", "il"]] },
          { q: "Marie ___ à sept heures. (se lever)", a: ["s'est levée"], r: ["gs:pc4.r1", "gs:pc4.r2"], vf: [["se lever", "pc", "elle"]] },
          { q: "Ils ___ une lettre. (écrire)", a: ["ont écrit"], r: ["gs:pc2.r2"], vf: [["écrire", "pc", "ils"]] },
          { q: "Il ___ la fenêtre. (ouvrir)", a: ["a ouvert"], r: ["gs:pc2.r3"], vf: [["ouvrir", "pc", "il"]] },
          { q: "Les enfants ___ tard. (se coucher)", a: ["se sont couchés"], r: ["gs:pc4.r1", "gs:pc4.r2"], vf: [["se coucher", "pc", "ils"]] },
          { q: "Il ___ rester à la maison. (devoir)", a: ["a dû"], r: ["gs:pc2.r1"], vf: [["devoir", "pc", "il"]] },
        ] },
        // ── the agreement with être ──
        { id: "fx.pc.2", t: "type", title: "¿-e, -s, -es o nada?", how: "Escribe el participio completo: con être concuerda, con avoir no.", items: [
          { q: "Ma sœur est ___ hier. (venir)", a: ["venue"], r: ["gs:pc3.r2"] },
          { q: "Les trains sont ___ en retard. (arriver)", a: ["arrivés"], r: ["gs:pc3.r2"] },
          { q: "Ana et Marie sont ___ ensemble. (sortir)", a: ["sorties"], r: ["gs:pc3.r2"] },
          { q: "Elle a ___ un café. (boire)", a: ["bu"], r: ["gs:pc2.r1", "gs:pc3.r3"] },
          { q: "Paul est ___ chez lui. (rester)", a: ["resté"], r: ["gs:pc3.r2"] },
          { q: "La lettre est ___ ce matin. (arriver)", a: ["arrivée"], r: ["gs:pc3.r2"] },
          { q: "Elles ont ___ le journal. (lire)", a: ["lu"], r: ["gs:pc2.r1", "gs:pc3.r3"] },
          { q: "Ma grand-mère est ___ en 1940. (naître)", a: ["née"], r: ["gs:pc3.r2"] },
          { q: "Paul et Marie sont ___ dans le bus. (monter)", a: ["montés"], r: ["gs:pc3.r2"] },
          { q: "Chloé s'est ___ vite. (habiller)", a: ["habillée"], r: ["gs:pc4.r2"] },
        ] },
        // ── 9.6: present → passé composé ──
        { id: "f9.6", ex: "9.6", t: "transform", title: "Del presente al pasado", how: "Ponlo en passé composé.", place: false, d: ["a", "est", "ont", "sont"], items: [
          { q: "Elle va à la plage.", a: ["Elle est allée à la plage."], r: ["gs:pc3.r1", "gs:pc3.r2"], vf: [["aller", "pc", "elle"]] },
          { q: "Nous faisons les courses.", a: ["Nous avons fait les courses."], r: ["gs:pc2.r2"], vf: [["faire", "pc", "nous"]] },
          { q: "Ils partent en vacances.", a: ["Ils sont partis en vacances."], r: ["gs:pc3.r1", "gs:pc3.r2"], vf: [["partir", "pc", "ils"]] },
          { q: "Il met son manteau.", a: ["Il a mis son manteau."], r: ["gs:pc2.r2"], vf: [["mettre", "pc", "il"]] },
          { q: "Tu lis ce livre ?", a: ["Tu as lu ce livre ?"], r: ["gs:pc2.r1"], vf: [["lire", "pc", "tu"]] },
          { q: "Elle se réveille tôt.", a: ["Elle s'est réveillée tôt."], r: ["gs:pc4.r1", "gs:pc4.r2"], vf: [["se réveiller", "pc", "elle"]] },
          { q: "Le bus arrive en retard.", a: ["Le bus est arrivé en retard."], r: ["gs:pc3.r1"], vf: [["arriver", "pc", "il"]] },
          { q: "Mes sœurs sortent ce soir.", a: ["Mes sœurs sont sorties ce soir."], r: ["gs:pc3.r2"], vf: [["sortir", "pc", "elles"]] },
          { q: "Ils se promènent au parc.", a: ["Ils se sont promenés au parc."], r: ["gs:pc4.r1", "gs:pc4.r2"], vf: [["se promener", "pc", "ils"]] },
          { q: "Il a de la chance.", a: ["Il a eu de la chance."], r: ["gs:pc2.r1"], vf: [["avoir", "pc", "il"]] },
        ] },
        // ── the negative ──
        { id: "fx.pc.3", t: "transform", title: "En negativo", how: "Ponla en negativo con ne … pas.", place: false, d: ["non", "a"], items: [
          { q: "Elle est venue.", a: ["Elle n'est pas venue."], r: ["gs:pc3.r1"], vf: [["venir", "pc", "elle"]] },
          { q: "Je me couche tard.", a: ["Je ne me couche pas tard."], r: ["gs:pr8.r3"], vf: [["se coucher", "pr", "je"]] },
          { q: "Il s'est levé tôt.", a: ["Il ne s'est pas levé tôt."], r: ["gs:pc4.r3"], vf: [["se lever", "pc", "il"]] },
          { q: "Nous sommes sortis.", a: ["Nous ne sommes pas sortis."], r: ["gs:pc3.r1"], vf: [["sortir", "pc", "nous"]] },
          { q: "Ils se sont amusés.", a: ["Ils ne se sont pas amusés."], r: ["gs:pc4.r3"], vf: [["s'amuser", "pc", "ils"]] },
          { q: "On a pu entrer.", a: ["On n'a pas pu entrer."], r: ["gs:pc2.r1"], vf: [["pouvoir", "pc", "il"]] },
          { q: "Elle s'appelle Ana.", a: ["Elle ne s'appelle pas Ana."], r: ["gs:pr8.r3"], vf: [["s'appeler", "pr", "il"]] },
          { q: "Vous vous êtes reposés ?", a: ["Vous ne vous êtes pas reposés ?"], r: ["gs:pc4.r3"], vf: [["se reposer", "pc", "vous"]] },
        ] },
        // ── commands with a pronominal verb ──
        { id: "fx.pc.4", t: "transform", title: "¡Apúrate! ¡No te levantes!", how: "De la oración a la orden: quita el sujeto y pon el pronombre en su lugar.", place: false, d: ["te", "toi"], items: [
          { q: "Tu te dépêches.", a: ["Dépêche-toi !"], r: ["gs:ip3.r1", "gs:ip3.r2"], vf: [["se dépêcher", "ip", "tu"]] },
          { q: "Vous vous asseyez.", a: ["Asseyez-vous !"], r: ["gs:ip3.r1"] },
          { q: "Tu te reposes un peu.", a: ["Repose-toi un peu !"], r: ["gs:ip3.r2"], vf: [["se reposer", "ip", "tu"]] },
          { q: "Nous nous levons.", a: ["Levons-nous !"], r: ["gs:ip3.r1"], vf: [["se lever", "ip", "nous"]] },
          { q: "Tu ne te lèves pas.", a: ["Ne te lève pas !"], r: ["gs:ip3.r3"] },
          { q: "Vous ne vous couchez pas trop tard.", a: ["Ne vous couchez pas trop tard !"], r: ["gs:ip3.r3"] },
          { q: "Tu t'habilles vite.", a: ["Habille-toi vite !"], r: ["gs:ip3.r2"], vf: [["s'habiller", "ip", "tu"]] },
          { q: "Tu ne t'inquiètes pas.", a: ["Ne t'inquiète pas !"], r: ["gs:ip3.r3"] },
        ] },
        // ── correct the mistake ──
        { id: "fx.pc.5", t: "transform", title: "Corrige el error", how: "Escribe la oración bien.", place: false, fix: true, items: [
          { q: "J'ai allé au cinéma.", a: ["Je suis allé au cinéma.", "Je suis allée au cinéma."], r: ["gs:pc3.r1"], vf: [["aller", "pc", "je"]] },
          { q: "Elle est allé à Lyon.", a: ["Elle est allée à Lyon."], r: ["gs:pc3.r2"], vf: [["aller", "pc", "elle"]] },
          { q: "Il a tombé.", a: ["Il est tombé."], r: ["gs:pc3.r1"], vf: [["tomber", "pc", "il"]] },
          { q: "Je m'ai levé à six heures.", a: ["Je me suis levé à six heures.", "Je me suis levée à six heures."], r: ["gs:pc4.r1"], vf: [["se lever", "pc", "je"]] },
          { q: "Nous sommes voyagé en avion.", a: ["Nous avons voyagé en avion."], r: ["gs:pc3.r3"], vf: [["voyager", "pc", "nous"]] },
          { q: "Elles sont partis hier.", a: ["Elles sont parties hier."], r: ["gs:pc3.r2"], vf: [["partir", "pc", "elles"]] },
          { q: "J'ai prendu le bus.", a: ["J'ai pris le bus."], r: ["gs:pc2.r2"], vf: [["prendre", "pc", "je"]] },
          { q: "Il est été malade.", a: ["Il a été malade."], r: ["gs:pc2.r3"], vf: [["être", "pc", "il"]] },
          { q: "Je couche à onze heures.", a: ["Je me couche à onze heures."], r: ["gs:pr8.r1"], vf: [["se coucher", "pr", "je"]] },
          { q: "Il se n'est pas réveillé.", a: ["Il ne s'est pas réveillé."], r: ["gs:pc4.r3"], vf: [["se réveiller", "pc", "il"]] },
        ] },
        // ── 9.7: production — from Spanish ──
        { id: "f9.7", ex: "9.7", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. ¿être o avoir? ¿Concuerda?", items: [
          { q: "Fui al cine.", a: ["Je suis allé au cinéma.", "Je suis allée au cinéma."], r: ["gs:pc3.r1"], vf: [["aller", "pc", "je"]] },
          { q: "Ella llegó tarde.", a: ["Elle est arrivée en retard.", "Elle est arrivée tard."], r: ["gs:pc3.r2"], vf: [["arriver", "pc", "elle"]] },
          { q: "Vimos una buena película.", a: ["Nous avons vu un bon film.", "On a vu un bon film."], r: ["gs:pc2.r1"] },
          { q: "Me levanté a las seis.", a: ["Je me suis levé à six heures.", "Je me suis levée à six heures."], also: ["À six heures, je me suis levé."], r: ["gs:pc4.r1"], vf: [["se lever", "pc", "je"]] },
          { q: "¿Qué hiciste ayer?", a: ["Qu'est-ce que tu as fait hier ?", "Tu as fait quoi hier ?", "Qu'as-tu fait hier ?", "Hier, tu as fait quoi ?", "Hier, qu'est-ce que tu as fait ?"], r: ["gs:pc2.r2"], vf: [["faire", "pc", "tu"]] },
          { q: "Mis papás se quedaron en la casa.", a: ["Mes parents sont restés à la maison.", "Mes parents sont restés chez eux."], r: ["gs:pc3.r2"], vf: [["rester", "pc", "ils"]] },
          { q: "Tomé el tren.", a: ["J'ai pris le train."], r: ["gs:pc2.r2"], vf: [["prendre", "pc", "je"]] },
          { q: "¡Apúrate!", a: ["Dépêche-toi !"], also: ["Allez, dépêche-toi !"], r: ["gs:ip3.r2"], vf: [["se dépêcher", "ip", "tu"]] },
          { q: "Ella se acostó temprano.", a: ["Elle s'est couchée tôt.", "Elle s'est couchée de bonne heure."], also: ["Elle est allée se coucher tôt."], r: ["gs:pc4.r2"], vf: [["se coucher", "pc", "elle"]] },
          { q: "¿Cómo te llamas?", a: ["Comment tu t'appelles ?", "Tu t'appelles comment ?"], also: ["Vous vous appelez comment ?", "Comment vous appelez-vous ?"], r: ["gs:pr8.r2"], vf: [["s'appeler", "pr", "tu"]] },
        ] },
        // ── 9.8: production — write your own ──
        { id: "f9.8", ex: "9.8", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "¿A dónde fuiste el fin de semana, y con quién?", model: ["Samedi, je suis allé au marché avec ma sœur."], check: ["aller va con être", "allé o allée, según quién habla"], r: ["gs:pc3.r1"] },
          { q: "Tu mañana de hoy, desde que te despertaste.", model: ["Je me suis réveillé à sept heures, je me suis douché et j'ai pris un café."], check: ["je me suis + participio", "avoir para los demás"], r: ["gs:pc4.r1"] },
          { q: "¿Dónde y cuándo nacieron tú y una persona de tu familia?", model: ["Je suis né à Puebla en 1990 et ma mère est née à Mexico."], check: ["être né(e)", "née si es mujer"], r: ["gs:pc3.r2"] },
          { q: "La última vez que viajaste: cómo te fuiste, cuándo llegaste, qué viste.", model: ["Je suis parti en train, je suis arrivé le soir et j'ai vu la mer."], check: ["partir, arriver con être", "voir → vu, con avoir"], r: ["gs:pc3.r1", "gs:pc2.r1"] },
          { q: "Qué hizo ayer una amiga tuya: tres cosas.", model: ["Hier, Ana est sortie, elle a vu un film et elle est rentrée tard."], check: ["ella + être: participio con -e", "con avoir, sin -e"], r: ["gs:pc3.r2"] },
          { q: "Algo que no hiciste ayer y por qué.", model: ["Je ne suis pas sorti parce qu'il a plu."], check: ["ne … pas alrededor del auxiliar", "pleuvoir → il a plu"], r: ["gs:pc2.r3", "gs:pc3.r1"] },
          { q: "Tres órdenes a un amigo que va a llegar tarde.", model: ["Lève-toi ! Habille-toi ! Dépêche-toi !"], check: ["-toi con guion"], r: ["gs:ip3.r2"] },
          { q: "¿A qué hora te acuestas entre semana? ¿Y ayer?", model: ["Je me couche à onze heures, mais hier, je me suis couché à minuit."], check: ["je me couche → je me suis couché(e)"], r: ["gs:pr8.r1", "gs:pc4.r1"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.5": "f9.5", "9.6": "f9.6", "9.7": "f9.7", "9.8": "f9.8" });
