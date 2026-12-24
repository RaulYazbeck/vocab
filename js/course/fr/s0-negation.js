// ── COURSE PACK (FRANÇAIS) · Stage 0 · ne … pas · pas de (the pilot) ──
// The twin of the German pilot (js/course/s0-negation.js, nicht / kein):
// one sheet, four rules, the drills of the inventory's theme 5 (Negación,
// tools/course-fr/inventory.json 5.1–5.8), the production last. Spanish
// explanations, French sentences, words of the A1 decks.
//
// Item: { q, a: [accepted answers], r: [rules], o?: options (pick),
// w?: cue words (compose), model? / check? (write) }.
// The Spanish of every answered sentence: js/course/fr/es.js (CX_ES).
cxPack({
  id: "fr-s0-negation",
  sections: {
    "s0.neg": {
      testout: { n: 8, miss: 1 },
      rules: {
        "neg.nepas": "ne … pas alrededor del verbo conjugado",
        "neg.pasde": "pas de: un, une, du, des se vuelven de",
        "neg.etre": "con être el artículo se queda: ce n'est pas un…",
        "neg.inf": "ne pas juntos, antes del infinitivo",
      },
      sheets: [
        { id: "cxf.neg1", title: "ne … pas · pas de", qn: 3,
          struct: [["Quién", "who"], ["ne / n'", "aux"], ["verbo", "verb"], ["pas", "aux"], ["de + nombre", "thing"]],
          why: "En español basta un **no** antes del verbo. El francés lo **envuelve**: **ne** antes, **pas** después. Y la negación cambia el artículo: *tengo **un** carro* → *je n'ai **pas de** voiture*.",
          rid: ["neg.nepas", "neg.pasde", "neg.etre", "neg.inf"],
          rules: [
            "**ne** va antes del verbo conjugado y **pas** justo después: Je **ne** parle **pas** allemand. Antes de vocal o h muda, **ne** se vuelve **n'**: Il **n'**habite **pas** ici. Con dos verbos, se envuelve el primero: Je **ne** veux **pas** sortir · Je **n'**ai **pas** mangé.",
            "Después de la negación, **un, une, du, de la, de l', des** se vuelven **de** (**d'** antes de vocal): J'ai **une** voiture → Je n'ai **pas de** voiture · Il boit **de l'**eau → Il ne boit **pas d'**eau. **le, la, les** no cambian: Je n'aime **pas le** café.",
            "Con **être** el artículo se queda, porque no se niega una cantidad sino lo que algo es: C'est **un** problème → Ce n'est **pas un** problème · Ce sont **des** touristes → Ce ne sont **pas des** touristes.",
            "Para negar un infinitivo, **ne pas** van juntos, antes de él: **Ne pas** fumer · Je préfère **ne pas** sortir · Le médecin dit de **ne pas** boire de café.",
          ],
          table: { head: ["Afirmativo", "Negativo", "Ejemplo"], rows: [
            ["un · une", "pas de", "Je n'ai **pas de** vélo."],
            ["du · de la · de l'", "pas de · pas d'", "Il ne boit **pas d'**eau."],
            ["des", "pas de · pas d'", "Elle n'a **pas de** chats."],
            ["le · la · les", "igual", "Je n'aime **pas le** thé."],
            ["être + un, du…", "igual", "Ce n'est **pas un** chat."],
          ] },
          ex: [
            ["Je **n'**ai **pas de** voiture — je prends le métro.", "No tengo carro — tomo el metro."],
            ["Ce **n'**est **pas** mon téléphone.", "Ese no es mi teléfono."],
            ["Le dimanche, je **ne** travaille **pas**.", "Los domingos no trabajo."],
            ["Mon frère **ne** mange **pas de** viande.", "Mi hermano no come carne."],
            ["Je préfère **ne pas** sortir ce soir.", "Prefiero no salir esta noche."],
          ],
          trap: "Nunca ~~Je ne veux pas du pain~~ ni ~~Je n'ai pas une voiture~~: después de **pas**, la cantidad se vuelve **de** → Je ne veux **pas de** pain · Je ne mange **pas de** viande. Y nunca ~~Je ne pas parle~~: **pas** va después del verbo.",
          quiz: [
            { at: "r1", k: "pick", q: "Il ___ habite pas à Paris.", o: ["n'", "ne", "pas"], a: 0, why: "habite empieza con h muda: **ne** se vuelve **n'**." },
            { at: "r1", k: "order", q: "Arma la oración: No hablo inglés.", a: ["Je", "ne", "parle", "pas", "anglais"], why: "**ne** antes del verbo, **pas** justo después." },
            { at: "r1", k: "pick", q: "¿Cuál está bien?", o: ["Je n'ai pas mangé.", "Je n'ai mangé pas.", "Je ne pas ai mangé."], a: 0, why: "Con dos verbos se envuelve el primero, el que se conjuga: **n'**ai **pas** mangé." },
            { at: "r2", k: "pick", q: "Je ne bois pas ___ café le soir.", o: ["de", "du", "un"], a: 0, why: "du café → **pas de** café: después de la negación queda **de**." },
            { at: "r2", k: "type", cx: true, q: "J'ai une voiture. → Je n'ai pas ___ voiture.", a: ["de"], r: ["neg.pasde"], why: "une voiture → **pas de** voiture." },
            { at: "r2", k: "why", q: "¿Por qué *Je n'aime pas **le** café* y no *pas de café*?", o: ["le, la, les no cambian con la negación", "aimer siempre lleva le", "café es masculino"], a: 0, why: "Solo **un, une, du, de la, des** se vuelven de; **le** se queda." },
            { at: "r3", k: "pick", q: "C'est un problème ? — Non, ce n'est pas ___ problème.", o: ["un", "de", "du"], a: 0, why: "Con **être** el artículo se queda: pas **un** problème." },
            { at: "r3", k: "pick", q: "¿Cuál está bien?", o: ["Ce ne sont pas des touristes.", "Ce ne sont pas de touristes."], a: 0, why: "Con **être** (ce sont) el artículo se queda: pas **des** touristes." },
            { at: "r4", k: "pick", q: "Letrero: «Prohibido fumar».", o: ["Ne pas fumer.", "Ne fumer pas.", "Pas fumer ne."], a: 0, why: "Con un infinitivo, **ne pas** van juntos antes de él." },
            { at: "r4", k: "order", q: "Arma la oración: Prefiero no salir.", a: ["Je", "préfère", "ne", "pas", "sortir"], why: "**ne pas** juntos, antes del infinitivo sortir." },
            { at: "table", k: "pick", q: "Il y a de l'eau ? — Non, il n'y a pas ___ eau.", o: ["d'", "de l'", "des"], a: 0, why: "de l'eau → **pas d'**eau (d' antes de vocal)." },
            { at: "trap", k: "pick", q: "No quiero pan.", o: ["Je ne veux pas de pain.", "Je ne veux pas du pain.", "Je ne pas veux de pain."], a: 0, why: "Después de pas, **du** se vuelve **de**: pas de pain." },
            { at: "trap", k: "pick", q: "No tengo carro.", o: ["Je n'ai pas de voiture.", "Je n'ai pas une voiture.", "Je n'ai voiture pas."], a: 0, why: "une voiture → **pas de** voiture." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^(un|une|du|des)$", to: "^(de|d')$", rule: "neg.pasde", msg: "Después de **pas**, «{typed}» se vuelve **{right}**." },
        { t: "seq", seq: ["de", "(la|l')"], rule: "neg.pasde", msg: "Después de **pas**, *de la* y *de l'* quedan en **de** (d' antes de vocal)." },
        { t: "swap", from: "^(de|d')$", to: "^(le|la|les|l')$", rule: "neg.pasde", msg: "**le, la, les** no cambian con la negación: **pas {right}**." },
        { t: "swap", from: "^(de|d')$", to: "^(un|une|du|des)$", rule: "neg.etre", msg: "Con **être** el artículo se queda: **pas {right}**." },
        { t: "missing", tok: "^(ne|n')$", rule: "neg.nepas", msg: "Falta **ne** (n' antes de vocal): va antes del verbo conjugado; con un infinitivo, **ne pas** van juntos antes de él." },
        { t: "swap", from: "^(plus|jamais)$", to: "^pas$", rule: "", msg: "Está bien dicho, pero aquí se pide el *no* sencillo: **ne … pas**.", hard: true },
        { t: "missing", tok: "^pas$", no: "^(plus|jamais|rien|personne|aucune?)$", rule: "neg.nepas", msg: "Falta **pas**: en francés el **ne** solo no basta." },
        { t: "pos", tok: "^pas$", rule: "", msg: "**pas** está fuera de lugar: va {where}." },
        { t: "pos", tok: "^(ne|n')$", rule: "", msg: "**ne** está fuera de lugar: va {where}." },
        { t: "order", rule: "", msg: "Las palabras están bien; el orden no: **ne** antes del verbo conjugado, **pas** justo después (con un infinitivo, **ne pas** juntos antes de él)." },
      ],
      drills: [
        // ── 5.1: pas or pas de? ──
        { id: "f5.1", ex: "5.1", t: "pick", title: "¿pas o pas de?", how: "Completa el hueco.", o: ["pas", "pas de"], items: [
          { q: "Je ne mange ___ viande.", a: ["pas de"], r: ["neg.pasde"] },
          { q: "Elle ne parle ___ anglais.", a: ["pas"], r: ["neg.nepas"] },
          { q: "Nous n'avons ___ chien.", a: ["pas de"], r: ["neg.pasde"] },
          { q: "Il n'aime ___ le café.", a: ["pas"], r: ["neg.pasde"] },
          { q: "Tu ne bois ___ lait ?", a: ["pas de"], r: ["neg.pasde"] },
          { q: "Je ne travaille ___ aujourd'hui.", a: ["pas"], r: ["neg.nepas"] },
          { q: "On n'a ___ voiture.", a: ["pas de"], r: ["neg.pasde"] },
          { q: "Ce n'est ___ mon téléphone.", a: ["pas"], r: ["neg.nepas"] },
          { q: "Il n'y a ___ pain à la maison.", a: ["pas de"], r: ["neg.pasde"] },
          { q: "Je ne comprends ___ la question.", a: ["pas"], r: ["neg.nepas"] },
        ] },
        // ── 5.2: say it with ne … pas ──
        { id: "f5.2", ex: "5.2", t: "transform", title: "Dilo con ne … pas", how: "Ponla en negativo con ne … pas.", d: ["de", "non", "rien"], items: [
          { q: "Je parle allemand.", a: ["Je ne parle pas allemand."], r: ["neg.nepas"] },
          { q: "Il travaille le samedi.", a: ["Il ne travaille pas le samedi."], r: ["neg.nepas"] },
          { q: "Nous habitons à Paris.", a: ["Nous n'habitons pas à Paris."], r: ["neg.nepas"] },
          { q: "Elle aime le fromage.", a: ["Elle n'aime pas le fromage."], r: ["neg.nepas", "neg.pasde"] },
          { q: "Tu comprends ?", a: ["Tu ne comprends pas ?"], r: ["neg.nepas"] },
          { q: "Le magasin ouvre le dimanche.", a: ["Le magasin n'ouvre pas le dimanche."], r: ["neg.nepas"] },
          { q: "Je sais.", a: ["Je ne sais pas."], r: ["neg.nepas"] },
          { q: "Ils écoutent la radio.", a: ["Ils n'écoutent pas la radio."], r: ["neg.nepas"] },
          { q: "C'est loin.", a: ["Ce n'est pas loin."], r: ["neg.nepas"] },
          { q: "On mange à huit heures.", a: ["On ne mange pas à huit heures."], r: ["neg.nepas"] },
        ] },
        // ── 5.3: un / du / des → pas de ──
        { id: "f5.3", ex: "5.3", t: "transform", title: "un, du, des → pas de", how: "Ponla en negativo: cuidado con el artículo.", d: ["un", "une", "du", "des"], items: [
          { q: "J'ai une voiture.", a: ["Je n'ai pas de voiture."], r: ["neg.pasde"] },
          { q: "Il y a du pain.", a: ["Il n'y a pas de pain."], r: ["neg.pasde"] },
          { q: "Elle a des frères.", a: ["Elle n'a pas de frères."], r: ["neg.pasde"] },
          { q: "Je bois du café le soir.", a: ["Je ne bois pas de café le soir."], r: ["neg.pasde"] },
          { q: "Tu as un vélo ?", a: ["Tu n'as pas de vélo ?"], r: ["neg.pasde"] },
          { q: "Il mange de la viande.", a: ["Il ne mange pas de viande."], r: ["neg.pasde"] },
          { q: "On achète des légumes.", a: ["On n'achète pas de légumes."], r: ["neg.pasde"] },
          { q: "J'ai de l'argent sur moi.", a: ["Je n'ai pas d'argent sur moi."], r: ["neg.pasde"] },
          { q: "Elle boit de l'eau.", a: ["Elle ne boit pas d'eau."], r: ["neg.pasde"] },
          { q: "Il y a un jardin.", a: ["Il n'y a pas de jardin."], r: ["neg.pasde"] },
        ] },
        // ── 5.4: with être the article stays ──
        { id: "f5.4", ex: "5.4", t: "type", title: "¿de o el artículo?", how: "Escribe la palabra que falta.", items: [
          { q: "C'est un problème. → Ce n'est pas ___ problème.", a: ["un"], r: ["neg.etre"] },
          { q: "J'ai un problème. → Je n'ai pas ___ problème.", a: ["de"], r: ["neg.pasde"] },
          { q: "C'est du vin. → Ce n'est pas ___ vin.", a: ["du"], r: ["neg.etre"] },
          { q: "Il boit du vin. → Il ne boit pas ___ vin.", a: ["de"], r: ["neg.pasde"] },
          { q: "Ce sont des touristes. → Ce ne sont pas ___ touristes.", a: ["des"], r: ["neg.etre"] },
          { q: "Elle a des chats. → Elle n'a pas ___ chats.", a: ["de"], r: ["neg.pasde"] },
          { q: "C'est une bonne idée. → Ce n'est pas ___ bonne idée.", a: ["une"], r: ["neg.etre"] },
          { q: "C'est de la bière. → Ce n'est pas ___ bière.", a: ["de la"], r: ["neg.etre"] },
          { q: "On a une voiture. → On n'a pas ___ voiture.", a: ["de"], r: ["neg.pasde"] },
          { q: "C'est un chat. → Ce n'est pas ___ chat.", a: ["un"], r: ["neg.etre"] },
        ] },
        // ── 5.5: ne pas + infinitive ──
        { id: "f5.5", ex: "5.5", t: "transform", title: "ne pas + infinitivo", how: "Ponlo en negativo: ne pas juntos, antes del infinitivo.", d: ["de", "non"], items: [
          { q: "Fumer ici.", a: ["Ne pas fumer ici."], r: ["neg.inf"] },
          { q: "Toucher.", a: ["Ne pas toucher."], r: ["neg.inf"] },
          { q: "Je préfère sortir ce soir.", a: ["Je préfère ne pas sortir ce soir."], r: ["neg.inf"] },
          { q: "Il essaie de penser au travail.", a: ["Il essaie de ne pas penser au travail."], r: ["neg.inf"] },
          { q: "Elle décide de partir.", a: ["Elle décide de ne pas partir."], r: ["neg.inf"] },
          { q: "Je te demande de parler fort.", a: ["Je te demande de ne pas parler fort."], r: ["neg.inf"] },
          { q: "Le médecin dit de boire du café.", a: ["Le médecin dit de ne pas boire de café."], r: ["neg.inf", "neg.pasde"] },
          { q: "Je promets de rentrer tard.", a: ["Je promets de ne pas rentrer tard."], r: ["neg.inf"] },
          { q: "Ouvrir la fenêtre.", a: ["Ne pas ouvrir la fenêtre."], r: ["neg.inf"] },
          { q: "Il vaut mieux manger tard.", a: ["Il vaut mieux ne pas manger tard."], r: ["neg.inf"] },
        ] },
        // ── 5.6: answer with Non ──
        { id: "f5.6", ex: "5.6", t: "answer", title: "Contesta con Non", how: "Contesta con una oración completa que empiece con Non.", items: [
          { q: "Tu as une voiture ?", a: ["Non, je n'ai pas de voiture."], also: ["Non, je n'en ai pas.", "Non, nous n'avons pas de voiture."], r: ["neg.pasde"] },
          { q: "Vous parlez anglais ?", a: ["Non, je ne parle pas anglais.", "Non, nous ne parlons pas anglais."], also: ["Non, on ne parle pas anglais.", "Non, je ne parle pas l'anglais."], r: ["neg.nepas"] },
          { q: "C'est ton téléphone ?", a: ["Non, ce n'est pas mon téléphone."], also: ["Non, ce n'est pas le mien.", "Non, ce n'est pas à moi."], r: ["neg.nepas", "neg.etre"] },
          { q: "Il y a du lait ?", a: ["Non, il n'y a pas de lait."], also: ["Non, il n'y en a pas."], r: ["neg.pasde"] },
          { q: "Elle travaille aujourd'hui ?", a: ["Non, elle ne travaille pas aujourd'hui."], also: ["Non, elle ne travaille pas.", "Non, aujourd'hui, elle ne travaille pas."], r: ["neg.nepas"] },
          { q: "Tu bois du café ?", a: ["Non, je ne bois pas de café."], also: ["Non, je n'en bois pas."], r: ["neg.pasde"] },
          { q: "C'est un problème ?", a: ["Non, ce n'est pas un problème."], r: ["neg.etre"] },
          { q: "Vous avez un chien ?", a: ["Non, je n'ai pas de chien.", "Non, nous n'avons pas de chien."], also: ["Non, on n'a pas de chien.", "Non, je n'en ai pas.", "Non, nous n'en avons pas."], r: ["neg.pasde"] },
          { q: "Tu aimes le fromage ?", a: ["Non, je n'aime pas le fromage."], also: ["Non, je n'aime pas ça."], r: ["neg.nepas", "neg.pasde"] },
          { q: "Il est français ?", a: ["Non, il n'est pas français."], r: ["neg.nepas"] },
        ] },
        // ── ne … pas around the first verb (passé composé, modals) ──
        { id: "f5.7", t: "transform", title: "Con dos verbos", how: "Ponla en negativo: ne … pas envuelve el verbo conjugado.", d: ["de", "non"], items: [
          { q: "Je veux sortir.", a: ["Je ne veux pas sortir."], r: ["neg.nepas"] },
          { q: "Il peut venir demain.", a: ["Il ne peut pas venir demain."], r: ["neg.nepas"] },
          { q: "J'ai mangé.", a: ["Je n'ai pas mangé."], r: ["neg.nepas"] },
          { q: "Nous avons compris.", a: ["Nous n'avons pas compris."], r: ["neg.nepas"] },
          { q: "Elle est partie.", a: ["Elle n'est pas partie."], r: ["neg.nepas"] },
          { q: "Tu vas travailler ce soir ?", a: ["Tu ne vas pas travailler ce soir ?"], r: ["neg.nepas"] },
          { q: "On a vu le film.", a: ["On n'a pas vu le film."], r: ["neg.nepas"] },
          { q: "Je sais nager.", a: ["Je ne sais pas nager."], r: ["neg.nepas"] },
          { q: "Ils sont venus.", a: ["Ils ne sont pas venus."], r: ["neg.nepas"] },
          { q: "Vous devez payer.", a: ["Vous ne devez pas payer."], r: ["neg.nepas"] },
        ] },
        // ── which one is right? (the Spanish speaker's mistakes, side by side) ──
        { id: "f5.8", t: "pick", title: "¿Cuál está bien?", how: "Elige la oración correcta.", items: [
          { q: "No hablo francés.", o: ["Je ne parle pas français.", "Je ne pas parle français."], a: ["Je ne parle pas français."], r: ["neg.nepas"] },
          { q: "No tengo carro.", o: ["Je n'ai pas de voiture.", "Je n'ai pas une voiture."], a: ["Je n'ai pas de voiture."], r: ["neg.pasde"] },
          { q: "No quiero pan.", o: ["Je ne veux pas de pain.", "Je ne veux pas du pain."], a: ["Je ne veux pas de pain."], r: ["neg.pasde"] },
          { q: "No es un problema.", o: ["Ce n'est pas un problème.", "Ce n'est pas de problème."], a: ["Ce n'est pas un problème."], r: ["neg.etre"] },
          { q: "Él no vive aquí.", o: ["Il n'habite pas ici.", "Il ne habite pas ici."], a: ["Il n'habite pas ici."], r: ["neg.nepas"] },
          { q: "Prohibido fumar.", o: ["Ne pas fumer.", "Ne fumer pas."], a: ["Ne pas fumer."], r: ["neg.inf"] },
          { q: "No he comido.", o: ["Je n'ai pas mangé.", "Je n'ai mangé pas."], a: ["Je n'ai pas mangé."], r: ["neg.nepas"] },
          { q: "A ella no le gusta el café.", o: ["Elle n'aime pas le café.", "Elle n'aime pas de café."], a: ["Elle n'aime pas le café."], r: ["neg.pasde"] },
          { q: "No hay leche.", o: ["Il n'y a pas de lait.", "Il n'y a pas du lait."], a: ["Il n'y a pas de lait."], r: ["neg.pasde"] },
          { q: "Prefiero no salir.", o: ["Je préfère ne pas sortir.", "Je préfère ne sortir pas."], a: ["Je préfère ne pas sortir."], r: ["neg.inf"] },
        ] },
        // ── all four rules, mixed ──
        { id: "f5.9", t: "transform", title: "¿pas, pas de o el artículo?", how: "Ponla en negativo.", d: ["un", "du", "des"], items: [
          { q: "Il a un frère.", a: ["Il n'a pas de frère."], r: ["neg.pasde"] },
          { q: "C'est mon vélo.", a: ["Ce n'est pas mon vélo."], r: ["neg.nepas", "neg.etre"] },
          { q: "J'aime la viande.", a: ["Je n'aime pas la viande."], r: ["neg.pasde"] },
          { q: "Je mange de la viande.", a: ["Je ne mange pas de viande."], r: ["neg.pasde"] },
          { q: "C'est une voiture française.", a: ["Ce n'est pas une voiture française."], r: ["neg.etre"] },
          { q: "Elle veut un café.", a: ["Elle ne veut pas de café."], r: ["neg.pasde"] },
          { q: "Nous avons le temps.", a: ["Nous n'avons pas le temps."], r: ["neg.pasde"] },
          { q: "Il y a une pharmacie ici.", a: ["Il n'y a pas de pharmacie ici."], r: ["neg.pasde"] },
          { q: "Ce sont des touristes.", a: ["Ce ne sont pas des touristes."], r: ["neg.etre"] },
          { q: "Tu prends du sucre ?", a: ["Tu ne prends pas de sucre ?"], r: ["neg.pasde"] },
        ] },
        // ── correct the mistake ──
        { id: "f5.10", t: "transform", title: "Corrige el error", how: "Escribe la oración bien.", place: false, fix: true, items: [
          { q: "Je ne pas parle français.", a: ["Je ne parle pas français."], r: ["neg.nepas"] },
          { q: "Je parle ne pas anglais.", a: ["Je ne parle pas anglais."], r: ["neg.nepas"] },
          { q: "Je n'ai pas une voiture.", a: ["Je n'ai pas de voiture."], r: ["neg.pasde"] },
          { q: "Je ne veux pas du café.", a: ["Je ne veux pas de café."], r: ["neg.pasde"] },
          { q: "Ce n'est pas de problème.", a: ["Ce n'est pas un problème."], r: ["neg.etre"] },
          { q: "Il ne a pas faim.", a: ["Il n'a pas faim."], r: ["neg.nepas"] },
          { q: "Ne fumer pas ici.", a: ["Ne pas fumer ici."], r: ["neg.inf"] },
          { q: "Elle n'a mangé pas.", a: ["Elle n'a pas mangé."], r: ["neg.nepas"] },
          { q: "Il n'y a pas des œufs.", a: ["Il n'y a pas d'œufs."], r: ["neg.pasde"] },
          { q: "Je préfère ne sortir pas.", a: ["Je préfère ne pas sortir."], r: ["neg.inf"] },
        ] },
        // ── Production: build and translate (5.7) ──
        { id: "fp.neg", ex: "5.7", t: "compose", end: true, title: "Constrúyela tú", how: "Arma una oración con las palabras: conjuga el verbo y pon la negación.", d: ["de", "un", "du", "pas"], items: [
          { w: ["je", "avoir", "pas", "voiture"], a: ["Je n'ai pas de voiture."], r: ["neg.nepas", "neg.pasde"] },
          { w: ["elle", "parler", "pas", "anglais"], a: ["Elle ne parle pas anglais."], r: ["neg.nepas"] },
          { w: ["ce", "être", "pas", "mon téléphone"], a: ["Ce n'est pas mon téléphone."], r: ["neg.nepas", "neg.etre"] },
          { w: ["nous", "manger", "pas", "viande"], a: ["Nous ne mangeons pas de viande."], r: ["neg.pasde"] },
          { w: ["il", "vouloir", "pas", "sortir", "ce soir"], a: ["Il ne veut pas sortir ce soir."], r: ["neg.nepas"] },
          { k: "translate", q: "No tengo tiempo hoy.", a: ["Je n'ai pas le temps aujourd'hui.", "Je n'ai pas de temps aujourd'hui."], also: ["Aujourd'hui, je n'ai pas le temps.", "Aujourd'hui, je n'ai pas de temps."], r: ["neg.pasde"] },
          { k: "translate", q: "No hay pan en la casa.", a: ["Il n'y a pas de pain à la maison."], also: ["À la maison, il n'y a pas de pain.", "Il n'y a pas de pain chez moi.", "Il n'y a pas de pain chez nous.", "Il n'y a pas de pain dans la maison.", "On n'a pas de pain à la maison."], r: ["neg.pasde"] },
          { k: "translate", q: "No es un problema.", a: ["Ce n'est pas un problème."], r: ["neg.etre"] },
          { k: "translate", q: "Mi hermano no come carne.", a: ["Mon frère ne mange pas de viande."], r: ["neg.pasde"] },
          { k: "translate", q: "Prefiero no salir esta noche.", a: ["Je préfère ne pas sortir ce soir."], also: ["J'aime mieux ne pas sortir ce soir.", "Je préférerais ne pas sortir ce soir."], r: ["neg.inf"] },
        ] },
        // ── Production: write your own (5.8) ──
        { id: "fw.neg", ex: "5.8", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Tres cosas que no tienes en casa — con pas de.", model: ["Je n'ai pas de télé, pas de jardin et pas de chat."], check: ["pas de + nombre, sin un / une / des", "n' antes de vocal: je n'ai"], r: ["neg.pasde"] },
          { q: "Cuéntale a un amigo dos cosas que NO haces este fin de semana.", model: ["Ce week-end, je ne travaille pas et je ne sors pas."], check: ["ne antes del verbo, pas después", "un ne … pas para cada verbo"], r: ["neg.nepas"] },
          { q: "Alguien cree que eres francés. Corrígelo.", model: ["Non, je ne suis pas français : je suis mexicain."], check: ["ne … pas alrededor de suis", "sin artículo antes de la nacionalidad"], r: ["neg.nepas"] },
          { q: "En el café: no quieres azúcar ni leche.", model: ["Je ne veux pas de sucre, et pas de lait non plus, merci."], check: ["pas de sucre, pas de lait — nunca pas du"], r: ["neg.pasde"] },
          { q: "Dos letreros de «prohibido» para tu casa (ne pas + infinitivo).", model: ["Ne pas fumer. Ne pas ouvrir la fenêtre."], check: ["ne pas juntos, antes del infinitivo"], r: ["neg.inf"] },
          { q: "¿Qué no comes y qué no bebes? Dos oraciones.", model: ["Je ne mange pas de viande. Je ne bois pas de café le soir."], check: ["pas de + nombre", "ne … pas alrededor del verbo"], r: ["neg.pasde", "neg.nepas"] },
          { q: "Describe tu calle: una cosa que sí hay y dos que no hay.", model: ["Dans ma rue, il y a une boulangerie, mais il n'y a pas de pharmacie, et pas de parc non plus."], check: ["il n'y a pas de + nombre", "un / une solo en la parte afirmativa"], r: ["neg.pasde"] },
          { q: "Una invitación: el viernes no puedes ir, pero el sábado sí.", model: ["Vendredi, je ne peux pas venir, mais samedi, je suis libre."], check: ["ne … pas alrededor de peux", "el infinitivo venir después de pas"], r: ["neg.nepas"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory's theme 5 for this lesson became.
// (5.9 onward belong to s1.neg2, s2.neg3 and s4.ne — planned with their sessions.)
cxCover({
  "5.1": "f5.1", "5.2": "f5.2", "5.3": "f5.3", "5.4": "f5.4", "5.5": "f5.5", "5.6": "f5.6", "5.7": "fp.neg", "5.8": "fw.neg",
});
