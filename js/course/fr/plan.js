// ── EL CURSO DE FRANCÉS: EL ESQUELETO ─────────
// Every lesson of the French course in the order the learner meets it
// (PLAN-FR.md §5): the German skeleton's shape (js/course/plan.js) —
// stages, level, priority, the build session, the lessons it builds on —
// with the inventory's themes (tools/course-fr/inventory.json) in place of
// the book's chapters. A section without a content pack shows as "coming".
// Verb lessons (verb: the French verb track's sheet ids, grammar-sheets-fr.js)
// are done when those sheets are passed.
//   prio  M must · S should · C could (post-B1)
//   n     sheets the lesson will have — an ESTIMATE for the planner while
//         it isn't built (the built lesson counts its real sheets)
//   after the lessons it builds on — it waits until they're done
//   kind  lesson (default) · contrast · recap · verb · scenario
//   ses   the build session (PLAN-FR.md §8): node tools/course/session.mjs --lang fr N
//   book  [[theme, point]] — the inventory's point this lesson teaches
cxDefine({
  stages: [
    { id: 0, name: "Lo básico", sign: "A1" },
    { id: 1, name: "Construir oraciones", sign: "A2" },
    { id: 2, name: "Oraciones largas", sign: "B1" },
    { id: 3, name: "Conversación", sign: "💬" },
    { id: 4, name: "Después del B1", sign: "✦" },
  ],
  chapters: {
    t1: "Sonidos y género", t2: "Artículos", t3: "Pronombres", t4: "Preguntas", t5: "Negación",
    t6: "Números", t7: "Lugares", t8: "Objetos", t9: "Tiempos", t10: "Preposiciones",
    t11: "Conjunciones", t12: "Comparación", t13: "Infinitivo", t14: "Relativos", t15: "Subjuntivo",
    t16: "Condición", t17: "Discurso", t18: "Voz pasiva", t19: "Conversación", t20: "Escrito",
  },
  sections: [

    // ── Stage 0 — A1 · Lo básico (each lesson opens with a test-out) ──
    { id: "s0.sounds", ses: 4, stage: 0, level: "A1", prio: "S", title: "Sonidos y ortografía", book: [["t1", "Letras mudas, nasales, e muda, liaison y acentos"]] },
    // être, avoir and the everyday verbs come first: every lesson after this one asks for whole sentences
    { id: "s0.etre", ses: 4, stage: 0, level: "A1", prio: "M", kind: "verb", title: "Présent: être, avoir, los verbos en -er, aller, vouloir…", verb: ["pr3", "pr1", "pr2", "pr4", "pr7"], book: [["t9", "Être, avoir y los verbos de todos los días"]] },
    { id: "s0.gender", ses: 4, stage: 0, level: "A1", prio: "M", title: "Género: le / la y las pistas", book: [["t1", "Le o la: las pistas"], ["t1", "Géneros distintos del español"]] },
    { id: "s0.art", ses: 4, stage: 0, level: "A1", prio: "M", after: ["s0.gender"], title: "Artículos: le, la, l', les · un, une, des", book: [["t2", "Artículos definidos y elisión"], ["t2", "Artículos indefinidos: un, une, des"]] },
    { id: "s0.partitif", ses: 4, stage: 0, level: "A1", prio: "M", after: ["s0.art"], title: "Partitivos: du, de la, de l', des", book: [["t2", "Partitivos: du, de la, de l', des"]] },
    { id: "s0.plural", ses: 4, stage: 0, level: "A1", prio: "M", after: ["s0.gender"], title: "Plural y concordancia del adjetivo", book: [["t2", "Plural y concordancia"], ["t2", "Adjetivos antes y después del nombre"]] },
    { id: "s0.pron", ses: 4, stage: 0, level: "A1", prio: "M", title: "Pronombres sujeto: tu / vous, on, il / elle para cosas", book: [["t3", "Pronombres sujeto, tu / vous y on"]] },
    { id: "s0.cest", ses: 4, stage: 0, level: "A1", prio: "M", after: ["s0.pron", "s0.art"], title: "C'est / il est · il y a", book: [["t3", "C'est, il est, il y a"]] },
    { id: "s0.q", ses: 4, stage: 0, level: "A1", prio: "M", title: "Preguntas sí/no: entonación, est-ce que, inversión", book: [["t4", "Preguntas sí/no: tres formas"]] },
    { id: "s0.wq", ses: 4, stage: 0, level: "A1", prio: "M", after: ["s0.q"], title: "Palabras interrogativas", book: [["t4", "Qui, que, où, quand, comment, combien, pourquoi"]] },
    // the Session 1 pilot
    { id: "s0.neg", ses: 1, stage: 0, level: "A1", prio: "M", n: 1, title: "ne … pas · pas de", book: [["t5", "ne … pas · pas de"]] },
    { id: "s0.num", ses: 4, stage: 0, level: "A1", prio: "M", title: "Números, hora y fechas", book: [["t6", "Números: soixante-dix, quatre-vingts"], ["t6", "La hora y las fechas"]] },
    { id: "s0.poss", ses: 4, stage: 0, level: "A1", prio: "M", after: ["s0.art"], title: "Posesivos y demostrativos", book: [["t3", "Posesivos: mon, ma, mes · son, sa, leur"], ["t3", "Demostrativos y de: le vélo de Paul"]] },
    { id: "s0.place", ses: 4, stage: 0, level: "A1", prio: "M", after: ["s0.art"], title: "Lugares: à, en, au, aux, chez", book: [["t7", "Ciudades y países: à, en, au, aux"], ["t7", "Contracciones au, du · chez"]] },
    { id: "s0.verbs", ses: 4, stage: 0, level: "A1", prio: "M", after: ["s0.etre"], kind: "verb", title: "Verbos en -ir y -re · futur proche · impératif · la estructura del passé composé", verb: ["pr5", "pr6", "fp1", "fp2", "ip1", "ip2", "pc1"], book: [["t9", "Présent, futur proche e impératif"]] },
    { id: "s0.recap", ses: 4, stage: 0, level: "A1", prio: "M", kind: "recap", title: "Prueba: lo básico" },

    // ── Stage 1 — A2 · Construir oraciones ──
    { id: "s1.order", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s0.verbs"], title: "Orden: adjetivo, adverbio, bien / déjà / pas con el auxiliar", book: [["t12", "El orden de la oración"]] },
    { id: "s1.neg2", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s0.neg"], title: "ne … jamais, rien, personne, plus, que", book: [["t5", "ne … jamais, rien, personne, plus, que"]] },
    { id: "s1.resp", ses: 5, stage: 1, level: "A2", prio: "M", title: "Respuestas y saludos: si, moi aussi, moi non plus", book: [["t19", "Respuestas cortas: si, moi aussi, moi non plus"]] },
    { id: "s1.pc", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s0.verbs"], kind: "verb", title: "Passé composé completo · pronominales", verb: ["pc2", "pc3", "pr8", "pc4", "ip3"], book: [["t9", "Passé composé: être, concordancia, pronominales"]] },
    { id: "s1.cod", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s0.pron", "s0.art"], title: "Pronombres COD: le, la, l', les", book: [["t8", "Pronombres COD: le, la, les"]] },
    { id: "s1.coi", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s1.cod"], title: "Pronombres COI: lui, leur · me, te, nous, vous", book: [["t8", "Pronombres COI: lui, leur"]] },
    { id: "s1.verbcod", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s1.cod", "s1.coi"], title: "¿Directo o con à? aider, attendre · téléphoner à", book: [["t8", "Verbos con COD o con à"]] },
    { id: "s1.codcoi", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s1.cod", "s1.coi", "s1.verbcod"], kind: "contrast", title: "Contraste: le / la / les o lui / leur", book: [["t8", "Contraste COD / COI"]] },
    { id: "s1.yen", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s0.place", "s0.partitif"], title: "y y en: lugares y cantidades", book: [["t8", "y para lugares · en para cantidades"]] },
    { id: "s1.quel", ses: 5, stage: 1, level: "A2", prio: "M", after: ["s0.wq"], title: "qui / que / quoi, quel, lequel, qu'est-ce que", book: [["t4", "Quel, lequel, qu'est-ce que"]] },
    { id: "s1.prep", ses: 6, stage: 1, level: "A2", prio: "M", after: ["s0.place"], title: "Preposiciones de lugar", book: [["t10", "Dans, sur, sous, devant, à côté de"]] },
    // 💬 placed right after the grammar it needs
    { id: "s3.way", ses: 10, stage: 3, level: "A2", prio: "M", after: ["s1.prep"], kind: "scenario", title: "Pedir el camino y moverse", book: [["t19", "Pedir el camino: métro, gare, billet"]] },
    { id: "s1.time", ses: 6, stage: 1, level: "A2", prio: "M", after: ["s1.pc"], kind: "contrast", title: "Contraste: depuis · il y a · pendant · pour · en · dans", book: [["t10", "Depuis, il y a, pendant, pour, en, dans"]] },
    // 💬 placed right after the grammar it needs
    { id: "s3.greet", ses: 10, stage: 3, level: "A2", prio: "M", after: ["s1.resp", "s1.time"], kind: "scenario", title: "Saludos y presentaciones", book: [["t19", "Saludar y presentarse: la bise, tu / vous"]] },
    { id: "s1.conj", ses: 6, stage: 1, level: "A2", prio: "M", title: "et, mais, ou, donc, car, parce que, quand, si", book: [["t11", "Conjunciones: et, mais, donc, parce que, que"]] },
    { id: "s1.modal", ses: 6, stage: 1, level: "A2", prio: "M", after: ["s0.verbs"], title: "pouvoir, vouloir, devoir + infinitivo · il faut", book: [["t9", "Modales e il faut"]] },
    { id: "s1.savoir", ses: 6, stage: 1, level: "A2", prio: "M", after: ["s1.modal"], title: "savoir o connaître", book: [["t9", "Savoir o connaître"]] },
    { id: "s1.refl", ses: 6, stage: 1, level: "A2", prio: "M", after: ["s1.pc"], title: "Verbos pronominales", book: [["t9", "Verbos pronominales"]] },
    { id: "s1.im", ses: 6, stage: 1, level: "A2", prio: "M", after: ["s1.pc"], kind: "verb", title: "Imparfait", verb: ["im1", "im2", "im3"], book: [["t9", "Imparfait"]] },
    { id: "s1.pcim", ses: 6, stage: 1, level: "A2", prio: "M", after: ["s1.im"], kind: "contrast", title: "Contraste: passé composé o imparfait", book: [["t9", "Passé composé o imparfait"]] },
    { id: "s1.verbprep", ses: 6, stage: 1, level: "A2", prio: "M", after: ["s1.yen"], title: "Verbo + à / de: penser à, parler de", book: [["t10", "Verbos con à o de"]] },
    { id: "s1.fu", ses: 7, stage: 1, level: "A2", prio: "S", after: ["s0.verbs"], kind: "verb", title: "Futur simple", verb: ["fu1", "fu2", "fu3"], book: [["t9", "Futur simple"]] },
    { id: "s1.adv", ses: 7, stage: 1, level: "A2", prio: "M", after: ["s1.order"], title: "Adverbios: -ment, bien / bon, mal / mauvais", book: [["t12", "Adverbios en -ment y su lugar"]] },
    { id: "s1.comp", ses: 7, stage: 1, level: "A2", prio: "M", after: ["s0.plural"], title: "Comparativo y superlativo", book: [["t12", "Plus, moins, aussi … que · meilleur, mieux"]] },
    { id: "s1.adj", ses: 7, stage: 1, level: "A2", prio: "M", after: ["s0.plural"], title: "Adjetivos: beau / bel / belle, posición", book: [["t2", "Beau, nouveau, vieux · el lugar del adjetivo"]] },
    // 💬 placed right after the grammar it needs
    { id: "s3.shop", ses: 10, stage: 3, level: "A2", prio: "M", after: ["s1.adj", "s1.comp"], kind: "scenario", title: "Compras y precios", book: [["t19", "Comprar: la taille, c'est combien"]] },
    { id: "s1.inf", ses: 7, stage: 1, level: "A2", prio: "M", after: ["s1.modal"], title: "Infinitivo: verbo + à / de + infinitivo · pour, sans, avant de", book: [["t13", "Verbo + à / de + infinitivo"], ["t13", "Pour, sans, avant de + infinitivo"]] },
    { id: "s1.co", ses: 7, stage: 1, level: "A2", prio: "M", after: ["s1.fu"], kind: "verb", title: "Conditionnel", verb: ["co1", "co2", "co3"], book: [["t9", "Conditionnel: je voudrais, tu pourrais"]] },
    // 💬 placed right after the grammar it needs
    { id: "s3.food", ses: 10, stage: 3, level: "A2", prio: "M", after: ["s1.co", "s0.partitif"], kind: "scenario", title: "Café y restaurante", book: [["t19", "Pedir en el café y el restaurante"]] },
    { id: "s1.tout", ses: 7, stage: 1, level: "A2", prio: "S", after: ["s0.plural"], title: "tout, chaque, chacun, quelques, plusieurs", book: [["t2", "Tout, chaque, quelques, plusieurs"]] },
    { id: "s1.impron", ses: 7, stage: 1, level: "A2", prio: "S", after: ["s1.cod", "s1.coi"], title: "Imperativo con pronombres: donne-le-moi", book: [["t8", "Imperativo con pronombres"]] },
    { id: "s1.recap", ses: 7, stage: 1, level: "A2", prio: "M", kind: "recap", title: "Prueba: construir oraciones" },
    // 💬 placed right after the grammar it needs
    { id: "s3.health", ses: 10, stage: 3, level: "A2", prio: "S", after: ["s1.recap"], kind: "scenario", title: "Médico y farmacia", book: [["t19", "En el médico y la farmacia"]] },
    // 💬 added 24 Dec 2026 with the German ones (work, housing, offices): prio S, so they give way when behind
    { id: "s3.home", ses: 10, stage: 3, level: "A2", prio: "S", after: ["s1.recap"], kind: "scenario", title: "Rentar y vivir en un departamento", book: [["t19", "Rentar y vivir en un departamento"]] },

    // ── Stage 2 — B1 · Oraciones largas ──
    { id: "s2.rel", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s1.cod"], title: "Relativos: qui, que, où · celui, le mien", book: [["t14", "Qui, que, où"], ["t3", "Celui, celle · le mien, la tienne"]] },
    { id: "s2.relprep", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s2.rel"], title: "dont, ce qui / ce que, lequel", book: [["t14", "Dont, ce qui, ce que, lequel"]] },
    { id: "s2.yen", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s1.yen", "s1.verbprep"], title: "y / en con verbos: j'y pense, j'en parle", book: [["t8", "Y / en con verbos · à quoi ? de quoi ?"]] },
    { id: "s2.dpron", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s1.codcoi", "s1.yen"], title: "Dos pronombres: me le, le lui, y en", book: [["t8", "Dos pronombres juntos"]] },
    { id: "s2.sj", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s1.co"], kind: "verb", title: "Subjonctif", verb: ["sj1", "sj2", "sj3"], book: [["t15", "Subjonctif: formas"]] },
    { id: "s2.sjuse", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s2.sj"], title: "¿Indicativo o subjuntivo?", book: [["t15", "Il faut que, vouloir que, emociones, duda"], ["t15", "Espérer que, penser que"]] },
    { id: "s2.conj", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s2.sjuse"], title: "bien que, pour que, avant que · après que", book: [["t11", "Conjunciones con subjuntivo o indicativo"]] },
    { id: "s2.quand", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s1.fu"], kind: "contrast", title: "Contraste: quand + futur · si o quand", book: [["t11", "Quand + futur · si o quand"]] },
    { id: "s2.indq", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s1.quel"], title: "Preguntas indirectas: si, ce que, où", book: [["t4", "Preguntas indirectas"]] },
    // 💬 placed right after the grammar it needs
    { id: "s3.office", ses: 10, stage: 3, level: "B1", prio: "S", after: ["s2.indq", "s1.co"], kind: "scenario", title: "Trámites en la ventanilla", book: [["t19", "Trámites: el guichet, los documentos"]] },
    { id: "s2.pq", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s1.im"], kind: "verb", title: "Plus-que-parfait", verb: ["pq1", "pq2"], book: [["t9", "Plus-que-parfait"]] },
    { id: "s2.disc", ses: 8, stage: 2, level: "B1", prio: "M", after: ["s2.indq", "s1.co", "s2.pq"], title: "Discurso indirecto y concordancia de tiempos", book: [["t17", "Discurso indirecto"]] },
    { id: "s2.cond", ses: 9, stage: 2, level: "B1", prio: "M", after: ["s1.co", "s2.pq"], title: "Si: si + présent · si + imparfait", book: [["t16", "Si + présent / imparfait"], ["t16", "Comme si"]] },
    // 💬 placed right after the grammar it needs
    { id: "s3.travel", ses: 10, stage: 3, level: "B1", prio: "M", after: ["s2.cond"], kind: "scenario", title: "Viaje y hotel: reservar, reclamar", book: [["t19", "Reservar y reclamar"]] },
    { id: "s3.work", ses: 10, stage: 3, level: "B1", prio: "S", after: ["s2.cond"], kind: "scenario", title: "El trabajo: entrevista y oficina", book: [["t19", "El trabajo: la entrevista y la oficina"]] },
    { id: "s2.cp", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s2.pq"], kind: "verb", title: "Conditionnel passé", verb: ["cp1", "cp2"], book: [["t16", "Conditionnel passé y si + plus-que-parfait"]] },
    { id: "s2.ge", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s1.im"], kind: "verb", title: "Gérondif y participe présent", verb: ["ge1", "ge2"], book: [["t9", "Gérondif"]] },
    { id: "s2.pv", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s1.pc"], kind: "verb", title: "Voz pasiva", verb: ["pv1", "pv2", "pv3"], book: [["t18", "Voz pasiva: être + participio"]] },
    { id: "s2.on", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s2.pv"], title: "on, se + verbo, se faire + infinitivo", book: [["t18", "On y se: ça se vend"]] },
    { id: "s2.faire", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s1.inf"], title: "faire / laisser + infinitivo", book: [["t13", "Faire y laisser + infinitivo"]] },
    { id: "s2.modpf", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s1.modal", "s2.cp"], title: "j'ai dû, j'aurais dû / pu / voulu", book: [["t9", "Modales en pasado y condicional"]] },
    { id: "s2.connect", ses: 9, stage: 2, level: "B1", prio: "M", after: ["s2.conj"], title: "Conectores para escribir", book: [["t11", "Conectores: cependant, donc, en effet, à mon avis"]] },
    // 💬 placed right after the grammar it needs
    { id: "s3.opinion", ses: 10, stage: 3, level: "B1", prio: "M", after: ["s2.connect"], kind: "scenario", title: "Dar tu opinión", book: [["t19", "Dar y defender una opinión"]] },
    { id: "s2.oral", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s1.neg2"], title: "Francés hablado: ne caído, du coup, en fait", book: [["t17", "Francés hablado"]] },
    { id: "s2.relief", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s0.pron"], title: "Énfasis: c'est … qui / que, moi, je …", book: [["t3", "Énfasis y respuestas cortas"]] },
    { id: "s2.neg3", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s1.neg2"], title: "ni … ni, aucun, nulle part", book: [["t5", "Ni … ni, aucun, nulle part"]] },
    { id: "s2.indef", ses: 9, stage: 2, level: "B1", prio: "S", after: ["s1.neg2"], title: "quelqu'un, quelque chose, n'importe qui", book: [["t2", "Indefinidos: quelqu'un, n'importe quoi"]] },
    { id: "s2.recap", ses: 9, stage: 2, level: "B1", prio: "M", kind: "recap", title: "Prueba: oraciones largas" },

    // ── Stage 4 — ✦ Después del B1 · bonus ──
    { id: "s4.ps", ses: 11, stage: 4, level: "B2", prio: "C", after: ["s2.recap"], title: "Passé simple: reconocerlo al leer", book: [["t9", "Passé simple"]] },
    { id: "s4.sjp", ses: 11, stage: 4, level: "B2", prio: "C", after: ["s2.recap", "s2.sjuse"], title: "Subjonctif passé", book: [["t15", "Subjonctif passé"]] },
    { id: "s4.fa", ses: 11, stage: 4, level: "B2", prio: "C", after: ["s2.recap", "s2.quand"], title: "Futur antérieur", book: [["t9", "Futur antérieur"]] },
    { id: "s4.ppacc", ses: 11, stage: 4, level: "B2", prio: "C", after: ["s2.recap", "s2.rel"], title: "Concordancia del participio con avoir", book: [["t9", "El participio con avoir"]] },
    { id: "s4.nom", ses: 11, stage: 4, level: "C1", prio: "C", after: ["s2.recap"], title: "Nominalización y registro escrito", book: [["t20", "Nominalización y registro escrito"]] },
    { id: "s4.pvx", ses: 11, stage: 4, level: "B2", prio: "C", after: ["s2.recap", "s2.pv"], title: "Pasiva avanzada: se voir, se laisser, être à", book: [["t18", "Pasiva avanzada"]] },
    { id: "s4.ne", ses: 11, stage: 4, level: "C1", prio: "C", after: ["s2.recap", "s2.sjuse"], title: "ne expletivo y ne sin pas", book: [["t5", "Ne expletivo y ne sin pas"]] },
  ],
});
