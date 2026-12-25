// ── COURSE PACK (FRANÇAIS) · Stage 1 · Futur simple · Conditionnel ──
// Two verb lessons, drills only (their sheets are the verb track's fu1–fu3 and
// co1–co3; rules the sheets' points, gs:fu2.r1): tables by the engine, then our
// sentences with vf, so the verb log learns them.
// s1.fu: the irregular stems (j'irai, je verrai), vais partir ↔ partirai,
// quand + futur. s1.co: asking politely, advice, si + imparfait — and
// voudrai / voudrais, which sound alike: only the meaning tells them apart.
// The inventory's 9.36–9.43.
cxPack({
  id: "fr-s1-future",
  sections: {
    "s1.fu": {
      diag: [
        { t: "swap", from: "^(vais|vas|va|allons|allez|vont)$", to: "^\\w+r(ai|as|a|ons|ez|ont)$", rule: "", msg: "*Aller* + infinitivo también es futuro, pero aquí practicas el **futur simple**: **{right}**.", hard: true },
        { t: "swap", from: "^\\w+r(ais|ait|ions|iez|aient)$", to: "^\\w+r(ai|as|a|ons|ez|ont)$", rule: "gs:fu1.r1", msg: "El futur termina en **-ai, -as, -a, -ons, -ez, -ont**: aquí, **{right}**.", hard: true },
        { t: "swap", from: "^\\w+(er|dr|tr|rir)(ai|as|a|ons|ez|ont)$", to: "^(\\w*prendr|\\w*attendr|\\w*mettr|\\w*ecrir|dir|lir|vendr|boir|repondr)(ai|as|a|ons|ez|ont)$", rule: "gs:fu1.r2", msg: "Los verbos en **-re** pierden la *e* y nada más: **{right}**.", hard: true },
        { t: "swap", same: true, from: "^(?!(ser|aur|ir|fer|pourr|voudr|devr|saur|viendr|verr|enverr|recevr|courr|tiendr|faudr|pleuvr)(ai|as|a|ons|ez|ont)$)\\w+$", to: "^(ser|aur|ir|fer|pourr|voudr|devr|saur|viendr|reviendr|verr|enverr|recevr|courr|tiendr|faudr|pleuvr)(ai|as|a|ons|ez|ont)$", rule: "", msg: "Este verbo cambia de raíz en el futur: **{right}**. Las terminaciones son las de siempre.", hard: true },
        { t: "swap", from: "^(appel|rappel|jet)er(ai|as|a|ons|ez|ont)$", to: "^(appell|rappell|jett)er(ai|as|a|ons|ez|ont)$", rule: "gs:fu3.r1", msg: "En el futur dobla la consonante en todas las personas: **{right}**.", hard: true },
        { t: "swap", from: "^\\w+r(ai|as|a|ons|ez|ont)$", to: "^\\w+r(ai|as|a|ons|ez|ont)$", rule: "", msg: "Es futur, pero la forma no es esa: aquí va **{right}**. Terminaciones: -ai, -as, -a, -ons, -ez, -ont.", hard: true },
        { t: "swap", from: "^\\w+$", to: "^\\w+r(ai|as|a|ons|ez|ont)$", rule: "", msg: "Aquí va el **futur simple**: **{right}**. Siempre hay una **r** antes de la terminación.", hard: true },
      ],
      drills: [
        // ── the tables, made by the verb engine ──
        { id: "fv.fu1", t: "type", title: "Infinitivo + ai, as, a…", how: "Escribe la forma del verbo en futur simple.", gen: { kind: "conj", verbs: ["parler", "finir", "travailler", "partir", "prendre", "écrire", "attendre", "mettre", "dormir", "choisir", "acheter", "appeler"], tense: "fu" }, r: ["gs:fu1.r1", "gs:fu1.r2", "gs:fu3.r1"], n: 10 },
        { id: "fv.fu2", t: "type", title: "Las raíces irregulares", how: "Escribe la forma del verbo en futur simple. La raíz cambia; la terminación no.", gen: { kind: "conj", verbs: ["être", "avoir", "aller", "faire", "pouvoir", "vouloir", "devoir", "savoir", "venir", "voir", "envoyer", "recevoir"], tense: "fu" }, r: ["gs:fu2.r1", "gs:fu2.r2", "gs:fu2.r3"], n: 12 },
        { id: "fx.fu.1", t: "pick", title: "¿Cuál es el futur?", how: "*Hablaré, tendré, iremos*: la raíz y la terminación tienen que estar bien.", items: [
          { q: "Demain, je ___ à la maison. (trabajaré)", o: ["travaillerai", "travaillera", "travaillerez"], a: ["travaillerai"], r: ["gs:fu1.r1"] },
          { q: "Nous ___ le train de huit heures. (tomaremos)", o: ["prendrons", "prenderons", "prendrerons"], a: ["prendrons"], r: ["gs:fu1.r2"] },
          { q: "Il ___ beau samedi. (hará)", o: ["fera", "faira", "faisera"], a: ["fera"], r: ["gs:fu2.r1"] },
          { q: "Vous ___ fatigués après le voyage. (estarán)", o: ["serez", "êtrez", "seront"], a: ["serez"], r: ["gs:fu2.r1"] },
          { q: "Un jour, j'___ au Japon. (iré)", o: ["irai", "allerai", "ira"], a: ["irai"], r: ["gs:fu2.r1"] },
          { q: "Tu ___ venir avec nous ? (podrás)", o: ["pourras", "pouvras", "pouvoiras"], a: ["pourras"], r: ["gs:fu2.r2"] },
          { q: "Mes parents ___ en août. (vendrán)", o: ["viendront", "veniront", "viendrons"], a: ["viendront"], r: ["gs:fu2.r3"] },
          { q: "On se ___ lundi. (veremos)", o: ["verra", "voira", "verras"], a: ["verra"], r: ["gs:fu2.r3"] },
          { q: "Il ___ acheter du pain. (habrá que)", o: ["faudra", "falloira", "faura"], a: ["faudra"], r: ["gs:fu2.r4"] },
          { q: "Quand tu ___ à Paris, appelle-moi. (estés)", o: ["seras", "sois"], a: ["seras"], r: ["gs:fu3.r4", "gs:fu2.r1"] },
        ] },
        // ── 9.36: the futur in a sentence ──
        { id: "f9.36", ex: "9.36", t: "type", title: "El futur en la oración", how: "Escribe el verbo del paréntesis en futur simple.", items: [
          { q: "Ce soir, nous ___ au restaurant. (manger)", a: ["mangerons"], r: ["gs:fu1.r1"], vf: [["manger", "fu", "nous"]] },
          { q: "Elle ___ ses études en juin. (finir)", a: ["finira"], r: ["gs:fu1.r1"], vf: [["finir", "fu", "il"]] },
          { q: "Je t'___ une carte postale. (écrire)", a: ["écrirai"], r: ["gs:fu1.r2"], vf: [["écrire", "fu", "je"]] },
          { q: "Vous ___ contents de votre chambre. (être)", a: ["serez"], r: ["gs:fu2.r1"], vf: [["être", "fu", "vous"]] },
          { q: "Tu ___ le temps demain ? (avoir)", a: ["auras"], r: ["gs:fu2.r1"], vf: [["avoir", "fu", "tu"]] },
          { q: "Les enfants ___ à la piscine mercredi. (aller)", a: ["iront"], r: ["gs:fu2.r1"], vf: [["aller", "fu", "ils"]] },
          { q: "On ___ les courses après le travail. (faire)", a: ["fera"], r: ["gs:fu2.r1"], vf: [["faire", "fu", "il"]] },
          { q: "Je ne ___ pas venir samedi. (pouvoir)", a: ["pourrai"], r: ["gs:fu2.r2"], vf: [["pouvoir", "fu", "je"]] },
          { q: "Nous ___ en ligne. (payer)", a: ["paierons", "payerons"], r: ["gs:fu3.r2"], vf: [["payer", "fu", "nous"]] },
          { q: "Tu me ___ la vérité ? (dire)", a: ["diras"], r: ["gs:fu1.r2"], vf: [["dire", "fu", "tu"]] },
        ] },
        // ── 9.37: aller + infinitive → futur simple ──
        { id: "f9.37", ex: "9.37", t: "transform", title: "vais partir → partirai", how: "Pásalo al futur simple. Las dos formas son futuro: *je vais partir* se oye más al platicar y para lo que ya viene; *je partirai*, para lo lejano, lo que prometes y lo escrito.", place: false, d: ["va", "vais"], items: [
          { q: "Je vais appeler ma mère.", a: ["J'appellerai ma mère."], r: ["gs:fu3.r1"], vf: [["appeler", "fu", "je"]] },
          { q: "On va partir à sept heures.", a: ["On partira à sept heures."], r: ["gs:fu1.r1"], vf: [["partir", "fu", "il"]] },
          { q: "Il va pleuvoir demain.", a: ["Il pleuvra demain."], r: ["gs:fu2.r4"], vf: [["pleuvoir", "fu", "il"]] },
          { q: "Nous allons attendre ici.", a: ["Nous attendrons ici."], r: ["gs:fu1.r2"], vf: [["attendre", "fu", "nous"]] },
          { q: "Tu vas voir, c'est facile.", a: ["Tu verras, c'est facile."], r: ["gs:fu2.r3"], vf: [["voir", "fu", "tu"]] },
          { q: "Elle va acheter une voiture.", a: ["Elle achètera une voiture."], r: ["gs:fu3.r1"], vf: [["acheter", "fu", "il"]] },
          { q: "Vous allez recevoir un message.", a: ["Vous recevrez un message."], r: ["gs:fu2.r3"], vf: [["recevoir", "fu", "vous"]] },
          { q: "Ils vont avoir un bébé.", a: ["Ils auront un bébé."], r: ["gs:fu2.r1"], vf: [["avoir", "fu", "ils"]] },
          { q: "On va savoir la réponse lundi.", a: ["On saura la réponse lundi."], also: ["Nous saurons la réponse lundi."], r: ["gs:fu2.r2"], vf: [["savoir", "fu", "il"]] },
          { q: "Vous allez devoir attendre un peu.", a: ["Vous devrez attendre un peu."], r: ["gs:fu2.r2"], vf: [["devoir", "fu", "vous"]] },
        ] },
        // ── quand + futur: both halves ──
        { id: "fx.fu.2", t: "transform", title: "Cuando llegues…: quand + futur", how: "Une las dos oraciones con **quand** (en la que va primero). *Cuando **llegue**, te **llamaré***: en francés, las dos en futur.", place: false, d: ["si"], items: [
          { q: "J'arriverai à Lyon. Je t'appellerai.", a: ["Quand j'arriverai à Lyon, je t'appellerai.", "Je t'appellerai quand j'arriverai à Lyon."], r: ["gs:fu3.r4", "gs:fu1.r1"], vf: [["arriver", "fu", "je"]] },
          { q: "Tu seras grand. Tu comprendras.", a: ["Quand tu seras grand, tu comprendras.", "Tu comprendras quand tu seras grand."], r: ["gs:fu3.r4", "gs:fu2.r1"], vf: [["être", "fu", "tu"]] },
          { q: "Il aura le temps. Il viendra nous voir.", a: ["Quand il aura le temps, il viendra nous voir.", "Il viendra nous voir quand il aura le temps."], also: ["Quand il aura du temps, il viendra nous voir."], r: ["gs:fu3.r4", "gs:fu2.r1"], vf: [["avoir", "fu", "il"], ["venir", "fu", "il"]] },
          { q: "Nous serons à la retraite. Nous voyagerons.", a: ["Quand nous serons à la retraite, nous voyagerons.", "Nous voyagerons quand nous serons à la retraite."], r: ["gs:fu3.r4", "gs:fu2.r1"], vf: [["être", "fu", "nous"]] },
          { q: "Vous verrez Marie. Vous lui direz bonjour.", a: ["Quand vous verrez Marie, vous lui direz bonjour.", "Vous direz bonjour à Marie quand vous la verrez."], r: ["gs:fu3.r4", "gs:fu2.r3"], vf: [["voir", "fu", "vous"]] },
          { q: "J'aurai de l'argent. J'achèterai un vélo.", a: ["Quand j'aurai de l'argent, j'achèterai un vélo.", "J'achèterai un vélo quand j'aurai de l'argent."], r: ["gs:fu3.r4", "gs:fu3.r1"], vf: [["avoir", "fu", "je"], ["acheter", "fu", "je"]] },
          { q: "Elle finira ses études. Elle reviendra au Mexique.", a: ["Quand elle finira ses études, elle reviendra au Mexique.", "Elle reviendra au Mexique quand elle finira ses études."], r: ["gs:fu3.r4", "gs:fu1.r1"], vf: [["finir", "fu", "il"], ["revenir", "fu", "il"]] },
          { q: "Les enfants dormiront. On regardera un film.", a: ["Quand les enfants dormiront, on regardera un film.", "On regardera un film quand les enfants dormiront."], r: ["gs:fu3.r4", "gs:fu1.r1"], vf: [["dormir", "fu", "ils"], ["regarder", "fu", "il"]] },
        ] },
        { id: "fx.fu.3", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: la forma del futur no está bien, o falta.", place: false, fix: true, items: [
          { q: "J'allerai au marché demain.", a: ["J'irai au marché demain."], r: ["gs:fu2.r1"], vf: [["aller", "fu", "je"]] },
          { q: "Il faira froid demain.", a: ["Il fera froid demain."], r: ["gs:fu2.r1"], vf: [["faire", "fu", "il"]] },
          { q: "Nous prenderons un taxi.", a: ["Nous prendrons un taxi."], r: ["gs:fu1.r2"], vf: [["prendre", "fu", "nous"]] },
          { q: "Elle venira avec nous.", a: ["Elle viendra avec nous."], r: ["gs:fu2.r3"], vf: [["venir", "fu", "il"]] },
          { q: "Tu êtras content.", a: ["Tu seras content."], r: ["gs:fu2.r1"], vf: [["être", "fu", "tu"]] },
          { q: "Je pouvrai t'aider samedi.", a: ["Je pourrai t'aider samedi."], r: ["gs:fu2.r2"], vf: [["pouvoir", "fu", "je"]] },
          { q: "Quand j'ai le temps, je viendrai te voir.", a: ["Quand j'aurai le temps, je viendrai te voir.", "Je viendrai te voir quand j'aurai le temps."], r: ["gs:fu3.r4"], vf: [["avoir", "fu", "je"]], diag: [{ t: "swap", from: "^ai$", to: "^aurai$", rule: "gs:fu3.r4", msg: "*Cuando **tenga** tiempo*: si hablas del futuro, después de **quand** también va el futur: **{right}**.", hard: true }] },
          { q: "Ils aurons faim.", a: ["Ils auront faim."], r: ["gs:fu1.r1", "gs:fu2.r1"], vf: [["avoir", "fu", "ils"]] },
          { q: "Je t'appelerai ce soir.", a: ["Je t'appellerai ce soir."], r: ["gs:fu3.r1"], vf: [["appeler", "fu", "je"]] },
        ] },
        // ── production — answer ──
        { id: "fx.fu.4", t: "answer", end: true, title: "¿Qué harás?", how: "Contesta con una oración completa en futur simple y lo que hay en el paréntesis.", items: [
          { q: "Tu viendras à ma fête ? (oui)", a: ["Oui, je viendrai à ta fête.", "Oui, je viendrai.", "Oui, je viendrai, bien sûr.", "Oui, je viendrai avec plaisir.", "Oui, bien sûr, je viendrai.", "Bien sûr, je viendrai."], also: ["Oui, bien sûr que je viendrai.", "Oui, je serai là."], r: ["gs:fu2.r3"], vf: [["venir", "fu", "je"]] },
          { q: "Tu prendras le train ? (non, le bus)", a: ["Non, je prendrai le bus."], also: ["Non, je prendrai plutôt le bus.", "Non, je ne prendrai pas le train, je prendrai le bus."], r: ["gs:fu1.r2"], vf: [["prendre", "fu", "je"]] },
          { q: "Il fera beau demain ? (non, pleuvoir)", a: ["Non, il pleuvra.", "Non, il pleuvra demain.", "Non, demain, il pleuvra."], r: ["gs:fu2.r4"], vf: [["pleuvoir", "fu", "il"]] },
          { q: "Où est-ce que vous irez cet été ? (au Mexique)", a: ["Nous irons au Mexique.", "Nous irons au Mexique cet été.", "On ira au Mexique.", "On ira au Mexique cet été.", "J'irai au Mexique.", "J'irai au Mexique cet été.", "Cet été, nous irons au Mexique.", "Cet été, on ira au Mexique.", "Cet été, j'irai au Mexique."], also: ["Nous partirons au Mexique.", "On partira au Mexique."], r: ["gs:fu2.r1"] },
          { q: "Quand est-ce qu'elle arrivera ? (lundi)", a: ["Elle arrivera lundi.", "Elle arrivera lundi prochain."], also: ["Elle sera là lundi."], r: ["gs:fu1.r1"], vf: [["arriver", "fu", "il"]] },
          { q: "Qu'est-ce que tu feras samedi ? (dormir)", a: ["Je dormirai.", "Je dormirai samedi.", "Samedi, je dormirai."], also: ["Je dormirai toute la journée.", "Samedi, je dormirai toute la journée."], r: ["gs:fu1.r1"], vf: [["dormir", "fu", "je"]] },
          { q: "Tu auras assez d'argent ? (oui)", a: ["Oui, j'aurai assez d'argent.", "Oui, j'en aurai assez.", "Oui, j'aurai assez."], r: ["gs:fu2.r1"], vf: [["avoir", "fu", "je"]] },
          { q: "On se verra quand ? (mardi)", a: ["On se verra mardi.", "Nous nous verrons mardi."], also: ["On se verra mardi prochain."], r: ["gs:fu2.r3"] },
          { q: "Qu'est-ce que tu m'apporteras du Mexique ? (du chocolat)", a: ["Je t'apporterai du chocolat.", "Je t'apporterai du chocolat du Mexique.", "Je t'apporterai du chocolat mexicain."], also: ["Je te rapporterai du chocolat."], r: ["gs:fu1.r1"], vf: [["apporter", "fu", "je"]] },
        ] },
        // ── 9.38: production — from Spanish ──
        { id: "f9.38", ex: "9.38", t: "translate", end: true, title: "Dilo en francés", how: "Traduce con el **futur simple**: *iré, tendré, hará*.", items: [
          { q: "Mañana trabajaré en la casa.", a: ["Demain, je travaillerai à la maison.", "Demain, je travaillerai chez moi.", "Je travaillerai à la maison demain.", "Je travaillerai chez moi demain.", "Je travaillerai demain à la maison.", "Je travaillerai demain chez moi."], r: ["gs:fu1.r1"], vf: [["travailler", "fu", "je"]] },
          { q: "Iremos a la playa.", a: ["On ira à la plage.", "On ira à la mer.", "Nous irons à la plage.", "Nous irons à la mer."], r: ["gs:fu2.r1"] },
          { q: "¿Vendrás con nosotros?", a: ["Tu viendras avec nous ?"], r: ["gs:fu2.r3"], vf: [["venir", "fu", "tu"]] },
          { q: "Algún día hablaré bien francés.", a: ["Un jour, je parlerai bien français.", "Un jour, je parlerai bien le français.", "Je parlerai bien français un jour.", "Je parlerai bien le français un jour."], also: ["Un jour, je parlerai français couramment."], r: ["gs:fu1.r1"], vf: [["parler", "fu", "je"]] },
          { q: "Hará calor el domingo.", a: ["Il fera chaud dimanche.", "Il fera chaud ce dimanche.", "Dimanche, il fera chaud."], r: ["gs:fu2.r1"], vf: [["faire", "fu", "il"]] },
          { q: "Te escribiré cuando llegue.", diag: [{ t: "swap", from: "^(arrive|suis)$", to: "^(arriverai|serai)$", rule: "gs:fu3.r4", msg: "*Cuando **llegue***: si hablas del futuro, después de **quand** también va el futur: **{right}**.", hard: true }], a: ["Je t'écrirai quand j'arriverai.", "Je t'écrirai quand je serai arrivé.", "Je t'écrirai quand je serai arrivée.", "Je t'écrirai quand je serai là.", "Quand j'arriverai, je t'écrirai.", "Quand je serai arrivé, je t'écrirai.", "Quand je serai arrivée, je t'écrirai.", "Quand je serai là, je t'écrirai.", "Je t'écrirai lorsque j'arriverai.", "Je t'écrirai dès que j'arriverai.", "Lorsque j'arriverai, je t'écrirai.", "Dès que j'arriverai, je t'écrirai."], r: ["gs:fu3.r4", "gs:fu1.r2"], vf: [["écrire", "fu", "je"]] },
          { q: "No podré venir el lunes.", a: ["Je ne pourrai pas venir lundi.", "Lundi, je ne pourrai pas venir.", "Je ne pourrai pas venir ce lundi."], r: ["gs:fu2.r2"], vf: [["pouvoir", "fu", "je"]] },
          { q: "Mis papás estarán contentos.", a: ["Mes parents seront contents.", "Mes parents seront heureux.", "Mes parents seront ravis."], r: ["gs:fu2.r1"], vf: [["être", "fu", "ils"]] },
          { q: "Habrá que esperar.", a: ["Il faudra attendre.", "Il faudra patienter.", "On devra attendre."], also: ["Nous devrons attendre.", "Il faudra qu'on attende."], r: ["gs:fu2.r4"] },
          { q: "¿Qué harás en las vacaciones?", a: ["Qu'est-ce que tu feras pendant les vacances ?", "Qu'est-ce que tu feras pendant tes vacances ?", "Qu'est-ce que tu feras en vacances ?", "Que feras-tu pendant les vacances ?", "Que feras-tu pendant tes vacances ?", "Que feras-tu en vacances ?", "Tu feras quoi pendant les vacances ?", "Tu feras quoi pendant tes vacances ?", "Tu feras quoi en vacances ?"], also: ["Pendant les vacances, qu'est-ce que tu feras ?", "Pendant les vacances, tu feras quoi ?"], r: ["gs:fu2.r1"], vf: [["faire", "fu", "tu"]] },
        ] },
        { id: "fx.fu.5", t: "compose", end: true, title: "Constrúyela tú: el año que viene", how: "Arma la oración con los verbos en **futur simple**.", items: [
          { w: ["un jour", ",", "nous", "acheter", "une maison"], a: ["Un jour, nous achèterons une maison."], r: ["gs:fu3.r1"], vf: [["acheter", "fu", "nous"]] },
          { w: ["demain", ",", "il", "faire", "beau"], a: ["Demain, il fera beau."], r: ["gs:fu2.r1"], vf: [["faire", "fu", "il"]] },
          { w: ["je", "te", "appeler", "ce soir"], a: ["Je t'appellerai ce soir."], r: ["gs:fu3.r1"], vf: [["appeler", "fu", "je"]] },
          { w: ["mes parents", "venir", "en avril"], a: ["Mes parents viendront en avril."], r: ["gs:fu2.r3"], vf: [["venir", "fu", "ils"]] },
          { w: ["tu", "avoir", "un nouveau travail"], a: ["Tu auras un nouveau travail."], r: ["gs:fu2.r1"], vf: [["avoir", "fu", "tu"]] },
          { w: ["vous", "prendre", "la première rue", "à droite"], a: ["Vous prendrez la première rue à droite."], r: ["gs:fu1.r2"], vf: [["prendre", "fu", "vous"]] },
          { w: ["on", "ne pas", "pouvoir", "sortir", "samedi"], a: ["On ne pourra pas sortir samedi."], r: ["gs:fu2.r2"], vf: [["pouvoir", "fu", "il"]] },
          { w: ["elle", "être", "médecin", "dans deux ans"], a: ["Elle sera médecin dans deux ans."], r: ["gs:fu2.r1"], vf: [["être", "fu", "elle"]] },
        ] },
        // ── 9.39: production — write your own ──
        { id: "f9.39", ex: "9.39", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras, en futur simple. Se guarda para que Claude lo corrija.", items: [
          { q: "¿Dónde estarás dentro de diez años?", model: ["Dans dix ans, j'habiterai au bord de la mer et j'aurai deux chiens."], check: ["dans dix ans: futur", "j'aurai, je serai: raíz irregular"], r: ["gs:fu2.r1", "gs:fu1.r1"] },
          { q: "Prométele tres cosas a alguien que quieres.", model: ["Je t'appellerai tous les dimanches, je viendrai te voir et je ne serai jamais en retard."], check: ["appellerai: dos l", "viendrai"], r: ["gs:fu3.r1", "gs:fu2.r3"] },
          { q: "El clima de mañana en tu ciudad: el pronóstico.", model: ["Demain matin, il fera froid. L'après-midi, il pleuvra et le soir, il y aura du vent."], check: ["il fera, il pleuvra, il y aura"], r: ["gs:fu2.r1", "gs:fu2.r4"] },
          { q: "¿Qué harás cuando hables bien francés?", model: ["Quand je parlerai bien français, je chercherai un travail à Lyon."], check: ["quand + futur, las dos partes"], r: ["gs:fu3.r4"] },
          { q: "Tus próximas vacaciones: ¿a dónde irás, con quién, qué verás?", model: ["J'irai à Marseille avec ma sœur. Nous verrons la mer et nous mangerons du poisson."], check: ["j'irai, nous verrons"], r: ["gs:fu2.r1", "gs:fu2.r3"] },
          { q: "¿Qué podrás hacer el sábado que hoy no puedes?", model: ["Samedi, je pourrai dormir jusqu'à dix heures et je n'aurai pas de réunion."], check: ["je pourrai + infinitivo"], r: ["gs:fu2.r2"] },
          { q: "¿Cómo será el mundo en cien años? Dos ideas.", model: ["Dans cent ans, il n'y aura plus de voitures et les gens vivront plus longtemps."], check: ["il y aura", "terminación -ont"], r: ["gs:fu2.r1", "gs:fu1.r2"] },
          { q: "Lo que habrá que comprar para tu próxima fiesta.", model: ["Il faudra acheter des boissons et mon frère apportera un gâteau."], check: ["il faudra + infinitivo"], r: ["gs:fu2.r4"] },
        ] },
      ],
    },

    "s1.co": {
      diag: [
        { t: "swap", from: "^\\w+r(ais|ait|ions|iez|aient)$", to: "^(?!\\w+r(ais|ait|ions|iez|aient)$)\\w+(ais|ait|ions|iez|aient)$", rule: "gs:co3.r2", msg: "Después de **si** nunca va el conditionnel: *si tuviera* → si + **imparfait**, **{right}**.", hard: true },
        { t: "swap", from: "^\\w+r(ai|as|a|ons|ez|ont)$", to: "^\\w+r(ais|ait|ions|iez|aient)$", rule: "gs:co1.r3", msg: "*{typed}* es futuro (*hablaré*). Para *hablaría, quisiera*: **{right}**. Suenan casi igual, pero se escriben distinto.", hard: true },
        { t: "swap", from: "^\\w+r(ais|ait|ions|iez|aient)$", to: "^\\w+r(ais|ait|ions|iez|aient)$", rule: "", msg: "Es conditionnel, pero la forma no es esa: aquí va **{right}** (raíz del futur + -ais, -ais, -ait, -ions, -iez, -aient).", hard: true },
        { t: "swap", from: "^\\w+$", to: "^\\w+r(ais|ait|ions|iez|aient)$", rule: "", msg: "Aquí va el **conditionnel**: **{right}** (raíz del futur + -ais, -ait, -ions…).", hard: true },
        { t: "swap", from: "^(ai|as|a|avons|avez|ont|suis|es|est|sommes|etes|sont|\\w+(e|es|ons|ez|ent|s|t))$", to: "^\\w+(ais|ait|ions|iez|aient)$", rule: "gs:co3.r1", msg: "Para imaginar, después de **si** va el **imparfait**: **{right}**.", hard: true },
      ],
      drills: [
        { id: "fv.co1", t: "type", title: "Raíz del futur + -ais", how: "Escribe la forma del verbo en conditionnel.", gen: { kind: "conj", verbs: ["parler", "aimer", "vouloir", "pouvoir", "devoir", "être", "avoir", "faire", "aller", "venir", "savoir", "prendre", "voir", "acheter"], tense: "co" }, r: ["gs:co1.r1", "gs:co1.r2"], n: 12 },
        // ── the sound-alikes: the meaning decides ──
        { id: "fx.co.1", t: "pick", title: "Suenan igual: ¿-ai o -ais?", how: "*Hablaré* → **-ai**. *Hablaría, quisiera* → **-ais**. Al oído casi no se distinguen: decide el sentido.", items: [
          { q: "Je ___ un café, s'il vous plaît. (quisiera)", o: ["voudrais", "voudrai"], a: ["voudrais"], r: ["gs:co1.r3", "gs:co2.r1"] },
          { q: "Promis, je t'___ demain. (llamaré)", o: ["appellerai", "appellerais"], a: ["appellerai"], r: ["gs:co1.r3"] },
          { q: "Si j'avais le temps, je ___ plus. (viajaría)", o: ["voyagerais", "voyagerai"], a: ["voyagerais"], r: ["gs:co1.r3", "gs:co3.r1"] },
          { q: "J'___ bien visiter Marseille. (me gustaría)", o: ["aimerais", "aimerai"], a: ["aimerais"], r: ["gs:co1.r3"] },
          { q: "Demain, je ___ là à huit heures. (estaré)", o: ["serai", "serais"], a: ["serai"], r: ["gs:co1.r3"] },
          { q: "À ta place, j'___ chez le médecin. (iría)", o: ["irais", "irai"], a: ["irais"], r: ["gs:co1.r3", "gs:co1.r2"] },
          { q: "Quand je serai vieux, j'___ un grand jardin. (tendré)", o: ["aurai", "aurais"], a: ["aurai"], r: ["gs:co1.r3"] },
          { q: "Avec plus d'argent, j'___ une maison. (compraría)", o: ["achèterais", "achèterai"], a: ["achèterais"], r: ["gs:co1.r3"] },
          { q: "Je ___ mes devoirs ce soir, c'est promis. (haré)", o: ["ferai", "ferais"], a: ["ferai"], r: ["gs:co1.r3"] },
        ] },
        // ── 9.40: the conditionnel in a sentence ──
        { id: "f9.40", ex: "9.40", t: "type", title: "Pedir, aconsejar, desear", how: "Escribe el verbo del paréntesis en conditionnel.", items: [
          { q: "Je ___ une baguette, s'il vous plaît. (vouloir)", a: ["voudrais"], r: ["gs:co2.r1", "gs:co1.r2"], vf: [["vouloir", "co", "je"]] },
          { q: "___-vous parler plus lentement ? (pouvoir)", a: ["Pourriez"], r: ["gs:co2.r1", "gs:co1.r2"], vf: [["pouvoir", "co", "vous"]] },
          { q: "Tu ___ dormir un peu. (devoir)", a: ["devrais"], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
          { q: "On ___ manger dehors ce soir. (pouvoir)", a: ["pourrait"], r: ["gs:co2.r3"], vf: [["pouvoir", "co", "il"]] },
          { q: "Elle ___ vivre au bord de la mer. (aimer)", a: ["aimerait"], r: ["gs:co1.r1"], vf: [["aimer", "co", "il"]] },
          { q: "Nous ___ rester une nuit de plus. (vouloir)", a: ["voudrions"], r: ["gs:co1.r2", "gs:co2.r1"], vf: [["vouloir", "co", "nous"]] },
          { q: "Vous ___ essayer ce restaurant. (devoir)", a: ["devriez"], r: ["gs:co2.r2"], vf: [["devoir", "co", "vous"]] },
          { q: "Ce ___ super de te voir ! (être)", a: ["serait"], r: ["gs:co1.r2"], vf: [["être", "co", "il"]] },
          { q: "Mes enfants ___ avoir un chat. (aimer)", a: ["aimeraient"], r: ["gs:co1.r1"], vf: [["aimer", "co", "ils"]] },
          { q: "Tu ___ m'aider, s'il te plaît ? (pouvoir)", a: ["pourrais"], r: ["gs:co2.r1", "gs:co1.r2"], vf: [["pouvoir", "co", "tu"]] },
        ] },
        // ── si + imparfait → conditionnel ──
        { id: "fx.co.2", t: "type", title: "Si tuviera… : si + imparfait", how: "*Si **tuviera** tiempo, **viajaría***: con **si**, imparfait; en la otra parte, conditionnel.", items: [
          { q: "Si j'___ le temps, je ferais du sport. (avoir)", a: ["avais"], r: ["gs:co3.r1", "gs:co3.r2"], vf: [["avoir", "im", "je"]] },
          { q: "Si tu venais, on ___ contents. (être)", a: ["serait"], r: ["gs:co3.r1"], vf: [["être", "co", "il"]] },
          { q: "S'il ___ beau, on mangerait dehors. (faire)", a: ["faisait"], r: ["gs:co3.r1", "gs:co3.r2"], vf: [["faire", "im", "il"]] },
          { q: "Si nous habitions à Lyon, nous ___ souvent au théâtre. (aller)", a: ["irions"], r: ["gs:co3.r1", "gs:co1.r2"], vf: [["aller", "co", "nous"]] },
          { q: "J'achèterais cette maison si elle ___ plus grande. (être)", a: ["était"], r: ["gs:co3.r3", "gs:co3.r2"], vf: [["être", "im", "il"]] },
          { q: "Que ___-tu si tu gagnais au loto ? (faire)", a: ["ferais"], r: ["gs:co3.r3"], vf: [["faire", "co", "tu"]] },
          { q: "Si vous ___ plus lentement, je comprendrais. (parler)", a: ["parliez"], r: ["gs:co3.r1", "gs:co3.r2"], vf: [["parler", "im", "vous"]] },
          { q: "Si on ___ une voiture, on visiterait la région. (avoir)", a: ["avait"], r: ["gs:co3.r1", "gs:co3.r2"], vf: [["avoir", "im", "il"]] },
          { q: "Elle viendrait si elle ___. (pouvoir)", a: ["pouvait"], r: ["gs:co3.r3", "gs:co3.r2"], vf: [["pouvoir", "im", "il"]] },
          { q: "Si j'étais toi, j'___ un peu. (attendre)", a: ["attendrais"], r: ["gs:co3.r1", "gs:co1.r1"], vf: [["attendre", "co", "je"]] },
        ] },
        // ── 9.41: the same, politely ──
        { id: "f9.41", ex: "9.41", t: "transform", title: "Más amable", how: "Pide lo mismo con cortesía: pasa el primer verbo al **conditionnel**.", place: false, d: ["voulais", "pouvez"], items: [
          { q: "Je veux un thé.", a: ["Je voudrais un thé."], also: ["J'aimerais un thé.", "Je voudrais bien un thé."], r: ["gs:co2.r1"], vf: [["vouloir", "co", "je"]] },
          { q: "Vous pouvez m'aider ?", a: ["Vous pourriez m'aider ?"], r: ["gs:co2.r1"], vf: [["pouvoir", "co", "vous"]] },
          { q: "Tu peux fermer la fenêtre ?", a: ["Tu pourrais fermer la fenêtre ?"], r: ["gs:co2.r1"], vf: [["pouvoir", "co", "tu"]] },
          { q: "Nous voulons réserver une table.", a: ["Nous voudrions réserver une table."], r: ["gs:co2.r1", "gs:co1.r2"], vf: [["vouloir", "co", "nous"]] },
          { q: "Vous avez une chambre pour ce soir ?", a: ["Vous auriez une chambre pour ce soir ?"], r: ["gs:co1.r2"], vf: [["avoir", "co", "vous"]] },
          { q: "On veut payer, s'il vous plaît.", a: ["On voudrait payer, s'il vous plaît."], also: ["On aimerait payer, s'il vous plaît."], r: ["gs:co2.r1", "gs:co1.r2"], vf: [["vouloir", "co", "il"]] },
          { q: "Est-ce que je peux entrer ?", a: ["Est-ce que je pourrais entrer ?", "Pourrais-je entrer ?"], r: ["gs:co2.r1"], vf: [["pouvoir", "co", "je"]] },
          { q: "Tu as cinq minutes ?", a: ["Tu aurais cinq minutes ?"], r: ["gs:co1.r2"], vf: [["avoir", "co", "tu"]] },
          { q: "C'est possible de changer de chambre ?", a: ["Ce serait possible de changer de chambre ?", "Ça serait possible de changer de chambre ?", "Est-ce que ce serait possible de changer de chambre ?", "Est-ce que ça serait possible de changer de chambre ?", "Serait-ce possible de changer de chambre ?", "Est-ce qu'il serait possible de changer de chambre ?", "Il serait possible de changer de chambre ?", "Serait-il possible de changer de chambre ?"], r: ["gs:co1.r2"], vf: [["être", "co", "il"]] },
        ] },
        { id: "fx.co.3", t: "transform", title: "De orden a consejo", how: "Suaviza la orden: *deberías…, debería…* → **devoir** en conditionnel. Si la orden es de *tú*, con **tu**; si no, con **vous**.", place: false, d: ["dois", "de"], items: [
          { q: "Prends un taxi.", a: ["Tu devrais prendre un taxi."], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
          { q: "Allez chez le médecin.", a: ["Vous devriez aller chez le médecin."], r: ["gs:co2.r2"], vf: [["devoir", "co", "vous"]] },
          { q: "Mange des légumes.", a: ["Tu devrais manger des légumes."], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
          { q: "Lisez ce livre.", a: ["Vous devriez lire ce livre."], r: ["gs:co2.r2"], vf: [["devoir", "co", "vous"]] },
          { q: "Ne travaille pas le dimanche.", a: ["Tu ne devrais pas travailler le dimanche."], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
          { q: "Appelle ta mère.", a: ["Tu devrais appeler ta mère."], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
          { q: "Ne buvez pas trop de café.", a: ["Vous ne devriez pas boire trop de café."], r: ["gs:co2.r2"], vf: [["devoir", "co", "vous"]] },
          { q: "Couche-toi tôt.", a: ["Tu devrais te coucher tôt."], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
        ] },
        { id: "fx.co.4", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: solo hay un verbo mal.", place: false, fix: true, items: [
          { q: "Si j'aurais le temps, je voyagerais.", a: ["Si j'avais le temps, je voyagerais.", "Je voyagerais si j'avais le temps."], r: ["gs:co3.r2"], vf: [["avoir", "im", "je"]] },
          { q: "Je voudrai une table pour deux, s'il vous plaît.", a: ["Je voudrais une table pour deux, s'il vous plaît."], r: ["gs:co1.r3", "gs:co2.r1"], vf: [["vouloir", "co", "je"]] },
          { q: "Tu devrait te reposer.", a: ["Tu devrais te reposer."], r: ["gs:co1.r1", "gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
          { q: "Si tu viendrais, je serais content.", a: ["Si tu venais, je serais content.", "Je serais content si tu venais."], r: ["gs:co3.r2"], vf: [["venir", "im", "tu"]] },
          { q: "À ta place, j'allerais à pied.", a: ["À ta place, j'irais à pied.", "J'irais à pied, à ta place."], r: ["gs:co1.r2"], vf: [["aller", "co", "je"]] },
          { q: "On pourrais prendre le bus.", a: ["On pourrait prendre le bus."], r: ["gs:co1.r1", "gs:co2.r3"], vf: [["pouvoir", "co", "il"]] },
          { q: "Si nous avons une voiture, nous irions à la mer.", a: ["Si nous avions une voiture, nous irions à la mer.", "Nous irions à la mer si nous avions une voiture.", "Si nous avons une voiture, nous irons à la mer."], r: ["gs:co3.r1"] },
          { q: "Il serais content de te voir.", a: ["Il serait content de te voir."], r: ["gs:co1.r1"], vf: [["être", "co", "il"]] },
        ] },
        // ── production — answer ──
        { id: "fx.co.5", t: "answer", end: true, title: "¿Qué harías?", how: "Contesta con una oración completa en conditionnel y lo que hay en el paréntesis.", items: [
          { q: "Qu'est-ce que vous voulez boire ? (un thé)", a: ["Je voudrais un thé.", "Je voudrais un thé, s'il vous plaît.", "J'aimerais un thé.", "J'aimerais un thé, s'il vous plaît.", "J'aimerais bien un thé.", "J'aimerais bien un thé, s'il vous plaît.", "Je voudrais bien un thé.", "Je voudrais bien un thé, s'il vous plaît.", "Je prendrais bien un thé.", "Je prendrais bien un thé, s'il vous plaît.", "Je voudrais boire un thé.", "Je voudrais boire un thé, s'il vous plaît.", "Je prendrais un thé.", "J'aimerais boire un thé.", "J'aimerais bien boire un thé.", "Je voudrais bien boire un thé.", "Nous voudrions un thé.", "On voudrait un thé.", "Nous voudrions boire un thé.", "On voudrait boire un thé."], r: ["gs:co2.r1"] },
          { q: "Que ferais-tu avec mille euros ? (partir en voyage)", a: ["Je partirais en voyage.", "Je partirais en voyage avec mille euros.", "Avec mille euros, je partirais en voyage."], also: ["Je ferais un voyage.", "Moi, je partirais en voyage."], r: ["gs:co1.r1"], vf: [["partir", "co", "je"]] },
          { q: "Je suis fatigué. Qu'est-ce que je devrais faire ? (dormir plus)", a: ["Tu devrais dormir plus.", "Vous devriez dormir plus.", "Tu devrais plus dormir.", "Vous devriez plus dormir.", "Tu devrais dormir davantage.", "Vous devriez dormir davantage."], r: ["gs:co2.r2"] },
          { q: "Où est-ce que tu aimerais vivre ? (à la campagne)", a: ["J'aimerais vivre à la campagne.", "J'aimerais bien vivre à la campagne.", "J'aimerais habiter à la campagne.", "J'aimerais bien habiter à la campagne."], r: ["gs:co1.r1"], vf: [["aimer", "co", "je"]] },
          { q: "On fait quoi ce soir ? (pouvoir / aller au cinéma)", a: ["On pourrait aller au cinéma.", "On pourrait aller au cinéma ce soir.", "Nous pourrions aller au cinéma.", "Nous pourrions aller au cinéma ce soir.", "Ce soir, on pourrait aller au cinéma.", "Ce soir, nous pourrions aller au cinéma."], also: ["On pourrait aller voir un film au cinéma."], r: ["gs:co2.r3"] },
          { q: "Si tu pouvais, tu changerais de travail ? (oui)", a: ["Oui, je changerais de travail.", "Oui, si je pouvais, je changerais de travail.", "Oui, je changerais de travail si je pouvais.", "Oui, j'en changerais.", "Oui, je changerais."], also: ["Oui, je changerais tout de suite.", "Oui, bien sûr, je changerais de travail."], r: ["gs:co1.r1", "gs:co3.r1"], vf: [["changer", "co", "je"]] },
          { q: "Qu'est-ce que tu achèterais si tu étais riche ? (un bateau)", a: ["J'achèterais un bateau.", "J'achèterais un bateau si j'étais riche.", "Si j'étais riche, j'achèterais un bateau."], also: ["Je m'achèterais un bateau.", "Si j'étais riche, je m'achèterais un bateau."], r: ["gs:co3.r1", "gs:co3.r3"], vf: [["acheter", "co", "je"]] },
          { q: "Tu viendrais avec moi ? (oui)", a: ["Oui, je viendrais avec toi.", "Oui, je viendrais avec plaisir.", "Oui, je viendrais bien avec toi.", "Oui, je viendrais volontiers.", "Oui, je viendrais volontiers avec toi."], also: ["Oui, bien sûr, je viendrais avec toi.", "Oui, j'aimerais bien venir avec toi."], r: ["gs:co1.r2"], vf: [["venir", "co", "je"]] },
        ] },
        // ── 9.42: production — from Spanish ──
        { id: "f9.42", ex: "9.42", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. *Quisiera, podría, haría* → conditionnel. *Si tuviera* → si + imparfait.", items: [
          { q: "Quisiera reservar una mesa para dos.", a: ["Je voudrais réserver une table pour deux.", "Je voudrais réserver une table pour deux personnes.", "J'aimerais réserver une table pour deux.", "J'aimerais réserver une table pour deux personnes.", "Je voudrais bien réserver une table pour deux.", "J'aimerais bien réserver une table pour deux.", "Je souhaiterais réserver une table pour deux."], also: ["J'aimerais bien réserver une table pour deux personnes.", "Je souhaiterais réserver une table pour deux personnes."], r: ["gs:co2.r1"] },
          { q: "¿Me podría ayudar? (de usted)", a: ["Vous pourriez m'aider ?", "Vous pourriez m'aider, s'il vous plaît ?", "Pourriez-vous m'aider ?", "Pourriez-vous m'aider, s'il vous plaît ?", "Est-ce que vous pourriez m'aider ?", "Est-ce que vous pourriez m'aider, s'il vous plaît ?"], r: ["gs:co2.r1"], vf: [["pouvoir", "co", "vous"]] },
          { q: "Deberías descansar.", a: ["Tu devrais te reposer.", "Tu devrais prendre du repos."], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
          { q: "Me gustaría vivir en el campo.", a: ["J'aimerais vivre à la campagne.", "J'aimerais habiter à la campagne.", "J'aimerais bien vivre à la campagne.", "J'aimerais bien habiter à la campagne.", "Je voudrais vivre à la campagne.", "Je voudrais habiter à la campagne.", "Ça me plairait de vivre à la campagne.", "Ça me plairait d'habiter à la campagne."], also: ["J'adorerais vivre à la campagne."], r: ["gs:co1.r1"] },
          { q: "Podríamos ir a la playa.", a: ["On pourrait aller à la plage.", "On pourrait aller à la mer.", "Nous pourrions aller à la plage.", "Nous pourrions aller à la mer."], also: ["Est-ce qu'on pourrait aller à la plage ?"], r: ["gs:co2.r3"] },
          { q: "Si tuviera dinero, compraría una casa.", a: ["Si j'avais de l'argent, j'achèterais une maison.", "J'achèterais une maison si j'avais de l'argent.", "Si j'avais l'argent, j'achèterais une maison.", "Si j'avais de l'argent, je m'achèterais une maison.", "Je m'achèterais une maison si j'avais de l'argent."], r: ["gs:co3.r1", "gs:co3.r2"], vf: [["acheter", "co", "je"]] },
          { q: "En tu lugar, yo esperaría.", a: ["À ta place, j'attendrais.", "À ta place, moi, j'attendrais.", "Moi, à ta place, j'attendrais.", "J'attendrais à ta place.", "J'attendrais, à ta place.", "Si j'étais toi, j'attendrais.", "Si j'étais à ta place, j'attendrais."], r: ["gs:co1.r1"], vf: [["attendre", "co", "je"]] },
          { q: "¡Sería genial!", a: ["Ce serait génial !", "Ce serait super !", "Ce serait formidable !", "Ce serait top !", "Ça serait génial !", "Ça serait super !", "Ça serait formidable !", "Ça serait top !"], also: ["Ce serait trop bien !", "Ce serait cool !", "Ce serait chouette !"], r: ["gs:co1.r2"], vf: [["être", "co", "il"]] },
          { q: "¿Qué harías tú?", a: ["Qu'est-ce que tu ferais ?", "Qu'est-ce que tu ferais, toi ?", "Que ferais-tu ?", "Que ferais-tu, toi ?", "Tu ferais quoi ?", "Tu ferais quoi, toi ?", "Et toi, qu'est-ce que tu ferais ?", "Et toi, tu ferais quoi ?", "Et toi, que ferais-tu ?", "Toi, qu'est-ce que tu ferais ?", "Toi, tu ferais quoi ?", "Toi, que ferais-tu ?"], r: ["gs:co1.r2"], vf: [["faire", "co", "tu"]] },
          { q: "Si viviera en París, hablaría mejor francés.", a: ["Si j'habitais à Paris, je parlerais mieux français.", "Si j'habitais à Paris, je parlerais mieux le français.", "Si je vivais à Paris, je parlerais mieux français.", "Si je vivais à Paris, je parlerais mieux le français.", "Je parlerais mieux français si j'habitais à Paris.", "Je parlerais mieux français si je vivais à Paris.", "Je parlerais mieux le français si j'habitais à Paris.", "Je parlerais mieux le français si je vivais à Paris."], also: ["Si j'habitais Paris, je parlerais mieux français."], r: ["gs:co3.r1", "gs:co3.r3"], vf: [["parler", "co", "je"]] },
        ] },
        { id: "fx.co.6", t: "compose", end: true, title: "Constrúyela tú: pedir, aconsejar, soñar", how: "Arma la oración con el verbo en **conditionnel**.", items: [
          { w: ["je", "vouloir", "un thé", ",", "s'il vous plaît"], a: ["Je voudrais un thé, s'il vous plaît."], r: ["gs:co2.r1"], vf: [["vouloir", "co", "je"]] },
          { w: ["tu", "devoir", "voir", "un médecin"], a: ["Tu devrais voir un médecin."], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
          { w: ["nous", "pouvoir", "manger", "dehors"], a: ["Nous pourrions manger dehors."], r: ["gs:co2.r3"], vf: [["pouvoir", "co", "nous"]] },
          { w: ["à ta place", ",", "je", "prendre", "le train"], a: ["À ta place, je prendrais le train."], also: ["Je prendrais le train à ta place."], r: ["gs:co1.r1"], vf: [["prendre", "co", "je"]] },
          { w: ["elle", "aimer", "apprendre", "à nager"], a: ["Elle aimerait apprendre à nager."], r: ["gs:co1.r1"], vf: [["aimer", "co", "elle"]] },
          { w: ["vous", "avoir", "une minute", "?"], a: ["Vous auriez une minute ?"], r: ["gs:co2.r1", "gs:co1.r2"], vf: [["avoir", "co", "vous"]] },
          { w: ["les enfants", "être", "contents", "ici"], a: ["Les enfants seraient contents ici."], r: ["gs:co1.r2"], vf: [["être", "co", "ils"]] },
          { w: ["tu", "ne pas", "devoir", "fumer"], a: ["Tu ne devrais pas fumer."], r: ["gs:co2.r2"], vf: [["devoir", "co", "tu"]] },
        ] },
        // ── 9.43: production — write your own ──
        { id: "f9.43", ex: "9.43", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Llegas a un restaurante: pide mesa y algo de tomar, con cortesía.", model: ["Bonsoir, je voudrais une table pour deux, s'il vous plaît. Est-ce qu'on pourrait avoir de l'eau ?"], check: ["je voudrais, con -s", "on pourrait"], r: ["gs:co2.r1"] },
          { q: "Un amigo duerme mal. Dale tres consejos.", model: ["Tu devrais te coucher plus tôt, tu ne devrais pas boire de café le soir et tu pourrais faire un peu de sport."], check: ["tu devrais + infinitivo"], r: ["gs:co2.r2"] },
          { q: "¿Qué harías si ganaras la lotería?", model: ["Si je gagnais au loto, j'achèterais une maison pour mes parents et je ferais le tour du monde."], check: ["si + imparfait", "la otra parte, conditionnel"], r: ["gs:co3.r1", "gs:co3.r2"] },
          { q: "Propón dos planes para el fin de semana.", model: ["On pourrait aller au marché samedi, et dimanche, on pourrait manger au bord de la rivière."], check: ["on pourrait"], r: ["gs:co2.r3"] },
          { q: "¿Dónde te gustaría vivir y por qué?", model: ["J'aimerais vivre à Marseille parce qu'il y a la mer et le soleil."], check: ["j'aimerais + infinitivo"], r: ["gs:co1.r1"] },
          { q: "Si pudieras cenar con una persona famosa, ¿quién sería y qué le preguntarías?", model: ["Si je pouvais, je dînerais avec un grand cuisinier et je lui demanderais une recette."], check: ["si je pouvais", "dînerais, demanderais"], r: ["gs:co3.r1", "gs:co1.r1"] },
          { q: "Escríbele a un hotel: pregunta si podrían cambiarte de cuarto.", model: ["Bonjour, est-ce que vous pourriez me donner une autre chambre ? La mienne est très bruyante."], check: ["vous pourriez"], r: ["gs:co2.r1"] },
          { q: "¿Cómo sería tu día perfecto?", model: ["Je me lèverais tard, il ferait beau et nous mangerions des tacos sur la plage."], check: ["-ais, -ait, -ions", "il ferait"], r: ["gs:co1.r1", "gs:co1.r2"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.36": "f9.36", "9.37": "f9.37", "9.38": "f9.38", "9.39": "f9.39", "9.40": "f9.40", "9.41": "f9.41", "9.42": "f9.42", "9.43": "f9.43" });
