// ── COURSE PACK (FRANÇAIS) · Stage 0 · C'est / il est · il y a ──
// One sheet: c'est + a noun with its article (or an adjective about a thing or a
// situation), il / elle est + an adjective or a profession without article, and
// il y a (hay) against est (está). The inventory's 3.8–3.12.
cxPack({
  id: "fr-s0-cest",
  sections: {
    "s0.cest": {
      testout: { n: 8, miss: 1 },
      rules: {
        "cet.noun": "c'est + un, une, le, mon… + sustantivo",
        "cet.adj": "c'est + adjetivo para algo que ves, oyes o vives: c'est bon",
        "cet.il": "il / elle est + adjetivo o profesión, sin artículo",
        "cet.ilya": "il y a = hay · est = está",
      },
      sheets: [
        { id: "cxf.cet1", title: "C'est · il est · il y a", qn: 3,
          struct: [["C'est", "verb"], ["un médecin", "thing"], ["·", "mid"], ["Il est", "verb"], ["médecin", "end"], ["·", "mid"], ["Il y a", "aux"], ["un médecin", "thing"]],
          why: "El español dice *es* para todo: *es un doctor, es doctor, es bonito*. El francés reparte ese *es* entre **c'est** e **il est**. La pista está en lo que viene después.",
          rid: ["cet.noun", "cet.adj", "cet.il", "cet.ilya"],
          rules: [
            "Si sigue un **sustantivo con artículo o posesivo** (un, une, des, le, mon…), va **c'est**, también para personas: **C'est** un médecin · **C'est** ma sœur · **C'est** le train de Paris. En plural, **ce sont**: Ce sont mes parents. También con nombres: C'est Paul.",
            "Con un **adjetivo** que comenta algo en general (lo que ves, comes o vives), **c'est** + adjetivo en masculino: **C'est** bon ! · Paris, **c'est** beau · **C'est** difficile. Nuestro *¡Qué rico!* muchas veces es *C'est bon !*",
            "Para describir a una persona o cosa ya nombrada, **il / elle est** + adjetivo que concuerda: Marie ? **Elle est** gentille. Igual con la **profesión y la nacionalidad, sin artículo**: **Il est** médecin · Elle est mexicaine.",
            "**Il y a** es *hay* y no cambia: Il y a un café · Il y a deux cafés. Para decir **dónde está** algo que ya conoces, **être**: Le café **est** à droite.",
          ],
          table: { head: ["Después viene…", "Se dice", "Ejemplo"], rows: [
            ["un, une, le, mon…", "**c'est**", "**C'est** un ami."],
            ["adjetivo, en general", "**c'est**", "**C'est** bon."],
            ["adjetivo, él o ella", "**il / elle est**", "**Elle est** grande."],
            ["profesión sola", "**il / elle est**", "**Il est** serveur."],
            ["hay", "**il y a**", "**Il y a** du monde."],
          ] },
          ex: [
            ["**C'est** mon frère. **Il est** infirmier.", "Es mi hermano. Es enfermero."],
            ["Mmm, **c'est** bon ! **C'est** de la soupe ?", "Mmm, ¡qué rico! ¿Es sopa?"],
            ["**Il y a** une pharmacie ici ? — Oui, elle **est** à gauche.", "¿Hay una farmacia aquí? — Sí, está a la izquierda."],
          ],
          trap: "No los mezcles: ~~il est un médecin~~ y ~~c'est médecin~~ están mal. Con artículo, **c'est** un médecin; sin artículo, **il est** médecin.",
          quiz: [
            { at: "r1", k: "pick", q: "___ un bon film.", o: ["C'est", "Il est", "Il y a"], a: 0, why: "Sigue un sustantivo con artículo: **c'est**." },
            { at: "r1", k: "pick", q: "Regarde, ___ ma sœur.", o: ["c'est", "elle est", "il y a"], a: 0, why: "Con *mi hermana* (posesivo + sustantivo): **c'est**." },
            { at: "r2", k: "type", cx: true, q: "Mmm, ___ bon ! (¡qué rico!)", a: ["c'est"], r: ["cet.adj"], why: "Comentas lo que comes: **c'est** bon." },
            { at: "r2", k: "pick", q: "Le français, ___ facile !", o: ["c'est", "il y a", "elle est"], a: 0, why: "Un comentario en general: **c'est**." },
            { at: "r3", k: "pick", q: "Paul ? ___ médecin.", o: ["Il est", "C'est", "Il y a"], a: 0, why: "La profesión va sola, sin artículo: **il est**." },
            { at: "r3", k: "type", cx: true, q: "Marie ? ___ est très gentille.", a: ["Elle"], r: ["cet.il"], why: "Describes a Marie: **elle** est." },
            { at: "r4", k: "pick", q: "___ un café dans la rue ?", o: ["Il y a", "C'est", "Il est"], a: 0, why: "*¿Hay…?* → **il y a**." },
            { at: "r4", k: "pick", q: "Le café ___ à droite.", o: ["est", "il y a", "a"], a: 0, why: "*Está*: ya sabes cuál → **est**." },
            { at: "table", k: "pick", q: "¿Cuál está bien?", o: ["Elle est mexicaine.", "C'est mexicaine.", "Elle est une mexicaine."], a: 0, why: "La nacionalidad sola: **elle est**." },
            { at: "trap", k: "pick", q: "Él es doctor.", o: ["Il est médecin.", "Il est un médecin.", "C'est médecin."], a: 0, why: "Sin artículo, **il est** médecin." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^(ce|c')$", to: "^y$", rule: "", msg: "*Hay* es **il y a**, completo.", hard: true },
        { t: "extra", tok: "^(un|une)$", if: "^(il|elle|ils|elles)$", rule: "cet.il", msg: "Con *il / elle est*, la profesión va **sin artículo**: il est médecin." },
        { t: "swap", from: "^(il|elle)$", to: "^(ce|c')$", rule: "cet.noun", msg: "Aquí va **c'est**." },
        { t: "swap", from: "^(ce|c')$", to: "^(il|elle)$", noA: "^y$", rule: "cet.il", msg: "Para describir a alguien, o decir su profesión sin artículo, va **il / elle est**." },
        { t: "missing", tok: "^y$", rule: "cet.ilya", msg: "*Hay* es **il y a**, completo." },
        { t: "swap", from: "^a$", to: "^est$", rule: "cet.ilya", msg: "*Está* es **est**; *hay* es **il y a**." },
      ],
      drills: [
        // ── 3.8: c'est or il / elle est ──
        { id: "f3.8", ex: "3.8", t: "pick", title: "¿C'est, il est o elle est?", how: "Mira lo que viene después.", o: ["C'est", "Il est", "Elle est"], items: [
          { q: "___ un ami de Paul.", a: ["C'est"], r: ["cet.noun"] },
          { q: "Et Paul ? ___ professeur.", a: ["Il est"], r: ["cet.il"] },
          { q: "Marie ? ___ très gentille.", a: ["Elle est"], r: ["cet.il"] },
          { q: "___ ma voiture.", a: ["C'est"], r: ["cet.noun"] },
          { q: "Mmm ! ___ délicieux !", a: ["C'est"], r: ["cet.adj"] },
          { q: "Mon frère ? ___ grand.", a: ["Il est"], r: ["cet.il"] },
          { q: "Ma sœur ? ___ infirmière.", a: ["Elle est"], r: ["cet.il"] },
          { q: "___ le bus pour la gare ?", a: ["C'est"], r: ["cet.noun"] },
          { q: "Nager dans la mer, ___ super !", a: ["c'est"], r: ["cet.adj"], o: ["c'est", "il est", "elle est"] },
          { q: "Ana ? ___ mexicaine.", a: ["Elle est"], r: ["cet.il"] },
        ] },
        // ── hay or está ──
        { id: "fx.cet.1", t: "pick", title: "¿hay o está?", how: "Elige **il y a** (hay) o **est / sont** (está, están).", items: [
          { q: "___ une banque près d'ici ?", o: ["Il y a", "Est", "C'est"], a: ["Il y a"], r: ["cet.ilya"] },
          { q: "La banque ___ à gauche.", o: ["est", "il y a", "sont"], a: ["est"], r: ["cet.ilya"] },
          { q: "___ du monde dans le métro.", o: ["Il y a", "Est", "Sont"], a: ["Il y a"], r: ["cet.ilya"] },
          { q: "Mes clés ___ sur la table.", o: ["sont", "il y a", "est"], a: ["sont"], r: ["cet.ilya"] },
          { q: "Dans le frigo, ___ du lait.", o: ["il y a", "est", "sont"], a: ["il y a"], r: ["cet.ilya"] },
          { q: "Le musée ___ dans cette rue.", o: ["est", "il y a", "sont"], a: ["est"], r: ["cet.ilya"] },
          { q: "___ trois chambres dans la maison.", o: ["Il y a", "Sont", "Est"], a: ["Il y a"], r: ["cet.ilya"] },
          { q: "Marie ___ au bureau.", o: ["est", "il y a", "sont"], a: ["est"], r: ["cet.ilya"] },
        ] },
        // ── 3.9: type it ──
        { id: "f3.9", ex: "3.9", t: "type", title: "Completa la presentación", how: "Escribe **c'est**, **il est**, **elle est** o **il y a**.", items: [
          { q: "Qu'est-ce que c'est ? — ___ un cadeau.", a: ["C'est"], r: ["cet.noun"] },
          { q: "Voilà Hugo. ___ serveur.", a: ["Il est"], r: ["cet.il"] },
          { q: "___ des œufs dans le frigo ? (hay)", a: ["Il y a", "Est-ce qu'il y a", "Y a-t-il"], r: ["cet.ilya"] },
          { q: "J'aime Paris, ___ beau !", a: ["c'est"], r: ["cet.adj"] },
          { q: "Tu connais Léa ? ___ médecin.", a: ["Elle est"], r: ["cet.il"] },
          { q: "Qui est-ce ? — ___ mon père.", a: ["C'est"], r: ["cet.noun"] },
          { q: "Dans ma ville, ___ deux gares. (hay)", a: ["il y a"], r: ["cet.ilya"] },
          { q: "Le jean est joli, mais ___ trop petit.", a: ["il est"], r: ["cet.il"] },
          { q: "Apprendre une langue, ___ long.", a: ["c'est"], r: ["cet.adj"] },
          { q: "Ana ? ___ étudiante.", a: ["Elle est"], r: ["cet.il"] },
        ] },
        // ── from one to the other ──
        { id: "fx.cet.2", t: "transform", title: "De il est a c'est un…", how: "Dilo de la otra manera: **c'est un / une** + profesión.", d: ["est"], place: false, items: [
          { q: "Il est médecin.", a: ["C'est un médecin."], r: ["cet.noun", "cet.il"] },
          { q: "Elle est professeure.", a: ["C'est une professeure."], r: ["cet.noun", "cet.il"] },
          { q: "Il est serveur.", a: ["C'est un serveur."], r: ["cet.noun", "cet.il"] },
          { q: "Elle est infirmière.", a: ["C'est une infirmière."], r: ["cet.noun", "cet.il"] },
          { q: "Il est boulanger.", a: ["C'est un boulanger."], r: ["cet.noun", "cet.il"] },
          { q: "Elle est étudiante.", a: ["C'est une étudiante."], r: ["cet.noun", "cet.il"] },
          { q: "Il est acteur.", a: ["C'est un acteur."], r: ["cet.noun", "cet.il"] },
          { q: "Elle est vendeuse.", a: ["C'est une vendeuse."], r: ["cet.noun", "cet.il"] },
        ] },
        // ── correct the mistake ──
        { id: "fx.cet.3", t: "transform", title: "Corrige el error", how: "Escribe la oración bien.", place: false, fix: true, items: [
          { q: "Il est un médecin.", a: ["Il est médecin.", "C'est un médecin."], r: ["cet.noun", "cet.il"] },
          { q: "C'est médecin.", a: ["Il est médecin.", "Elle est médecin.", "C'est un médecin."], r: ["cet.il"] },
          { q: "Elle est ma sœur, Ana.", a: ["C'est ma sœur, Ana."], r: ["cet.noun"] },
          { q: "Il a une pharmacie ici ? (¿hay?)", a: ["Il y a une pharmacie ici ?", "Est-ce qu'il y a une pharmacie ici ?", "Y a-t-il une pharmacie ici ?"], r: ["cet.ilya"] },
          { q: "Où est la banque ? — Il y a à droite.", a: ["Où est la banque ? — Elle est à droite."], r: ["cet.ilya"] },
          { q: "Marie ? C'est gentille.", a: ["Marie ? Elle est gentille."], r: ["cet.il"] },
          { q: "Il est le train de Paris.", a: ["C'est le train de Paris."], r: ["cet.noun"] },
          { q: "Mmm, est bon !", a: ["Mmm, c'est bon !"], r: ["cet.adj"] },
        ] },
        // ── 3.10: production — answer ──
        { id: "f3.10", ex: "3.10", t: "answer", end: true, title: "¿Qué es? ¿Quién es?", how: "Contesta con una oración completa y las palabras entre paréntesis.", items: [
          { q: "Qui est-ce ? (mon frère)", a: ["C'est mon frère."], also: ["Ça, c'est mon frère."], r: ["cet.noun"] },
          { q: "Quelle est la profession de Marie ? (infirmière)", a: ["Elle est infirmière.", "Marie est infirmière.", "C'est une infirmière."], r: ["cet.il"] },
          { q: "Qu'est-ce que c'est ? (un cadeau)", a: ["C'est un cadeau."], r: ["cet.noun"] },
          { q: "Le film est bien ? (oui, très bon)", a: ["Oui, il est très bon.", "Oui, c'est très bon."], also: ["Oui, c'est un très bon film.", "Oui, le film est très bon."], r: ["cet.adj", "cet.il"] },
          { q: "Il y a un restaurant ici ? (oui, deux)", a: ["Oui, il y a deux restaurants.", "Oui, il y en a deux.", "Oui, il y a deux restaurants ici."], also: ["Oui, ici, il y a deux restaurants.", "Oui, il y en a deux ici."], r: ["cet.ilya"] },
          { q: "Où est la gare ? (à droite)", a: ["Elle est à droite.", "La gare est à droite.", "C'est à droite."], also: ["Elle se trouve à droite.", "La gare se trouve à droite."], r: ["cet.ilya"] },
          { q: "Comment est ton appartement ? (petit)", a: ["Il est petit.", "Mon appartement est petit.", "C'est petit."], also: ["C'est un petit appartement."], r: ["cet.il"] },
          { q: "Paul est de quelle nationalité ? (français)", a: ["Il est français.", "Paul est français."], r: ["cet.il"] },
        ] },
        // ── 3.11: production — from Spanish ──
        { id: "f3.11", ex: "3.11", t: "translate", end: true, title: "Dilo en francés", how: "Traduce: ¿c'est, il est o il y a?", items: [
          { q: "Es mi hermana.", a: ["C'est ma sœur."], r: ["cet.noun"] },
          { q: "Ella es enfermera.", a: ["Elle est infirmière.", "C'est une infirmière."], r: ["cet.il"] },
          { q: "Hay una farmacia en la calle.", a: ["Il y a une pharmacie dans la rue."], also: ["Dans la rue, il y a une pharmacie."], r: ["cet.ilya"] },
          { q: "La farmacia está a la derecha.", a: ["La pharmacie est à droite.", "La pharmacie se trouve à droite."], r: ["cet.ilya"] },
          { q: "¡Qué rico! (es bueno)", a: ["C'est bon !", "C'est très bon !", "C'est délicieux !", "Que c'est bon !"], r: ["cet.adj"] },
          { q: "Es un buen restaurante.", a: ["C'est un bon restaurant."], r: ["cet.noun"] },
          { q: "Paul es mesero. Es amable.", a: ["Paul est serveur. Il est gentil.", "Paul est serveur. Il est sympa.", "Paul est serveur. Il est sympathique.", "Paul est serveur. Il est aimable."], r: ["cet.il"] },
          { q: "¿Hay leche?", a: ["Il y a du lait ?", "Est-ce qu'il y a du lait ?", "Y a-t-il du lait ?"], r: ["cet.ilya"] },
          { q: "El francés es difícil. (en general)", a: ["Le français, c'est difficile.", "Le français est difficile.", "C'est difficile, le français.", "Le français, c'est dur."], also: ["Le français, c'est compliqué."], r: ["cet.adj"] },
          { q: "Son mis papás.", a: ["Ce sont mes parents.", "C'est mes parents."], r: ["cet.noun"] },
        ] },
        // ── 3.12: production — write your own ──
        { id: "f3.12", ex: "3.12", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Presenta a alguien de tu familia: quién es y a qué se dedica.", model: ["C'est mon frère Luis. Il est serveur."], check: ["c'est mon / ma…", "il / elle est + profesión sin artículo"], r: ["cet.noun", "cet.il"] },
          { q: "¿Qué hay en tu barrio? Tres cosas.", model: ["Dans mon quartier, il y a un parc, une école et des magasins."], check: ["il y a, igual en singular y plural"], r: ["cet.ilya"] },
          { q: "Un platillo que te gusta: cómo es.", model: ["J'aime la soupe. C'est chaud et c'est bon !"], check: ["c'est + adjetivo en masculino"], r: ["cet.adj"] },
          { q: "Tu trabajo o tus estudios: tres oraciones.", model: ["Je suis étudiante. C'est difficile, mais c'est intéressant."], check: ["la profesión sin artículo", "c'est + adjetivo"], r: ["cet.adj", "cet.il"] },
          { q: "Describe a un amigo o amiga con c'est e il / elle est.", model: ["C'est mon amie Ana. Elle est grande et très gentille."], check: ["c'est + mon / ma…", "elle est + adjetivo en femenino"], r: ["cet.noun", "cet.il"] },
          { q: "Una ciudad que te gusta: por qué.", model: ["J'aime Lyon. C'est beau et il y a beaucoup de restaurants."], check: ["c'est + adjetivo", "il y a"], r: ["cet.adj", "cet.ilya"] },
          { q: "¿Dónde está tu casa? ¿Qué hay cerca?", model: ["Ma maison est près de la gare. Il y a un marché à côté."], check: ["est = está", "il y a = hay"], r: ["cet.ilya"] },
          { q: "Enseña una foto: ¿quién es?, ¿dónde está?", model: ["C'est ma mère. Elle est à la plage."], check: ["c'est para decir quién es", "elle est para decir dónde está"], r: ["cet.noun", "cet.ilya"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({
  "3.8": "f3.8", "3.9": "f3.9", "3.10": "f3.10", "3.11": "f3.11", "3.12": "f3.12",
});
