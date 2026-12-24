// ── COURSE PACK (FRANÇAIS) · Stage 2 · Énfasis: moi, je… · c'est … qui / que ──
// Spanish marks the person by just saying it (yo pago, lo hizo él). French
// can't: je is never stressed, so it doubles it (moi, je paie) or frames it
// (c'est lui qui paie) — with the verb agreeing with the person (c'est moi qui
// AI raison). After a preposition: moi, toi, lui, eux (avec lui, not avec il).
// The short answers (moi aussi, moi non plus) are s1.resp's; here they come back.
// The inventory's 3.20–3.24.
cxPack({
  id: "fr-s2-relief",
  sections: {
    "s2.relief": {
      rules: {
        "rlf.ton": "avec moi, chez lui, pour eux",
        "rlf.moije": "yo sí, en cambio él… → moi, je… lui, il…",
        "rlf.qui": "c'est moi qui ai… (el verbo sigue a la persona)",
        "rlf.que": "c'est ça que je veux, c'est à toi que je parle",
      },
      sheets: [
        { id: "cxf.rlf1", title: "Moi, je… · C'est moi qui…", qn: 3,
          struct: [["C'est", "aux"], ["moi", "who"], ["qui", "aux"], ["ai", "verb"], ["raison", "obj"]],
          why: "En español basta decir el pronombre: **yo** pago. En francés **je** no se puede marcar: se dobla (**moi, je** paie) o se enmarca (**c'est moi qui** paie).",
          rid: ["rlf.ton", "rlf.moije", "rlf.qui", "rlf.que"],
          rules: [
            "Solos o después de una preposición → **moi, toi, lui, elle, nous, vous, eux, elles**: avec **moi**, chez **lui**, pour **eux** · Qui veut du café ? — **Moi** !",
            "Para marcar o comparar → se dobla: **Moi, je** travaille ; **lui, il** dort (*yo trabajo; él duerme*). También al final: Je ne sais pas, **moi**.",
            "Quién lo hizo → **c'est … qui** + verbo que concuerda con la persona: C'est **moi** qui **ai** raison · C'est **vous** qui **avez** la clé · **Ce sont** / **C'est** eux qui paient.",
            "Lo demás → **c'est … que**: C'est ce livre **que** je veux · C'est **à toi que** je parle · C'est **ici que** j'habite (*aquí es **donde** vivo*).",
          ],
          table: { head: ["Español", "Francés"], rows: [
            ["**yo** · **tú** · **él**", "**moi** · **toi** · **lui**"],
            ["**ellos** · **ellas**", "**eux** · **elles**"],
            ["**yo** no tomo café", "**moi, je** ne bois pas de café"],
            ["lo hice **yo**", "c'est **moi qui** l'**ai** fait"],
            ["es **contigo con quien** hablo", "c'est **à toi que** je parle"],
          ] },
          ex: [
            ["Tu viens avec **nous** ou avec **eux** ?", "¿Vienes con nosotros o con ellos?"],
            ["**Toi, tu** as de la chance !", "¡Tú sí que tienes suerte!"],
            ["C'est ma mère **qui** m'**a** appris à cuisiner.", "Fue mi mamá quien me enseñó a cocinar."],
          ],
          trap: "~~C'est moi qui **a** raison~~ → c'est moi qui **ai** raison: el verbo mira a *moi*, no a *qui*. Y ~~avec il, pour ils~~ → avec **lui**, pour **eux**.",
          quiz: [
            { at: "r1", k: "pick", q: "Voy con él.", o: ["Je vais avec lui.", "Je vais avec il.", "Je vais avec le."], a: 0, why: "Después de preposición: **lui**." },
            { at: "r1", k: "type", cx: true, q: "Mes parents ? J'habite encore chez ___.", a: ["eux"], r: ["rlf.ton"], why: "ils → chez **eux**." },
            { at: "r2", k: "pick", q: "Yo trabajo y él se divierte.", o: ["Moi, je travaille et lui, il s'amuse.", "Moi travaille et lui s'amuse.", "Je, je travaille et il, il s'amuse."], a: 0, why: "Se dobla: **moi, je… lui, il…**" },
            { at: "r2", k: "type", cx: true, q: "___, tu as toujours une bonne excuse !", a: ["Toi"], r: ["rlf.moije"], why: "tu → **toi, tu**…" },
            { at: "r3", k: "pick", q: "Soy yo quien tiene las llaves.", o: ["C'est moi qui ai les clés.", "C'est moi qui a les clés.", "C'est moi que j'ai les clés."], a: 0, why: "**moi** → qui **ai**." },
            { at: "r3", k: "type", cx: true, q: "C'est nous qui ___ gagné ! (avoir)", a: ["avons"], r: ["rlf.qui"], why: "nous → qui **avons**." },
            { at: "r4", k: "order", q: "Arma: Es a Marie a quien busco.", a: ["C'est", "Marie", "que", "je cherche"], why: "La persona buscada: **que**." },
            { at: "table", k: "pick", q: "ellos (solo, con énfasis)", o: ["eux", "ils", "leurs"], a: 0, why: "ils → **eux**." },
            { at: "trap", k: "pick", q: "C'est toi qui ___ en retard.", o: ["es", "est", "sont"], a: 0, why: "toi → qui **es**." },
          ] },
      ],
      diag: [
        { t: "seq", seq: ["(suis|es)", "(moi|toi)"], if: "^(je|tu)$", rule: "", msg: "La frase empieza siempre con **c'est**: **c'est toi qui** as…, no *tu es toi*.", hard: true },
        { t: "seq", seq: ["(avec|pour|chez|sans|de|a|par|sur|contre|entre|comme|que|et|sauf)", "(ils|tu|me|te|je)"], rule: "rlf.ton", msg: "Después de una preposición: **moi, toi, lui, elle, nous, vous, eux, elles** → *avec **lui**, pour **eux***." },
        { t: "swap", from: "^(je|me|mi|m'|j')$", to: "^moi$", rule: "", msg: "Solo, con énfasis o tras preposición, *yo* es **moi**.", hard: true },
        { t: "swap", from: "^(tu|te|t')$", to: "^toi$", rule: "", msg: "Solo, con énfasis o tras preposición, *tú* es **toi**.", hard: true },
        { t: "swap", from: "^(il|le|soi)$", to: "^lui$", rule: "", msg: "Solo, con énfasis o tras preposición, *él* es **lui**.", hard: true },
        { t: "swap", from: "^(ils|les|leur|leurs|lui)$", to: "^eux$", rule: "", msg: "Solo, con énfasis o tras preposición, *ellos* es **eux**.", hard: true },
        { t: "swap", from: "^(a|est|ont|sont|as|es|avons|avez|sommes|etes|suis|ai)$", to: "^(ai|as|a|suis|es|est|avons|sommes|avez|etes|ont|sont)$", rule: "rlf.qui", msg: "Mira la persona: *moi qui **ai**, toi qui **es**, nous qui **avons***. Aquí, **{right}**.", hard: true },
        { t: "swap", from: "^(que|qu')$", to: "^qui$", rule: "rlf.qui", msg: "La persona hace la acción: c'est … **qui** + verbo.", hard: true },
        { t: "swap", from: "^(ou|quand)$", to: "^(que|qu')$", rule: "rlf.que", msg: "*Aquí es donde, mañana es cuando* → c'est ici **que**, c'est demain **que**.", hard: true },
        { t: "swap", from: "^(qui|quoi|dont)$", to: "^(que|qu')$", rule: "rlf.que", msg: "**Qui** es para quien hace la acción. Aquí va **que**: *c'est ça **que** je veux*.", hard: true },
        { t: "missing", tok: "^(que|qu')$", rule: "rlf.que", msg: "Falta **que**: *c'est à toi **que** je parle, plus grand **que** moi*." },
        { t: "missing", tok: "^qui$", rule: "rlf.qui", msg: "Falta **qui**: c'est … **qui** + verbo." },
        { t: "missing", tok: "^(je|j'|tu|il|on)$", rule: "rlf.moije", msg: "Falta el sujeto, que en francés no se calla: **moi, je**…, **lui, il**…, c'est ça que **je** veux." },
      ],
      drills: [
        { id: "fx.rlf.1", t: "pick", title: "¿je o moi, il o lui?", how: "Elige la forma que va.", items: [
          { q: "Ce cadeau est pour ___.", o: ["toi", "tu", "te"], a: ["toi"], r: ["rlf.ton"] },
          { q: "___, je préfère rester ici.", o: ["Moi", "Je", "Me"], a: ["Moi"], r: ["rlf.moije"] },
          { q: "C'est toi qui ___ choisi ce film ?", o: ["as", "a", "es"], a: ["as"], r: ["rlf.qui"] },
          { q: "C'est ce pull ___ je veux essayer.", o: ["que", "qui", "où"], a: ["que"], r: ["rlf.que"] },
          { q: "Tes cousins ? Je ne pars plus en vacances avec ___.", o: ["eux", "ils", "leur"], a: ["eux"], r: ["rlf.ton"] },
          { q: "Elle est très calme, mais ___, il crie tout le temps.", o: ["lui", "il", "le"], a: ["lui"], r: ["rlf.moije"] },
          { q: "C'est nous ___ avons fait le gâteau.", o: ["qui", "que", "quoi"], a: ["qui"], r: ["rlf.qui"] },
          { q: "C'est à la gare ___ je l'ai rencontrée.", o: ["que", "qui", "dont"], a: ["que"], r: ["rlf.que"] },
        ] },
        // ── 3.20: the pronoun, the verb ──
        { id: "f3.20", ex: "3.20", t: "type", title: "Completa", how: "Escribe el pronombre que falta, o el verbo del paréntesis en presente.", items: [
          { q: "Mon mari cuisine très bien, mais ___, je brûle tout.", a: ["moi"], r: ["rlf.moije"] },
          { q: "Tu connais Paul ? Je travaille avec ___.", a: ["lui"], r: ["rlf.ton"] },
          { q: "C'est moi qui ___ la voiture aujourd'hui. (avoir)", a: ["ai"], r: ["rlf.qui"] },
          { q: "Nos voisins sont adorables : nous dînons souvent chez ___.", a: ["eux"], r: ["rlf.ton"] },
          { q: "C'est vous qui ___ le nouveau directeur ? (être)", a: ["êtes"], r: ["rlf.qui"] },
          { q: "Elle, ___ adore danser ; son frère, non.", a: ["elle"], r: ["rlf.moije"] },
          { q: "C'est toi qui ___ toujours la vaisselle. (faire)", a: ["fais"], r: ["rlf.qui"] },
          { q: "C'est avec Léa ___ je veux parler.", a: ["que"], r: ["rlf.que"] },
          { q: "Vous partez sans nous ? Attendez ! — D'accord, on ne part pas sans ___.", a: ["vous"], r: ["rlf.ton"] },
          { q: "C'est en 2019 ___ nous nous sommes mariés.", a: ["que"], r: ["rlf.que"] },
        ] },
        // ── 3.21: put it forward ──
        { id: "f3.21", ex: "3.21", t: "transform", title: "Ponlo por delante", how: "Destaca lo marcado con **c'est … qui** o **c'est … que**.", place: false, d: ["dont", "où"], items: [
          { q: "Mon grand-père a construit cette maison.", hl: "Mon grand-père", a: ["C'est mon grand-père qui a construit cette maison."], r: ["rlf.qui"] },
          { q: "Je cherche Marie.", hl: "Marie", a: ["C'est Marie que je cherche."], r: ["rlf.que"] },
          { q: "J'ai payé l'addition.", hl: "J'", a: ["C'est moi qui ai payé l'addition."], r: ["rlf.qui"] },
          { q: "Nous nous sommes rencontrés à Marseille.", hl: "à Marseille", a: ["C'est à Marseille que nous nous sommes rencontrés."], also: ["C'est à Marseille qu'on s'est rencontrés."], r: ["rlf.que"] },
          { q: "Tu as raison.", hl: "Tu", a: ["C'est toi qui as raison."], r: ["rlf.qui"] },
          { q: "Je parle à ton frère.", hl: "à ton frère", a: ["C'est à ton frère que je parle."], r: ["rlf.que"] },
          { q: "Nous sommes les premiers.", hl: "Nous", a: ["C'est nous qui sommes les premiers."], r: ["rlf.qui"] },
          { q: "Elle préfère la robe bleue.", hl: "la robe bleue", a: ["C'est la robe bleue qu'elle préfère."], r: ["rlf.que"] },
          { q: "Il fait le ménage le samedi.", hl: "le samedi", a: ["C'est le samedi qu'il fait le ménage."], r: ["rlf.que"] },
        ] },
        { id: "fx.rlf.2", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: el pronombre o el verbo no está bien.", place: false, fix: true, items: [
          { q: "C'est moi qui a cassé le vase.", a: ["C'est moi qui ai cassé le vase."], r: ["rlf.qui"] },
          { q: "Je vais au cinéma avec ils.", a: ["Je vais au cinéma avec eux."], r: ["rlf.ton"] },
          { q: "Moi n'aime pas le poisson.", a: ["Moi, je n'aime pas le poisson.", "Je n'aime pas le poisson, moi."], r: ["rlf.moije"] },
          { q: "C'est toi qui est en retard.", a: ["C'est toi qui es en retard."], r: ["rlf.qui"] },
          { q: "C'est à toi qui je parle.", a: ["C'est à toi que je parle."], r: ["rlf.que"] },
          { q: "Elle est plus grande que je.", a: ["Elle est plus grande que moi."], r: ["rlf.ton"] },
          { q: "Je reste, mais il part, il.", a: ["Je reste, mais lui, il part.", "Je reste, mais il part, lui.", "Moi, je reste, mais lui, il part."], also: ["Je reste, mais lui part.", "Moi, je reste, mais lui part."], r: ["rlf.moije"] },
          { q: "C'est ici où j'habite.", a: ["C'est ici que j'habite."], r: ["rlf.que"] },
        ] },
        // ── 3.22: put it in order ──
        { id: "f3.22", ex: "3.22", t: "compose", end: true, title: "Ponlo en orden", how: "Todas las palabras están: solo falta el orden.", items: [
          { w: ["ai", "moi", "c'est", "qui", "gagné"], a: ["C'est moi qui ai gagné."], r: ["rlf.qui"] },
          { w: ["je", "eux", "sans", "pars", "ne", "pas"], a: ["Je ne pars pas sans eux."], also: ["Sans eux, je ne pars pas."], r: ["rlf.ton"] },
          { w: ["il", "lui", ",", "rien", "comprend", "ne"], a: ["Lui, il ne comprend rien.", "Il ne comprend rien, lui."], r: ["rlf.moije"] },
          { w: ["c'est", "je", "toi", "que", "cherche"], a: ["C'est toi que je cherche."], r: ["rlf.que"] },
          { w: ["vous", "avez", "c'est", "qui", "la clé", "?"], a: ["C'est vous qui avez la clé ?"], r: ["rlf.qui"] },
          { w: ["tu", "toi", ",", "travailles", "trop"], a: ["Toi, tu travailles trop.", "Tu travailles trop, toi."], r: ["rlf.moije"] },
          { w: ["c'est", "je", "demain", "que", "pars"], a: ["C'est demain que je pars."], r: ["rlf.que"] },
          { w: ["elle", "chez", "elle", "rentre"], tiles: ["elle", "rentre", "chez", "elle"], a: ["Elle rentre chez elle."], r: ["rlf.ton"] },
        ] },
        { id: "fx.rlf.3", t: "answer", end: true, title: "¿Quién? ¿Tú o él?", how: "Contesta con una oración completa y con énfasis: **c'est … qui / que** o **moi, je…**", items: [
          { q: "Qui a mangé le gâteau ? (moi)", a: ["C'est moi qui ai mangé le gâteau.", "C'est moi qui l'ai mangé.", "C'est moi."], also: ["C'est moi qui l'ai mangé, le gâteau.", "Moi !"], r: ["rlf.qui"] },
          { q: "Tu cherches Paul ? (non / Léa)", a: ["Non, c'est Léa que je cherche."], also: ["Non, ce n'est pas Paul, c'est Léa que je cherche.", "Non, moi, je cherche Léa."], r: ["rlf.que"] },
          { q: "Vous êtes tous végétariens, chez vous ? (mon mari oui, moi non)", a: ["Mon mari, oui, mais moi, je ne suis pas végétarien.", "Mon mari, oui, mais moi, je ne suis pas végétarienne.", "Mon mari est végétarien, mais moi, je ne le suis pas.", "Mon mari est végétarien, mais moi, non.", "Mon mari est végétarien, mais pas moi.", "Mon mari, oui, mais pas moi.", "Mon mari, oui, mais moi, non.", "Mon mari, oui, moi, non.", "Lui, oui, mais pas moi.", "Lui, oui, mais moi, non."], also: ["Mon mari est végétarien, moi non.", "Mon mari, lui, est végétarien, mais pas moi.", "Lui, il est végétarien, mais pas moi.", "Mon mari l'est, mais pas moi."], r: ["rlf.moije"] },
          { q: "Tu habites avec tes parents ? (oui)", a: ["Oui, j'habite avec eux.", "Oui, j'habite avec mes parents."], also: ["Oui, je vis avec eux.", "Oui, avec eux.", "Oui, j'habite chez eux.", "Oui, j'habite encore avec eux."], r: ["rlf.ton"] },
          { q: "Qui fait la cuisine chez toi ? (nous, les enfants)", a: ["C'est nous, les enfants, qui faisons la cuisine.", "C'est nous qui faisons la cuisine.", "C'est nous, les enfants, qui la faisons.", "C'est nous qui la faisons.", "C'est nous, les enfants."], also: ["C'est nous qui cuisinons.", "Nous, les enfants, on fait la cuisine.", "Chez moi, c'est nous, les enfants, qui faisons la cuisine."], r: ["rlf.qui"] },
          { q: "Où est-ce que vous vous êtes connus ? (à Oaxaca)", a: ["C'est à Oaxaca que nous nous sommes connus.", "C'est à Oaxaca qu'on s'est connus.", "C'est à Oaxaca qu'on s'est connu."], also: ["C'est à Oaxaca qu'on s'est rencontrés.", "C'est à Oaxaca que nous nous sommes rencontrés.", "Nous, on s'est connus à Oaxaca."], r: ["rlf.que"] },
          { q: "Ton frère aime le sport. Et toi ? (détester ça)", a: ["Moi, je déteste ça.", "Moi, je déteste le sport.", "Je déteste ça, moi."], also: ["Ah non, moi, je déteste ça !", "Pas moi, je déteste ça.", "Moi, au contraire, je déteste ça."], r: ["rlf.moije"] },
          { q: "Ce cadeau est pour Emma ? (oui)", a: ["Oui, il est pour elle.", "Oui, c'est pour elle.", "Oui, ce cadeau est pour elle."], also: ["Oui, pour elle.", "Oui, c'est un cadeau pour elle.", "Oui, c'est pour elle que je l'ai acheté."], r: ["rlf.ton"] },
        ] },
        // ── 3.23: production — from Spanish ──
        { id: "f3.23", ex: "3.23", t: "translate", end: true, title: "Dilo en francés", how: "Traduce, con el énfasis: **moi, je…** o **c'est … qui / que**.", items: [
          { q: "¡Yo pago!", a: ["C'est moi qui paie !", "Moi, je paie !", "C'est moi qui invite !", "Je paie, moi !"], also: ["C'est moi qui vais payer !"], r: ["rlf.qui"] },
          { q: "Yo no tomo café, pero él sí.", a: ["Moi, je ne bois pas de café, mais lui, oui.", "Moi, je ne bois pas de café, mais lui, si.", "Moi, je ne bois pas de café, mais lui, il en boit.", "Moi, je ne prends pas de café, mais lui, oui.", "Moi, je ne prends pas de café, mais lui, si.", "Moi, je ne prends pas de café, mais lui, il en prend.", "Je ne bois pas de café, mais lui, oui.", "Je ne bois pas de café, mais lui, si."], also: ["Moi, je ne bois pas de café, lui si.", "Moi, je ne bois pas de café, mais lui, il en prend.", "Lui, il boit du café, mais pas moi."], r: ["rlf.moije"] },
          { q: "Ven con nosotros. (tú)", a: ["Viens avec nous."], also: ["Allez, viens avec nous !", "Toi, viens avec nous."], r: ["rlf.ton"] },
          { q: "Eres tú quien tiene los boletos.", a: ["C'est toi qui as les billets.", "C'est toi qui as les tickets."], also: ["Les billets, c'est toi qui les as.", "C'est toi qui as les places."], r: ["rlf.qui"] },
          { q: "Es contigo con quien quiero hablar.", a: ["C'est avec toi que je veux parler.", "C'est à toi que je veux parler.", "C'est avec vous que je veux parler.", "C'est à vous que je veux parler."], also: ["C'est à toi que je voudrais parler.", "C'est avec toi que j'aimerais parler.", "C'est avec toi que je veux discuter."], r: ["rlf.que"] },
          { q: "No puedo vivir sin ellos.", a: ["Je ne peux pas vivre sans eux."], also: ["Sans eux, je ne peux pas vivre.", "Moi, je ne peux pas vivre sans eux.", "Je n'arrive pas à vivre sans eux.", "Je ne peux vivre sans eux."], r: ["rlf.ton"] },
          { q: "Aquí es donde trabajo.", a: ["C'est ici que je travaille.", "C'est là que je travaille."], r: ["rlf.que"] },
          { q: "¿Y tú qué piensas? (con énfasis en *tú*)", a: ["Et toi, qu'est-ce que tu en penses ?", "Et toi, tu en penses quoi ?", "Et toi, qu'en penses-tu ?", "Et toi, qu'est-ce que tu penses ?", "Et toi, tu penses quoi ?", "Et toi, que penses-tu ?", "Toi, qu'est-ce que tu en penses ?", "Qu'est-ce que tu en penses, toi ?"], also: ["Et toi, tu en dis quoi ?", "Et toi, que penses-tu de ça ?"], r: ["rlf.moije"] },
        ] },
        // ── 3.24: production — write your own ──
        { id: "f3.24", ex: "3.24", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Tú y otra persona de tu familia son muy distintos. ¿En qué?", model: ["Moi, je me lève tôt et je suis calme. Ma sœur, elle, elle dort jusqu'à midi et elle parle tout le temps."], check: ["moi, je…", "elle, elle…"], r: ["rlf.moije"] },
          { q: "¿Quién hace qué en tu casa? Usa **c'est … qui**.", model: ["C'est moi qui fais les courses et c'est mon mari qui cuisine."], check: ["c'est moi qui + verbo con je"], r: ["rlf.qui"] },
          { q: "¿Con quién pasas las fiestas? ¿En casa de quién?", model: ["Je vais chez mes parents. Je passe toujours Noël avec eux."], check: ["avec eux, chez elle…"], r: ["rlf.ton"] },
          { q: "¿Dónde y cuándo conociste a tu mejor amigo o amiga?", model: ["C'est à l'université que j'ai connu Pablo. C'est en 2015 que nous sommes devenus amis."], check: ["c'est à… que"], r: ["rlf.que"] },
          { q: "¿Quién te enseñó a leer, a cocinar, a manejar?", model: ["C'est ma mère qui m'a appris à lire et c'est mon oncle qui m'a appris à conduire."], check: ["c'est … qui m'a appris à"], r: ["rlf.qui"] },
          { q: "Todos quieren ir a la playa, menos tú. ¿Qué dices?", model: ["Allez-y sans moi ! Moi, je préfère rester à la maison avec un bon livre."], check: ["sans moi", "moi, je…"], r: ["rlf.ton"] },
          { q: "Algo que buscas exactamente (un color, una talla, un modelo).", model: ["C'est ce modèle que je cherche, mais c'est en noir que je le voudrais."], check: ["c'est … que je…"], r: ["rlf.que"] },
          { q: "Te acusan de algo que no hiciste. Defiéndete.", model: ["Ce n'est pas moi qui ai cassé la lampe ! Moi, j'étais dans le jardin."], check: ["ce n'est pas moi qui ai…"], r: ["rlf.qui"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "3.20": "f3.20", "3.21": "f3.21", "3.22": "f3.22", "3.23": "f3.23", "3.24": "f3.24" });
