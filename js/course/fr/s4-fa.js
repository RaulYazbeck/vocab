// ── COURSE PACK (FRANÇAIS) · After B1 (bonus) · Futur antérieur ──
// *Habré terminado* → j'aurai fini: the same tense. What misleads is *cuando
// hayas terminado*: Spanish takes the subjuntivo, French the futur antérieur
// (quand tu auras fini). Three uses: done before another future action, done
// by a date (d'ici vendredi), and a guess about the past (*habrá olvidado* →
// il aura oublié). The inventory's 9.61–9.64.
cxPack({
  id: "fr-s4-fa",
  sections: {
    "s4.fa": {
      rules: {
        "fan.form": "aurai, auras… o serai, seras… + participio",
        "fan.quand": "quand, dès que, une fois que + futur antérieur",
        "fan.by": "Para una fecha: d'ici vendredi, j'aurai fini",
        "fan.guess": "Suposición: il aura oublié (habrá olvidado)",
      },
      sheets: [
        { id: "cxf.fan1", title: "Quand tu auras fini, appelle-moi", qn: 3,
          struct: [["Quand", "mid"], ["tu", "who"], ["auras", "aux"], ["fini", "verb"], [",", "mid"], ["appelle-moi", "verb"]],
          why: "En español, *habré terminado* → j'**aurai** fini: el mismo tiempo. Lo nuevo está en *cuando **hayas** terminado*: en francés no hay subjuntivo, hay futuro → quand tu **auras** fini.",
          rid: ["fan.form", "fan.quand", "fan.by", "fan.guess"],
          rules: [
            "**avoir** o **être** en futuro + participio: j'**aurai fini**, tu **auras vu**, nous **aurons mangé** · elle **sera partie**, ils **seront arrivés**, il **se sera trompé**. Con *être*, concordancia.",
            "Lo que pasa **primero** en el futuro, después de **quand, dès que, une fois que**: Dès que j'**aurai mangé**, je sortirai. La segunda acción va en futur simple o en imperativo.",
            "Lo que estará hecho para una fecha, con **d'ici** (*de aquí a, para*) o **dans**: **D'ici** vendredi, j'**aurai fini** · **Dans** deux ans, ils **auront payé** la maison.",
            "Una **suposición** sobre algo que ya pasó, igual que en español: Il n'est pas là ? Il **aura oublié** (*habrá olvidado*). Es como decir *il a sûrement oublié*.",
          ],
          table: { head: ["Español", "Francés"], rows: [
            ["**habré** terminado", "j'**aurai** fini"],
            ["cuando **hayas** comido", "quand tu **auras** mangé"],
            ["en cuanto **haya** llegado", "dès qu'elle **sera** arrivée"],
            ["para el lunes **habremos** acabado", "d'ici lundi, nous **aurons** fini"],
            ["se **habrán** perdido", "ils se **seront** perdus"],
          ] },
          ex: [
            ["Une fois que vous **aurez signé**, vous recevrez les clés.", "Una vez que haya firmado, recibirá las llaves."],
            ["D'ici la fin du mois, on **aura** tout **rangé**.", "Para fin de mes ya habremos ordenado todo."],
            ["Elle ne répond pas : elle **se sera couchée** tôt.", "No contesta: se habrá acostado temprano."],
          ],
          trap: "*Cuando **hayas** terminado* → ~~quand tu aies fini~~ → quand tu **auras** fini. Y cuidado con una letra: j'**aurai** fini es *habré terminado*; j'**aurais** fini, *habría terminado*.",
          quiz: [
            { at: "r1", k: "pick", q: "Demain à midi, elle ___ arrivée.", o: ["sera", "aura", "soit"], a: 0, why: "*arriver* va con être: **sera arrivée**." },
            { at: "r1", k: "type", cx: true, q: "Dans une heure, nous ___ mangé. (avoir)", a: ["aurons"], r: ["fan.form"], why: "nous **aurons** mangé." },
            { at: "r2", k: "pick", q: "En cuanto haya comido, salgo.", o: ["Dès que j'aurai mangé, je sortirai.", "Dès que j'aie mangé, je sortirai.", "Dès que j'aurais mangé, je sortirai."], a: 0, why: "**dès que** + futur antérieur, nunca subjonctif." },
            { at: "r3", k: "pick", q: "Para el viernes ya habré terminado.", o: ["D'ici vendredi, j'aurai fini.", "Pour ici vendredi, j'aurai fini.", "D'ici vendredi, j'aie fini."], a: 0, why: "*Para el viernes*, como plazo: **d'ici vendredi**." },
            { at: "r4", k: "pick", q: "*Il aura raté son bus* quiere decir…", o: ["Seguro perdió el camión.", "Va a perder el camión.", "Habría perdido el camión."], a: 0, why: "Una suposición sobre algo que ya pasó." },
            { at: "table", k: "type", cx: true, q: "cuando hayas comido → quand tu ___ mangé", a: ["auras"], r: ["fan.quand"], why: "**auras**, en futuro." },
            { at: "trap", k: "pick", q: "Cuando hayas terminado, llámame.", o: ["Quand tu auras fini, appelle-moi.", "Quand tu aies fini, appelle-moi.", "Quand tu aurais fini, appelle-moi."], a: 0, why: "**quand** + futur antérieur." },
          ] },
      ],
      diag: [
        { t: "swap", from: "^(venu|parti|arrive|marie|assis|mort|alle|sorti|ne|entre|rentre|leve|perdu|reste|couche|trompe|repose|endormi)(e|s|es)$", to: "^(venu|parti|arrive|marie|assis|mort|alle|sorti|ne|entre|rentre|leve|perdu|reste|couche|trompe|repose|endormi)(e|s|es)$", rule: "fan.form", msg: "Con **être**, el participio concuerda con quien lo hace: **{right}**.", hard: true },
        { t: "swap", from: "^(arrives?|arrivez)$", to: "^(arriveras|arrivera|arriverez)$", rule: "fan.quand", msg: "*Cuando llegues* es futuro: después de **quand**, **{right}**.", hard: true },
        { t: "swap", from: "^(aie|aies|ait|ayons|ayez|aient|sois|soit|soyons|soyez|soient)$", to: "^(aurai|auras|aura|aurons|aurez|auront|serai|seras|sera|serons|serez|seront)$", rule: "fan.quand", msg: "Aquí el francés no usa subjuntivo: va el futuro, **{right}** + participio.", hard: true },
        { t: "swap", from: "^(aurais|aurait|aurions|auriez|auraient|serais|serait|serions|seriez|seraient)$", to: "^(aurai|auras|aura|aurons|aurez|auront|serai|seras|sera|serons|serez|seront)$", rule: "fan.form", msg: "**{typed}** es el condicional (*habría*). En futuro (*habré*): **{right}**.", hard: true },
        { t: "swap", from: "^(aurai|auras|aura|aurons|aurez|auront)$", to: "^(serai|seras|sera|serons|serez|seront)$", rule: "fan.form", msg: "Este verbo va con **être**: **{right}** + participio, y el participio concuerda.", hard: true },
        { t: "swap", from: "^(serai|seras|sera|serons|serez|seront)$", to: "^(aurai|auras|aura|aurons|aurez|auront)$", rule: "fan.form", msg: "Este verbo va con **avoir**: **{right}** + participio.", hard: true },
        { t: "swap", from: "^(ai|as|a|avons|avez|ont|suis|es|est|sommes|etes|sont)$", to: "^(aurai|auras|aura|aurons|aurez|auront|serai|seras|sera|serons|serez|seront)$", rule: "fan.form", msg: "Eso es passé composé. Aquí practicas el futur antérieur, con el auxiliar en futuro: **{right}** + participio.", hard: true },
        { t: "swap", from: "^(aurai|auras|aura|aurons|aurez|auront|serai|seras|sera|serons|serez|seront)$", to: "^(aurai|auras|aura|aurons|aurez|auront|serai|seras|sera|serons|serez|seront)$", rule: "fan.form", msg: "El auxiliar concuerda con la persona: **{right}**.", hard: true },
        { t: "swap", from: "^(pour|avant|en|a|par)$", to: "^(d'|de)$", rule: "fan.by", msg: "*Para el viernes*, como plazo, es **d'ici** vendredi.", hard: true },
        { t: "grow", add: "^(e|s|es)$", tok: "^(venu|parti|rentre|arrive|couche|trompe|perdu|sorti|reste|repose|endormi)(e|s|es)$", rule: "fan.form", msg: "Con **être**, el participio concuerda: **{right}**.", hard: true },
        { t: "missing", tok: "^ici$", rule: "fan.by", msg: "Usa el plazo del paréntesis: **d'ici** + fecha.", hard: true },
        { t: "swap", from: "^direction$", to: "^adresse$", rule: "", msg: "La *dirección* de una casa → **adresse**. *Direction* es hacia dónde vas.", hard: true },
        { t: "swap", from: "^(equivoque|equivoquee|equivoques)$", to: "^trompee?s?$", rule: "fan.guess", msg: "*Equivocarse* → **se tromper**.", hard: true },
        { t: "swap", from: "^dedans$", to: "^dans$", rule: "fan.by", msg: "*Dentro de dos años* → **dans** deux ans. *Dedans* es *adentro*.", hard: true },
        { t: "swap", from: "^(paye|fini|mange|ecrit|vendu|lu|pris)(e|s|es)$", to: "^(paye|fini|mange|ecrit|vendu|lu|pris)$", rule: "fan.form", msg: "Con **avoir**, el participio no concuerda con quien lo hace ni con lo que va después: **{right}**.", hard: true },
        { t: "swap", from: "^(?!aur|ser)\\w{2,}(rai|ras|ra|rons|rez|ront)$", to: "^(aurai|auras|aura|aurons|aurez|auront|serai|seras|sera|serons|serez|seront)$", rule: "fan.quand", msg: "Lo que termina **primero** va en futur antérieur: **{right}** + participio.", hard: true },
      ],
      drills: [
        { id: "fx.fan.1", t: "pick", title: "¿Qué va en el hueco?", how: "Elige la única forma posible.", items: [
          { q: "Appelle-moi quand tu ___ fini.", o: ["auras", "aies", "seras"], a: ["auras"], r: ["fan.quand"] },
          { q: "D'ici ce soir, nous ___ tout rangé.", o: ["aurons", "serons", "ayons"], a: ["aurons"], r: ["fan.by"] },
          { q: "Il n'est pas là ? Il ___ raté son bus.", o: ["aura", "sera", "ait"], a: ["aura"], r: ["fan.guess"] },
          { q: "Dès que les invités ___ partis, on rangera.", o: ["seront", "auront", "soient"], a: ["seront"], r: ["fan.quand", "fan.form"] },
          { q: "Une fois que vous ___ signé, vous recevrez les clés.", o: ["aurez", "serez", "ayez"], a: ["aurez"], r: ["fan.quand"] },
          { q: "Dans dix ans, elle ___ devenue célèbre.", o: ["sera", "aura", "soit"], a: ["sera"], r: ["fan.by", "fan.form"] },
          { q: "Lundi prochain, j'___ fini mon stage.", o: ["aurai", "aie", "avais"], a: ["aurai"], r: ["fan.by"] },
          { q: "Zoé ne répond pas. Elle se ___ couchée tôt.", o: ["sera", "aura", "soit"], a: ["sera"], r: ["fan.guess"] },
          { q: "Dès que je ___ arrivé, je t'enverrai un message.", o: ["serai", "aurai", "sois"], a: ["serai"], r: ["fan.quand", "fan.form"] },
        ] },
        // ── 9.61 ──
        { id: "f9.61", ex: "9.61", t: "type", title: "aurai o serai + participio", how: "Pon el verbo del paréntesis en **futur antérieur**.", items: [
          { q: "Quand tu ___ tes devoirs, tu pourras sortir. (faire)", a: ["auras fait"], r: ["fan.quand", "fan.form"], vf: [["faire", "fa", "tu"]] },
          { q: "Je te prêterai ce livre quand je l'___. (lire)", a: ["aurai lu"], r: ["fan.quand"], vf: [["lire", "fa", "je"]] },
          { q: "D'ici samedi, ils ___ leurs valises. (préparer)", a: ["auront préparé"], r: ["fan.by"], vf: [["préparer", "fa", "ils"]] },
          { q: "Dès que nous ___, nous partirons. (manger)", a: ["aurons mangé"], r: ["fan.quand"], vf: [["manger", "fa", "nous"]] },
          { q: "C'est promis : elle ___ avant minuit. (rentrer)", a: ["sera rentrée"], r: ["fan.by", "fan.form"] },
          { q: "Dans un an, vous ___ beaucoup de choses. (apprendre)", a: ["aurez appris"], r: ["fan.by"], vf: [["apprendre", "fa", "vous"]] },
          { q: "Léo est tout rouge : il ___ trop longtemps au soleil. (rester)", a: ["sera resté"], r: ["fan.guess", "fan.form"], vf: [["rester", "fa", "il"]] },
          { q: "Une fois que le train ___, il sera trop tard. (partir)", a: ["sera parti"], r: ["fan.quand", "fan.form"], vf: [["partir", "fa", "il"]] },
          { q: "Mon téléphone ? Je l'___ au bureau. (laisser)", a: ["aurai laissé"], r: ["fan.guess"], vf: [["laisser", "fa", "je"]] },
          { q: "Quand elle ___, elle ira mieux. (se reposer)", a: ["se sera reposée"], r: ["fan.quand", "fan.form"], vf: [["se reposer", "fa", "elle"]] },
        ] },
        // ── 9.62 ──
        { id: "f9.62", ex: "9.62", t: "transform", title: "Primero una cosa, luego la otra", how: "Una sola oración con lo del paréntesis. Lo que estará hecho **antes** va en futur antérieur; lo demás, en futur simple.", place: false, d: ["ai", "es", "a"], items: [
          { q: "Tu finis ton travail, puis tu m'appelles. (quand)", a: ["Quand tu auras fini ton travail, tu m'appelleras."], also: ["Quand tu auras fini ton travail, appelle-moi.", "Quand tu auras fini ton travail, tu m'appelles.", "Quand tu auras terminé ton travail, tu m'appelleras.", "Quand tu auras fini ton travail, tu vas m'appeler."], r: ["fan.quand"], vf: [["finir", "fa", "tu"]] },
          { q: "Je mange, puis je sors. (dès que)", a: ["Dès que j'aurai mangé, je sortirai."], also: ["Dès que j'aurai mangé, je sors.", "Dès que j'aurai mangé, je vais sortir."], r: ["fan.quand"], vf: [["manger", "fa", "je"]] },
          { q: "Elle arrive à Lyon, puis elle cherche un hôtel. (quand)", a: ["Quand elle sera arrivée à Lyon, elle cherchera un hôtel."], also: ["Quand elle sera arrivée à Lyon, elle va chercher un hôtel."], r: ["fan.quand", "fan.form"], vf: [["arriver", "fa", "elle"]] },
          { q: "Nous vendons la maison, puis nous achetons un bateau. (une fois que)", a: ["Une fois que nous aurons vendu la maison, nous achèterons un bateau."], also: ["Une fois que nous aurons vendu la maison, on achètera un bateau.", "Nous achèterons un bateau une fois que nous aurons vendu la maison."], r: ["fan.quand"], vf: [["vendre", "fa", "nous"]] },
          { q: "Vous lisez la lettre, puis vous comprenez tout. (quand)", a: ["Quand vous aurez lu la lettre, vous comprendrez tout."], r: ["fan.quand"], vf: [["lire", "fa", "vous"]] },
          { q: "Les enfants s'endorment, puis on regarde un film. (dès que)", a: ["Dès que les enfants se seront endormis, on regardera un film."], also: ["Dès que les enfants se seront endormis, nous regarderons un film."], r: ["fan.quand", "fan.form"], vf: [["s'endormir", "fa", "ils"]] },
          { q: "J'écris la lettre avant ce soir. (d'ici ce soir)", a: ["D'ici ce soir, j'aurai écrit la lettre."], also: ["J'aurai écrit la lettre d'ici ce soir."], r: ["fan.by"], vf: [["écrire", "fa", "je"]] },
          { q: "Ils finissent les travaux avant lundi. (d'ici lundi)", a: ["D'ici lundi, ils auront fini les travaux."], also: ["Ils auront fini les travaux d'ici lundi.", "D'ici lundi, ils auront terminé les travaux."], r: ["fan.by"], vf: [["finir", "fa", "ils"]] },
          { q: "Elle rentre à onze heures. Je l'appelle à midi. (à midi, elle)", a: ["À midi, elle sera rentrée."], also: ["À midi, elle sera déjà rentrée."], r: ["fan.by", "fan.form"] },
          { q: "Nous partons à huit heures. Tu arrives à neuf heures. (quand tu arriveras)", a: ["Quand tu arriveras, nous serons partis.", "Quand tu arriveras, nous serons déjà partis."], also: ["Quand tu arriveras, on sera partis.", "Quand tu arriveras, on sera déjà partis."], r: ["fan.by", "fan.form"], vf: [["partir", "fa", "nous"]] },
        ] },
        { id: "fx.fan.2", t: "transform", title: "Habrá sido eso", how: "Haz la misma suposición sin *sûrement* ni *peut-être*: con el futur antérieur.", place: false, d: ["a", "est", "ont"], items: [
          { q: "Il a sûrement oublié notre rendez-vous.", a: ["Il aura oublié notre rendez-vous."], also: ["Il aura sûrement oublié notre rendez-vous."], r: ["fan.guess"], vf: [["oublier", "fa", "il"]] },
          { q: "Elle a peut-être raté son train.", a: ["Elle aura raté son train."], also: ["Elle aura peut-être raté son train."], r: ["fan.guess"], vf: [["rater", "fa", "il"]] },
          { q: "Ils sont sûrement partis sans nous.", a: ["Ils seront partis sans nous."], also: ["Ils seront sûrement partis sans nous."], r: ["fan.guess", "fan.form"], vf: [["partir", "fa", "ils"]] },
          { q: "Tu as sûrement mal compris.", a: ["Tu auras mal compris."], also: ["Tu auras sûrement mal compris."], r: ["fan.guess"], vf: [["comprendre", "fa", "tu"]] },
          { q: "J'ai sûrement laissé mon parapluie dans le bus.", a: ["J'aurai laissé mon parapluie dans le bus."], also: ["J'aurai sûrement laissé mon parapluie dans le bus."], r: ["fan.guess"], vf: [["laisser", "fa", "je"]] },
          { q: "Elle est sûrement restée au bureau.", a: ["Elle sera restée au bureau."], also: ["Elle sera sûrement restée au bureau."], r: ["fan.guess", "fan.form"], vf: [["rester", "fa", "elle"]] },
          { q: "Le chien a sûrement mangé le gâteau.", a: ["Le chien aura mangé le gâteau."], also: ["Le chien aura sûrement mangé le gâteau."], r: ["fan.guess"], vf: [["manger", "fa", "il"]] },
          { q: "Vous avez sûrement pris la mauvaise sortie.", a: ["Vous aurez pris la mauvaise sortie."], also: ["Vous aurez sûrement pris la mauvaise sortie."], r: ["fan.guess"], vf: [["prendre", "fa", "vous"]] },
        ] },
        { id: "fx.fan.3", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: el auxiliar o el participio no van así.", place: false, fix: true, items: [
          { q: "Quand tu aies fini, appelle-moi.", a: ["Quand tu auras fini, appelle-moi."], r: ["fan.quand"], vf: [["finir", "fa", "tu"]] },
          { q: "Dès que j'aurai arrivé, je t'appellerai.", a: ["Dès que je serai arrivé, je t'appellerai."], r: ["fan.form"], vf: [["arriver", "fa", "je"]] },
          { q: "D'ici demain, j'aurais tout fini.", a: ["D'ici demain, j'aurai tout fini."], r: ["fan.by", "fan.form"], vf: [["finir", "fa", "je"]] },
          { q: "Une fois que vous ayez payé, vous recevrez un mail.", a: ["Une fois que vous aurez payé, vous recevrez un mail."], r: ["fan.quand"], vf: [["payer", "fa", "vous"]] },
          { q: "Elle s'aura trompé de porte.", a: ["Elle se sera trompée de porte."], r: ["fan.guess", "fan.form"], vf: [["se tromper", "fa", "elle"]] },
          { q: "Quand nous aurons mangés, nous sortirons.", a: ["Quand nous aurons mangé, nous sortirons."], also: ["Quand on aura mangé, on sortira."], r: ["fan.quand", "fan.form"], vf: [["manger", "fa", "nous"]] },
          { q: "Dans un mois, ils auront déménager.", a: ["Dans un mois, ils auront déménagé."], r: ["fan.by", "fan.form"] },
          { q: "Pour ici vendredi, nous aurons choisi.", a: ["D'ici vendredi, nous aurons choisi."], also: ["D'ici à vendredi, nous aurons choisi."], r: ["fan.by"], vf: [["choisir", "fa", "nous"]] },
        ] },
        { id: "fx.fan.4", t: "answer", end: true, title: "¿Cuándo? ¿Y por qué?", how: "Contesta con lo del paréntesis, en futur antérieur.", items: [
          { q: "Quand est-ce que tu me rendras mon vélo ? (quand / le réparer)", a: ["Quand je l'aurai réparé.", "Je te le rendrai quand je l'aurai réparé."], also: ["Je te rendrai ton vélo quand je l'aurai réparé.", "Quand il sera réparé.", "Quand je l'aurai réparé, je te le rendrai.", "Dès que je l'aurai réparé.", "Quand j'aurai réparé ton vélo."], r: ["fan.quand"], vf: [["réparer", "fa", "je"]] },
          { q: "Vous aurez fini quand, toi et Tom ? (d'ici lundi)", a: ["Nous aurons fini d'ici lundi.", "On aura fini d'ici lundi."], also: ["D'ici lundi, nous aurons fini.", "D'ici lundi, on aura fini.", "D'ici lundi.", "Nous aurons tout fini d'ici lundi.", "Nous aurons terminé d'ici lundi."], r: ["fan.by"] },
          { q: "Pourquoi est-ce que Julie n'est pas là ? (oublier, seguro)", a: ["Elle aura oublié."], also: ["Elle aura encore oublié.", "Elle aura sûrement oublié.", "Julie aura oublié.", "Parce qu'elle aura oublié."], r: ["fan.guess"], vf: [["oublier", "fa", "il"]] },
          { q: "Quand est-ce qu'on pourra entrer ? (dès que / les autres / sortir)", a: ["Dès que les autres seront sortis.", "On pourra entrer dès que les autres seront sortis."], also: ["Nous pourrons entrer dès que les autres seront sortis.", "Vous pourrez entrer dès que les autres seront sortis.", "Quand les autres seront sortis.", "Dès que les autres seront sortis, on pourra entrer.", "Dès que les autres seront partis."], r: ["fan.quand", "fan.form"], vf: [["sortir", "fa", "ils"]] },
          { q: "Quand est-ce que tu chercheras du travail ? (une fois que / finir mes études)", a: ["Une fois que j'aurai fini mes études.", "Je chercherai du travail une fois que j'aurai fini mes études."], also: ["J'en chercherai une fois que j'aurai fini mes études.", "Je chercherai du travail quand j'aurai fini mes études.", "Une fois que j'aurai terminé mes études.", "Une fois mes études finies.", "Je vais chercher du travail une fois que j'aurai fini mes études."], r: ["fan.quand"], vf: [["finir", "fa", "je"]] },
          { q: "Où est mon parapluie ? (quelqu'un / le prendre, seguro)", a: ["Quelqu'un l'aura pris."], also: ["Quelqu'un l'aura sûrement pris.", "Quelqu'un aura pris ton parapluie."], r: ["fan.guess"], vf: [["prendre", "fa", "il"]] },
          { q: "Qu'est-ce que tu auras fait d'ici dimanche ? (lire deux livres)", a: ["J'aurai lu deux livres.", "D'ici dimanche, j'aurai lu deux livres."], also: ["J'aurai lu deux livres d'ici dimanche.", "J'aurai fini de lire deux livres."], r: ["fan.by"], vf: [["lire", "fa", "je"]] },
          { q: "Quand est-ce que tu iras mieux ? (quand / me reposer)", a: ["Quand je me serai reposé.", "J'irai mieux quand je me serai reposé."], also: ["J'irai mieux dès que je me serai reposé.", "Quand je me serai bien reposé."], r: ["fan.quand", "fan.form"], vf: [["se reposer", "fa", "je"]] },
        ] },
        // ── 9.63: production — from Spanish ──
        { id: "f9.63", ex: "9.63", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. *Cuando hayas…* no lleva subjuntivo en francés.", items: [
          { q: "Cuando hayas terminado, llámame.", a: ["Quand tu auras fini, appelle-moi."], also: ["Appelle-moi quand tu auras fini.", "Appelle-moi quand tu auras terminé.", "Appelle-moi une fois que tu auras fini.", "Quand vous aurez fini, appelez-moi.", "Quand vous aurez terminé, appelez-moi.", "Appelez-moi quand vous aurez fini.", "Quand tu auras terminé, appelle-moi.", "Lorsque tu auras fini, appelle-moi.", "Quand tu auras fini, tu m'appelles.", "Quand tu auras fini, téléphone-moi.", "Une fois que tu auras fini, appelle-moi.", "Dès que tu auras fini, appelle-moi."], r: ["fan.quand"], vf: [["finir", "fa", "tu"]] },
          { q: "Para el viernes ya habré terminado.", a: ["D'ici vendredi, j'aurai fini.", "D'ici vendredi, j'aurai déjà fini."], also: ["J'aurai fini d'ici vendredi.", "J'aurai déjà fini d'ici vendredi.", "J'aurai terminé d'ici vendredi.", "J'aurai déjà fini avant vendredi.", "D'ici vendredi, j'aurai terminé.", "D'ici vendredi, j'aurai déjà terminé.", "D'ici à vendredi, j'aurai fini.", "Vendredi, j'aurai déjà fini.", "J'aurai fini avant vendredi.", "Avant vendredi, j'aurai fini.", "Avant vendredi, j'aurai déjà fini.", "J'aurai déjà fini vendredi."], r: ["fan.by"], vf: [["finir", "fa", "je"]] },
          { q: "No contesta. Habrá perdido su celular. (él)", a: ["Il ne répond pas. Il aura perdu son téléphone.", "Il ne répond pas. Il aura perdu son portable."], also: ["Il ne répond pas. Il aura perdu son téléphone portable.", "Il ne répond pas. Il aura sûrement perdu son téléphone.", "Il ne répond pas. Il aura sûrement perdu son portable."], r: ["fan.guess"], vf: [["perdre", "fa", "il"]] },
          { q: "En cuanto haya comido, saldré. (yo)", a: ["Dès que j'aurai mangé, je sortirai."], also: ["Je partirai dès que j'aurai mangé.", "Dès que j'aurai mangé, je partirai.", "Dès que j'aurai mangé, je sors.", "Dès que j'aurai mangé, je pars.", "Aussitôt que j'aurai mangé, je sortirai.", "Dès que j'aurai mangé, je vais sortir.", "Dès que j'aurai fini de manger, je sortirai."], r: ["fan.quand"], vf: [["manger", "fa", "je"]] },
          { q: "Cuando llegues, ya nos habremos ido.", a: ["Quand tu arriveras, nous serons déjà partis.", "Quand tu arriveras, on sera déjà partis."], also: ["Lorsque tu arriveras, nous serons déjà partis.", "Quand vous arriverez, nous serons déjà partis.", "Quand tu arriveras, on sera déjà parti.", "Quand tu arriveras, nous serons partis."], r: ["fan.by", "fan.form"] },
          { q: "Se habrá equivocado de dirección. (ella)", a: ["Elle se sera trompée d'adresse."], also: ["Elle se sera sûrement trompée d'adresse.", "Elle aura pris la mauvaise adresse."], r: ["fan.guess", "fan.form"], vf: [["se tromper", "fa", "elle"]] },
          { q: "Dentro de dos años habremos pagado la casa.", a: ["Dans deux ans, nous aurons payé la maison.", "Dans deux ans, on aura payé la maison."], also: ["Nous aurons payé la maison dans deux ans.", "On aura payé la maison dans deux ans.", "Dans deux ans, nous aurons fini de payer notre maison.", "Dans deux ans, nous aurons fini de payer la maison.", "Dans deux ans, on aura fini de payer la maison.", "D'ici deux ans, nous aurons payé la maison.", "D'ici deux ans, on aura payé la maison."], r: ["fan.by"] },
          { q: "Una vez que hayas visto la película, lo entenderás.", a: ["Une fois que tu auras vu le film, tu comprendras."], also: ["Tu comprendras une fois que tu auras vu le film.", "Tu comprendras quand tu auras vu le film.", "Une fois que tu auras vu le film, tu le comprendras.", "Quand tu auras vu le film, tu comprendras.", "Une fois que vous aurez vu le film, vous comprendrez.", "Une fois que tu auras vu le film, tu vas comprendre."], r: ["fan.quand"] },
        ] },
        // ── 9.64: production — my own ──
        { id: "f9.64", ex: "9.64", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "¿Qué habrás hecho de aquí a fin de año?", model: ["D'ici la fin de l'année, j'aurai passé le DELF et j'aurai déménagé."], check: ["d'ici + aurai / serai + participio"], r: ["fan.by"] },
          { q: "¿Qué harás cuando hayas aprobado el examen?", model: ["Quand j'aurai réussi l'examen, j'inviterai mes amis au restaurant."], check: ["quand + futur antérieur"], r: ["fan.quand"] },
          { q: "Un compañero no llegó hoy. Haz dos suposiciones.", model: ["Il aura raté son train, ou il sera tombé malade."], check: ["aura / sera + participio"], r: ["fan.guess"] },
          { q: "Déjale una nota a quien vive contigo: qué hacer en cuanto termine algo.", model: ["Dès que tu auras mangé, sors le chien, s'il te plaît. Une fois que tu seras rentré, appelle-moi."], check: ["dès que, une fois que + futur antérieur"], r: ["fan.quand"] },
          { q: "¿Cómo será tu vida dentro de diez años? ¿Qué habrá cambiado?", model: ["Dans dix ans, mes enfants auront grandi et nous serons partis vivre à la mer."], check: ["dans dix ans + futur antérieur"], r: ["fan.by"] },
          { q: "Perdiste algo. ¿Dónde lo habrás dejado?", model: ["J'aurai laissé mes lunettes au restaurant, comme d'habitude."], check: ["aurai laissé, aurai oublié"], r: ["fan.guess"] },
          { q: "Una promesa: algo que harás en cuanto tengas otra cosa lista.", model: ["Dès que j'aurai fini ce livre, je te le prêterai, c'est promis."], check: ["dès que + futur antérieur, futur simple"], r: ["fan.quand"] },
          { q: "¿Qué ya habrá pasado cuando llegues hoy a tu casa?", model: ["Quand je rentrerai, ma fille se sera déjà couchée et mon mari aura fait la vaisselle."], check: ["avoir o être según el verbo"], r: ["fan.form"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.61": "f9.61", "9.62": "f9.62", "9.63": "f9.63", "9.64": "f9.64" });
