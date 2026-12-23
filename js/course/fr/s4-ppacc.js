// ── COURSE PACK (FRANÇAIS) · After B1 (bonus) · El participio con avoir ──
// Spanish never does this (*las cartas que he escrito*): with avoir the
// participle agrees with a direct object that stands BEFORE it — que, les, la,
// l', quel, combien de. It's a rule of writing: only écrite, prise, mise,
// faite, ouverte sound different. The traps: after the verb nothing changes,
// and lui, leur, en never count. The inventory's 9.65–9.68.
cxPack({
  id: "fr-s4-ppacc",
  sections: {
    "s4.ppacc": {
      rules: {
        "ppa.que": "La cosa va antes: la lettre que j'ai écrite",
        "ppa.pron": "Con la, l', les: je les ai prises",
        "ppa.after": "La cosa va después: j'ai écrit une lettre",
        "ppa.not": "Con lui, leur, en no cambia: je leur ai parlé",
      },
      sheets: [
        { id: "cxf.ppa1", title: "La lettre que j'ai écrite", qn: 3,
          struct: [["la lettre", "thing"], ["que", "mid"], ["j'", "who"], ["ai", "aux"], ["écrite", "verb"]],
          why: "En español *las cartas que he escrit**o*** nunca cambia. En francés, con **avoir**, el participio mira hacia atrás: si la cosa (el objeto directo) ya se dijo **antes**, concuerda con ella. Casi siempre es solo ortografía.",
          rid: ["ppa.que", "ppa.pron", "ppa.after", "ppa.not"],
          rules: [
            "La cosa está **antes** del verbo, con **que**, **quel** o **combien de** → el participio concuerda: **la lettre que** j'ai **écrite** · **Quelles photos** as-tu **prises** ? · **Combien de livres** as-tu **lus** ?",
            "Con **la, l', les** igual: Ta clé ? Je **l'**ai **perdue**. · Tes amis ? Je **les** ai **vus**. *L'* no dice el género: busca de qué cosa se habla.",
            "La cosa está **después** → no cambia nada: J'ai **écrit** une lettre · Elle a **pris** des photos. Todavía no se sabe de qué se habla.",
            "**lui, leur** (*a él, a ellos*) y **en** no cuentan: Je **leur** ai **parlé** · Des pommes ? J'**en** ai **acheté**. No son el objeto directo.",
          ],
          table: { head: ["Antes: concuerda", "Después: no"], rows: [
            ["la lettre que j'ai **écrite**", "j'ai **écrit** la lettre"],
            ["les photos que tu as **prises**", "tu as **pris** des photos"],
            ["ma voiture, je l'ai **vendue**", "j'ai **vendu** ma voiture"],
            ["tes amis, je les ai **vus**", "j'ai **vu** tes amis"],
          ] },
          ex: [
            ["Où sont les clés que je t'ai **données** ?", "¿Dónde están las llaves que te di?"],
            ["La porte ? C'est Paul qui l'a **ouverte**.", "¿La puerta? La abrió Paul."],
            ["J'ai **ouvert** la fenêtre et j'ai **mis** la table.", "Abrí la ventana y puse la mesa."],
          ],
          trap: "No es concordancia con quien lo hace: *Marie compró pan* → Marie a **acheté** du pain, nunca *achetée*. Con **avoir** manda la cosa, y solo si va antes. Se oye en pocas: *écrit / écri**te***, *pris / pri**se***, *fait / fai**te***.",
          quiz: [
            { at: "r1", k: "pick", q: "La robe que tu as ___ est belle.", o: ["choisie", "choisi", "choisis"], a: 0, why: "*la robe* va antes: **choisie**." },
            { at: "r1", k: "type", cx: true, q: "Les photos que j'ai ___ sont là. (prendre)", a: ["prises"], r: ["ppa.que"], why: "*les photos*, femenino plural, antes: **prises**." },
            { at: "r2", k: "pick", q: "Mes clés ? Je les ai ___.", o: ["perdues", "perdu", "perdus"], a: 0, why: "**les** = *mes clés*, femenino plural." },
            { at: "r3", k: "pick", q: "Elle a ___ trois lettres.", o: ["écrit", "écrites", "écrite"], a: 0, why: "Las cartas van después: nada cambia." },
            { at: "r4", k: "pick", q: "Mes sœurs ? Je leur ai ___ hier.", o: ["téléphoné", "téléphonées", "téléphonés"], a: 0, why: "téléphoner **à** quelqu'un: **leur** no es objeto directo." },
            { at: "table", k: "type", cx: true, q: "Ma voiture, je l'ai ___. (vendre)", a: ["vendue"], r: ["ppa.pron"], why: "**l'** = *ma voiture*: **vendue**." },
            { at: "trap", k: "pick", q: "Marie a ___ du pain.", o: ["acheté", "achetée", "achetés"], a: 0, why: "Con **avoir** nunca concuerda con quien lo hace." },
          ] },
      ],
      diag: [
        { t: "grow", add: "^(e|s|es)$", tok: "^(parle|telephone|repondu|achete|mange|dit|fait|pris|perdu|mis|ecrit|ouvert|oublie|vu|vendu|recu|lu|choisi|invite|visite|laisse|ferme)(e|s|es)$", rule: "", msg: "La cosa ya se dijo **antes** (que, la, l', les, quel): el participio concuerda con ella: **{right}**.", hard: true },
        { t: "swap", from: "^(parle|telephone|repondu|achete|mange|dit|fait|pris|perdu|mis|ecrit|ouvert|oublie|vu|vendu|recu|lu|choisi|invite|visite|laisse|ferme)(e|s|es)$", to: "^(parle|telephone|repondu|achete|mange|dit|fait|pris|perdu|mis|ecrit|ouvert|oublie|vu|vendu|recu|lu|choisi|invite|visite|laisse|ferme)(e|s|es)$", rule: "", msg: "Sí concuerda, pero ¿con qué cosa? Mira si es masculina o femenina, una o varias: **{right}**.", hard: true },
        { t: "swap", from: "^qui$", to: "^(que|qu')$", rule: "ppa.que", msg: "La cosa es el objeto (*la foto **que** tomaste*): **{right}**, no *qui*.", hard: true },
        { t: "swap", from: "^(parle|telephone|repondu|achete|mange|dit|fait|pris|perdu|mis|ecrit|ouvert|oublie|vu|vendu|recu|lu|choisi|invite|visite|laisse|ferme)(e|s|es)$", to: "^(parle|telephone|repondu|achete|mange|dit|fait|pris|perdu|mis|ecrit|ouvert|oublie|vu|vendu|recu|lu|choisi|invite|visite|laisse|ferme)$", rule: "", msg: "Aquí no cambia: **{right}**. Solo concuerda con la cosa dicha **antes** (que, la, les), nunca con *lui, leur, en* ni con lo que va después.", hard: true },
        { t: "swap", from: "^(aie|aies|ait|est|es|suis|sont|sommes|etes)$", to: "^(ai|as|a|ont|avons|avez)$", rule: "", msg: "Que el participio concuerde no cambia el auxiliar: aquí va **{right}**, de *avoir*.", hard: true },
        { t: "swap", from: "^(leur|lui)$", to: "^(les|la|l'|le)$", rule: "ppa.pron", msg: "Aquí es la cosa misma (*las puse*, *la vendí*): **{right}**, no *{typed}*.", hard: true },
        { t: "swap", from: "^(les|la|l'|le)$", to: "^leur$", rule: "ppa.not", msg: "*Escribirle, hablarle **a** alguien* → **leur** (a ellos, a ellas), no *les*.", hard: true },
        { t: "swap", from: "^(l'|la|le)$", to: "^les$", rule: "ppa.pron", msg: "Son varias: **les**.", hard: true },
        { t: "missing", tok: "^(que|qu')$", rule: "ppa.que", msg: "En español también va *que*: *las flores **que** recibí* → **que**, y no se quita.", hard: true },
        { t: "missing", tok: "^(des|de|d')$", rule: "", msg: "Falta **de** o **des**: *combien **de** films*, *acheter **des** fleurs*.", hard: true },
        { t: "seq", seq: ["dans", "le"], rule: "ppa.after", msg: "*En el mercado* → **au** marché.", hard: true },
      ],
      drills: [
        { id: "fx.ppa.1", t: "pick", title: "¿Concuerda o no?", how: "Busca la cosa: ¿ya se dijo antes del verbo?", items: [
          { q: "La lettre que j'ai ___ est sur la table.", o: ["écrite", "écrit", "écrites"], a: ["écrite"], r: ["ppa.que"] },
          { q: "Tes clés ? Je les ai ___ sur la porte.", o: ["vues", "vu", "vus"], a: ["vues"], r: ["ppa.pron"] },
          { q: "Marie a ___ trois mails ce matin.", o: ["écrit", "écrits", "écrite"], a: ["écrit"], r: ["ppa.after"] },
          { q: "Des pommes ? J'en ai ___ hier.", o: ["acheté", "achetée", "achetés"], a: ["acheté"], r: ["ppa.not"] },
          { q: "Quelle robe as-tu ___ ?", o: ["choisie", "choisi", "choisies"], a: ["choisie"], r: ["ppa.que"] },
          { q: "Mes parents ? Je leur ai ___ ce matin.", o: ["parlé", "parlés", "parlées"], a: ["parlé"], r: ["ppa.not"] },
          { q: "Les photos que tu as ___ sont belles.", o: ["prises", "pris", "prise"], a: ["prises"], r: ["ppa.que"] },
          { q: "Elle a ___ la fenêtre du salon.", o: ["ouvert", "ouverte", "ouvertes"], a: ["ouvert"], r: ["ppa.after"] },
          { q: "Ma voiture, je l'ai ___ en mai.", o: ["vendue", "vendu", "vendus"], a: ["vendue"], r: ["ppa.pron"] },
        ] },
        // ── 9.65 ──
        { id: "f9.65", ex: "9.65", t: "type", title: "Escribe el participio", how: "Pon el participio del verbo del paréntesis, con o sin concordancia.", items: [
          { q: "La tarte que Léa a ___ est délicieuse. (faire)", a: ["faite"], r: ["ppa.que"] },
          { q: "J'ai ___ mes lunettes dans le train. (perdre)", a: ["perdu"], r: ["ppa.after"] },
          { q: "Mes lunettes ? Je les ai ___ dans le train. (perdre)", a: ["perdues"], r: ["ppa.pron"] },
          { q: "Les livres que j'ai ___ cet été étaient longs. (lire)", a: ["lus"], r: ["ppa.que"] },
          { q: "Combien de photos est-ce que tu as ___ ? (prendre)", a: ["prises"], r: ["ppa.que"] },
          { q: "Des croissants ? Oui, j'en ai ___ deux. (manger)", a: ["mangé"], r: ["ppa.not"] },
          { q: "La porte, qui l'a ___ ? (ouvrir)", a: ["ouverte"], r: ["ppa.pron"] },
          { q: "Nous avons ___ les valises dans la voiture. (mettre)", a: ["mis"], r: ["ppa.after"] },
          { q: "Les voisines ? Je ne leur ai pas ___. (répondre)", a: ["répondu"], r: ["ppa.not"] },
          { q: "Quels pays est-ce que vous avez ___ ? (visiter)", a: ["visités"], r: ["ppa.que"] },
        ] },
        // ── 9.66 ──
        { id: "f9.66", ex: "9.66", t: "transform", title: "La cosa pasa adelante", how: "Con un pronombre, no repitas la cosa; con **que**, haz una sola oración. ¿Cambia el participio?", place: false, d: ["mis", "vendu", "fait"], items: [
          { q: "J'ai mis les clés sur la table. (les)", a: ["Je les ai mises sur la table."], r: ["ppa.pron"] },
          { q: "Elle a vendu sa voiture. (l')", a: ["Elle l'a vendue."], r: ["ppa.pron"] },
          { q: "Nous avons vu tes amis. (les)", a: ["Nous les avons vus."], also: ["On les a vus."], r: ["ppa.pron"] },
          { q: "Il a fait la vaisselle. (l')", a: ["Il l'a faite."], r: ["ppa.pron"] },
          { q: "J'ai téléphoné à mes sœurs. (leur)", a: ["Je leur ai téléphoné."], r: ["ppa.not"] },
          { q: "Tu as pris une photo. Elle est belle. (la photo que)", a: ["La photo que tu as prise est belle."], r: ["ppa.que"] },
          { q: "J'ai reçu des fleurs. Elles sentent bon. (les fleurs que)", a: ["Les fleurs que j'ai reçues sentent bon."], r: ["ppa.que"] },
          { q: "On a mangé une soupe. Elle était froide. (la soupe que)", a: ["La soupe qu'on a mangée était froide.", "La soupe que l'on a mangée était froide."], also: ["La soupe que nous avons mangée était froide."], r: ["ppa.que"] },
          { q: "J'ai acheté des pommes. (en)", a: ["J'en ai acheté."], r: ["ppa.not"] },
          { q: "Elle a écrit des livres. Ils sont drôles. (les livres que)", a: ["Les livres qu'elle a écrits sont drôles."], r: ["ppa.que"] },
        ] },
        { id: "fx.ppa.2", t: "transform", title: "Corrige el error", how: "Es un error de escritura: el participio tiene una letra de más o de menos.", place: false, fix: true, items: [
          { q: "Les photos que j'ai pris sont dans ce dossier.", a: ["Les photos que j'ai prises sont dans ce dossier."], r: ["ppa.que"] },
          { q: "J'ai vues tes amies au marché.", a: ["J'ai vu tes amies au marché."], r: ["ppa.after"] },
          { q: "Ma montre ? Je l'ai perdu.", a: ["Ma montre ? Je l'ai perdue."], r: ["ppa.pron"] },
          { q: "Je leur ai dits bonjour.", a: ["Je leur ai dit bonjour."], r: ["ppa.not"] },
          { q: "Des cerises ? J'en ai mangées beaucoup.", a: ["Des cerises ? J'en ai mangé beaucoup."], r: ["ppa.not"] },
          { q: "La chanson que tu as chanté est triste.", a: ["La chanson que tu as chantée est triste."], r: ["ppa.que"] },
          { q: "Marie a oubliée son sac.", a: ["Marie a oublié son sac."], r: ["ppa.after"] },
          { q: "Quels films avez-vous vu ce mois-ci ?", a: ["Quels films avez-vous vus ce mois-ci ?"], also: ["Quels films est-ce que vous avez vus ce mois-ci ?"], r: ["ppa.que"] },
        ] },
        { id: "fx.ppa.3", t: "answer", end: true, title: "Sin repetir la cosa", how: "Contesta por escrito, con una oración completa y un pronombre (la, l', les, leur, en).", items: [
          { q: "Où est-ce que tu as mis mes chaussures ? (dans l'entrée)", a: ["Je les ai mises dans l'entrée."], also: ["Elles sont dans l'entrée.", "Je les ai laissées dans l'entrée.", "Tes chaussures, je les ai mises dans l'entrée."], r: ["ppa.pron"] },
          { q: "Qui a fait cette tarte ? (ma mère)", a: ["C'est ma mère qui l'a faite.", "Ma mère l'a faite."], r: ["ppa.pron"], diag: [{ t: "seq", seq: ["cette", "tarte"], rule: "ppa.pron", msg: "Está bien dicho. Pero aquí practicas el pronombre: *la tarta* → **l'**.", hard: true }] },
          { q: "Tu as parlé à tes voisines ? (oui, hier)", a: ["Oui, je leur ai parlé hier."], also: ["Oui, je leur ai parlé.", "Oui, je leur ai parlé hier soir."], r: ["ppa.not"] },
          { q: "Vous avez vendu votre voiture ? (oui, en mars)", a: ["Oui, nous l'avons vendue en mars.", "Oui, je l'ai vendue en mars."], also: ["Oui, on l'a vendue en mars.", "Oui, je l'ai vendue au mois de mars."], r: ["ppa.pron"] },
          { q: "Tu as pris des photos ? (oui, beaucoup)", a: ["Oui, j'en ai pris beaucoup."], r: ["ppa.not"], diag: [{ t: "seq", seq: ["beaucoup", "de"], rule: "ppa.not", msg: "Aquí practicas **en**, que ya dice *de photos*: j'**en** ai pris beaucoup.", hard: true }] },
          { q: "Tu as fermé les fenêtres ? (oui)", a: ["Oui, je les ai fermées."], also: ["Oui, je les ai toutes fermées.", "Oui, je les ai déjà fermées."], r: ["ppa.pron"] },
          { q: "Tu as invité ta cousine ? (non)", a: ["Non, je ne l'ai pas invitée."], also: ["Non, je ne l'ai pas encore invitée."], r: ["ppa.pron"] },
          { q: "Qu'est-ce que Marie a acheté ? (des fleurs)", a: ["Elle a acheté des fleurs.", "Marie a acheté des fleurs."], r: ["ppa.after"] },
        ] },
        // ── 9.67: production — from Spanish ──
        { id: "f9.67", ex: "9.67", t: "translate", end: true, title: "Dilo en francés", how: "Traduce por escrito: cuida el final del participio.", items: [
          { q: "Las fotos que tomaste son bonitas.", a: ["Les photos que tu as prises sont belles.", "Les photos que tu as prises sont jolies."], also: ["Les photos que vous avez prises sont belles.", "Elles sont belles, les photos que tu as prises."], r: ["ppa.que"] },
          { q: "¿Mis llaves? Las dejé en la casa.", a: ["Mes clés ? Je les ai laissées à la maison."], also: ["Mes clés ? Je les ai laissées dans la maison.", "Mes clés ? Je les ai laissées chez moi.", "Mes clés ? Je les ai oubliées à la maison.", "Mes clés ? Je les ai oubliées chez moi."], r: ["ppa.pron"] },
          { q: "La carta que escribió Ana es muy larga.", a: ["La lettre qu'Ana a écrite est très longue."], also: ["La lettre qu'a écrite Ana est très longue.", "La lettre que Ana a écrite est très longue."], r: ["ppa.que"] },
          { q: "¿Cuántas películas viste este mes?", a: ["Combien de films est-ce que tu as vus ce mois-ci ?", "Combien de films as-tu vus ce mois-ci ?"], also: ["Combien de films tu as vus ce mois-ci ?", "Tu as vu combien de films ce mois-ci ?", "Combien de films avez-vous vus ce mois-ci ?"], r: ["ppa.que"] },
          { q: "¿La ventana? Ya la abrí.", a: ["La fenêtre ? Je l'ai déjà ouverte."], also: ["La fenêtre ? Je l'ai ouverte."], r: ["ppa.pron"] },
          { q: "Les escribí ayer. (a mis papás)", a: ["Je leur ai écrit hier."], r: ["ppa.not"] },
          { q: "¿Manzanas? Compré un kilo.", a: ["Des pommes ? J'en ai acheté un kilo."], also: ["Des pommes ? J'en ai pris un kilo.", "Les pommes ? J'en ai acheté un kilo."], r: ["ppa.not"] },
          { q: "Compré las flores en el mercado.", a: ["J'ai acheté les fleurs au marché."], also: ["Les fleurs, je les ai achetées au marché."], r: ["ppa.after"] },
        ] },
        // ── 9.68: production — my own ──
        { id: "f9.68", ex: "9.68", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "La mejor comida que has probado. ¿Dónde fue?", model: ["La meilleure soupe que j'ai mangée, c'était chez ma tante, à Puebla."], check: ["la … que j'ai + participio en -e"], r: ["ppa.que"] },
          { q: "Tres cosas que compraste este mes y qué hiciste con ellas.", model: ["J'ai acheté des chaussures et je les ai déjà portées. J'ai pris un livre, mais je ne l'ai pas ouvert."], check: ["después: no cambia", "con les, l': concuerda"], r: ["ppa.pron"] },
          { q: "Las ciudades que has visitado y la que más te gustó.", model: ["Parmi les villes que j'ai visitées, c'est Lyon que j'ai préférée."], check: ["les villes que j'ai … -ées"], r: ["ppa.que"] },
          { q: "Una foto que guardas: quién la tomó, cuándo y dónde la pusiste.", model: ["C'est une photo que mon père a prise en 1990. Je l'ai mise dans ma chambre."], check: ["prise, mise"], r: ["ppa.que"] },
          { q: "Algo que perdiste y luego encontraste.", model: ["J'avais perdu ma bague. Je l'ai cherchée partout et je l'ai retrouvée dans la cuisine."], check: ["je l'ai + -ée"], r: ["ppa.pron"] },
          { q: "¿A quién le escribiste esta semana? ¿Qué le contaste?", model: ["J'ai écrit à mes cousins. Je leur ai raconté mon voyage."], check: ["leur: no cambia"], r: ["ppa.not"] },
          { q: "Los libros que leíste este año: ¿cuál recomiendas?", model: ["Les livres que j'ai lus cette année étaient tristes, mais je vous conseille le dernier."], check: ["les livres que j'ai lus"], r: ["ppa.que"] },
          { q: "Una buena decisión que tomaste y por qué.", model: ["La meilleure décision que j'ai prise, c'est de venir ici. J'ai appris une langue."], check: ["la décision que j'ai prise", "j'ai appris + cosa"], r: ["ppa.que"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.65": "f9.65", "9.66": "f9.66", "9.67": "f9.67", "9.68": "f9.68" });
