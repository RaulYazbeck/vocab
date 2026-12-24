// ── COURSE PACK (FRANÇAIS) · Stage 0 · Artículos: le, la, l', les · un, une, des ──
// One rich sheet (its second estimated sheet goes back to the runway,
// PLAN-FR.md §7): the definite article with its elision, the indefinite one —
// des has no Spanish twin —, and le / la / les for things in general. The
// inventory's 2.1–2.7.
cxPack({
  id: "fr-s0-articles",
  sections: {
    "s0.art": {
      testout: { n: 8, miss: 1 },
      rules: {
        "art.def": "le, la, les: el artículo dice género y número",
        "art.elis": "l' antes de vocal o h muda: l'école, l'homme",
        "art.un": "un, une, des: des nunca se omite",
        "art.gen": "en general, con artículo: j'aime le café",
      },
      sheets: [
        { id: "cxf.art1", title: "le, la, l', les · un, une, des", qn: 3,
          struct: [["un / une / des", "who"], ["algo nuevo", "thing"], ["·", "mid"], ["le / la / l' / les", "end"], ["algo conocido", "thing"]],
          why: "Funcionan como *un, una* y *el, la, los, las*. La diferencia: en francés el artículo **casi nunca se quita**. Donde el español dice *tengo amigos*, el francés dice *j'ai **des** amis*.",
          rid: ["art.def", "art.elis", "art.un", "art.gen"],
          rules: [
            "**le** (masculino), **la** (femenino), **les** (plural, los dos géneros): **le** livre, **la** clé, **les** livres, **les** clés. Como la **-s** del plural no se oye, es el artículo el que te dice si es uno o son varios.",
            "Antes de vocal o de h muda, **le** y **la** se vuelven **l'**: **l'**école, **l'**ami, **l'**hôtel, **l'**heure. **les** no cambia: les écoles. Con h aspirada no hay apóstrofo: **le** haricot, **le** héros.",
            "**un** (masculino), **une** (femenino), **des** (plural). El español dice *tengo hijos* o *hay niños*, sin artículo; el francés pone **des**: J'ai **des** enfants · Il y a **des** voitures.",
            "Para hablar de algo **en general** (gustos, ideas), el francés usa **le, la, l', les**: J'aime **le** café · **Les** enfants aiment **les** gâteaux. Después de aimer, adorer, préférer y détester, siempre.",
          ],
          table: { head: ["", "Uno", "Varios"], rows: [
            ["masculino", "un · **le** livre", "des · **les** livres"],
            ["femenino", "une · **la** clé", "des · **les** clés"],
            ["antes de vocal", "un / une · **l'**ami(e)", "des · **les** ami(e)s"],
          ] },
          ex: [
            ["**L'**école est à côté de **la** gare.", "La escuela está al lado de la estación."],
            ["J'ai **des** amis à Lyon.", "Tengo amigos en Lyon."],
            ["Il y a **une** boulangerie dans **la** rue.", "Hay una panadería en la calle."],
            ["J'aime **le** café, mais je préfère **le** thé.", "Me gusta el café, pero prefiero el té."],
          ],
          trap: "~~J'ai amis~~, ~~il y a voitures~~: en francés no se deja el hueco → J'ai **des** amis · Il y a **des** voitures. Y nunca ~~le école~~ ni ~~la heure~~ → **l'**école, **l'**heure.",
          quiz: [
            { at: "r1", k: "pick", q: "___ clés sont sur la table.", o: ["Les", "La", "Le"], a: 0, why: "clés es plural: **les**, para los dos géneros." },
            { at: "r1", k: "why", q: "¿Cómo sabes, al oír *les livres*, que son varios?", o: ["por el artículo: les", "por la -s de livres", "no se puede saber"], a: 0, why: "La -s de livres no suena; **les** sí se oye distinto de **le**." },
            { at: "r2", k: "pick", q: "___ école commence à huit heures.", o: ["L'", "La", "Le"], a: 0, why: "école empieza con vocal: **l'**école." },
            { at: "r2", k: "pick", q: "¿Cuál está bien?", o: ["l'hôtel", "le hôtel", "la hôtel"], a: 0, why: "La h de hôtel es muda: **l'**hôtel." },
            { at: "r3", k: "type", cx: true, q: "J'ai ___ amis à Paris. (varios)", a: ["des"], r: ["art.un"], why: "*Tengo amigos* → J'ai **des** amis." },
            { at: "r3", k: "pick", q: "Il y a ___ enfants dans le parc.", o: ["des", "les", "un"], a: 0, why: "Varios, sin decir cuáles: **des**." },
            { at: "r4", k: "pick", q: "J'adore ___ chocolat.", o: ["le", "un", "des"], a: 0, why: "En general, después de adorer: **le** chocolat." },
            { at: "r4", k: "order", q: "Arma la oración: Me gusta el té.", a: ["J'", "aime", "le", "thé"], why: "Un gusto es general: **le** thé." },
            { at: "table", k: "pick", q: "Tu as ___ idée ?", o: ["une", "un", "des"], a: 0, why: "idée es femenino: **une** idée." },
            { at: "trap", k: "pick", q: "Hay carros en la calle.", o: ["Il y a des voitures dans la rue.", "Il y a voitures dans la rue."], a: 0, why: "El plural también lleva artículo: **des**." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^(la|une)$", to: "^(le|un)$", rule: "art.def", msg: "Es **{right}**, no {typed}: el sustantivo es masculino." },
        { t: "swap", from: "^(le|un)$", to: "^(la|une)$", rule: "art.def", msg: "Es **{right}**, no {typed}: el sustantivo es femenino." },
        { t: "swap", from: "^(le|la)$", to: "^l'$", rule: "art.elis", msg: "Antes de vocal o h muda, {typed} se vuelve **l'**.", hard: true },
        { t: "swap", from: "^l'$", to: "^(le|la)$", rule: "art.elis", msg: "Aquí no hay apóstrofo: **{right}**." },
        { t: "missing", no: "^(les|de|d'|beaucoup|plein)$", tok: "^des$", rule: "art.un", msg: "Falta **des**: el español deja el hueco (*tengo amigos*); el francés no." },
        { t: "swap", from: "^(du|de)$", to: "^(le|la|l'|les)$", if: "^(aime|adore|deteste|prefere|aimes|aimez|aiment)$", rule: "", msg: "Con *aimer, adorer*, algo en general lleva **le, la, l', les**, no *du*: **{right}**.", hard: true },
        { t: "missing", tok: "^(le|la|l'|les)$", no: "^(un|une|du|des)$", rule: "art.gen", msg: "Falta el artículo: para algo en general, el francés pone **le, la, l'** o **les**." },
        { t: "missing", tok: "^(un|une)$", rule: "art.un", msg: "Falta el artículo **un / une**." },
        { t: "swap", from: "^(un|une|des)$", to: "^(le|la|l'|les)$", rule: "art.gen", msg: "Aquí va **{right}**: es algo en general, o algo que ya se conoce." },
        { t: "swap", from: "^(le|la|l'|les)$", to: "^(un|une|des)$", rule: "art.un", msg: "Aquí va **{right}**: es algo nuevo, sin decir cuál." },
        { t: "swap", from: "^(le|la|l')$", to: "^les$", rule: "art.def", msg: "Son varios: **les**." },
      ],
      drills: [
        // ── 2.1: le, la, l' or les ──
        { id: "f2.1", ex: "2.1", t: "pick", title: "¿le, la, l' o les?", how: "Completa el hueco.", o: ["le", "la", "l'", "les"], items: [
          { q: "J'ouvre ___ porte.", a: ["la"], r: ["art.def"] },
          { q: "Où est ___ hôtel ?", a: ["l'"], r: ["art.elis"] },
          { q: "Tu as ___ clés ?", a: ["les"], r: ["art.def"] },
          { q: "On prend ___ train de midi.", a: ["le"], r: ["art.def"] },
          { q: "Je connais ___ adresse.", a: ["l'"], r: ["art.elis"] },
          { q: "Elle ferme ___ fenêtres.", a: ["les"], r: ["art.def"] },
          { q: "Il lit ___ journal au café.", a: ["le"], r: ["art.def"] },
          { q: "Vous avez ___ heure ?", a: ["l'"], r: ["art.elis"] },
          { q: "Nous cherchons ___ gare.", a: ["la"], r: ["art.def"] },
          { q: "J'aime ___ haricots.", a: ["les"], r: ["art.def", "art.elis"] },
          { q: "Voilà ___ ami de Paul.", a: ["l'"], r: ["art.elis"] },
          { q: "Il ouvre ___ frigo.", a: ["le"], r: ["art.def"] },
        ] },
        // ── 2.2: un, une or des ──
        { id: "f2.2", ex: "2.2", t: "type", title: "un, une o des", how: "Escribe el artículo: algo nuevo, sin decir cuál.", items: [
          { q: "Il y a ___ table et deux chaises.", a: ["une"], r: ["art.un"] },
          { q: "J'ai ___ amis à Marseille.", a: ["des"], r: ["art.un"] },
          { q: "Elle cherche ___ appartement.", a: ["un"], r: ["art.un"] },
          { q: "Il y a ___ voitures dans la rue.", a: ["des"], r: ["art.un"] },
          { q: "Tu veux ___ banane ?", a: ["une"], r: ["art.un"] },
          { q: "Ils ont ___ enfants ?", a: ["des"], r: ["art.un"] },
          { q: "C'est ___ bon restaurant.", a: ["un"], r: ["art.un"] },
          { q: "Nous avons ___ questions.", a: ["des"], r: ["art.un"] },
          { q: "Je voudrais ___ café, s'il vous plaît.", a: ["un"], r: ["art.un"] },
          { q: "Il porte ___ lunettes.", a: ["des"], r: ["art.un"] },
        ] },
        // ── 2.3: un → le ──
        { id: "f2.3", ex: "2.3", t: "transform", title: "De «un» a «el»", how: "Cambia un / une / des por le / la / l' / les.", d: ["le", "la"], items: [
          { q: "un livre", a: ["le livre"], r: ["art.def"] },
          { q: "une école", a: ["l'école"], r: ["art.elis"] },
          { q: "des clés", a: ["les clés"], r: ["art.def"] },
          { q: "un hôtel", a: ["l'hôtel"], r: ["art.elis"] },
          { q: "une rue", a: ["la rue"], r: ["art.def"] },
          { q: "des hommes", a: ["les hommes"], r: ["art.def"] },
          { q: "une idée", a: ["l'idée"], r: ["art.elis"] },
          { q: "un haricot", a: ["le haricot"], r: ["art.elis"] },
          { q: "une pharmacie", a: ["la pharmacie"], r: ["art.def"] },
          { q: "un enfant", a: ["l'enfant"], r: ["art.elis"] },
        ] },
        // ── things in general ──
        { id: "fx.art.1", t: "type", title: "En general", how: "Escribe **le**, **la**, **l'** o **les**: se habla de la cosa en general.", items: [
          { q: "J'aime ___ café.", a: ["le"], r: ["art.gen"] },
          { q: "Les enfants adorent ___ gâteaux.", a: ["les"], r: ["art.gen"] },
          { q: "Je préfère ___ été.", a: ["l'"], r: ["art.elis", "art.gen"] },
          { q: "Elle déteste ___ pluie.", a: ["la"], r: ["art.gen"] },
          { q: "Vous aimez ___ musique française ?", a: ["la"], r: ["art.gen"] },
          { q: "___ chats dorment beaucoup.", a: ["Les"], r: ["art.gen"] },
          { q: "Il aime ___ sport.", a: ["le"], r: ["art.gen"] },
          { q: "On adore ___ fromage.", a: ["le"], r: ["art.gen"] },
          { q: "Je n'aime pas ___ lundis.", a: ["les"], r: ["art.gen"] },
          { q: "Tu préfères ___ eau froide ?", a: ["l'"], r: ["art.elis", "art.gen"] },
        ] },
        // ── 2.4: answer with an article ──
        { id: "f2.4", ex: "2.4", t: "answer", title: "¿Qué es? ¿Qué te gusta?", how: "Contesta con una oración completa y la palabra entre paréntesis, con su artículo.", items: [
          { q: "Qu'est-ce que c'est ? (livre)", a: ["C'est un livre."], also: ["Ça, c'est un livre."], r: ["art.un"] },
          { q: "Qu'est-ce que tu cherches ? (les clés)", a: ["Je cherche les clés.", "Je cherche mes clés."], r: ["art.def"] },
          { q: "Qu'est-ce que tu préfères ? (thé)", a: ["Je préfère le thé."], r: ["art.gen"] },
          { q: "Qu'est-ce que c'est ? (photo)", a: ["C'est une photo."], r: ["art.un"] },
          { q: "Qu'est-ce que tu aimes ? (chocolat)", a: ["J'aime le chocolat.", "J'aime bien le chocolat.", "J'aime beaucoup le chocolat."], also: ["J'adore le chocolat."], r: ["art.gen"] },
          { q: "Qu'est-ce qu'il y a dans la rue ? (voitures)", a: ["Il y a des voitures.", "Dans la rue, il y a des voitures.", "Il y a des voitures dans la rue."], r: ["art.un"] },
          { q: "Qu'est-ce que tu détestes ? (hiver)", a: ["Je déteste l'hiver."], r: ["art.elis", "art.gen"] },
          { q: "Qu'est-ce que tu vois ? (église)", a: ["Je vois une église.", "Je vois l'église."], r: ["art.un"] },
          { q: "Qu'est-ce que tu as dans ton sac ? (stylos)", a: ["J'ai des stylos.", "J'ai des stylos dans mon sac.", "Dans mon sac, j'ai des stylos."], also: ["Il y a des stylos dans mon sac.", "Dans mon sac, il y a des stylos."], r: ["art.un"] },
          { q: "Qu'est-ce que tu adores ? (fêtes)", a: ["J'adore les fêtes."], r: ["art.gen"] },
        ] },
        // ── correct the mistake ──
        { id: "fx.art.2", t: "transform", title: "Corrige el error", how: "Escribe la oración bien.", place: false, fix: true, items: [
          { q: "Le école est grande.", a: ["L'école est grande."], r: ["art.elis"] },
          { q: "J'ai amis à Paris.", a: ["J'ai des amis à Paris."], r: ["art.un"] },
          { q: "J'aime café.", a: ["J'aime le café."], r: ["art.gen"] },
          { q: "Il y a enfants dans le parc.", a: ["Il y a des enfants dans le parc."], r: ["art.un"] },
          { q: "Je préfère été.", a: ["Je préfère l'été."], r: ["art.elis", "art.gen"] },
          { q: "La hôtel est cher.", a: ["L'hôtel est cher."], r: ["art.elis"] },
          { q: "Enfants aiment le chocolat.", a: ["Les enfants aiment le chocolat."], r: ["art.gen"] },
          { q: "Elle a questions.", a: ["Elle a des questions."], r: ["art.un"] },
          { q: "J'adore une musique.", a: ["J'adore la musique."], r: ["art.gen"] },
          { q: "L'haricots sont prêts.", a: ["Les haricots sont prêts."], r: ["art.def", "art.elis"] },
        ] },
        // ── 2.5: production — build it ──
        { id: "f2.5", ex: "2.5", t: "compose", end: true, title: "Constrúyela tú", how: "Arma la oración: conjuga el verbo y pon el artículo que falta.", d: ["le", "des"], items: [
          { w: ["je", "aimer", "café"], a: ["J'aime le café."], r: ["art.gen"] },
          { w: ["il y a", "enfants", "dans", "rue"], a: ["Il y a des enfants dans la rue.", "Dans la rue, il y a des enfants."], r: ["art.un", "art.def"] },
          { w: ["elle", "chercher", "hôtel"], a: ["Elle cherche un hôtel.", "Elle cherche l'hôtel."], r: ["art.un", "art.elis"] },
          { w: ["nous", "avoir", "amis", "à Lyon"], a: ["Nous avons des amis à Lyon."], also: ["À Lyon, nous avons des amis."], r: ["art.un"] },
          { w: ["école", "être", "petite"], a: ["L'école est petite."], r: ["art.elis"] },
          { w: ["tu", "préférer", "thé"], a: ["Tu préfères le thé.", "Tu préfères le thé ?"], r: ["art.gen"] },
          { w: ["clés", "être", "sur", "table"], a: ["Les clés sont sur la table."], r: ["art.def"] },
          { w: ["ils", "détester", "hiver"], a: ["Ils détestent l'hiver."], r: ["art.elis", "art.gen"] },
          { w: ["je", "vouloir", "café", "et", "croissant"], a: ["Je veux un café et un croissant.", "Je veux du café et un croissant."], r: ["art.un"] },
          { w: ["chats", "aimer", "lait"], a: ["Les chats aiment le lait."], r: ["art.gen"] },
        ] },
        // ── 2.6: production — from Spanish ──
        { id: "f2.6", ex: "2.6", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. No dejes huecos: el francés pone el artículo.", items: [
          { q: "Tengo amigos en Francia.", a: ["J'ai des amis en France."], also: ["En France, j'ai des amis.", "J'ai des copains en France."], r: ["art.un"] },
          { q: "Me gusta el queso.", a: ["J'aime le fromage.", "J'aime bien le fromage."], r: ["art.gen"] },
          { q: "La escuela está cerca.", a: ["L'école est près d'ici.", "L'école est tout près.", "L'école est près.", "L'école est à côté.", "L'école est proche.", "L'école n'est pas loin."], also: ["L'école est tout près d'ici."], r: ["art.elis"] },
          { q: "Hay niños en el parque.", a: ["Il y a des enfants dans le parc.", "Il y a des enfants au parc.", "Dans le parc, il y a des enfants."], also: ["Au parc, il y a des enfants."], r: ["art.un"] },
          { q: "¿Tienes hijos?", a: ["Tu as des enfants ?"], r: ["art.un"] },
          { q: "Prefiero el té.", a: ["Je préfère le thé."], r: ["art.gen"] },
          { q: "El hotel es caro.", a: ["L'hôtel est cher."], also: ["L'hôtel coûte cher."], r: ["art.elis"] },
          { q: "Las llaves están aquí.", a: ["Les clés sont ici.", "Les clés sont là."], r: ["art.def"] },
          { q: "Ella tiene una idea.", a: ["Elle a une idée."], r: ["art.un"] },
          { q: "A los niños les gustan los pasteles.", a: ["Les enfants aiment les gâteaux."], also: ["Les enfants aiment bien les gâteaux."], r: ["art.gen"] },
        ] },
        // ── 2.7: production — write your own ──
        { id: "f2.7", ex: "2.7", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Dos cosas que te gustan y una que no.", model: ["J'aime la musique et le cinéma. Je n'aime pas la pluie."], check: ["después de aimer: le, la, l' o les"], r: ["art.gen"] },
          { q: "¿Qué hay en tu calle? Tres cosas.", model: ["Dans ma rue, il y a une école, un café et des arbres."], check: ["un / une / des en cada cosa", "el plural lleva des"], r: ["art.un"] },
          { q: "¿Qué hay en tu mesa ahora?", model: ["Sur ma table, il y a un ordinateur, une tasse et des livres."], check: ["un / une según el género", "des para varios"], r: ["art.un"] },
          { q: "Di qué prefieres: el verano o el invierno, y por qué.", model: ["Je préfère l'été, parce que j'aime la chaleur."], check: ["l' antes de vocal: l'été, l'hiver"], r: ["art.elis", "art.gen"] },
          { q: "Tu familia o tus amigos: ¿a quién tienes en otra ciudad?", model: ["J'ai des amis à Lyon et un frère à Guadalajara."], check: ["des amis, no solo amis"], r: ["art.un"] },
          { q: "Algo que les gusta a los niños y algo que detestan.", model: ["Les enfants aiment les gâteaux et détestent les légumes."], check: ["les para hablar en general"], r: ["art.gen"] },
          { q: "Pide dos cosas en un café.", model: ["Bonjour, je voudrais un café et un croissant, s'il vous plaît."], check: ["un café, un croissant: con artículo"], r: ["art.un"] },
          { q: "¿Dónde está tu escuela, tu oficina o tu hotel? Una oración.", model: ["L'hôtel est à côté de la gare."], check: ["l' antes de vocal o h muda"], r: ["art.def", "art.elis"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({
  "2.1": "f2.1", "2.2": "f2.2", "2.3": "f2.3", "2.4": "f2.4", "2.5": "f2.5", "2.6": "f2.6", "2.7": "f2.7",
});
