// ── COURSE PACK (FRANÇAIS) · Stage 0 · Palabras interrogativas ──
// One rich sheet: the words, que / quoi / qu'est-ce que, the three positions
// (Où tu vas ? · Où est-ce que tu vas ? · Où vas-tu ?, all right) and quel. The
// inventory's 4.8–4.12.
cxPack({
  id: "fr-s0-qwords",
  sections: {
    "s0.wq": {
      testout: { n: 8, miss: 1 },
      rules: {
        "wqs.words": "qui, où, quand, comment, pourquoi, combien (de)",
        "wqs.que": "qu'est-ce que al principio · quoi al final",
        "wqs.pos": "tres lugares: Où tu vas ? Où est-ce que tu vas ? Où vas-tu ?",
        "wqs.quel": "quel, quelle, quels, quelles: cuál, qué + sustantivo",
      },
      sheets: [
        { id: "cxf.wqs1", title: "Qui, que, où, quand, comment…", qn: 3,
          struct: [["Où", "aux"], ["est-ce que", "mid"], ["tu", "who"], ["vas ?", "verb"]],
          why: "Las palabras son casi las nuestras (*qui* = quién, *quand* = cuándo). Lo que cambia es el **lugar**: el francés tiene tres maneras de acomodarlas, y las tres están bien.",
          rid: ["wqs.words", "wqs.que", "wqs.pos", "wqs.quel"],
          rules: [
            "**qui** quién · **où** dónde · **quand** cuándo · **comment** cómo · **pourquoi** por qué (se contesta con **parce que**) · **combien** cuánto; antes de un sustantivo, **combien de**: Combien **d'**enfants ?",
            "*Qué* tiene dos formas: al principio **qu'est-ce que** (**Qu'est-ce que** tu fais ?); al final, al hablar, **quoi** (Tu fais **quoi** ?). Solo, delante del verbo, **que** es formal: **Que** faites-vous ?",
            "Tres lugares: con **est-ce que** (**Où est-ce que** tu vas ?), sirve siempre; al hablar, sin más (**Où** tu vas ? · Tu vas **où** ?); formal, con inversión (**Où** vas-tu ?). **pourquoi** va al principio.",
            "**quel** es *cuál* o *qué* + sustantivo, y concuerda: **quel** jour, **quelle** heure, **quels** livres, **quelles** langues. También con être: **Quel est** ton numéro ? · **Quelle est** ton adresse ?",
          ],
          table: { head: ["Al hablar", "Siempre", "Formal"], rows: [
            ["Tu vas où ?", "Où est-ce que tu vas ?", "Où vas-tu ?"],
            ["Tu fais quoi ?", "Qu'est-ce que tu fais ?", "Que fais-tu ?"],
            ["Tu pars quand ?", "Quand est-ce que tu pars ?", "Quand pars-tu ?"],
            ["Il arrive comment ?", "Comment est-ce qu'il arrive ?", "Comment arrive-t-il ?"],
          ] },
          ex: [
            ["**Où est-ce que** tu habites ?", "¿Dónde vives?"],
            ["**Qu'est-ce que** vous voulez ?", "¿Qué quiere?"],
            ["Ça coûte **combien** ?", "¿Cuánto cuesta?"],
            ["**Quelle** heure est-il ?", "¿Qué hora es?"],
          ],
          trap: "~~Quoi tu fais ?~~ y ~~Que tu fais ?~~: *qué* al principio es **qu'est-ce que** → **Qu'est-ce que** tu fais ? Y *¿qué hora?* no lleva *que*: ~~que heure~~ → **quelle** heure.",
          quiz: [
            { at: "r1", k: "pick", q: "___ est-ce que tu habites ? — À Lyon.", o: ["Où", "Quand", "Qui"], a: 0, why: "La respuesta es un lugar: **où**." },
            { at: "r1", k: "type", cx: true, q: "Combien ___ enfants avez-vous ?", a: ["d'"], r: ["wqs.words"], why: "combien **de** + sustantivo; **d'** antes de vocal." },
            { at: "r2", k: "pick", q: "___ tu fais ce soir ?", o: ["Qu'est-ce que", "Quoi", "Quel"], a: 0, why: "Al principio, **qu'est-ce que**." },
            { at: "r2", k: "type", cx: true, q: "Tu fais ___ ce soir ? (qué)", a: ["quoi"], r: ["wqs.que"], why: "Después del verbo, **quoi**." },
            { at: "r3", k: "pick", q: "¿Cuál es formal?", o: ["Où habitez-vous ?", "Vous habitez où ?", "Où est-ce que vous habitez ?"], a: 0, why: "La inversión es la forma formal." },
            { at: "r3", k: "order", q: "Arma la pregunta: ¿Cuándo sales?", a: ["Quand", "est-ce que", "tu", "pars"], why: "Palabra + est-ce que + orden normal." },
            { at: "r4", k: "pick", q: "___ heure est-il ?", o: ["Quelle", "Quel", "Que"], a: 0, why: "heure es femenino: **quelle**." },
            { at: "r4", k: "type", cx: true, q: "___ est ton nom ? (cuál)", a: ["Quel"], r: ["wqs.quel"], why: "nom es masculino: **quel**." },
            { at: "table", k: "pick", q: "Tu vas où ? = ___", o: ["Où est-ce que tu vas ?", "Où est-ce que vas-tu ?", "Est-ce que où tu vas ?"], a: 0, why: "Dicen lo mismo." },
            { at: "trap", k: "pick", q: "¿Qué quieres?", o: ["Qu'est-ce que tu veux ?", "Quoi tu veux ?", "Que tu veux ?"], a: 0, why: "*Qué* al principio: **qu'est-ce que**." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "pos", tok: "^quoi$", rule: "wqs.que", msg: "Al principio no va *quoi*, sino **qu'est-ce que**; *quoi* va después del verbo." },
        { t: "swap", from: "^(que|qu'|quoi)$", to: "^(quel|quelle|quels|quelles)$", rule: "wqs.quel", msg: "*Qué* + sustantivo es **quel / quelle**: {right}." },
        { t: "swap", from: "^(quel|quelle|quels|quelles)$", to: "^(quel|quelle|quels|quelles)$", rule: "wqs.quel", msg: "**quel** concuerda con el sustantivo: aquí, **{right}**." },
        { t: "swap", from: "^quoi$", to: "^(que|qu'|qu'est)$", rule: "wqs.que", msg: "Al principio no va *quoi*, sino **qu'est-ce que**." },
        { t: "swap", from: "^(que|qu')$", to: "^quoi$", rule: "wqs.que", msg: "Después del verbo, *qué* es **quoi**." },
        { t: "missing", tok: "^(de|d')$", rule: "wqs.words", msg: "Antes de un sustantivo, **combien de** (**d'**)." },
        { t: "missing", tok: "^(est|ce|que|qu')$", rule: "wqs.pos", msg: "La fórmula es completa: palabra + **est-ce que** + orden normal." },
        { t: "order", rule: "wqs.pos", msg: "Las palabras están bien, el orden no: con est-ce que, orden normal; sin él, verbo-pronombre.", whole: true },
      ],
      drills: [
        // ── 4.8: which word ──
        { id: "f4.8", ex: "4.8", t: "pick", title: "¿Qué palabra falta?", how: "Mira la respuesta y elige.", items: [
          { q: "___ tu habites ? — À Marseille.", o: ["Où", "Quand", "Comment"], a: ["Où"], r: ["wqs.words"] },
          { q: "___ est-ce ? — C'est ma sœur.", o: ["Qui", "Que", "Où"], a: ["Qui"], r: ["wqs.words"] },
          { q: "___ est-ce que tu pars ? — Demain.", o: ["Quand", "Où", "Combien"], a: ["Quand"], r: ["wqs.words"] },
          { q: "Tu vas ___ ? — Très bien, merci.", o: ["comment", "où", "quand"], a: ["comment"], r: ["wqs.words"] },
          { q: "___ tu ne viens pas ? — Parce que je travaille.", o: ["Pourquoi", "Comment", "Quand"], a: ["Pourquoi"], r: ["wqs.words"] },
          { q: "Ça coûte ___ ? — Dix euros.", o: ["combien", "comment", "quand"], a: ["combien"], r: ["wqs.words"] },
          { q: "___ tu manges ? — Une pomme.", o: ["Qu'est-ce que", "Quoi", "Qui"], a: ["Qu'est-ce que"], r: ["wqs.que"] },
          { q: "Il s'appelle ___ ? — Hugo.", o: ["comment", "qui", "quel"], a: ["comment"], r: ["wqs.words"] },
          { q: "___ de frères as-tu ? — Deux.", o: ["Combien", "Comment", "Quels"], a: ["Combien"], r: ["wqs.words"] },
          { q: "___ vient avec nous ? — Paul.", o: ["Qui", "Que", "Où"], a: ["Qui"], r: ["wqs.words"] },
        ] },
        // ── quel, quelle… ──
        { id: "fx.wqs.1", t: "pick", title: "quel, quelle, quels, quelles", how: "Que concuerde con el sustantivo.", o: ["quel", "quelle", "quels", "quelles"], items: [
          { q: "Tu as ___ âge ?", a: ["quel"], r: ["wqs.quel"] },
          { q: "Il est ___ heure ?", a: ["quelle"], r: ["wqs.quel"] },
          { q: "Tu parles ___ langues ?", a: ["quelles"], r: ["wqs.quel"] },
          { q: "C'est ___ jour ?", a: ["quel"], r: ["wqs.quel"] },
          { q: "Vous aimez ___ films ?", a: ["quels"], r: ["wqs.quel"] },
          { q: "Tu habites dans ___ rue ?", a: ["quelle"], r: ["wqs.quel"] },
          { q: "Tu préfères ___ couleur ?", a: ["quelle"], r: ["wqs.quel"] },
          { q: "Vous prenez ___ train ?", a: ["quel"], r: ["wqs.quel"] },
          { q: "Tu as ___ livres ?", a: ["quels"], r: ["wqs.quel"] },
          { q: "Elle achète ___ chaussures ?", a: ["quelles"], r: ["wqs.quel"] },
        ] },
        // ── type the word ──
        { id: "fx.wqs.2", t: "type", title: "Escribe la palabra", how: "Escribe la palabra que falta: mira la respuesta.", items: [
          { q: "Tu vas ___ ? — Au marché.", a: ["où"], r: ["wqs.words"] },
          { q: "Tu fais ___ ? — Je lis un livre.", a: ["quoi"], r: ["wqs.que"] },
          { q: "Elle part ___ ? — Lundi.", a: ["quand"], r: ["wqs.words"] },
          { q: "C'est ___ ? — C'est mon voisin.", a: ["qui"], r: ["wqs.words"] },
          { q: "Ça fait ___ ? — Vingt euros.", a: ["combien"], r: ["wqs.words"] },
          { q: "___ tu apprends le français ? — Parce que j'habite en France.", a: ["Pourquoi"], r: ["wqs.words"] },
          { q: "Vous vous appelez ___ ? — Marie Dupont.", a: ["comment"], r: ["wqs.words"] },
          { q: "___ est ton adresse ? — Dix, rue Pasteur.", a: ["Quelle"], r: ["wqs.quel"] },
        ] },
        // ── 4.9: spoken → est-ce que ──
        { id: "f4.9", ex: "4.9", t: "transform", title: "De la forma hablada a est-ce que", how: "Haz la pregunta con **est-ce que**.", place: false, fixed: true, items: [
          { q: "Tu vas où ?", a: ["Où est-ce que tu vas ?"], r: ["wqs.pos"] },
          { q: "Tu pars quand ?", a: ["Quand est-ce que tu pars ?"], r: ["wqs.pos"] },
          { q: "Tu fais quoi ?", a: ["Qu'est-ce que tu fais ?"], r: ["wqs.que"] },
          { q: "Il habite où ?", a: ["Où est-ce qu'il habite ?"], r: ["wqs.pos"] },
          { q: "Vous voulez quoi ?", a: ["Qu'est-ce que vous voulez ?"], r: ["wqs.que"] },
          { q: "Tu manges à quelle heure ?", a: ["À quelle heure est-ce que tu manges ?"], r: ["wqs.pos", "wqs.quel"] },
          { q: "Elle arrive comment ?", a: ["Comment est-ce qu'elle arrive ?"], r: ["wqs.pos"] },
          { q: "Vous partez quand ?", a: ["Quand est-ce que vous partez ?"], r: ["wqs.pos"] },
        ] },
        // ── correct the mistake ──
        { id: "fx.wqs.3", t: "transform", title: "Corrige el error", how: "Escribe la pregunta bien.", place: false, fix: true, items: [
          { q: "Quoi tu fais ?", a: ["Qu'est-ce que tu fais ?", "Tu fais quoi ?", "Que fais-tu ?"], r: ["wqs.que"] },
          { q: "Que heure est-il ?", a: ["Quelle heure est-il ?", "Quelle heure il est ?", "Il est quelle heure ?"], r: ["wqs.quel"] },
          { q: "Combien enfants tu as ?", a: ["Combien d'enfants tu as ?", "Combien d'enfants as-tu ?", "Combien d'enfants est-ce que tu as ?", "Tu as combien d'enfants ?"], r: ["wqs.words"] },
          { q: "Où est-ce que vas-tu ?", a: ["Où est-ce que tu vas ?", "Où vas-tu ?", "Où tu vas ?", "Tu vas où ?"], r: ["wqs.pos"] },
          { q: "Quel est ton adresse ?", a: ["Quelle est ton adresse ?", "C'est quoi ton adresse ?"], r: ["wqs.quel"] },
          { q: "Quand est-ce tu pars ?", a: ["Quand est-ce que tu pars ?", "Quand pars-tu ?", "Quand tu pars ?", "Tu pars quand ?"], r: ["wqs.pos"] },
          { q: "Que tu veux ?", a: ["Qu'est-ce que tu veux ?", "Que veux-tu ?", "Tu veux quoi ?"], r: ["wqs.que"] },
          { q: "Quel langues tu parles ?", a: ["Quelles langues tu parles ?", "Quelles langues parles-tu ?", "Quelles langues est-ce que tu parles ?", "Tu parles quelles langues ?"], r: ["wqs.quel"] },
        ] },
        // ── 4.10: production — what was the question? ──
        { id: "f4.10", ex: "4.10", t: "answer", end: true, title: "¿Cuál era la pregunta?", how: "Lee la respuesta y escribe la pregunta, con **tu**. Vale cualquiera de las tres formas.", items: [
          { q: "J'habite à Lyon. (où)", a: ["Où est-ce que tu habites ?", "Tu habites où ?", "Où tu habites ?", "Où habites-tu ?"], also: ["Tu vis où ?", "Où est-ce que tu vis ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "Je pars demain. (quand)", a: ["Quand est-ce que tu pars ?", "Tu pars quand ?", "Quand tu pars ?", "Quand pars-tu ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "Je mange une pomme. (que)", a: ["Qu'est-ce que tu manges ?", "Tu manges quoi ?", "Que manges-tu ?"], r: ["wqs.que"] },
          { q: "Je m'appelle Ana. (comment)", a: ["Comment tu t'appelles ?", "Tu t'appelles comment ?", "Comment t'appelles-tu ?", "Comment est-ce que tu t'appelles ?"], also: ["Comment vous appelez-vous ?", "Vous vous appelez comment ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "J'ai vingt ans. (quel âge)", a: ["Tu as quel âge ?", "Quel âge as-tu ?", "Quel âge tu as ?", "Quel âge est-ce que tu as ?"], r: ["wqs.quel"] },
          { q: "J'ai deux enfants. (combien)", a: ["Combien d'enfants as-tu ?", "Combien d'enfants tu as ?", "Tu as combien d'enfants ?", "Combien d'enfants est-ce que tu as ?", "Combien as-tu d'enfants ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "Je veux un café. (que)", a: ["Qu'est-ce que tu veux ?", "Tu veux quoi ?", "Que veux-tu ?"], r: ["wqs.que"] },
          { q: "Je parle français et espagnol. (quelles langues)", a: ["Quelles langues est-ce que tu parles ?", "Quelles langues tu parles ?", "Quelles langues parles-tu ?", "Tu parles quelles langues ?"], r: ["wqs.quel"] },
        ] },
        // ── 4.11: production — from Spanish ──
        { id: "f4.11", ex: "4.11", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. Vale cualquiera de las tres formas.", items: [
          { q: "¿Dónde vives?", a: ["Où est-ce que tu habites ?", "Tu habites où ?", "Où tu habites ?", "Où habites-tu ?", "Tu vis où ?", "Où vis-tu ?", "Où tu vis ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "¿Qué haces?", a: ["Qu'est-ce que tu fais ?", "Tu fais quoi ?", "Que fais-tu ?"], also: ["Qu'est-ce que tu es en train de faire ?", "Tu es en train de faire quoi ?"], r: ["wqs.que"] },
          { q: "¿Cuánto cuesta?", a: ["Ça coûte combien ?", "Combien ça coûte ?", "C'est combien ?", "Combien est-ce que ça coûte ?", "Ça fait combien ?", "Combien est-ce que c'est ?", "Combien cela coûte ?", "Combien cela coûte-t-il ?", "Combien ça fait ?", "Il coûte combien ?", "Elle coûte combien ?", "Combien coûte-t-il ?", "Combien coûte-t-elle ?"], also: ["Ça vaut combien ?", "C'est à combien ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "¿Qué hora es?", a: ["Quelle heure est-il ?", "Il est quelle heure ?", "Quelle heure il est ?", "Quelle heure est-ce qu'il est ?"], also: ["Vous avez l'heure ?"], r: ["wqs.quel"] },
          { q: "¿Cómo te llamas?", a: ["Comment tu t'appelles ?", "Tu t'appelles comment ?", "Comment t'appelles-tu ?", "Comment est-ce que tu t'appelles ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "¿Por qué aprendes francés?", a: ["Pourquoi est-ce que tu apprends le français ?", "Pourquoi tu apprends le français ?", "Pourquoi apprends-tu le français ?"], also: ["Tu apprends le français pourquoi ?", "Pourquoi tu étudies le français ?", "Pourquoi étudies-tu le français ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "¿Quién es? (señalas a alguien)", a: ["Qui est-ce ?", "C'est qui ?", "Qui c'est ?", "Qui est-ce que c'est ?"], r: ["wqs.words"] },
          { q: "¿Cuál es tu dirección?", a: ["Quelle est ton adresse ?", "C'est quoi ton adresse ?", "C'est quoi, ton adresse ?"], also: ["Ton adresse, c'est quoi ?"], r: ["wqs.quel"] },
          { q: "¿Cuándo sale el tren?", a: ["Quand est-ce que le train part ?", "Quand part le train ?", "Le train part quand ?", "Quand le train part-il ?", "Quand est-ce que part le train ?", "Quand le train part ?"], also: ["Il part quand, le train ?", "Le train, il part quand ?", "À quelle heure part le train ?", "Le train part à quelle heure ?", "À quelle heure est-ce que le train part ?"], r: ["wqs.words", "wqs.pos"] },
          { q: "¿Cuántos hermanos tienes?", a: ["Combien de frères as-tu ?", "Combien de frères tu as ?", "Tu as combien de frères ?", "Combien de frères est-ce que tu as ?", "Combien de frères et sœurs as-tu ?", "Combien de frères et sœurs tu as ?", "Tu as combien de frères et sœurs ?", "Combien de frères et sœurs est-ce que tu as ?"], also: ["Combien as-tu de frères ?", "Combien as-tu de frères et sœurs ?"], r: ["wqs.words"] },
        ] },
        // ── 4.12: production — write your own ──
        { id: "f4.12", ex: "4.12", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Entrevista a un vecino nuevo: tres preguntas con vous.", model: ["Comment vous appelez-vous ? D'où venez-vous ? Où travaillez-vous ?"], check: ["vous en las tres", "inversión o est-ce que"], r: ["wqs.words", "wqs.pos"] },
          { q: "Haces planes con un amigo: qué, cuándo, dónde.", model: ["Qu'est-ce que tu fais samedi ? On va où ? À quelle heure ?"], check: ["qué al principio: qu'est-ce que", "où puede ir al final"], r: ["wqs.words", "wqs.que", "wqs.pos"] },
          { q: "En una tienda: pregunta el precio y el color.", model: ["Ça coûte combien ? Vous avez quelles couleurs ?"], check: ["combien", "quelles + sustantivo femenino plural"], r: ["wqs.words", "wqs.quel"] },
          { q: "En la estación: dos preguntas.", model: ["À quelle heure part le train pour Lyon ? C'est quel quai ?"], check: ["quelle heure, quel quai"], r: ["wqs.quel"] },
          { q: "Pregúntale a un amigo por su familia.", model: ["Combien de frères est-ce que tu as ? Où est-ce qu'ils habitent ?"], check: ["combien de + sustantivo"], r: ["wqs.words", "wqs.pos"] },
          { q: "Una pregunta con pourquoi y su respuesta.", model: ["Pourquoi est-ce que tu es fatigué ? — Parce que je travaille beaucoup."], check: ["pourquoi … ? — parce que …"], r: ["wqs.words"] },
          { q: "La misma pregunta de tres maneras.", model: ["Tu vas où ? Où est-ce que tu vas ? Où vas-tu ?"], check: ["al hablar, siempre, formal"], r: ["wqs.pos"] },
          { q: "¿Qué le preguntas a alguien que llega de viaje?", model: ["Comment était le voyage ? Qu'est-ce que tu veux manger ?"], check: ["comment, qu'est-ce que"], r: ["wqs.words", "wqs.que"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({
  "4.8": "f4.8", "4.9": "f4.9", "4.10": "f4.10", "4.11": "f4.11", "4.12": "f4.12",
});
