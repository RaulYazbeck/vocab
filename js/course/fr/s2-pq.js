// ── COURSE PACK (FRANÇAIS) · Stage 2 · Plus-que-parfait: el pasado antes del pasado ──
// A verb lesson, drills only: its sheets are the verb track's pq1 and pq2, its
// rules their points (gs:pq1.r1). Spanish has the same tense (había comido), so
// the work is the auxiliary (j'étais allé, never j'avais allé), the agreement
// and where déjà, jamais, pas encore go.
// The inventory's 9.44–9.47.
cxPack({
  id: "fr-s2-pq",
  sections: {
    "s2.pq": {
      diag: [
        { t: "swap", no: "^(demarre|quitte|rate|perdu)$", from: "^(avais|avait|avions|aviez|avaient|ai|as|a|avons|avez|ont)$", to: "^(etais|etait|etions|etiez|etaient)$", rule: "gs:pq1.r2", msg: "Este verbo va con **être**, como en el passé composé: **{right}**.", hard: true },
        { t: "swap", from: "^(etais|etait|etions|etiez|etaient|suis|es|est|sommes|etes|sont)$", to: "^(avais|avait|avions|aviez|avaient)$", rule: "gs:pq1.r1", msg: "Este verbo va con **avoir**: **{right}** + participio.", hard: true },
        { t: "swap", from: "^(ai|as|a|avons|avez|ont|aurais|aurait|aurions|auriez|auraient|aurai|auras|aura|suis|es|est|sommes|etes|sont|serais|serait|serions|seriez|seraient)$", to: "^(avais|avait|avions|aviez|avaient|etais|etait|etions|etiez|etaient)$", rule: "", msg: "Pasó **antes** que lo otro, como *había*: el auxiliar va en **imparfait** → **{right}**.", hard: true },
        { t: "swap", from: "^(avais|avait|avions|aviez|avaient|etais|etait|etions|etiez|etaient)$", to: "^(avais|avait|avions|aviez|avaient|etais|etait|etions|etiez|etaient)$", rule: "", msg: "El auxiliar concuerda con su sujeto: aquí, **{right}**.", hard: true },
        { t: "grow", add: "^(e|s|es)$", tok: "^(parti|sorti|tomb|endormi|rest|arriv|ne|rentr|mouill|perdu|lev|all|venu|tromp|mari|disput|pass|entr|mont|descendu|couch|assis|fatigu|content|blanch|retourn|devenu|revenu)(e|s|es|ee|ees)$", rule: "gs:pq1.r2", msg: "Con **être**, el participio concuerda con el sujeto: **{right}**." },
        { t: "swap", from: "^all(e|es|ee|ees)$", to: "^parti(e|s|es)?$", rule: "", msg: "*Irse* es **partir**: il était **parti**.", hard: true },
        { t: "pos", tok: "^(deja|jamais|encore|pas|bien|mal|trop)$", rule: "gs:pq2.r2", msg: "Va entre el auxiliar y el participio: *j'avais **déjà** fini, je n'avais **pas encore** fini*." },
        { t: "swap", from: "^car$", to: "^parce$", rule: "", msg: "**Car** también es *porque*, pero no contesta a *pourquoi ?* y aquí se practica **parce que**.", hard: true },
        { t: "missing", no: "^comme$", tok: "^(que|qu')$", rule: "", msg: "Falta **que** (**qu'** ante vocal): *parce **que**, le livre **que***…" },
      ],
      drills: [
        // ── the tables, made by the verb engine ──
        { id: "fv.pq1", t: "type", title: "avais mangé · étais parti", how: "Escribe el plus-que-parfait: el auxiliar en imparfait + el participio.", gen: { kind: "conj", verbs: ["manger", "partir", "voir", "arriver", "prendre", "sortir", "finir", "aller", "faire", "venir", "dire", "se lever"], tense: "pq" }, r: ["gs:pq1.r1", "gs:pq1.r2", "gs:pq1.r3"], n: 12 },
        { id: "fx.pq.1", t: "pick", title: "¿avais o étais?", how: "El mismo auxiliar que en el passé composé, pero en imparfait.", items: [
          { q: "Quand j'ai appelé, elle ___ déjà partie.", o: ["était", "avait", "est"], a: ["était"], r: ["gs:pq1.r2", "gs:pq2.r2"] },
          { q: "Nous n'avions pas faim : nous ___ mangé avant.", o: ["avions", "étions", "aurions"], a: ["avions"], r: ["gs:pq1.r1", "gs:pq2.r3"] },
          { q: "Il marchait mal parce qu'il ___ tombé dans l'escalier.", o: ["était", "avait", "serait"], a: ["était"], r: ["gs:pq1.r2", "gs:pq2.r3"] },
          { q: "Je n'___ jamais vu la neige avant ce jour-là.", o: ["avais", "étais", "aurais"], a: ["avais"], r: ["gs:pq1.r1", "gs:pq2.r2"] },
          { q: "Les enfants s'___ endormis dans la voiture.", o: ["étaient", "avaient", "auraient"], a: ["étaient"], r: ["gs:pq1.r3"] },
          { q: "Tu ___ déjà né quand ils ont acheté la maison ?", o: ["étais", "avais", "aurais"], a: ["étais"], r: ["gs:pq1.r2", "gs:pq2.r1"] },
          { q: "Vous avez sonné parce que vous ___ oublié vos clés.", o: ["aviez", "étiez", "auriez"], a: ["aviez"], r: ["gs:pq1.r1", "gs:pq2.r3"] },
          { q: "Ils avaient froid parce qu'ils ___ restés dehors.", o: ["étaient", "avaient", "auraient"], a: ["étaient"], r: ["gs:pq1.r2", "gs:pq2.r3"] },
        ] },
        // ── 9.44: the form in a story ──
        { id: "f9.44", ex: "9.44", t: "type", title: "Lo que había pasado antes", how: "Escribe el verbo del paréntesis en plus-que-parfait (las dos palabras).", items: [
          { q: "Quand nous sommes arrivés, le train ___. (partir)", a: ["était parti"], r: ["gs:pq2.r1", "gs:pq1.r2"], vf: [["partir", "pq", "il"]] },
          { q: "J'étais tout rouge parce que j'___ pour attraper le bus. (courir)", a: ["avais couru"], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["courir", "pq", "je"]] },
          { q: "Elle a eu une mauvaise note parce qu'elle ___ la leçon. (oublier)", a: ["avait oublié"], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["oublier", "pq", "il"]] },
          { q: "Ils n'avaient plus faim : ils ___ au restaurant. (manger)", a: ["avaient mangé"], r: ["gs:pq1.r1", "gs:pq2.r3"], vf: [["manger", "pq", "ils"]] },
          { q: "Il était fier parce que sa fille ___ première de la classe. (être)", a: ["avait été"], r: ["gs:pq1.r1", "gs:pq2.r3"], vf: [["être", "pq", "il"]] },
          { q: "Il nous a dit que sa fille ___ en mai. (naître)", a: ["était née"], r: ["gs:pq1.r2", "gs:pq2.r1"], vf: [["naître", "pq", "elle"]] },
          { q: "Il faisait froid chez toi parce que tu ___ la fenêtre ouverte. (laisser)", a: ["avais laissé"], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["laisser", "pq", "tu"]] },
          { q: "Vous m'avez rendu le livre que je vous ___. (prêter)", a: ["avais prêté"], r: ["gs:pq2.r1", "gs:pq1.r1"], vf: [["prêter", "pq", "je"]] },
          { q: "Elles étaient contentes : elles ___ le match. (gagner)", a: ["avaient gagné"], r: ["gs:pq1.r1", "gs:pq2.r3"], vf: [["gagner", "pq", "elles"]] },
          { q: "Mes voisins étaient bronzés : ils ___ de vacances la veille. (rentrer)", a: ["étaient rentrés"], r: ["gs:pq1.r2", "gs:pq2.r3"] },
        ] },
        // ── 9.45: two sentences → one; the reason happened before ──
        { id: "f9.45", ex: "9.45", t: "transform", title: "Une con parce que", how: "Une las dos con **parce que**. Lo segundo pasó **antes**: cambia su tiempo.", place: false, d: ["car", "avant"], items: [
          { q: "J'étais fatigué. J'ai mal dormi.", a: ["J'étais fatigué parce que j'avais mal dormi."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["dormir", "pq", "je"]] },
          { q: "Elle pleurait. Elle a perdu son chat.", a: ["Elle pleurait parce qu'elle avait perdu son chat."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["perdre", "pq", "il"]] },
          { q: "La terrasse était mouillée. Il a plu.", a: ["La terrasse était mouillée parce qu'il avait plu."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["pleuvoir", "pq", "il"]] },
          { q: "Nous étions perdus. Nous avons pris la mauvaise rue.", a: ["Nous étions perdus parce que nous avions pris la mauvaise rue."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["prendre", "pq", "nous"]] },
          { q: "Il ne répondait pas. Il est sorti.", a: ["Il ne répondait pas parce qu'il était sorti."], r: ["gs:pq2.r3", "gs:pq1.r2"], vf: [["sortir", "pq", "il"]] },
          { q: "Les enfants étaient sales. Ils ont joué dans le jardin.", a: ["Les enfants étaient sales parce qu'ils avaient joué dans le jardin."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["jouer", "pq", "ils"]] },
          { q: "Je ne la reconnaissais pas. Elle s'est coupé les cheveux.", a: ["Je ne la reconnaissais pas parce qu'elle s'était coupé les cheveux."], r: ["gs:pq1.r3", "gs:pq2.r3"] },
          { q: "Vous aviez soif. Vous avez marché longtemps.", a: ["Vous aviez soif parce que vous aviez marché longtemps."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["marcher", "pq", "vous"]] },
          { q: "Elles étaient en retard. Elles se sont levées tard.", a: ["Elles étaient en retard parce qu'elles s'étaient levées tard."], r: ["gs:pq1.r3", "gs:pq2.r3"], vf: [["se lever", "pq", "elles"]] },
          { q: "Tu avais peur. Tu n'as jamais pris l'avion.", a: ["Tu avais peur parce que tu n'avais jamais pris l'avion."], r: ["gs:pq2.r2", "gs:pq2.r3"], vf: [["prendre", "pq", "tu"]] },
        ] },
        { id: "fx.pq.2", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: falla el auxiliar, el participio o el orden.", place: false, fix: true, items: [
          { q: "J'avais allé au marché avant toi.", a: ["J'étais allé au marché avant toi.", "J'étais allée au marché avant toi."], r: ["gs:pq1.r2"], vf: [["aller", "pq", "je"]] },
          { q: "Quand je suis arrivé, il avait déjà parti.", a: ["Quand je suis arrivé, il était déjà parti."], r: ["gs:pq1.r2", "gs:pq2.r1"], vf: [["partir", "pq", "il"]] },
          { q: "Nous étions mangé avant de sortir.", a: ["Nous avions mangé avant de sortir."], r: ["gs:pq1.r1"], vf: [["manger", "pq", "nous"]] },
          { q: "Ma sœur était sorti avant moi.", a: ["Ma sœur était sortie avant moi."], r: ["gs:pq1.r2"], vf: [["sortir", "pq", "elle"]] },
          { q: "Je m'avais levé trop tard.", a: ["Je m'étais levé trop tard.", "Je m'étais levée trop tard."], r: ["gs:pq1.r3"], vf: [["se lever", "pq", "je"]] },
          { q: "Ils étaient parti sans leurs clés.", a: ["Ils étaient partis sans leurs clés."], r: ["gs:pq1.r2"], vf: [["partir", "pq", "ils"]] },
          { q: "Je n'avais vu jamais un si beau jardin.", a: ["Je n'avais jamais vu un si beau jardin.", "Je n'avais jamais vu de si beau jardin."], r: ["gs:pq2.r2"], vf: [["voir", "pq", "je"]] },
          { q: "Hier matin, tout était blanc : il a neigé la veille.", a: ["Hier matin, tout était blanc : il avait neigé la veille."], r: ["gs:pq2.r1"] },
        ] },
        // ── production — build, answer ──
        { id: "fx.pq.3", t: "compose", end: true, title: "Constrúyela tú", how: "Todo había pasado antes: pon el verbo en **plus-que-parfait**.", items: [
          { w: ["ce jour-là", ",", "je", "oublier", "mon parapluie"], a: ["Ce jour-là, j'avais oublié mon parapluie.", "J'avais oublié mon parapluie ce jour-là."], r: ["gs:pq1.r1"], vf: [["oublier", "pq", "je"]] },
          { w: ["ils", "déjà", "partir"], a: ["Ils étaient déjà partis."], r: ["gs:pq2.r2", "gs:pq1.r2"], vf: [["partir", "pq", "ils"]] },
          { w: ["elle", "ne", "jamais", "prendre", "l'avion"], a: ["Elle n'avait jamais pris l'avion."], r: ["gs:pq2.r2", "gs:pq1.r1"], vf: [["prendre", "pq", "il"]] },
          { w: ["nous", "ne", "pas encore", "dîner"], a: ["Nous n'avions pas encore dîné."], also: ["Nous n'avions encore pas dîné."], r: ["gs:pq2.r2", "gs:pq1.r1"] },
          { w: ["tu", "se tromper", "d'adresse"], a: ["Tu t'étais trompé d'adresse.", "Tu t'étais trompée d'adresse."], r: ["gs:pq1.r3"] },
          { w: ["mes parents", "se marier", "à Puebla"], a: ["Mes parents s'étaient mariés à Puebla."], r: ["gs:pq1.r3"], vf: [["se marier", "pq", "ils"]] },
          { w: ["la neige", "tomber", "toute la nuit"], a: ["La neige était tombée toute la nuit.", "Toute la nuit, la neige était tombée."], diag: [{ t: "swap", from: "^il$", to: "^(la|tombee)$", rule: "gs:pq1.r2", msg: "*Il avait neigé* también es francés; aquí, con las palabras dadas: la neige **était tombée**.", hard: true }], r: ["gs:pq1.r2"], vf: [["tomber", "pq", "elle"]] },
          { w: ["vous", "bien", "préparer", "le voyage"], a: ["Vous aviez bien préparé le voyage."], r: ["gs:pq1.r1"], vf: [["préparer", "pq", "vous"]] },
        ] },
        { id: "fx.pq.4", t: "answer", end: true, title: "¿Por qué?", how: "Contesta con **parce que** y el verbo del paréntesis en plus-que-parfait.", items: [
          { q: "Pourquoi est-ce que tu étais fatigué hier ? (mal dormir)", a: ["Parce que j'avais mal dormi.", "J'étais fatigué parce que j'avais mal dormi.", "J'étais fatigué hier parce que j'avais mal dormi.", "J'étais fatiguée parce que j'avais mal dormi.", "J'étais fatiguée hier parce que j'avais mal dormi."], also: ["Hier, j'étais fatigué parce que j'avais mal dormi.", "Parce que j'avais très mal dormi.", "Parce que j'avais mal dormi la veille."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["dormir", "pq", "je"]] },
          { q: "Pourquoi est-ce qu'elle était triste ? (perdre son travail)", a: ["Parce qu'elle avait perdu son travail.", "Elle était triste parce qu'elle avait perdu son travail."], also: ["Parce qu'elle avait perdu son boulot.", "Elle avait perdu son travail."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["perdre", "pq", "il"]] },
          { q: "Pourquoi est-ce que vous étiez en retard, tous les deux ? (rater le bus)", a: ["Parce que nous avions raté le bus.", "Parce que nous avions raté notre bus.", "Parce qu'on avait raté le bus.", "Nous étions en retard parce que nous avions raté le bus.", "On était en retard parce qu'on avait raté le bus."], also: ["On avait raté le bus.", "Nous étions en retard parce qu'on avait raté le bus.", "Nous avions raté le bus."], r: ["gs:pq2.r3", "gs:pq1.r1"] },
          { q: "Pourquoi est-ce qu'il n'avait pas faim ? (trop manger à midi)", a: ["Parce qu'il avait trop mangé à midi.", "Il n'avait pas faim parce qu'il avait trop mangé à midi."], also: ["Parce qu'à midi, il avait trop mangé."], r: ["gs:pq2.r3", "gs:pq1.r1"], vf: [["manger", "pq", "il"]] },
          { q: "Pourquoi est-ce que les rues étaient blanches ? (neiger)", a: ["Parce qu'il avait neigé.", "Les rues étaient blanches parce qu'il avait neigé.", "Elles étaient blanches parce qu'il avait neigé."], also: ["Parce qu'il avait neigé pendant la nuit.", "Parce qu'il avait beaucoup neigé."], r: ["gs:pq2.r3", "gs:pq1.r1"] },
          { q: "Pourquoi est-ce que tes amis ne se parlaient plus ? (se disputer)", a: ["Parce qu'ils s'étaient disputés.", "Mes amis ne se parlaient plus parce qu'ils s'étaient disputés.", "Ils ne se parlaient plus parce qu'ils s'étaient disputés."], r: ["gs:pq1.r3", "gs:pq2.r3"] },
          { q: "Pourquoi est-ce que la maison était vide ? (tout le monde / sortir)", a: ["Parce que tout le monde était sorti.", "La maison était vide parce que tout le monde était sorti.", "Elle était vide parce que tout le monde était sorti."], also: ["Tout le monde était sorti.", "Parce que tout le monde était parti."], r: ["gs:pq1.r2", "gs:pq2.r3"], vf: [["sortir", "pq", "il"]] },
          { q: "Pourquoi est-ce que Léa avait mal aux pieds ? (aller au travail à pied)", a: ["Parce qu'elle était allée au travail à pied.", "Léa avait mal aux pieds parce qu'elle était allée au travail à pied.", "Elle avait mal aux pieds parce qu'elle était allée au travail à pied."], also: ["Parce qu'elle était allée à pied au travail.", "Elle était allée au travail à pied."], r: ["gs:pq1.r2", "gs:pq2.r3"], vf: [["aller", "pq", "elle"]] },
        ] },
        // ── 9.46: production — from Spanish ──
        { id: "f9.46", ex: "9.46", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. *Había* + participio → **avais, avait…** o **étais, était…**", items: [
          { q: "Cuando llegué, el tren ya había salido.", a: ["Quand je suis arrivé, le train était déjà parti.", "Quand je suis arrivée, le train était déjà parti.", "Lorsque je suis arrivé, le train était déjà parti.", "Lorsque je suis arrivée, le train était déjà parti.", "Le train était déjà parti quand je suis arrivé.", "Le train était déjà parti quand je suis arrivée.", "Le train était déjà parti lorsque je suis arrivé.", "Le train était déjà parti lorsque je suis arrivée."], also: ["À mon arrivée, le train était déjà parti."], r: ["gs:pq2.r1", "gs:pq1.r2"], vf: [["partir", "pq", "il"]] },
          { q: "Nunca había visto el mar. (yo)", a: ["Je n'avais jamais vu la mer.", "Je n'avais encore jamais vu la mer."], also: ["Moi, je n'avais jamais vu la mer."], r: ["gs:pq2.r2", "gs:pq1.r1"], vf: [["voir", "pq", "je"]] },
          { q: "Habíamos comido antes de salir.", a: ["Nous avions mangé avant de sortir.", "Nous avions mangé avant de partir.", "Nous avions déjà mangé avant de sortir.", "Nous avions déjà mangé avant de partir.", "On avait mangé avant de sortir.", "On avait mangé avant de partir.", "On avait déjà mangé avant de sortir.", "On avait déjà mangé avant de partir.", "Avant de sortir, nous avions mangé.", "Avant de sortir, on avait mangé.", "Avant de partir, nous avions mangé.", "Avant de partir, on avait mangé."], also: ["Nous avions déjeuné avant de sortir.", "On avait dîné avant de sortir.", "Nous avions dîné avant de sortir.", "On avait déjeuné avant de sortir."], r: ["gs:pq1.r1", "gs:pq2.r1"] },
          { q: "Estaba contenta porque había encontrado trabajo. (ella)", a: ["Elle était contente parce qu'elle avait trouvé un travail.", "Elle était contente parce qu'elle avait trouvé du travail.", "Elle était contente car elle avait trouvé un travail.", "Elle était contente car elle avait trouvé du travail.", "Elle était heureuse parce qu'elle avait trouvé un travail.", "Elle était heureuse parce qu'elle avait trouvé du travail.", "Elle était heureuse car elle avait trouvé un travail.", "Elle était heureuse car elle avait trouvé du travail.", "Elle était contente parce qu'elle avait trouvé un emploi.", "Elle était contente car elle avait trouvé un emploi.", "Elle était heureuse parce qu'elle avait trouvé un emploi.", "Elle était heureuse car elle avait trouvé un emploi.", "Elle était contente d'avoir trouvé un travail.", "Elle était contente d'avoir trouvé du travail.", "Elle était heureuse d'avoir trouvé un travail.", "Elle était heureuse d'avoir trouvé du travail."], also: ["Elle était contente parce qu'elle avait trouvé un boulot."], r: ["gs:pq2.r3", "gs:pq1.r1"] },
          { q: "Ya se habían ido. (ellos)", a: ["Ils étaient déjà partis."], r: ["gs:pq1.r2", "gs:pq2.r2"], vf: [["partir", "pq", "ils"]] },
          { q: "Ese día me había levantado temprano.", a: ["Ce jour-là, je m'étais levé tôt.", "Ce jour-là, je m'étais levé de bonne heure.", "Ce jour-là, je m'étais levée tôt.", "Ce jour-là, je m'étais levée de bonne heure.", "Je m'étais levé tôt ce jour-là.", "Je m'étais levé de bonne heure ce jour-là.", "Je m'étais levée tôt ce jour-là.", "Je m'étais levée de bonne heure ce jour-là."], r: ["gs:pq1.r3"], vf: [["se lever", "pq", "je"]] },
          { q: "¿Ya habías ido a París? (tú)", a: ["Tu étais déjà allé à Paris ?", "Tu étais déjà allée à Paris ?", "Tu étais déjà venu à Paris ?", "Tu étais déjà venue à Paris ?", "Tu avais déjà été à Paris ?"], r: ["gs:pq1.r2", "gs:pq2.r2"] },
          { q: "Todavía no habíamos terminado.", a: ["Nous n'avions pas encore fini.", "Nous n'avions pas encore terminé.", "On n'avait pas encore fini.", "On n'avait pas encore terminé."], also: ["On n'avait toujours pas fini.", "Nous n'avions toujours pas terminé.", "Nous n'avions toujours pas fini.", "On n'avait toujours pas terminé."], r: ["gs:pq2.r2", "gs:pq1.r1"] },
          { q: "Ella se había equivocado de tren.", a: ["Elle s'était trompée de train.", "Elle avait pris le mauvais train."], also: ["Elle, elle s'était trompée de train."], r: ["gs:pq1.r3"] },
        ] },
        { id: "fx.pq.5", t: "translate", end: true, title: "Dilo en francés: ya había…", how: "Traduce. Lo que pasó **antes** va en plus-que-parfait.", items: [
          { q: "Había olvidado mi pasaporte.", a: ["J'avais oublié mon passeport."], r: ["gs:pq1.r1"], vf: [["oublier", "pq", "je"]] },
          { q: "Ella ya se había ido cuando llamé.", a: ["Elle était déjà partie quand j'ai appelé.", "Elle était déjà partie quand j'ai téléphoné."], also: ["Quand j'ai appelé, elle était déjà partie.", "Elle était déjà partie lorsque j'ai appelé."], r: ["gs:pq1.r2", "gs:pq2.r1"], vf: [["partir", "pq", "elle"]] },
          { q: "Tenía hambre porque no había desayunado. (yo)", a: ["J'avais faim parce que je n'avais pas pris de petit-déjeuner.", "J'avais faim parce que je n'avais pas pris mon petit-déjeuner."], also: ["J'avais faim parce que je n'avais pas petit-déjeuné.", "J'avais faim car je n'avais pas pris de petit-déjeuner.", "J'avais faim parce que je n'avais pas pris le petit-déjeuner."], r: ["gs:pq2.r3"], vf: [["prendre", "pq", "je"]] },
          { q: "Nunca habíamos comido eso.", a: ["Nous n'avions jamais mangé ça.", "On n'avait jamais mangé ça."], also: ["Nous n'avions jamais mangé cela.", "On n'avait encore jamais mangé ça."], r: ["gs:pq2.r2"] },
          { q: "El banco ya había cerrado.", a: ["La banque avait déjà fermé.", "La banque était déjà fermée."], r: ["gs:pq2.r2", "gs:pq1.r1"] },
          { q: "¿Habías leído el libro antes de ver la película?", a: ["Tu avais lu le livre avant de voir le film ?"], also: ["Tu avais lu le livre avant de regarder le film ?", "Vous aviez lu le livre avant de voir le film ?"], r: ["gs:pq2.r1"], vf: [["lire", "pq", "tu"]] },
          { q: "Mis amigos se habían perdido.", a: ["Mes amis s'étaient perdus.", "Mes copains s'étaient perdus."], r: ["gs:pq1.r3"] },
          { q: "La calle estaba mojada: había llovido.", a: ["La rue était mouillée : il avait plu."], also: ["La route était mouillée : il avait plu."], r: ["gs:pq2.r3"] },
        ] },
        // ── 9.47: production — write your own ──
        { id: "f9.47", ex: "9.47", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Un día que llegaste tarde: ¿qué había pasado antes?", model: ["Je suis arrivée en retard au bureau. Mon réveil n'avait pas sonné et j'avais raté le bus."], check: ["avais + participio", "étais + participio, si va con être"], r: ["gs:pq2.r1"] },
          { q: "Algo que nunca habías hecho antes de vivir solo o sola.", model: ["Avant d'habiter seul, je n'avais jamais fait la cuisine."], check: ["je n'avais jamais + participio"], r: ["gs:pq2.r2"] },
          { q: "Una vez que estabas muy cansado o cansada: ¿por qué?", model: ["J'étais très fatigué parce que j'avais travaillé tout le week-end."], check: ["parce que + plus-que-parfait"], r: ["gs:pq2.r3"] },
          { q: "Llegaste a una fiesta y ya no había casi nadie. Cuéntalo.", model: ["Quand je suis arrivé, tout le monde était déjà parti et ils avaient mangé tout le gâteau."], check: ["étaient partis: concuerda", "déjà en medio"], r: ["gs:pq1.r2"] },
          { q: "Una mañana que todo salió mal porque te habías acostado tarde.", model: ["Je m'étais couchée très tard. Le matin, j'étais de mauvaise humeur et j'ai cassé ma tasse préférée."], check: ["je m'étais + participio"], r: ["gs:pq1.r3"] },
          { q: "Volviste a un lugar de tu infancia: ¿qué había cambiado?", model: ["Ils avaient fermé le cinéma et la vieille école était devenue un hôtel."], check: ["avaient fermé", "était devenu(e)"], r: ["gs:pq1.r1"] },
          { q: "Una sorpresa: ¿qué habían preparado los demás sin decirte?", model: ["Mes amis avaient tout préparé : ils avaient acheté un gâteau et ils étaient venus de loin."], check: ["ils avaient… / ils étaient…"], r: ["gs:pq1.r1"] },
          { q: "Tu primer día en un trabajo o una escuela: ¿qué te habían dicho antes?", model: ["On m'avait dit que le chef était sévère, mais il a été très gentil avec moi."], check: ["on m'avait dit que…"], r: ["gs:pq2.r1"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.44": "f9.44", "9.45": "f9.45", "9.46": "f9.46", "9.47": "f9.47" });
