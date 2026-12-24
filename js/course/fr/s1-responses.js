// ── COURSE PACK (FRANÇAIS) · Stage 1 · Respuestas y saludos ──
// One sheet: si to a negative question, moi aussi / moi non plus (and pas moi /
// moi si), accepting and answering a thank-you by register, and greetings by
// the hour. The inventory's 19.1–19.5.
cxPack({
  id: "fr-s1-responses",
  sections: {
    "s1.resp": {
      rules: {
        "rsp.si": "sí a una pregunta negativa: si, no oui",
        "rsp.moi": "moi aussi · moi non plus · pas moi · moi si",
        "rsp.ok": "d'accord, volontiers · de rien, je vous en prie",
        "rsp.salut": "bonjour, bonsoir, bonne nuit, salut",
      },
      sheets: [
        { id: "cxf.rsp1", title: "Si, moi aussi, moi non plus…", qn: 3,
          struct: [["Tu ne viens pas ?", "who"], ["—", "mid"], ["Si", "aux"], ["je viens", "verb"]],
          why: "En español, a *¿No vienes?* contestamos *sí* y hay que aclarar. El francés tiene una palabra solo para eso: **si**. Y para *yo también / yo tampoco*, dos fórmulas fijas.",
          rid: ["rsp.si", "rsp.moi", "rsp.ok", "rsp.salut"],
          rules: [
            "A una pregunta con **ne … pas** se le contesta **si** para decir que sí: Tu **n'**as **pas** faim ? — **Si**, j'ai faim ! **Oui** es solo para preguntas sin negación. Para decir que no, **non**.",
            "Tú igual: **moi aussi** (yo también) si la otra persona afirma, **moi non plus** (yo tampoco) si niega. Tú al revés: **pas moi** (yo no) si afirma, **moi si** (yo sí) si niega.",
            "Aceptas: **d'accord, ça marche** (entre amigos), **volontiers, avec plaisir** (a una invitación). Al *merci* contestas **de rien, pas de souci** (entre amigos) o **je vous en prie** (de usted).",
            "**Bonjour** de día, **bonsoir** desde las seis, más o menos; **bonne nuit** solo al irse a dormir. **Salut** es *hola* y *adiós*, con quien tuteas. Al irte: **au revoir, bonne journée, bonne soirée**.",
          ],
          table: { head: ["Te dicen", "Tú igual", "Tú no"], rows: [
            ["J'aime le café.", "**Moi aussi.**", "**Pas moi.**"],
            ["Je n'aime pas le café.", "**Moi non plus.**", "**Moi si.**"],
            ["Tu viens ?", "**Oui.**", "**Non.**"],
            ["Tu ne viens pas ?", "**Si !** (sí voy)", "**Non.**"],
          ] },
          ex: [
            ["Tu n'aimes pas le fromage ? — **Si**, j'adore ça !", "¿No te gusta el queso? — Sí, ¡me encanta!"],
            ["Je ne travaille pas demain. — **Moi non plus.**", "Mañana no trabajo. — Yo tampoco."],
            ["Un café ? — **Volontiers !**", "¿Un café? — ¡Con gusto!"],
            ["Merci, madame. — **Je vous en prie.**", "Gracias, señora. — De nada."],
          ],
          trap: "*Buenas noches* son dos cosas: al llegar, **Bonsoir**; al irte a dormir, **Bonne nuit**. Y *a mí tampoco* nunca es ~~moi aussi~~: → **moi non plus**.",
          quiz: [
            { at: "r1", k: "pick", q: "Tu ne viens pas ? — ___, j'arrive !", o: ["Si", "Oui", "Non"], a: 0, why: "Dices que sí a una pregunta negativa: **si**." },
            { at: "r1", k: "pick", q: "Tu as faim ? — ___, j'ai très faim.", o: ["Oui", "Si", "Non"], a: 0, why: "La pregunta no lleva negación: **oui**." },
            { at: "r2", k: "pick", q: "Je ne fume pas. — Moi ___.", o: ["non plus", "aussi"], a: 0, why: "*Yo tampoco*: **moi non plus**." },
            { at: "r2", k: "type", cx: true, q: "J'habite à Lyon. — Moi ___ ! (yo también)", a: ["aussi"], r: ["rsp.moi"], why: "*Yo también*: **moi aussi**." },
            { at: "r3", k: "pick", q: "Una señora te da las gracias. Le contestas:", o: ["Je vous en prie.", "S'il vous plaît.", "Volontiers."], a: 0, why: "Al *merci*, de usted: **je vous en prie**." },
            { at: "r3", k: "pick", q: "Te invitan a cenar y aceptas:", o: ["Avec plaisir !", "De rien !", "Pas de souci !"], a: 0, why: "A una invitación: **avec plaisir** o **volontiers**." },
            { at: "r4", k: "pick", q: "Son las ocho de la noche y entras a un restaurante:", o: ["Bonsoir !", "Bonne nuit !", "Bonne soirée !"], a: 0, why: "Al llegar de noche: **bonsoir**." },
            { at: "r4", k: "pick", q: "Saludas a tu jefa, de usted, en la mañana:", o: ["Bonjour, madame.", "Salut !", "Bonsoir, madame."], a: 0, why: "**salut** es solo con quien tuteas." },
            { at: "table", k: "pick", q: "Je n'aime pas le vin. (a ti sí)", o: ["Moi si.", "Moi aussi.", "Pas moi."], a: 0, why: "La otra persona niega y tú no: **moi si**." },
            { at: "trap", k: "pick", q: "Te vas a dormir y te despides:", o: ["Bonne nuit !", "Bonsoir !", "Bonjour !"], a: 0, why: "**bonne nuit** solo para ir a dormir." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^oui$", to: "^si$", rule: "rsp.si", msg: "La pregunta lleva **ne … pas**: para decir que sí va **si**, no *oui*." },
        { t: "swap", from: "^si$", to: "^oui$", rule: "rsp.si", msg: "La pregunta no es negativa: va **oui**. **Si** es solo para contestar a *ne … pas*." },
        { t: "swap", from: "^aussi$", to: "^(non|plus)$", rule: "rsp.moi", msg: "*Yo tampoco* es **moi non plus**; *moi aussi* es *yo también*." },
        { t: "swap", from: "^(non|plus)$", to: "^aussi$", rule: "rsp.moi", msg: "*Yo también* es **moi aussi**; *moi non plus* es *yo tampoco*." },
        { t: "swap", from: "^je$", to: "^moi$", rule: "rsp.moi", msg: "Solo, sin verbo, *yo* es **moi**." },
        { t: "swap", from: "^bonsoir$", to: "^nuit$", rule: "", msg: "*Bonsoir* es para saludar o despedirte; al irte a dormir, **bonne nuit**.", hard: true },
        { t: "swap", from: "^nuit$", to: "^(bonsoir|soiree)$", rule: "rsp.salut", msg: "**bonne nuit** es solo para ir a dormir." },
      ],
      drills: [
        // ── 19.1: si, oui or non ──
        { id: "f19.1", ex: "19.1", t: "pick", title: "¿Si, oui o non?", how: "Mira si la pregunta lleva ne … pas.", o: ["Si", "Oui", "Non"], items: [
          { q: "Tu ne viens pas ? — ___, je viens !", a: ["Si"], r: ["rsp.si"] },
          { q: "Tu parles français ? — ___, un peu.", a: ["Oui"], r: ["rsp.si"] },
          { q: "Vous n'avez pas faim ? — ___, j'ai très faim !", a: ["Si"], r: ["rsp.si"] },
          { q: "Il n'est pas malade ? — ___, il est en forme.", a: ["Non"], r: ["rsp.si"] },
          { q: "Tu n'aimes pas le chocolat ? — ___, j'adore ça !", a: ["Si"], r: ["rsp.si"] },
          { q: "C'est ton vélo ? — ___, c'est mon vélo.", a: ["Oui"], r: ["rsp.si"] },
          { q: "Elle n'habite pas à Lyon ? — ___, elle habite à Lyon.", a: ["Si"], r: ["rsp.si"] },
          { q: "Tu ne travailles pas demain ? — ___, demain, je suis libre.", a: ["Non"], r: ["rsp.si"] },
          { q: "Ils n'ont pas de voiture ? — ___, ils ont une voiture.", a: ["Si"], r: ["rsp.si"] },
          { q: "Vous êtes mexicain ? — ___, je viens de Puebla.", a: ["Oui"], r: ["rsp.si"] },
        ] },
        // ── me too, me neither, not me, I do ──
        { id: "fx.rsp.1", t: "pick", title: "Yo también, yo tampoco, yo no, yo sí", how: "Contesta lo que dice el paréntesis.", o: ["Moi aussi", "Moi non plus", "Pas moi", "Moi si"], items: [
          { q: "J'aime la mer. — ___ ! (a ti también)", a: ["Moi aussi"], r: ["rsp.moi"] },
          { q: "Je ne fume pas. — ___. (tú tampoco)", a: ["Moi non plus"], r: ["rsp.moi"] },
          { q: "Je n'aime pas le café. — ___ ! (a ti sí)", a: ["Moi si"], r: ["rsp.moi"] },
          { q: "J'ai faim. — ___. (tú no)", a: ["Pas moi"], r: ["rsp.moi"] },
          { q: "Je suis fatigué. — ___. (tú también)", a: ["Moi aussi"], r: ["rsp.moi"] },
          { q: "Je n'ai pas compris. — ___. (tú tampoco)", a: ["Moi non plus"], r: ["rsp.moi"] },
          { q: "J'habite au centre-ville. — ___. (tú no)", a: ["Pas moi"], r: ["rsp.moi"] },
          { q: "Je ne sais pas nager. — ___ ! (tú sí)", a: ["Moi si"], r: ["rsp.moi"] },
          { q: "Je n'ai pas le temps. — ___. (tú tampoco)", a: ["Moi non plus"], r: ["rsp.moi"] },
          { q: "Je pars demain. — ___ ! (tú también)", a: ["Moi aussi"], r: ["rsp.moi"] },
        ] },
        // ── what do you answer? ──
        { id: "fx.rsp.2", t: "pick", title: "¿Qué contestas?", how: "Elige la respuesta que va con la situación.", items: [
          { q: "En una tienda, un señor te dice «Merci».", o: ["Je vous en prie.", "S'il vous plaît.", "Excusez-moi."], a: ["Je vous en prie."], r: ["rsp.ok"] },
          { q: "Un amigo te da las gracias.", o: ["De rien !", "Volontiers !", "D'accord !"], a: ["De rien !"], r: ["rsp.ok"] },
          { q: "«Tu veux un café ?» Sí quieres.", o: ["Volontiers !", "De rien !", "Je vous en prie !"], a: ["Volontiers !"], r: ["rsp.ok"] },
          { q: "«On se voit à huit heures ?» Te queda bien.", o: ["Ça marche !", "Bon appétit !", "De rien !"], a: ["Ça marche !"], r: ["rsp.ok"] },
          { q: "«Vous voulez dîner avec nous ?» Aceptas.", o: ["Avec plaisir !", "Pardon !", "Je vous en prie !"], a: ["Avec plaisir !"], r: ["rsp.ok"] },
          { q: "Un amigo llega cinco minutos tarde y se disculpa.", o: ["Pas de souci !", "Volontiers !", "Félicitations !"], a: ["Pas de souci !"], r: ["rsp.ok"] },
          { q: "Son las nueve de la noche y llegas a casa de unos amigos.", o: ["Bonsoir !", "Bonne nuit !", "Bonne soirée !"], a: ["Bonsoir !"], r: ["rsp.salut"] },
          { q: "Sales de la panadería a las diez de la mañana.", o: ["Bonne journée !", "Bonsoir !", "Bonne nuit !"], a: ["Bonne journée !"], r: ["rsp.salut"] },
          { q: "Apagas la luz: tu hijo se va a dormir.", o: ["Bonne nuit !", "Bonsoir, monsieur !", "Bonne journée !"], a: ["Bonne nuit !"], r: ["rsp.salut"] },
          { q: "Te encuentras a un amigo en la calle.", o: ["Salut !", "Au revoir, monsieur !", "Bonne nuit !"], a: ["Salut !"], r: ["rsp.salut"] },
        ] },
        // ── type the missing word ──
        { id: "fx.rsp.3", t: "type", title: "La palabra que falta", how: "Escribe la palabra que falta en la respuesta.", items: [
          { q: "Je ne fume pas. — Moi ___ plus.", a: ["non"], r: ["rsp.moi"] },
          { q: "J'adore Paris. — Moi ___ ! (yo también)", a: ["aussi"], r: ["rsp.moi"] },
          { q: "Tu ne dors pas ? — ___, je dors ! (sí)", a: ["Si"], r: ["rsp.si"] },
          { q: "J'aime le lundi. — ___ moi ! (yo no)", a: ["Pas"], r: ["rsp.moi"] },
          { q: "Je n'ai pas de chien. — ___ si, j'ai deux chiens.", a: ["Moi"], r: ["rsp.moi"] },
          { q: "Il ne mange pas de viande. — Moi non ___.", a: ["plus"], r: ["rsp.moi"] },
          { q: "Tu n'as pas froid ? — ___, j'ai très froid. (sí)", a: ["Si"], r: ["rsp.si"] },
          { q: "Merci, monsieur. — Je vous en ___.", a: ["prie"], r: ["rsp.ok"] },
          { q: "Merci ! — De ___. (de nada)", a: ["rien"], r: ["rsp.ok"] },
          { q: "Il est tard, je vais dormir. Bonne ___ !", a: ["nuit"], r: ["rsp.salut"] },
          { q: "Merci pour le pain, madame. Bonne ___ ! (son las nueve de la mañana)", a: ["journée"], r: ["rsp.salut"] },
          { q: "Au revoir, à ___ ! (hasta mañana)", a: ["demain"], r: ["rsp.salut"] },
        ] },
        // ── 19.2: contradict it ──
        { id: "f19.2", ex: "19.2", t: "transform", title: "¡Que sí!", how: "Alguien se equivoca: contradícelo. Empieza con **Si**.", place: false, d: ["oui", "ne", "pas"], items: [
          { q: "Tu ne parles pas français.", a: ["Si, je parle français."], also: ["Mais si, je parle français.", "Si, si, je parle français."], r: ["rsp.si"] },
          { q: "Il n'est pas gentil.", a: ["Si, il est gentil."], r: ["rsp.si"] },
          { q: "Tu n'as pas de travail.", a: ["Si, j'ai du travail.", "Si, j'ai un travail.", "Si, j'en ai un."], also: ["Si, j'en ai."], r: ["rsp.si"] },
          { q: "Vous n'habitez pas ici.", a: ["Si, j'habite ici.", "Si, nous habitons ici.", "Si, on habite ici."], r: ["rsp.si"] },
          { q: "Le musée n'est pas ouvert.", a: ["Si, il est ouvert.", "Si, le musée est ouvert."], r: ["rsp.si"] },
          { q: "Elle ne travaille pas le samedi.", a: ["Si, elle travaille le samedi."], r: ["rsp.si"] },
          { q: "Tu n'as pas fini.", a: ["Si, j'ai fini."], r: ["rsp.si"] },
          { q: "Ce n'est pas loin.", a: ["Si, c'est loin."], also: ["Mais si, c'est loin."], r: ["rsp.si"] },
          { q: "Tu ne comprends pas.", a: ["Si, je comprends."], r: ["rsp.si"] },
          { q: "Il n'y a pas de métro ici.", a: ["Si, il y a un métro ici.", "Si, il y a un métro.", "Si, il y a le métro ici.", "Si, il y en a un."], r: ["rsp.si"] },
        ] },
        // ── 19.3: answer whole ──
        { id: "f19.3", ex: "19.3", t: "answer", end: true, title: "Contesta completo", how: "Contesta lo que dice el paréntesis, con una oración completa.", items: [
          { q: "Tu n'as pas faim ? (que sí)", a: ["Si, j'ai faim.", "Si, j'ai très faim."], also: ["Mais si, j'ai faim.", "Si, j'ai un peu faim."], r: ["rsp.si"] },
          { q: "Tu ne viens pas ce soir ? (que no)", a: ["Non, je ne viens pas ce soir.", "Non, je ne viens pas."], also: ["Non, ce soir, je ne viens pas."], r: ["rsp.si"] },
          { q: "Tu aimes la musique ? (que sí)", a: ["Oui, j'aime la musique.", "Oui, j'aime ça.", "Oui, j'aime beaucoup la musique.", "Oui, j'aime beaucoup ça.", "Oui, j'adore la musique.", "Oui, j'adore ça.", "Oui, j'aime bien la musique.", "Oui, j'aime bien ça."], r: ["rsp.si"] },
          { q: "Vous ne parlez pas espagnol ? (que sí)", a: ["Si, je parle espagnol.", "Si, nous parlons espagnol.", "Si, on parle espagnol."], r: ["rsp.si"] },
          { q: "Elle n'est pas mexicaine ? (que sí)", a: ["Si, elle est mexicaine."], also: ["Mais si, elle est mexicaine."], r: ["rsp.si"] },
          { q: "Ils n'ont pas de voiture ? (que no)", a: ["Non, ils n'ont pas de voiture.", "Non, ils n'en ont pas."], r: ["rsp.si"] },
          { q: "Tu ne connais pas Paris ? (que sí)", a: ["Si, je connais Paris.", "Si, je connais."], also: ["Si, je connais bien Paris."], r: ["rsp.si"] },
          { q: "Je n'aime pas l'hiver. Et toi ? (tú tampoco)", a: ["Moi non plus.", "Moi non plus, je n'aime pas l'hiver.", "Moi non plus, je n'aime pas ça."], also: ["Je n'aime pas l'hiver non plus.", "Moi, je n'aime pas l'hiver non plus."], r: ["rsp.moi"] },
        ] },
        // ── 19.4: production — from Spanish ──
        { id: "f19.4", ex: "19.4", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. Fíjate en la situación.", items: [
          { q: "Yo también.", a: ["Moi aussi."], r: ["rsp.moi"] },
          { q: "Yo tampoco.", a: ["Moi non plus."], r: ["rsp.moi"] },
          { q: "¿No tienes hambre? — Sí, tengo mucha hambre.", a: ["Tu n'as pas faim ? — Si, j'ai très faim."], also: ["N'as-tu pas faim ? — Si, j'ai très faim.", "Tu n'as pas faim ? — Mais si, j'ai très faim."], r: ["rsp.si"] },
          { q: "¡Con mucho gusto! (te invitan a cenar)", a: ["Avec plaisir !", "Avec grand plaisir !", "Volontiers !", "Avec joie !"], also: ["Oui, avec plaisir !", "Avec plaisir, merci !", "Oui, volontiers !", "Bien volontiers !"], r: ["rsp.ok"] },
          { q: "De nada. (a una señora)", a: ["Je vous en prie.", "Je vous en prie, madame.", "De rien.", "De rien, madame.", "Il n'y a pas de quoi."], also: ["Il n'y a pas de quoi, madame.", "Avec plaisir.", "Pas de quoi."], r: ["rsp.ok"] },
          { q: "Buenas noches. (llegas a un restaurante)", a: ["Bonsoir.", "Bonsoir, madame.", "Bonsoir, monsieur."], also: ["Bonsoir messieurs dames.", "Bonsoir messieurs-dames."], r: ["rsp.salut"] },
          { q: "Buenas noches. (te vas a dormir)", a: ["Bonne nuit."], r: ["rsp.salut"] },
          { q: "¡Que tenga buen día! (al salir de una tienda)", a: ["Bonne journée !", "Bonne journée, au revoir !", "Au revoir, bonne journée !", "Passez une bonne journée !"], also: ["Bonne journée, madame !", "Bonne journée, monsieur !", "Bonne journée à vous !", "Au revoir et bonne journée !", "Merci, bonne journée !", "Passez une bonne journée, au revoir !"], r: ["rsp.salut"] },
          { q: "¿No vienes? — Sí, ya voy.", a: ["Tu ne viens pas ? — Si, j'arrive.", "Tu ne viens pas ? — Si, je viens."], also: ["Tu ne viens pas ? — Mais si, j'arrive.", "Tu ne viens pas ? — Si, si, j'arrive."], r: ["rsp.si"] },
          { q: "Hasta mañana.", a: ["À demain."], r: ["rsp.salut"] },
        ] },
        // ── 19.5: production — write your own ──
        { id: "f19.5", ex: "19.5", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Un amigo dice: «Tu n'aimes pas la cuisine française ?». Contéstale que sí, y qué te gusta.", model: ["Si, j'aime beaucoup la cuisine française, surtout le fromage !"], check: ["empieza con si, no con oui"], r: ["rsp.si"] },
          { q: "Una vecina te invita a cenar el sábado. Acepta y dale las gracias, de usted.", model: ["Avec plaisir ! Merci beaucoup, c'est très gentil."], check: ["avec plaisir o volontiers", "sin tu: es de usted"], r: ["rsp.ok"] },
          { q: "Un amigo dice tres cosas de él. Contéstale: yo también, yo tampoco, yo no.", model: ["Tu aimes le foot ? Moi aussi. Tu ne cuisines pas ? Moi non plus. Tu te lèves tôt ? Pas moi !"], check: ["moi non plus solo si la otra persona niega"], r: ["rsp.moi"] },
          { q: "Entras a una panadería en la mañana, pides algo y te despides.", model: ["Bonjour, madame. Une baguette, s'il vous plaît. Merci, bonne journée !"], check: ["saluda antes de pedir", "bonne journée al irte"], r: ["rsp.salut"] },
          { q: "Alguien cree que no trabajas. Dile que sí, y en qué.", model: ["Si, je travaille : je suis professeur."], check: ["si para contradecir un no"], r: ["rsp.si"] },
          { q: "Un mensaje a un amigo: aceptas verse mañana a las siete y te despides.", model: ["Salut ! D'accord, demain à sept heures, ça marche. À demain !"], check: ["d'accord, ça marche con amigos"], r: ["rsp.ok", "rsp.salut"] },
          { q: "Tu amiga no entendió la película; tú tampoco. Dilo y explica por qué.", model: ["Moi non plus, je n'ai rien compris : ils parlent trop vite."], check: ["moi non plus", "ne … rien sin pas"], r: ["rsp.moi"] },
          { q: "Terminas de cenar con amigos y te vas a tu casa: despídete.", model: ["Merci pour le dîner ! Bonne soirée et à bientôt !"], check: ["bonne soirée al irte; bonne nuit solo si ya se van a dormir"], r: ["rsp.salut"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "19.1": "f19.1", "19.2": "f19.2", "19.3": "f19.3", "19.4": "f19.4", "19.5": "f19.5" });
