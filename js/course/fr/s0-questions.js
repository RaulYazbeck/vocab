// ── COURSE PACK (FRANÇAIS) · Stage 0 · Preguntas sí / no ──
// Two sheets: the two ways of every day (intonation, est-ce que) and the answer si;
// then inversion, its -t- and the noun subject. A question's other forms count
// as right everywhere the task doesn't fix one (fixed: true). The inventory's
// 4.1–4.7.
cxPack({
  id: "fr-s0-questions",
  sections: {
    "s0.q": {
      testout: { n: 6, miss: 1 },
      rules: {
        "qst.int": "con la voz: Tu viens ?",
        "qst.est": "est-ce que + oración normal: Est-ce que tu viens ?",
        "qst.si": "a una pregunta con pas, «sí» se dice si",
        "qst.inv": "inversión con guion: Viens-tu ?",
        "qst.t": "entre dos vocales, -t-: Parle-t-il ? A-t-elle ?",
        "qst.noun": "con un nombre: Marie vient-elle ?",
      },
      sheets: [
        { id: "cxf.qst1", title: "Preguntar: la voz y est-ce que", qn: 3,
          struct: [["Est-ce que", "aux"], ["tu", "who"], ["viens", "verb"], ["ce soir ?", "end"]],
          why: "El francés tiene **tres** formas de preguntar lo mismo. Las dos de todos los días son fáciles: como en español, basta subir la voz; o se pone **est-ce que** al principio y ya.",
          rid: ["qst.int", "qst.est", "qst.si"],
          rules: [
            "**Con la voz.** La oración no cambia, solo sube al final: Tu viens. → **Tu viens ?** Es lo más común al hablar. Por escrito, el francés solo pone el signo del final, con un espacio antes.",
            "**Con est-ce que.** Se pone al principio y todo lo demás queda igual: **Est-ce que** tu viens ? Antes de vocal, **est-ce qu'**: **Est-ce qu'**il vient ? Sirve siempre, con amigos y con desconocidos.",
            "Para contestar: **oui** o **non**. Pero si la pregunta es negativa y la respuesta es *sí*, se dice **si**: Tu ne viens pas ? — **Si**, je viens !",
          ],
          table: { head: ["Oración", "Con la voz", "Con est-ce que"], rows: [
            ["Tu viens.", "Tu viens ?", "**Est-ce que** tu viens ?"],
            ["Il a faim.", "Il a faim ?", "**Est-ce qu'**il a faim ?"],
            ["C'est loin.", "C'est loin ?", "**Est-ce que** c'est loin ?"],
          ] },
          ex: [
            ["**Tu as** faim ?", "¿Tienes hambre?"],
            ["**Est-ce que** vous avez une chambre ?", "¿Tiene una habitación?"],
            ["Tu n'aimes pas le café ? — **Si**, j'adore ça !", "¿No te gusta el café? — ¡Sí, me encanta!"],
          ],
          trap: "Después de **est-ce que**, la oración va en su orden normal: ~~Est-ce que viens-tu ?~~ → Est-ce que **tu viens** ? No se usan las dos formas a la vez.",
          quiz: [
            { at: "r1", k: "pick", q: "Haz la pregunta con la voz: *Tu parles français.*", o: ["Tu parles français ?", "Est-ce tu parles français ?", "Parles français ?"], a: 0, why: "La oración no cambia: solo sube la voz." },
            { at: "r1", k: "order", q: "Arma la pregunta, con la voz: ¿Tienes hambre?", a: ["Tu", "as", "faim"], why: "El mismo orden que la oración." },
            { at: "r2", k: "pick", q: "___ tu viens ce soir ?", o: ["Est-ce que", "Est-ce", "Que"], a: 0, why: "La fórmula completa: **est-ce que**." },
            { at: "r2", k: "type", cx: true, q: "Est-ce ___ il vient ?", a: ["qu'"], r: ["qst.est"], why: "que → **qu'** antes de vocal." },
            { at: "r3", k: "pick", q: "Tu n'as pas faim ? — ___, j'ai très faim !", o: ["Si", "Oui", "Non"], a: 0, why: "A una pregunta negativa, *sí* es **si**." },
            { at: "r3", k: "pick", q: "Tu as faim ? — ___, un peu.", o: ["Oui", "Si", "Ne"], a: 0, why: "La pregunta no es negativa: **oui**." },
            { at: "table", k: "pick", q: "C'est loin. → ___ loin ?", o: ["Est-ce que c'est", "Est-ce que est", "Est-ce c'est"], a: 0, why: "est-ce que + la oración completa." },
            { at: "trap", k: "pick", q: "¿Hablas inglés?", o: ["Est-ce que tu parles anglais ?", "Est-ce que parles-tu anglais ?", "Est-ce tu parles anglais ?"], a: 0, why: "Después de est-ce que, el orden normal: **tu parles**." },
          ] },
        { id: "cxf.qst2", title: "La inversión: Viens-tu ?", qn: 3,
          struct: [["Viens", "verb"], ["-", "mid"], ["tu", "who"], ["ce soir ?", "end"]],
          why: "La tercera forma es más formal: cartas, hoteles, entrevistas, preguntas de examen. Tienes que **entenderla** siempre y saber usarla con **vous**: *Avez-vous… ? Pouvez-vous… ?*",
          rid: ["qst.inv", "qst.t", "qst.noun"],
          rules: [
            "El pronombre pasa **después** del verbo, con un guion: Vous avez → **Avez-vous** une chambre ? · Tu viens → **Viens-tu** ? Con **je** casi no se usa.",
            "Si el verbo termina en vocal y sigue **il, elle** u **on**, se mete **-t-** para que suene bien: Parle**-t-**il ? · A**-t-**elle faim ? · Va**-t-**on au cinéma ? Si ya termina en *t* o *d*, no hace falta: Est**-il** là ?",
            "Con un nombre, el nombre se queda en su lugar y el pronombre lo repite después del verbo: **Marie** vient-**elle** ? · **Tes parents** habitent-**ils** ici ?",
          ],
          table: { head: ["Oración", "Inversión"], rows: [
            ["Vous avez l'heure.", "**Avez-vous** l'heure ?"],
            ["Il parle anglais.", "**Parle-t-il** anglais ?"],
            ["Elle est là.", "**Est-elle** là ?"],
            ["Paul vient.", "Paul **vient-il** ?"],
          ] },
          ex: [
            ["**Avez-vous** une table pour deux ?", "¿Tiene una mesa para dos?"],
            ["Votre fils **parle-t-il** français ?", "¿Su hijo habla francés?"],
            ["**Y a-t-il** une pharmacie ici ?", "¿Hay una farmacia aquí?"],
          ],
          trap: "~~A il faim ?~~ se oye como un tropiezo entre dos vocales: → **A-t-il** faim ? Y con un nombre, ~~Vient Marie ?~~ es español: → Marie **vient-elle** ?",
          quiz: [
            { at: "r1", k: "pick", q: "Vous avez l'heure. → ___ l'heure ?", o: ["Avez-vous", "Vous-avez", "Est-ce que avez-vous"], a: 0, why: "Verbo, guion, pronombre." },
            { at: "r1", k: "type", cx: true, q: "Tu viens. → ___-tu ?", a: ["Viens"], r: ["qst.inv"], why: "El verbo primero: **Viens**-tu ?" },
            { at: "r2", k: "pick", q: "Il a faim. → ___ faim ?", o: ["A-t-il", "A il", "A-il"], a: 0, why: "Dos vocales: se mete **-t-**." },
            { at: "r2", k: "pick", q: "Elle est là. → ___ là ?", o: ["Est-elle", "Est-t-elle", "Elle-est"], a: 0, why: "*est* ya termina en t: no hace falta otra." },
            { at: "r3", k: "pick", q: "¿Viene Marie?", o: ["Marie vient-elle ?", "Vient Marie ?", "Vient-elle Marie ?"], a: 0, why: "El nombre primero; **elle** lo repite." },
            { at: "r3", k: "type", cx: true, q: "Paul parle-t-___ anglais ?", a: ["il"], r: ["qst.noun"], why: "El pronombre de Paul: **il**." },
            { at: "table", k: "pick", q: "Il parle anglais. → ___ anglais ?", o: ["Parle-t-il", "Parle-il", "Parle-t'il"], a: 0, why: "-t- entre guiones, sin apóstrofo." },
            { at: "trap", k: "pick", q: "¿Ella tiene hijos?", o: ["A-t-elle des enfants ?", "A elle des enfants ?", "Elle-a des enfants ?"], a: 0, why: "a + elle → **a-t-elle**." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "missing", tok: "^(que|qu')$", rule: "qst.est", msg: "La fórmula es completa: **est-ce que** (**qu'** antes de vocal)." },
        { t: "seq", no: "^(ne|n')$", seq: ["(a|aime|parle|va|habite|travaille|mange|cherche|reste)", "(il|elle|on)"], rule: "", msg: "Entre el verbo que termina en vocal e il / elle / on va **-t-**: a-**t**-il, parle-**t**-elle.", hard: true },
        { t: "swap", from: "^(suis|es|est|sommes|etes|sont)$", to: "^(ai|as|a|avons|avez|ont)$", if: "^(faim|soif|ans|froid|chaud|peur|sommeil)$", rule: "", msg: "*Tener hambre, sed, años* va con **avoir**: **{right}**.", hard: true },
        { t: "missing", tok: "^t$", rule: "qst.t", msg: "Entre el verbo que termina en vocal e il / elle / on va **-t-**: a-t-il, parle-t-elle." },
        { t: "swap", from: "^oui$", to: "^si$", rule: "qst.si", msg: "A una pregunta negativa, *sí* se dice **si**." },
        { t: "swap", from: "^si$", to: "^oui$", rule: "qst.si", msg: "La pregunta no es negativa: **oui**." },
        { t: "missing", tok: "^(il|elle|ils|elles)$", rule: "qst.noun", msg: "Con un nombre, el pronombre lo repite después del verbo: *Marie vient-**elle** ?*" },
        { t: "order", rule: "qst.inv", msg: "Las palabras están bien, el orden no: con est-ce que, orden normal; sin él, verbo-pronombre.", whole: true },
      ],
      drills: [
        // ── 4.1: est-ce que in front ──
        { id: "f4.1", ex: "4.1", t: "transform", title: "Con est-ce que", how: "Haz la pregunta con **est-ce que**.", fixed: true, place: false, items: [
          { q: "Tu viens ce soir.", a: ["Est-ce que tu viens ce soir ?"], r: ["qst.est"] },
          { q: "Il a une voiture.", a: ["Est-ce qu'il a une voiture ?"], r: ["qst.est"] },
          { q: "Vous parlez espagnol.", a: ["Est-ce que vous parlez espagnol ?"], r: ["qst.est"] },
          { q: "C'est loin.", a: ["Est-ce que c'est loin ?"], r: ["qst.est"] },
          { q: "Elle travaille ici.", a: ["Est-ce qu'elle travaille ici ?"], r: ["qst.est"] },
          { q: "Tu as des enfants.", a: ["Est-ce que tu as des enfants ?"], r: ["qst.est"] },
          { q: "On prend le métro.", a: ["Est-ce qu'on prend le métro ?"], r: ["qst.est"] },
          { q: "Le musée est ouvert.", a: ["Est-ce que le musée est ouvert ?"], r: ["qst.est"] },
          { q: "Ils habitent à Paris.", a: ["Est-ce qu'ils habitent à Paris ?"], r: ["qst.est"] },
          { q: "Il y a un café ici.", a: ["Est-ce qu'il y a un café ici ?"], r: ["qst.est"] },
        ] },
        // ── oui, non or si ──
        { id: "fx.qst.1", t: "pick", title: "¿oui, non o si?", how: "Elige la respuesta que queda.", o: ["Oui", "Non", "Si"], items: [
          { q: "Tu ne viens pas ? — ___, je viens !", a: ["Si"], r: ["qst.si"] },
          { q: "Tu viens ? — ___, j'arrive.", a: ["Oui"], r: ["qst.si"] },
          { q: "Tu n'as pas faim ? — ___, je n'ai pas faim.", a: ["Non"], r: ["qst.si"] },
          { q: "Vous n'aimez pas le fromage ? — ___, j'adore ça !", a: ["Si"], r: ["qst.si"] },
          { q: "Il parle français ? — ___, un peu.", a: ["Oui"], r: ["qst.si"] },
          { q: "Ce n'est pas loin ? — ___, c'est très loin.", a: ["Si"], r: ["qst.si"] },
          { q: "Il y a du pain ? — ___, il n'y a plus de pain.", a: ["Non"], r: ["qst.si"] },
          { q: "Tu ne travailles pas aujourd'hui ? — ___, à midi.", a: ["Si"], r: ["qst.si"] },
        ] },
        // ── 4.2: inversion ──
        { id: "f4.2", ex: "4.2", t: "transform", title: "Con inversión", how: "Haz la pregunta con inversión: verbo, guion, pronombre.", fixed: true, place: false, items: [
          { q: "Vous avez l'heure.", a: ["Avez-vous l'heure ?"], r: ["qst.inv"] },
          { q: "Tu viens demain.", a: ["Viens-tu demain ?"], r: ["qst.inv"] },
          { q: "Vous êtes mexicain.", a: ["Êtes-vous mexicain ?"], r: ["qst.inv"] },
          { q: "Il a faim.", a: ["A-t-il faim ?"], r: ["qst.t"] },
          { q: "Elle parle anglais.", a: ["Parle-t-elle anglais ?"], r: ["qst.t"] },
          { q: "Tu aimes le café.", a: ["Aimes-tu le café ?"], r: ["qst.inv"] },
          { q: "Il est en retard.", a: ["Est-il en retard ?"], r: ["qst.inv", "qst.t"] },
          { q: "On va au cinéma.", a: ["Va-t-on au cinéma ?"], r: ["qst.t"] },
          { q: "Vous parlez français.", a: ["Parlez-vous français ?"], r: ["qst.inv"] },
          { q: "Ils habitent ici.", a: ["Habitent-ils ici ?"], r: ["qst.inv", "qst.t"] },
        ] },
        // ── -t- or not ──
        { id: "fx.qst.2", t: "pick", title: "¿Con -t- o sin -t-?", how: "Elige la forma correcta.", items: [
          { q: "___ des enfants ?", o: ["A-t-il", "A-il", "A il"], a: ["A-t-il"], r: ["qst.t"] },
          { q: "___ française ?", o: ["Est-elle", "Est-t-elle", "Elle-est"], a: ["Est-elle"], r: ["qst.t"] },
          { q: "___ à Lyon ?", o: ["Habite-t-il", "Habite-il", "Habite il"], a: ["Habite-t-il"], r: ["qst.t"] },
          { q: "___ le bus ?", o: ["Prend-il", "Prend-t-il", "Il-prend"], a: ["Prend-il"], r: ["qst.t"] },
          { q: "___ au marché ?", o: ["Va-t-elle", "Va-elle", "Va elle"], a: ["Va-t-elle"], r: ["qst.t"] },
          { q: "___ une pharmacie ici ?", o: ["Y a-t-il", "Y a-il", "Il-y-a"], a: ["Y a-t-il"], r: ["qst.t"] },
          { q: "___ le chocolat ?", o: ["Aiment-ils", "Aiment-t-ils", "Ils-aiment"], a: ["Aiment-ils"], r: ["qst.inv", "qst.t"] },
          { q: "___ du sport ?", o: ["Fait-elle", "Fait-t-elle", "Elle-fait"], a: ["Fait-elle"], r: ["qst.t"] },
        ] },
        // ── 4.3: a noun as the subject ──
        { id: "f4.3", ex: "4.3", t: "transform", title: "Con un nombre", how: "Haz la pregunta con inversión: el nombre se queda y el pronombre lo repite.", fixed: true, place: false, items: [
          { q: "Marie vient.", a: ["Marie vient-elle ?"], r: ["qst.noun"] },
          { q: "Paul parle anglais.", a: ["Paul parle-t-il anglais ?"], r: ["qst.t", "qst.noun"] },
          { q: "Tes parents habitent ici.", a: ["Tes parents habitent-ils ici ?"], r: ["qst.noun"] },
          { q: "Le train est en retard.", a: ["Le train est-il en retard ?"], r: ["qst.noun"] },
          { q: "Ana a des enfants.", a: ["Ana a-t-elle des enfants ?"], r: ["qst.t", "qst.noun"] },
          { q: "La gare est loin.", a: ["La gare est-elle loin ?"], r: ["qst.noun"] },
          { q: "Les magasins sont ouverts.", a: ["Les magasins sont-ils ouverts ?"], r: ["qst.noun"] },
          { q: "Votre fils aime le sport.", a: ["Votre fils aime-t-il le sport ?"], r: ["qst.t", "qst.noun"] },
        ] },
        // ── correct the mistake ──
        { id: "fx.qst.3", t: "transform", title: "Corrige el error", how: "Escribe la pregunta bien.", place: false, fix: true, fixed: true, items: [
          { q: "Est-ce que viens-tu ?", a: ["Est-ce que tu viens ?", "Viens-tu ?", "Tu viens ?"], r: ["qst.est", "qst.inv"] },
          { q: "A il une voiture ?", a: ["A-t-il une voiture ?", "Il a une voiture ?", "Est-ce qu'il a une voiture ?"], r: ["qst.t"] },
          { q: "Est-ce il parle français ?", a: ["Est-ce qu'il parle français ?", "Il parle français ?", "Parle-t-il français ?"], r: ["qst.est"] },
          { q: "Vient Marie ?", a: ["Marie vient-elle ?", "Marie vient ?", "Est-ce que Marie vient ?"], r: ["qst.noun"] },
          { q: "Tu ne viens pas ? — Oui, je viens.", a: ["Tu ne viens pas ? — Si, je viens."], r: ["qst.si"] },
          { q: "Parle-elle anglais ?", a: ["Parle-t-elle anglais ?", "Elle parle anglais ?", "Est-ce qu'elle parle anglais ?"], r: ["qst.t"] },
          { q: "Est-ce que as faim ?", a: ["Est-ce que tu as faim ?", "Tu as faim ?", "As-tu faim ?"], r: ["qst.est"] },
          { q: "Vous-avez une chambre ?", a: ["Avez-vous une chambre ?", "Vous avez une chambre ?", "Est-ce que vous avez une chambre ?"], r: ["qst.inv"] },
        ] },
        // ── 4.4: production — answer ──
        { id: "f4.4", ex: "4.4", t: "answer", end: true, title: "Contesta: oui, non, si", how: "Oración completa, como dice el paréntesis.", items: [
          { q: "Est-ce que tu parles espagnol ? (oui)", a: ["Oui, je parle espagnol."], r: ["qst.est"] },
          { q: "Tu n'aimes pas le chocolat ? (¡claro que sí!)", a: ["Si, j'aime le chocolat.", "Si, j'aime bien le chocolat.", "Si, j'adore le chocolat.", "Si, j'aime beaucoup le chocolat."], also: ["Mais si, j'aime le chocolat !", "Si, j'aime ça.", "Si, j'adore ça !"], r: ["qst.si"] },
          { q: "Avez-vous des enfants ? (oui, deux)", a: ["Oui, j'ai deux enfants.", "Oui, nous avons deux enfants.", "Oui, on a deux enfants.", "Oui, j'en ai deux."], also: ["Oui, on en a deux.", "Oui, nous en avons deux."], r: ["qst.inv"] },
          { q: "Est-ce que le musée est ouvert ? (non)", a: ["Non, il n'est pas ouvert.", "Non, le musée n'est pas ouvert.", "Non, il est fermé.", "Non, le musée est fermé."], r: ["qst.est"] },
          { q: "Vous n'êtes pas français ? (¡claro que sí!)", a: ["Si, je suis français.", "Si, je suis française.", "Si, nous sommes français.", "Si, nous sommes françaises.", "Si, on est français.", "Si, on est françaises."], also: ["Mais si, je suis français.", "Si, si, je suis français."], r: ["qst.si"] },
          { q: "Paul habite-t-il à Lyon ? (oui)", a: ["Oui, il habite à Lyon.", "Oui, Paul habite à Lyon."], also: ["Oui, il y habite."], r: ["qst.t", "qst.noun"] },
          { q: "Tu viens ce soir ? (oui)", a: ["Oui, je viens.", "Oui, je viens ce soir."], r: ["qst.int"] },
          { q: "Marie a-t-elle une voiture ? (non)", a: ["Non, elle n'a pas de voiture.", "Non, Marie n'a pas de voiture."], also: ["Non, elle n'en a pas."], r: ["qst.t", "qst.noun"] },
        ] },
        // ── 4.5: production — build the question ──
        { id: "f4.5", ex: "4.5", t: "compose", end: true, title: "Haz la pregunta", how: "Arma una pregunta y conjuga el verbo. Vale cualquiera de las tres formas.", items: [
          { w: ["tu", "avoir", "faim"], a: ["Tu as faim ?"], r: ["qst.int", "qst.est"] },
          { w: ["vous", "parler", "espagnol"], a: ["Vous parlez espagnol ?"], r: ["qst.int", "qst.est", "qst.inv"] },
          { w: ["il", "habiter", "à Paris"], a: ["Il habite à Paris ?"], r: ["qst.est", "qst.t"] },
          { w: ["vous", "avoir", "une table pour deux"], a: ["Vous avez une table pour deux ?"], r: ["qst.int", "qst.inv"] },
          { w: ["tu", "aimer", "la musique"], a: ["Tu aimes la musique ?"], r: ["qst.int", "qst.est"] },
          { w: ["elle", "être", "mexicaine"], a: ["Elle est mexicaine ?"], r: ["qst.est"] },
          { w: ["on", "prendre", "un taxi"], a: ["On prend un taxi ?"], r: ["qst.int"] },
          { w: ["ils", "avoir", "des enfants"], a: ["Ils ont des enfants ?"], r: ["qst.int", "qst.est"] },
        ] },
        // ── 4.6: production — from Spanish ──
        { id: "f4.6", ex: "4.6", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. Vale cualquiera de las tres formas.", items: [
          { q: "¿Tienes hambre?", a: ["Tu as faim ?"], r: ["qst.int", "qst.est"] },
          { q: "¿Habla usted inglés?", a: ["Vous parlez anglais ?"], r: ["qst.int", "qst.est", "qst.inv"] },
          { q: "¿Está lejos?", a: ["C'est loin ?", "Est-ce loin ?", "Est-ce que c'est loin ?", "C'est loin d'ici ?", "Est-ce loin d'ici ?", "Est-ce que c'est loin d'ici ?"], r: ["qst.int", "qst.est"] },
          { q: "¿Hay una farmacia aquí?", a: ["Il y a une pharmacie ici ?", "Il y a une pharmacie par ici ?", "Y a-t-il une pharmacie ici ?", "Y a-t-il une pharmacie par ici ?", "Est-ce qu'il y a une pharmacie ici ?", "Est-ce qu'il y a une pharmacie par ici ?"], also: ["Est-ce qu'il y a une pharmacie près d'ici ?", "Il y a une pharmacie près d'ici ?"], r: ["qst.est", "qst.t"] },
          { q: "¿Tiene usted una habitación?", a: ["Vous avez une chambre ?"], also: ["Vous avez une chambre libre ?", "Avez-vous une chambre libre ?", "Auriez-vous une chambre ?"], r: ["qst.int", "qst.inv"] },
          { q: "¿Marie viene mañana?", a: ["Marie vient demain ?", "Est-ce que Marie vient demain ?", "Marie vient-elle demain ?"], also: ["Demain, Marie vient ?", "Marie, elle vient demain ?", "Est-ce que demain Marie vient ?"], r: ["qst.est", "qst.noun"] },
          { q: "¿Él tiene hijos?", a: ["Il a des enfants ?"], r: ["qst.t"] },
          { q: "¿No vienes? — ¡Sí, sí voy!", a: ["Tu ne viens pas ? — Si, je viens !", "Tu viens pas ? — Si, je viens !", "Tu ne viens pas ? — Si, si, je viens !"], also: ["Tu ne viens pas ? — Mais si, je viens !", "Tu ne viens pas ? — Si, j'arrive !", "Ne viens-tu pas ? — Si, je viens !"], r: ["qst.si"] },
          { q: "¿Les gusta el café? (a ustedes)", a: ["Vous aimez le café ?", "Vous aimez bien le café ?"], r: ["qst.int"] },
          { q: "¿El museo está abierto?", a: ["Le musée est ouvert ?", "Est-ce que le musée est ouvert ?", "Le musée est-il ouvert ?"], also: ["Il est ouvert, le musée ?", "Le musée, il est ouvert ?"], r: ["qst.est", "qst.noun"] },
        ] },
        // ── 4.7: production — write your own ──
        { id: "f4.7", ex: "4.7", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Llegas a un hotel: haz dos preguntas.", model: ["Avez-vous une chambre pour deux personnes ? Est-ce qu'il y a le wifi ?"], check: ["vous", "est-ce que o inversión"], r: ["qst.est", "qst.inv"] },
          { q: "Conoces a alguien en una fiesta: tres preguntas con tu.", model: ["Tu habites ici ? Tu es étudiant ? Tu aimes danser ?"], check: ["solo con la voz: el orden no cambia"], r: ["qst.int"] },
          { q: "En la calle, a un desconocido: pregunta por un lugar.", model: ["Pardon, est-ce qu'il y a une banque près d'ici ?"], check: ["est-ce qu' antes de vocal"], r: ["qst.est"] },
          { q: "Una pregunta formal con inversión, con vous.", model: ["Parlez-vous espagnol ?"], check: ["verbo-vous, con guion"], r: ["qst.inv"] },
          { q: "Pregunta por un amigo, por su nombre, con inversión.", model: ["Paul vient-il ce soir ?"], check: ["el nombre y luego el pronombre"], r: ["qst.noun"] },
          { q: "Invita a un amigo a hacer algo.", model: ["On va au cinéma samedi ?"], check: ["on + verbo, y sube la voz"], r: ["qst.int"] },
          { q: "Una pregunta negativa y su respuesta con si.", model: ["Tu n'aimes pas danser ? — Si, j'adore ça !"], check: ["ne … pas en la pregunta", "si en la respuesta"], r: ["qst.si"] },
          { q: "Pregunta si una tienda está abierta el domingo.", model: ["Est-ce que le magasin est ouvert le dimanche ?"], check: ["est-ce que + la oración en su orden"], r: ["qst.est"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({
  "4.1": "f4.1", "4.2": "f4.2", "4.3": "f4.3", "4.4": "f4.4", "4.5": "f4.5", "4.6": "f4.6", "4.7": "f4.7",
});
