// ── COURSE PACK (FRANÇAIS) · After B1 (bonus) · Passé simple ──
// Read, never said: stories, biographies, history. Spanish has its twin in
// everyday speech (el pretérito: habló, vino, hizo), so the endings are easy to
// recognise; the traps are the short irregulars (fut, fit, vit, vint, prit) and
// *fue*, two verbs in Spanish and two forms in French (il fut · il alla). Here
// I recognise the form and tell the story as people do: in the passé composé.
// The inventory's 9.57–9.60.
cxPack({
  id: "fr-s4-ps",
  sections: {
    "s4.ps": {
      rules: {
        "psi.what": "Se lee, no se dice: il parla = il a parlé",
        "psi.er": "Verbos en -er: il parla, ils parlèrent",
        "psi.i": "Los demás: -it, -irent · -ut, -urent",
        "psi.irr": "Los cortos: il fut, il eut, il fit, il vit, il vint",
      },
      sheets: [
        { id: "cxf.psi1", title: "Il fut, il alla, ils prirent: el pasado de los libros", qn: 3,
          struct: [["Le roi", "who"], ["entra", "verb"], ["et", "mid"], ["parla", "verb"]],
          why: "Es el hermano de tu pretérito: *habló, hablaron* → il **parla**, ils **parlèrent**. Pero en francés solo vive en cuentos, novelas y libros de historia. Aquí aprendes a **reconocerlo**; al hablar, siempre passé composé.",
          rid: ["psi.what", "psi.er", "psi.i", "psi.irr"],
          rules: [
            "Cuenta lo mismo que el passé composé, pero **solo por escrito**: Elle **ouvrit** la porte = Elle **a ouvert** la porte. Casi siempre lo verás con *il, elle, ils, elles*.",
            "Los verbos en **-er** hacen **-a** y **-èrent**: il **parla**, ils **parlèrent** · elle **entra**, elles **entrèrent**. También *aller*: il **alla**, ils **allèrent**.",
            "Los demás hacen **-it, -irent** (il **finit**, ils **partirent**) o **-ut, -urent** (elle **voulut**, ils **burent**). Muchos se parecen al participio: *voulu* → **voulut**, *bu* → **but**.",
            "Los que engañan son cortos: être → il **fut**, avoir → il **eut**, faire → il **fit**, voir → il **vit**, venir → il **vint**, prendre → il **prit**. En plural: ils **furent, eurent, firent, virent, vinrent, prirent**.",
          ],
          table: { head: ["Español", "En el libro", "Hoy"], rows: [
            ["fue (ser)", "il **fut**", "il a été"],
            ["fue (ir)", "il **alla**", "il est allé"],
            ["hizo", "il **fit**", "il a fait"],
            ["vio", "il **vit**", "il a vu"],
            ["vino", "il **vint**", "il est venu"],
            ["tuvo", "il **eut**", "il a eu"],
            ["murió", "il **mourut**", "il est mort"],
          ] },
          ex: [
            ["Un soir, un vieil homme **frappa** à la porte.", "Una noche, un anciano tocó a la puerta."],
            ["La femme **eut** peur, mais elle **ouvrit**.", "La mujer tuvo miedo, pero abrió."],
            ["Il **but** un verre d'eau et **dit** merci.", "Tomó un vaso de agua y dio las gracias."],
            ["Le lendemain, ils **trouvèrent** une vieille clé sur la table.", "Al día siguiente encontraron una llave vieja en la mesa."],
          ],
          trap: "*Fue* son dos verbos: *fue médico* → il **fut** médecin; *fue a su casa* → il **alla** chez lui. Y a un amigo no le cuentes tu fin de semana con *j'allai*: suena a novela. Di **je suis allé**.",
          quiz: [
            { at: "r1", k: "pick", q: "¿Dónde lees *il ouvrit la porte*?", o: ["en una novela", "en un mensaje de tu amigo", "en la lista del súper"], a: 0, why: "El passé simple es de los libros; en un mensaje: *il a ouvert*." },
            { at: "r1", k: "pick", q: "Elle répondit = …", o: ["Elle a répondu.", "Elle répond.", "Elle répondra."], a: 0, why: "Passé simple y passé composé cuentan lo mismo." },
            { at: "r2", k: "pick", q: "llegaron", o: ["ils arrivèrent", "ils arrivent", "ils arriveront"], a: 0, why: "Verbo en -er, plural: **-èrent**." },
            { at: "r3", k: "pick", q: "ils voulurent = …", o: ["ils ont voulu", "ils ont volé", "ils veulent"], a: 0, why: "*voulu* → ils **voulurent**." },
            { at: "r3", k: "type", cx: true, q: "Il but un café. = Il ___ un café. (passé composé)", a: ["a bu"], r: ["psi.i"], why: "**but** viene de *boire*: il **a bu**." },
            { at: "r4", k: "pick", q: "Il vint seul. ¿Qué verbo es?", o: ["venir", "voir", "vivre"], a: 0, why: "**vint** = *vino*; *vio* es **vit**." },
            { at: "r4", k: "type", cx: true, q: "Elle fit un gâteau. = Elle ___ un gâteau. (passé composé)", a: ["a fait"], r: ["psi.irr"], why: "**fit** viene de *faire*." },
            { at: "table", k: "pick", q: "murió, en el libro", o: ["il mourut", "il est mort", "il meurt"], a: 0, why: "En el libro **mourut**; hoy, *il est mort*." },
            { at: "trap", k: "pick", q: "*Fue a su casa*, en el cuento:", o: ["il alla chez lui", "il est allé chez lui", "il va chez lui"], a: 0, why: "*Fue a* es de *ir*: **alla**." },
          ] },
      ],
      diag: [
        { t: "swap", from: "^(venu|parti|arrive|marie|assis|mort|alle|sorti|ne|entre|rentre|leve|perdu|reste|couche|trompe|repose|endormi)(e|s|es)$", to: "^(venu|parti|arrive|marie|assis|mort|alle|sorti|ne|entre|rentre|leve|perdu|reste|couche|trompe|repose|endormi)(e|s|es)$", rule: "psi.what", msg: "Con **être**, el participio concuerda con quien lo hace: **{right}**.", hard: true },
        { t: "swap", from: "^(\\w+erent|fut|furent|put|eut|eurent|fit|firent|vit|virent|vint|vinrent|prit|prirent|mit|mirent|but|burent|lut|lurent|crut|crurent|put|purent|dut|durent|voulut|voulurent|mourut|naquit|vecut|vecurent|partit|partirent|sortit|sortirent|ouvrit|repondit|sourit|dormit|alla|entra|chanta|arriva|resta|marcha|habita)$", to: "^(a|ont|est|sont|s'est)$", rule: "psi.what", msg: "Eso es passé simple, y es de los libros. Aquí cuéntalo como hoy: passé composé.", hard: true },
        { t: "swap", from: "^(a|ont)$", to: "^(est|sont)$", rule: "psi.what", msg: "Al pasarlo a passé composé, este verbo va con **être**: **{right}**.", hard: true },
        { t: "swap", from: "^(est|sont)$", to: "^(a|ont)$", rule: "psi.what", msg: "Al pasarlo a passé composé, este verbo va con **avoir**: **{right}**.", hard: true },
        { t: "swap", from: "^(vecu|vu|venu|voulu)$", to: "^(vecu|vu|venu|voulu)$", rule: "psi.irr", msg: "Mira bien la forma corta: *vit* es *vio*, *vint* es *vino*, *vécut* es *vivió*. Aquí: **{right}**.", hard: true },
        { t: "swap", from: "^(alle|ete)$", to: "^(alle|ete)$", rule: "psi.irr", msg: "*Fue* son dos verbos: *fue médico* → **a été**; *fue a Roma* → **est allé**.", hard: true },
        { t: "swap", from: "^(fini|fait|fui)$", to: "^(fini|fait|fui)$", rule: "psi.irr", msg: "*Il fit* viene de **faire** (*hizo*); *il finit*, de **finir**.", hard: true },
        { t: "grow", add: "^(e|s|es)$", tok: "^(venu|parti|arrive|marie|assis|mort|alle|sorti|ne|entre|leve|enfui)(e|s|es)$", rule: "psi.what", msg: "Con **être**, el participio concuerda con quien lo hace: **{right}**.", hard: true },
        { t: "swap", from: "^(vivu|vivi|buve|bevu|puis|peut|pouvu|lit|lisu|sourit|prendu|ouvri|mettu|croyu|devu|vouli|voulut)$", to: "^(vecu|bu|pu|lu|souri|pris|ouvert|mis|cru|du|voulu)$", rule: "psi.i", msg: "Participio irregular: **{right}**.", hard: true },
        { t: "swap", from: "^(acheter|attendre|avoir|boire|chanter|croire|devoir|dire|entrer|etre|faire|fermer|finir|lire|marcher|mettre|mourir|naitre|oublier|ouvrir|partir|perdre|prendre|quitter|repondre|reussir|sortir|sourire|trouver|vendre|venir|vivre|voir|vouloir)$", to: "^(achete|attendu|eu|bu|chante|cru|du|dit|entre|ete|fait|ferme|fini|lu|marche|mis|mort|ne|oublie|ouvert|parti|perdu|pris|quitte|repondu|reussi|sorti|souri|trouve|vendu|venu|vecu|vu|voulu)(e|s|es)?$", rule: "psi.er", msg: "Después de **a, ont, est, sont** va el participio: **{right}**.", hard: true },
        { t: "seq", seq: ["(voulu|voulait)", "(de|d')"], rule: "psi.i", msg: "**vouloir** + infinitivo, sin *de*: *elle a voulu ouvrir*.", hard: true },
        { t: "seq", seq: ["cru", "(vu|voulu|entendu)"], rule: "psi.i", msg: "**croire** + infinitivo: *il a cru **voir***.", hard: true },
      ],
      drills: [
        { id: "fx.psi.1", t: "pick", title: "¿Cuál es?", how: "Elige la forma del cuento que dice lo que está en el paréntesis.", items: [
          { q: "Elle ___ un grand feu. (hizo)", o: ["fit", "finit", "fut"], a: ["fit"], r: ["psi.irr"] },
          { q: "Il ___ une lumière au loin. (vio)", o: ["vit", "vint", "voulut"], a: ["vit"], r: ["psi.irr"] },
          { q: "Son frère ___ la chercher. (vino)", o: ["vint", "vit", "vécut"], a: ["vint"], r: ["psi.irr"] },
          { q: "Les enfants ___ toute la soirée. (cantaron)", o: ["chantèrent", "chantent", "chanteront"], a: ["chantèrent"], r: ["psi.er"] },
          { q: "La reine ___ jalouse. (fue)", o: ["fut", "alla", "fit"], a: ["fut"], r: ["psi.irr"] },
          { q: "Il ___ à Rome à pied. (fue)", o: ["alla", "eut", "fit"], a: ["alla"], r: ["psi.er", "psi.irr"] },
          { q: "Ils ___ du vin et du pain. (tomaron)", o: ["prirent", "perdirent", "partirent"], a: ["prirent"], r: ["psi.irr", "psi.i"] },
          { q: "Elle ___ partir, mais il était trop tard. (quiso)", o: ["voulut", "vola", "veut"], a: ["voulut"], r: ["psi.i"] },
          { q: "Le soldat ne ___ pas. (contestó)", o: ["répondit", "répond", "répéta"], a: ["répondit"], r: ["psi.i"] },
        ] },
        { id: "fx.psi.2", t: "pick", title: "¿Cómo se dice hoy?", how: "La oración es de un cuento. Elige cómo la diría una persona hoy.", items: [
          { q: "Elle crut à son histoire.", o: ["Elle a cru à son histoire.", "Elle a crié son histoire.", "Elle croit à son histoire."], a: ["Elle a cru à son histoire."], r: ["psi.i", "psi.what"] },
          { q: "Ils eurent froid.", o: ["Ils ont eu froid.", "Ils ont été froids.", "Ils auront froid."], a: ["Ils ont eu froid."], r: ["psi.irr", "psi.what"] },
          { q: "Le médecin vint tout de suite.", o: ["Le médecin est venu tout de suite.", "Le médecin a vu tout de suite.", "Le médecin vient tout de suite."], a: ["Le médecin est venu tout de suite."], r: ["psi.irr", "psi.what"] },
          { q: "Il vécut cent ans.", o: ["Il a vécu cent ans.", "Il a vu cent ans.", "Il a voulu cent ans."], a: ["Il a vécu cent ans."], r: ["psi.i"] },
          { q: "Elle mit son manteau rouge.", o: ["Elle a mis son manteau rouge.", "Elle met son manteau rouge.", "Elle a mangé son manteau rouge."], a: ["Elle a mis son manteau rouge."], r: ["psi.i", "psi.what"] },
          { q: "Les deux frères se levèrent.", o: ["Les deux frères se sont levés.", "Les deux frères se lèvent.", "Les deux frères se lavent."], a: ["Les deux frères se sont levés."], r: ["psi.er", "psi.what"] },
          { q: "Il dut vendre son cheval.", o: ["Il a dû vendre son cheval.", "Il a dit de vendre son cheval.", "Il doit vendre son cheval."], a: ["Il a dû vendre son cheval."], r: ["psi.i"] },
          { q: "Personne ne parla.", o: ["Personne n'a parlé.", "Personne ne parle.", "Personne ne parlera."], a: ["Personne n'a parlé."], r: ["psi.er", "psi.what"] },
        ] },
        // ── 9.57 ──
        { id: "f9.57", ex: "9.57", t: "type", title: "Del libro a la calle", how: "El verbo del paréntesis está en passé simple. Escríbelo en **passé composé**, como se dice hoy.", items: [
          { q: "Elle ___ seule. (vint)", a: ["est venue"], r: ["psi.irr", "psi.what"], vf: [["venir", "pc", "elle"]] },
          { q: "Il ___ son chapeau. (prit)", a: ["a pris"], r: ["psi.irr"], vf: [["prendre", "pc", "il"]] },
          { q: "Ils ___ toute la nuit. (marchèrent)", a: ["ont marché"], r: ["psi.er"], vf: [["marcher", "pc", "ils"]] },
          { q: "Le roi ___ très malade. (fut)", a: ["a été"], r: ["psi.irr"], vf: [["être", "pc", "il"]] },
          { q: "Elle ___ peur du loup. (eut)", a: ["a eu"], r: ["psi.irr"], vf: [["avoir", "pc", "il"]] },
          { q: "Les voisins ___ une grande fête. (firent)", a: ["ont fait"], r: ["psi.irr"], vf: [["faire", "pc", "ils"]] },
          { q: "Il ___ une maison dans la forêt. (vit)", a: ["a vu"], r: ["psi.irr"], vf: [["voir", "pc", "il"]] },
          { q: "Les trois sœurs ___ à minuit. (partirent)", a: ["sont parties"], r: ["psi.i", "psi.what"], vf: [["partir", "pc", "elles"]] },
          { q: "Elle ___ ouvrir la porte. (voulut)", a: ["a voulu"], r: ["psi.i"], vf: [["vouloir", "pc", "il"]] },
          { q: "Victor Hugo ___ à Besançon. (naquit)", a: ["est né"], r: ["psi.what", "psi.i"], vf: [["naître", "pc", "il"]] },
        ] },
        // ── a short story to read: eight of them, in order ──
        { id: "fx.psi.3", t: "order", title: "Un cuento en orden", how: "Lee las cuatro oraciones y ponlas en orden.", items: [
          { q: "El rey enfermo.", a: ["Il était une fois un roi qui avait trois filles.", "Un jour, ce roi tomba malade.", "Ses filles cherchèrent un médecin partout.", "Enfin, un médecin vint et le roi guérit."], r: ["psi.er", "psi.irr"] },
          { q: "El hombre del café.", a: ["Un homme entra dans un café.", "Il demanda un verre d'eau au serveur.", "Il but lentement, puis il paya.", "Il sortit sans dire un mot."], r: ["psi.er", "psi.i"] },
          { q: "Un ruido en el jardín.", a: ["Marie entendit un bruit dans le jardin.", "Elle prit une lampe et ouvrit la porte.", "Dans le noir, elle vit deux yeux jaunes.", "Ce n'était que le chat du voisin."], r: ["psi.i", "psi.irr"] },
          { q: "El perro perdido.", a: ["Le petit garçon perdit son chien au marché.", "Il le chercha toute la journée.", "Le soir, il rentra seul et pleura.", "Le lendemain, le chien attendait devant la porte."], r: ["psi.er", "psi.i"] },
          { q: "La llamada.", a: ["Le téléphone sonna à minuit.", "Paul se leva et répondit.", "Personne ne parla.", "Il raccrocha, mais il ne dormit plus."], r: ["psi.er", "psi.i"] },
          { q: "La vida de Victor Hugo.", a: ["Victor Hugo naquit à Besançon en 1802.", "Il publia son premier livre à vingt ans.", "Plus tard, il dut quitter la France.", "Il revint à Paris et y mourut en 1885."], r: ["psi.i", "psi.irr"] },
          { q: "El hotel.", a: ["Ils achetèrent une vieille maison en automne.", "Ils travaillèrent tout l'hiver.", "Au printemps, ils ouvrirent un hôtel.", "Les premiers clients arrivèrent au mois de mai."], r: ["psi.er", "psi.i"] },
          { q: "El final feliz.", a: ["La princesse embrassa l'animal.", "Alors, il devint un beau prince.", "Ils se marièrent le mois suivant.", "Ils vécurent heureux et eurent beaucoup d'enfants."], r: ["psi.er", "psi.irr"] },
        ] },
        // ── 9.58 ──
        { id: "f9.58", ex: "9.58", t: "transform", title: "Cuéntalo hoy", how: "Escribe la oración del cuento en **passé composé**.", place: false, d: ["est", "a", "ont"], items: [
          { q: "Il ouvrit la porte et entra.", a: ["Il a ouvert la porte et il est entré.", "Il a ouvert la porte et est entré."], also: ["Il a ouvert la porte, puis il est entré."], r: ["psi.what", "psi.er", "psi.i"], vf: [["ouvrir", "pc", "il"]] },
          { q: "Elle s'habilla et partit.", a: ["Elle s'est habillée et elle est partie.", "Elle s'est habillée et est partie."], also: ["Elle s'est habillée, puis elle est partie.", "Elle s'est habillée et puis elle est partie."], r: ["psi.er", "psi.i"], vf: [["s'habiller", "pc", "elle"]] },
          { q: "Ils burent du vin et chantèrent.", a: ["Ils ont bu du vin et ils ont chanté.", "Ils ont bu du vin et ont chanté."], also: ["Ils ont bu du vin et chanté.", "Ils ont bu du vin, puis ils ont chanté."], r: ["psi.i", "psi.er"], vf: [["boire", "pc", "ils"]] },
          { q: "Le vieil homme mourut en hiver.", a: ["Le vieil homme est mort en hiver."], r: ["psi.what", "psi.i"], vf: [["mourir", "pc", "il"]] },
          { q: "Elle ne répondit pas.", a: ["Elle n'a pas répondu."], r: ["psi.i"], vf: [["répondre", "pc", "il"]] },
          { q: "Ils durent vendre leur maison.", a: ["Ils ont dû vendre leur maison."], r: ["psi.i", "psi.what"], vf: [["devoir", "pc", "ils"]] },
          { q: "Il crut voir un loup.", a: ["Il a cru voir un loup."], r: ["psi.i"], vf: [["croire", "pc", "il"]] },
          { q: "Les soldats arrivèrent le matin.", a: ["Les soldats sont arrivés le matin."], also: ["Le matin, les soldats sont arrivés."], r: ["psi.er", "psi.what"], vf: [["arriver", "pc", "ils"]] },
          { q: "Elle fit ses valises et prit le train.", a: ["Elle a fait ses valises et elle a pris le train.", "Elle a fait ses valises et a pris le train."], also: ["Elle a fait ses valises et pris le train.", "Elle a fait ses valises, puis elle a pris le train."], r: ["psi.irr", "psi.what"], vf: [["prendre", "pc", "il"]] },
          { q: "Il lut la lettre et sourit.", a: ["Il a lu la lettre et il a souri.", "Il a lu la lettre et a souri."], also: ["Il a lu la lettre et souri.", "Il a lu la lettre, puis il a souri."], r: ["psi.i"], vf: [["lire", "pc", "il"]] },
        ] },
        { id: "fx.psi.4", t: "answer", end: true, title: "¿Entendiste el cuento?", how: "Entre comillas, una oración del cuento. Contesta como lo dirías tú: en **passé composé**.", items: [
          { q: "«Le loup vit le feu et partit.» Pourquoi est-ce que le loup est parti ?", a: ["Parce qu'il a vu le feu.", "Il est parti parce qu'il a vu le feu."], also: ["Le loup est parti parce qu'il a vu le feu.", "Parce que le loup a vu le feu.", "Parce qu'il a vu du feu.", "Il a vu le feu.", "Il est parti parce qu'il avait vu le feu."], r: ["psi.irr", "psi.what"], vf: [["voir", "pc", "il"]] },
          { q: "«Elle prit le train de huit heures.» Comment est-ce qu'elle est partie ?", a: ["Elle a pris le train.", "Elle a pris le train de huit heures.", "Elle est partie en train."], also: ["En train.", "Elle est partie avec le train de huit heures.", "Elle est partie par le train de huit heures."], r: ["psi.irr"] },
          { q: "«Il fut médecin pendant trente ans.» Qu'est-ce qu'il a fait dans la vie ?", a: ["Il a été médecin.", "Il a été médecin pendant trente ans."], also: ["Il a travaillé comme médecin.", "Il était médecin.", "Dans la vie, il a été médecin."], r: ["psi.irr", "psi.what"] },
          { q: "«Ils achetèrent une ferme en Bretagne.» Qu'est-ce qu'ils ont acheté ?", a: ["Ils ont acheté une ferme.", "Ils ont acheté une ferme en Bretagne."], also: ["Une ferme en Bretagne.", "Une ferme."], r: ["psi.er"] },
          { q: "«Elle ne put dormir.» Elle a bien dormi ?", a: ["Non, elle n'a pas pu dormir."], also: ["Non, elle n'arrivait pas à dormir.", "Non, elle n'a pas réussi à dormir.", "Non, elle n'est pas arrivée à dormir.", "Non, elle n'a pas dormi.", "Non, elle n'a pas bien dormi.", "Non, elle n'a pas pu.", "Non, elle a mal dormi."], r: ["psi.i", "psi.what"] },
          { q: "«Il fit froid toute la semaine.» Quel temps est-ce qu'il a fait ?", a: ["Il a fait froid.", "Il a fait froid toute la semaine."], also: ["Il a fait froid pendant toute la semaine.", "Il a fait très froid."], r: ["psi.irr"], vf: [["faire", "pc", "il"]], diag: [{ t: "swap", from: "^(etait|ete|eu)$", to: "^fait$", rule: "psi.irr", msg: "El clima va con **faire**: *il fit froid* → il a **fait** froid.", hard: true }] },
          { q: "«Les voisins vinrent nous aider.» Qui est venu vous aider ?", a: ["Les voisins sont venus nous aider.", "Les voisins sont venus."], also: ["Les voisins.", "Ce sont les voisins.", "Nos voisins sont venus nous aider.", "Nos voisins.", "Les voisins nous ont aidés.", "Ce sont les voisins qui sont venus nous aider."], r: ["psi.irr"] },
          { q: "«Elle entra et ferma la porte.» Qu'est-ce qu'elle a fait ?", a: ["Elle est entrée et elle a fermé la porte.", "Elle est entrée et a fermé la porte."], also: ["Elle a fermé la porte.", "Elle est entrée, puis elle a fermé la porte.", "Elle est entrée et puis elle a fermé la porte."], r: ["psi.er", "psi.what"], vf: [["entrer", "pc", "elle"]] },
        ] },
        // ── 9.59: production — from Spanish, told as today ──
        { id: "f9.59", ex: "9.59", t: "translate", end: true, title: "Cuéntaselo a un amigo", how: "Traduce como se cuenta hoy, en **passé composé**. Ojo con *fue*: ¿ser o ir?", items: [
          { q: "El rey murió sin hijos.", a: ["Le roi est mort sans enfants."], also: ["Le roi est mort sans enfant.", "Le roi est mort sans avoir d'enfants.", "Le roi est décédé sans enfants."], r: ["psi.what", "psi.i"], vf: [["mourir", "pc", "il"]], diag: [{ t: "swap", from: "^fils$", to: "^enfants$", rule: "psi.what", msg: "*Hijos*, niños y niñas → **enfants**. *Fils* es solo el varón.", hard: true }] },
          { q: "Fue médico toda su vida. (él)", a: ["Il a été médecin toute sa vie."], also: ["Toute sa vie, il a été médecin.", "Il a été docteur toute sa vie."], r: ["psi.irr", "psi.what"], vf: [["être", "pc", "il"]] },
          { q: "Fue a Roma a pie. (él)", a: ["Il est allé à Rome à pied."], also: ["Il est parti à Rome à pied.", "Il est allé à pied à Rome.", "Il est allé à pied jusqu'à Rome."], r: ["psi.irr", "psi.er"], vf: [["aller", "pc", "il"]] },
          { q: "Vieron un lobo en el bosque. (ellos)", a: ["Ils ont vu un loup dans la forêt."], also: ["Dans la forêt, ils ont vu un loup.", "Ils ont vu un loup dans le bois.", "Ils ont vu un loup dans les bois.", "Ils ont vu un loup en forêt.", "Ils ont aperçu un loup dans la forêt."], r: ["psi.irr"], vf: [["voir", "pc", "ils"]] },
          { q: "Quiso abrir la puerta, pero no pudo. (ella)", a: ["Elle a voulu ouvrir la porte, mais elle n'a pas pu."], also: ["Elle a voulu ouvrir la porte, mais n'a pas pu.", "Elle a essayé d'ouvrir la porte, mais elle n'a pas pu.", "Elle voulait ouvrir la porte, mais elle n'a pas pu.", "Elle a voulu ouvrir la porte, mais elle n'a pas réussi."], r: ["psi.i"] },
          { q: "Se casaron y tuvieron dos hijos. (ellos)", a: ["Ils se sont mariés et ils ont eu deux enfants.", "Ils se sont mariés et ont eu deux enfants."], also: ["Ils se sont mariés, puis ils ont eu deux enfants.", "Ils se sont mariés et ils ont eu deux garçons.", "Ils se sont mariés et ils ont eu deux fils.", "Ils se sont mariés et ont eu deux fils."], r: ["psi.er", "psi.irr"], vf: [["avoir", "pc", "ils"]] },
          { q: "Nació en Lyon y vivió en París. (ella)", a: ["Elle est née à Lyon et elle a vécu à Paris.", "Elle est née à Lyon et a vécu à Paris."], also: ["Elle est née à Lyon et elle a habité à Paris.", "Elle est née à Lyon et a habité à Paris.", "Elle est née à Lyon et elle a habité Paris.", "Elle est née à Lyon, puis elle a vécu à Paris.", "Elle est née à Lyon mais elle a vécu à Paris."], r: ["psi.i", "psi.what"], vf: [["naître", "pc", "elle"]] },
          { q: "Tomó su sombrero y salió. (él)", a: ["Il a pris son chapeau et il est sorti.", "Il a pris son chapeau et est sorti."], also: ["Il a pris son chapeau et il est parti.", "Il a pris son chapeau et est parti.", "Il a pris son chapeau, puis il est sorti.", "Il a mis son chapeau et il est sorti."], r: ["psi.irr", "psi.i"], vf: [["prendre", "pc", "il"]] },
        ] },
        // ── 9.60: production — my own story, told as today ──
        { id: "f9.60", ex: "9.60", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras, en passé composé e imparfait. Se guarda para que Claude lo corrija.", items: [
          { q: "Cuenta en tres oraciones un cuento que te contaban de niño.", model: ["Une petite fille est allée chez sa grand-mère. Dans la forêt, elle a rencontré un loup. À la fin, un chasseur l'a sauvée."], check: ["passé composé, no passé simple", "être con aller, venir, partir…"], r: ["psi.what"] },
          { q: "La vida de un personaje histórico de México: dónde nació, qué hizo, cómo murió.", model: ["Benito Juárez est né dans un village d'Oaxaca. Il a été avocat, puis président. Il est mort à Mexico en 1872."], check: ["est né, a été, est mort"], r: ["psi.irr"] },
          { q: "La última novela o serie que te gustó: ¿qué pasó al final?", model: ["À la fin, le frère est revenu et il a tout raconté. Personne n'a voulu le croire."], check: ["passé composé"], r: ["psi.what"] },
          { q: "Una leyenda de tu ciudad o de tu pueblo.", model: ["On raconte qu'une femme a perdu ses enfants près de la rivière. Depuis ce jour, elle les cherche et elle pleure la nuit."], check: ["la historia en passé composé"], r: ["psi.er"] },
          { q: "Cómo se conocieron tus abuelos.", model: ["Mon grand-père a vu ma grand-mère à une fête. Il a voulu danser avec elle, mais elle a dit non."], check: ["a vu, a voulu, a dit"], r: ["psi.i"] },
          { q: "Un final distinto para *Caperucita Roja*.", model: ["Le loup a eu honte. Il a fait un gâteau pour la grand-mère et ils sont devenus amis."], check: ["a eu, a fait, sont devenus"], r: ["psi.irr"] },
          { q: "Una noche rara: oíste un ruido. ¿Qué hiciste?", model: ["J'ai entendu un bruit dans la cuisine. J'ai pris une chaise, j'ai ouvert la porte et j'ai vu mon chat."], check: ["una acción tras otra, en passé composé"], r: ["psi.i"] },
          { q: "¿Lees en francés? ¿Qué te cuesta más cuando lees?", model: ["Je lis des petites histoires. Au début, je ne comprenais pas le passé simple, mais maintenant ça va."], check: ["una razón"], r: ["psi.what"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.57": "f9.57", "9.58": "f9.58", "9.59": "f9.59", "9.60": "f9.60" });
