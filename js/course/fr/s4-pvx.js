// ── COURSE PACK (FRANÇAIS) · After B1 (bonus) · Más pasivas ──
// Four ways to say that something is done to someone, or can be done. Spanish
// has the ideas but other words: *le negaron la entrada* → il s'est vu refuser
// l'entrée; *no te dejes* → ne te laisse pas faire; *hay que rehacerlo* → c'est
// à refaire; *se puede lavar* → c'est lavable. The inventory's 18.10–18.13.
cxPack({
  id: "fr-s4-pvx",
  sections: {
    "s4.pvx": {
      rules: {
        "pvx.voir": "se voir + infinitivo: il s'est vu refuser l'entrée",
        "pvx.laisser": "se laisser + infinitivo: elle s'est laissé convaincre",
        "pvx.etre": "être à + infinitivo: c'est à refaire (hay que…)",
        "pvx.able": "-able, -ible: lavable, lisible (se puede…)",
      },
      sheets: [
        { id: "cxf.pvx1", title: "Il s'est vu refuser l'entrée", qn: 3,
          struct: [["Il", "who"], ["s'est", "aux"], ["vu", "verb"], ["refuser", "inf"], ["l'entrée", "thing"]],
          why: "En español basta *le negaron la entrada*. El francés, sobre todo por escrito, pone a la persona como sujeto: **il s'est vu** refuser l'entrée. Es primo de *se faire voler*, que ya conoces.",
          rid: ["pvx.voir", "pvx.laisser", "pvx.etre", "pvx.able"],
          rules: [
            "**se voir + infinitivo**: a la persona *le* niegan, *le* ofrecen, *le* dan algo: Elle **s'est vu offrir** un poste (*le ofrecieron un puesto*). Es escrito y noticia; hablando: *on lui a offert un poste*.",
            "**se laisser + infinitivo**: no opone resistencia: Il **s'est laissé convaincre** (*se dejó convencer*). **Laisse-toi** guider. · **Ne te laisse pas faire !** (*¡No te dejes!*)",
            "**être à + infinitivo**: hay que hacerlo, o se puede: Ce travail **est à refaire** (*hay que rehacerlo*) · un appartement **à louer** (*se renta*). Con adjetivo: **facile à lire**.",
            "**-able** e **-ible**: *que se puede*: laver → **lavable**, faire → **faisable**, lire → **lisible**, boire → **buvable**. Con **in-, im-, il-**, no se puede: **illisible, imbuvable, infaisable**.",
          ],
          table: { head: ["Español", "Francés"], rows: [
            ["le **negaron** la visa", "il **s'est vu refuser** son visa"],
            ["**se dejó** convencer", "il **s'est laissé convaincre**"],
            ["hay que **firmarlo**", "c'est **à signer**"],
            ["**se puede** lavar a mano", "c'est **lavable** à la main"],
            ["**no se puede** leer", "c'est **illisible**"],
          ] },
          ex: [
            ["Deux cents personnes **se sont vu refuser** l'entrée du stade.", "A doscientas personas les negaron la entrada al estadio."],
            ["Je **me suis laissé tenter** par le dessert.", "Me dejé tentar por el postre."],
            ["Ce formulaire est **à remplir** au stylo noir.", "Este formulario se llena con pluma negra."],
          ],
          trap: "*Se dejó convencer* → el infinitivo no cambia: ~~il s'est laissé convaincu~~ → il s'est laissé **convaincre**. Y *es para lavar a mano* → ~~c'est pour laver~~ → c'est **à laver** à la main.",
          quiz: [
            { at: "r1", k: "pick", q: "Le ofrecieron un puesto. (ella)", o: ["Elle s'est vu offrir un poste.", "Elle s'est vu offert un poste.", "Elle a vu offrir un poste."], a: 0, why: "**se voir** + infinitivo: **offrir**." },
            { at: "r1", k: "type", cx: true, q: "Il s'est ___ refuser son visa. (voir)", a: ["vu"], r: ["pvx.voir"], why: "il s'est **vu** refuser…" },
            { at: "r2", k: "pick", q: "¡No te dejes!", o: ["Ne te laisse pas faire !", "Ne te laisse pas !", "Ne te laisse pas fait !"], a: 0, why: "Se dice completo: **se laisser faire**." },
            { at: "r3", k: "pick", q: "Hay que rehacer este trabajo.", o: ["Ce travail est à refaire.", "Ce travail est de refaire.", "Ce travail est refaire."], a: 0, why: "**être à** + infinitivo." },
            { at: "r4", k: "type", cx: true, q: "On peut laver ce pull. Il est ___.", a: ["lavable"], r: ["pvx.able"], why: "laver → lav**able**." },
            { at: "table", k: "pick", q: "no se puede leer", o: ["illisible", "inlisible", "imlisible"], a: 0, why: "Ante **l**: **il-**." },
            { at: "trap", k: "pick", q: "Il s'est laissé ___.", o: ["convaincre", "convaincu", "convaincant"], a: 0, why: "Después de *laissé*, infinitivo." },
          ] },
      ],
      diag: [
        { t: "seq", seq: ["on", "lui"], rule: "pvx.voir", msg: "Así se dice al hablar, y está bien. Aquí practicas **se voir** + infinitivo, con la persona como sujeto.", hard: true },
        { t: "seq", seq: ["il", "faut"], rule: "pvx.etre", msg: "Bien dicho también. Aquí practicas **être à** + infinitivo.", hard: true },
        { t: "swap", from: "^(refuse|offert|convaincu|guide|vole|interdit|attribue|fait|dit|tente|surpris|servi|surprendu|prescrit|retire|influence|impose|reprocher?)$", to: "^(refuser|offrir|convaincre|guider|voler|interdire|attribuer|faire|dire|tenter|surprendre|servir|prescrire|retirer|influencer|imposer)$", rule: "", msg: "Después de **vu** o **laissé** va el infinitivo: **{right}**.", hard: true },
        { t: "swap", from: "^(pour|de|d'|par)$", to: "^a$", rule: "pvx.etre", msg: "*Es para…, hay que…* sobre una cosa → **être à** + infinitivo.", hard: true },
        { t: "swap", from: "^(a|ai|as|ont|avons|avez)$", to: "^(est|suis|es|sont|sommes|etes)$", rule: "", msg: "Con **se** va **être**: **{right}**.", hard: true },
        { t: "missing", tok: "^a$", rule: "pvx.etre", msg: "Falta **à**: *être **à** + infinitivo*.", hard: true },
        { t: "missing", tok: "^(se|s'|me|m'|te|t'|nous|vous)$", rule: "", msg: "Falta el pronombre: es **se** voir, **se** laisser." },
        { t: "missing", tok: "^faire$", rule: "pvx.laisser", msg: "*No te dejes* se dice completo: ne te laisse pas **faire**.", hard: true },
        { t: "swap", from: "^(in|im)(lisible|buvable|mangeable|faisable|possible|lavable|croyable|supportable|utilisable)$", to: "^(illisible|imbuvable|immangeable|infaisable)$", rule: "pvx.able", msg: "El prefijo cambia con la letra que sigue: ante *b, m, p*, **im-**; ante *l*, **il-**; si no, **in-**. Aquí: **{right}**.", hard: true },
        { t: "swap", from: "^pour$", to: "^par$", rule: "pvx.laisser", msg: "*Se dejó convencer **por**…* → **par**.", hard: true },
        { t: "swap", from: "^(est|sont)$", to: "^(est|sont)$", rule: "pvx.etre", msg: "El verbo concuerda con la cosa: **{right}**.", hard: true },
        { t: "swap", from: "^(ilisible|inlisible|irlisible)$", to: "^illisible$", rule: "pvx.able", msg: "Con dos *l*: **illisible**.", hard: true },
        { t: "swap", from: "^(boivable|boisable|bebible|bevable)$", to: "^(buvable|imbuvable|potable)$", rule: "pvx.able", msg: "*boire* → **buvable**, de *nous **buv**ons*.", hard: true },
        { t: "swap", from: "^cet$", to: "^cette$", rule: "", msg: "**eau** es femenino: **cette** eau.", hard: true },
        { t: "swap", from: "^(laissa|vit)$", to: "^(laisse|vu)$", rule: "pvx.laisser", msg: "Eso es passé simple, de los libros. Aquí, passé composé.", hard: true },
      ],
      drills: [
        { id: "fx.pvx.1", t: "pick", title: "¿Qué va en el hueco?", how: "Elige la única forma posible.", items: [
          { q: "Le client s'est vu ___ l'entrée du casino.", o: ["refuser", "refusé", "refusée"], a: ["refuser"], r: ["pvx.voir"] },
          { q: "Ne te laisse pas ___ par ses promesses.", o: ["tromper", "trompé", "trompes"], a: ["tromper"], r: ["pvx.laisser"] },
          { q: "Cette lettre est ___ signer avant midi.", o: ["à", "de", "pour"], a: ["à"], r: ["pvx.etre"] },
          { q: "Son écriture est ___ : je ne comprends rien.", o: ["illisible", "inlisible", "imlisible"], a: ["illisible"], r: ["pvx.able"] },
          { q: "Elle ___ vu offrir un voyage au Canada.", o: ["s'est", "s'a", "est"], a: ["s'est"], r: ["pvx.voir"] },
          { q: "Il y a trois chambres ___ louer dans cette rue.", o: ["à", "de", "en"], a: ["à"], r: ["pvx.etre"] },
          { q: "Ce café est froid et trop fort : il est ___.", o: ["imbuvable", "inbuvable", "ilbuvable"], a: ["imbuvable"], r: ["pvx.able"] },
          { q: "Je me suis ___ surprendre par la pluie.", o: ["laissé", "laissant", "laisserai"], a: ["laissé"], r: ["pvx.laisser"] },
          { q: "Ce livre est facile ___ lire.", o: ["à", "pour", "par"], a: ["à"], r: ["pvx.etre"] },
        ] },
        // ── 18.10 ──
        { id: "f18.10", ex: "18.10", t: "type", title: "Completa la idea", how: "Escribe lo que falta. Fíjate en el paréntesis.", items: [
          { q: "Il ___ refuser son prêt. (se voir, passé composé)", a: ["s'est vu"], r: ["pvx.voir"] },
          { q: "Nous ___ convaincre par le vendeur. (se laisser, passé composé)", a: ["nous sommes laissé"], also: ["nous sommes laissés"], r: ["pvx.laisser"] },
          { q: "Ce verre se lave en machine : il est ___. (laver)", a: ["lavable"], r: ["pvx.able"] },
          { q: "Les devoirs sont ___ pour lundi. (rendre: hay que entregarlos)", a: ["à rendre"], r: ["pvx.etre"] },
          { q: "Votre projet est difficile, mais ___. (faire: se puede)", a: ["faisable"], r: ["pvx.able"] },
          { q: "Certains voyageurs ___ interdire l'accès au quai. (se voir, passé composé)", a: ["se sont vu"], also: ["se sont vus"], r: ["pvx.voir"] },
          { q: "Il y a une maison ___ dans mon village. (vendre: se vende)", a: ["à vendre"], r: ["pvx.etre"] },
          { q: "Fermez les yeux et ___ guider. (se laisser, vous)", a: ["laissez-vous"], r: ["pvx.laisser"] },
          { q: "Ton écriture est petite, mais ___. (lire: se puede)", a: ["lisible"], r: ["pvx.able"] },
          { q: "Tout était faux : l'exercice est ___. (refaire: hay que)", a: ["à refaire"], r: ["pvx.etre"] },
        ] },
        // ── 18.11 ──
        { id: "f18.11", ex: "18.11", t: "transform", title: "Dilo de otra manera", how: "La misma idea con lo del paréntesis.", place: false, d: ["pour", "fait", "de"], items: [
          { q: "On a refusé un visa à Karim. (Karim / se voir)", a: ["Karim s'est vu refuser un visa."], also: ["Karim s'est vu refuser son visa.", "Karim s'est vu refuser le visa."], r: ["pvx.voir"] },
          { q: "On a offert un poste à Berlin à ma sœur. (ma sœur / se voir)", a: ["Ma sœur s'est vu offrir un poste à Berlin."], also: ["Ma sœur s'est vu proposer un poste à Berlin.", "Ma sœur s'est vue offrir un poste à Berlin."], r: ["pvx.voir"] },
          { q: "On a retiré le permis à ce chauffeur. (ce chauffeur / se voir)", a: ["Ce chauffeur s'est vu retirer le permis.", "Ce chauffeur s'est vu retirer son permis."], r: ["pvx.voir"] },
          { q: "Ses amis l'ont influencé. (il / se laisser)", a: ["Il s'est laissé influencer par ses amis."], also: ["Il s'est laissé influencer."], r: ["pvx.laisser"] },
          { q: "Il faut remplir ce formulaire. (être à)", a: ["Ce formulaire est à remplir."], also: ["Ce formulaire, il est à remplir."], r: ["pvx.etre"] },
          { q: "Il faut prendre ces médicaments le matin. (être à)", a: ["Ces médicaments sont à prendre le matin."], r: ["pvx.etre"], diag: [{ t: "seq", seq: ["par", "(le|matin)"], rule: "pvx.etre", msg: "*En la mañana* → **le matin**, sin *par*.", hard: true }] },
          { q: "On ne peut pas manger cette viande. (-able)", a: ["Cette viande est immangeable.", "Cette viande n'est pas mangeable."], r: ["pvx.able"] },
          { q: "On peut utiliser ce sac plusieurs fois. (réutiliser)", a: ["Ce sac est réutilisable."], also: ["Ce sac est réutilisable plusieurs fois."], r: ["pvx.able"] },
          { q: "On ne peut pas lire ce message. (-ible)", a: ["Ce message est illisible.", "Ce message n'est pas lisible."], r: ["pvx.able"] },
          { q: "Le voleur n'a pas résisté à la police. (arrêter / se laisser)", a: ["Le voleur s'est laissé arrêter par la police.", "Le voleur s'est laissé arrêter."], r: ["pvx.laisser"] },
        ] },
        { id: "fx.pvx.2", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: una parte no va así.", place: false, fix: true, items: [
          { q: "Elle s'est vu refusé l'entrée.", a: ["Elle s'est vu refuser l'entrée."], also: ["Elle s'est vue refuser l'entrée."], r: ["pvx.voir"] },
          { q: "Je m'ai laissé convaincre.", a: ["Je me suis laissé convaincre."], also: ["Je me suis laissée convaincre."], r: ["pvx.laisser"] },
          { q: "Ce pantalon est pour laver à la main.", a: ["Ce pantalon est à laver à la main."], r: ["pvx.etre"], diag: [{ t: "seq", seq: ["se", "lave"], rule: "pvx.etre", msg: "También se dice. Aquí practicas **être à** + infinitivo.", hard: true }] },
          { q: "Ton écriture est inlisible.", a: ["Ton écriture est illisible."], r: ["pvx.able"] },
          { q: "Il s'est laissé volé par un inconnu.", a: ["Il s'est laissé voler par un inconnu."], also: ["Il s'est fait voler par un inconnu."], r: ["pvx.laisser"] },
          { q: "Ce texte est facile de comprendre.", a: ["Ce texte est facile à comprendre."], r: ["pvx.etre"] },
          { q: "Ils s'ont vu offrir un cadeau.", a: ["Ils se sont vu offrir un cadeau."], also: ["Ils se sont vus offrir un cadeau."], r: ["pvx.voir"] },
          { q: "Cette eau n'est pas boivable.", a: ["Cette eau n'est pas buvable."], also: ["Cette eau n'est pas potable.", "Cette eau est imbuvable."], r: ["pvx.able"] },
        ] },
        { id: "fx.pvx.3", t: "answer", end: true, title: "¿Se puede? ¿Hay que?", how: "Contesta con una oración completa y lo del paréntesis.", items: [
          { q: "Ce pull, on peut le laver en machine ? (oui, lavable)", a: ["Oui, il est lavable en machine."], also: ["Oui, il est lavable à la machine.", "Oui, il est lavable.", "Oui, ce pull est lavable en machine.", "Oui, c'est lavable en machine."], r: ["pvx.able"] },
          { q: "Pourquoi est-ce que Marc est furieux ? (se voir refuser l'entrée)", a: ["Il s'est vu refuser l'entrée.", "Parce qu'il s'est vu refuser l'entrée."], also: ["Marc s'est vu refuser l'entrée.", "Il est furieux parce qu'il s'est vu refuser l'entrée."], r: ["pvx.voir"] },
          { q: "Tu voulais un petit téléphone, et tu as pris le plus cher ? (oui, se laisser tenter)", a: ["Oui, je me suis laissé tenter."], also: ["Oui, je me suis laissée tenter.", "Oui, je me suis laissé tenter par le plus cher."], r: ["pvx.laisser"] },
          { q: "Qu'est-ce qu'on fait de ces papiers ? (être à / jeter)", a: ["Ils sont à jeter.", "Ces papiers sont à jeter."], also: ["Ils sont tous à jeter.", "C'est à jeter.", "Ces papiers, ils sont à jeter."], r: ["pvx.etre"] },
          { q: "Tu arrives à lire son message ? (non, illisible)", a: ["Non, il est illisible.", "Non, c'est illisible."], also: ["Non, son message est illisible.", "Non, il est complètement illisible.", "Non, son écriture est illisible."], r: ["pvx.able"] },
          { q: "Ils ont donné un prix à ta tante ? (oui, se voir remettre un prix)", a: ["Oui, elle s'est vu remettre un prix."], also: ["Oui, ma tante s'est vu remettre un prix.", "Oui, elle s'est vue remettre un prix."], r: ["pvx.voir"] },
          { q: "Mon collègue me crie dessus. Qu'est-ce que je dois faire ? (ne pas se laisser faire, tu)", a: ["Ne te laisse pas faire !", "Tu ne dois pas te laisser faire."], also: ["Il ne faut pas te laisser faire.", "Il ne faut pas se laisser faire."], r: ["pvx.laisser"] },
          { q: "Cette recette est compliquée ? (non, facile à / faire)", a: ["Non, elle est facile à faire."], also: ["Non, c'est facile à faire.", "Non, cette recette est facile à faire.", "Non, elle est très facile à faire."], r: ["pvx.etre"] },
        ] },
        // ── 18.12: production — from Spanish ──
        { id: "f18.12", ex: "18.12", t: "translate", end: true, title: "Dilo en francés", how: "Traduce con lo que va entre paréntesis.", items: [
          { q: "Le negaron la visa. (ella, se voir)", a: ["Elle s'est vu refuser son visa.", "Elle s'est vu refuser le visa."], also: ["Elle s'est vu refuser un visa.", "Elle s'est vue refuser son visa.", "Elle s'est vue refuser le visa."], r: ["pvx.voir"] },
          { q: "¡No te dejes!", a: ["Ne te laisse pas faire !"], also: ["Ne vous laissez pas faire !"], r: ["pvx.laisser"] },
          { q: "Se dejó convencer. (él)", a: ["Il s'est laissé convaincre."], also: ["Il s'est laissé persuader."], r: ["pvx.laisser"] },
          { q: "Hay que rehacer este trabajo. (être à)", a: ["Ce travail est à refaire."], also: ["C'est un travail à refaire.", "Le travail est à refaire."], r: ["pvx.etre"] },
          { q: "Esta agua no se puede beber. (être)", a: ["Cette eau n'est pas potable.", "Cette eau n'est pas buvable."], also: ["Cette eau est imbuvable.", "L'eau n'est pas potable."], r: ["pvx.able"] },
          { q: "Se renta este departamento. (être à)", a: ["Cet appartement est à louer."], r: ["pvx.etre"] },
          { q: "Le ofrecieron un puesto en París. (él, se voir)", a: ["Il s'est vu offrir un poste à Paris."], also: ["Il s'est vu proposer un poste à Paris.", "Il s'est vu offrir un travail à Paris.", "Il s'est vu offrir un emploi à Paris."], r: ["pvx.voir"] },
          { q: "Es difícil, pero se puede hacer. (-able)", a: ["C'est difficile, mais faisable.", "C'est difficile, mais c'est faisable."], also: ["C'est dur, mais c'est faisable.", "C'est dur, mais faisable.", "C'est difficile, mais c'est possible.", "C'est compliqué, mais faisable."], r: ["pvx.able"] },
        ] },
        // ── 18.13: production — my own ──
        { id: "f18.13", ex: "18.13", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Una noticia: a alguien le negaron algo.", model: ["Une famille s'est vu refuser l'accès à l'avion parce que son chien était trop gros."], check: ["s'est vu + infinitivo"], r: ["pvx.voir"] },
          { q: "Una vez que te dejaste convencer. ¿Te arrepientes?", model: ["Je me suis laissé convaincre d'acheter une moto. Je ne le regrette pas !"], check: ["me suis laissé + infinitivo"], r: ["pvx.laisser"] },
          { q: "Tu lista del trabajo: tres cosas que hay que hacer.", model: ["Le rapport est à finir pour vendredi, deux mails sont à envoyer et la réunion est à préparer."], check: ["est à / sont à + infinitivo"], r: ["pvx.etre"] },
          { q: "Describe un producto que vendes: qué se puede hacer con él.", model: ["Ce sac est lavable, réutilisable et facile à porter. Il est à vendre à dix euros."], check: ["-able, -ible", "à vendre"], r: ["pvx.able"] },
          { q: "Consejo para un amigo tímido con un jefe difícil.", model: ["Ne te laisse pas faire ! Dis-lui calmement que ses demandes ne sont pas faisables."], check: ["ne te laisse pas faire"], r: ["pvx.laisser"] },
          { q: "La peor comida de tu vida.", model: ["La soupe était froide et immangeable, et le café, imbuvable."], check: ["im- + -able"], r: ["pvx.able"] },
          { q: "Un anuncio: rentas o vendes algo.", model: ["À louer : chambre calme près de la gare. Le loyer est à payer au début du mois."], check: ["à louer, à payer"], r: ["pvx.etre"] },
          { q: "Un premio o un puesto que le dieron a alguien que conoces.", model: ["Mon oncle s'est vu offrir un poste de professeur à Montréal. Il a tout de suite accepté."], check: ["se voir offrir, se voir proposer"], r: ["pvx.voir"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "18.10": "f18.10", "18.11": "f18.11", "18.12": "f18.12", "18.13": "f18.13" });
