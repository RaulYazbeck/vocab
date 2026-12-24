// ── COURSE PACK (FRANÇAIS) · Stage 2 · Gérondif y participe présent ──
// A verb lesson, drills only: its sheets are the verb track's ge1 and ge2.
// Spanish has the gerundio, so the use is easy (aprendí leyendo = en lisant);
// what misleads: the en is never dropped, *al llegar* is en arrivant too, and
// *estoy hablando* is no gérondif (je parle, je suis en train de parler).
// The participe présent only as writing has it: les personnes ayant un billet.
// The inventory's 9.48–9.51.
cxPack({
  id: "fr-s2-ge",
  sections: {
    "s2.ge": {
      diag: [
        { t: "seq", no: "^(ce|c')$", seq: ["(suis|es|est|sommes|etes|sont|etais|etait)", "(en|\\w+ant)"], rule: "gs:ge2.r1", msg: "*Estoy hablando* no es *je suis parlant*: es **je parle** o **je suis en train de parler**." },
        { t: "swap", from: "^(savant|savent|savoyant)$", to: "^sachant$", rule: "gs:ge1.r3", msg: "*savoir* es irregular: en **sachant**.", hard: true },
        { t: "swap", from: "^(avant|avoyant|aiant|avent)$", to: "^ayant$", rule: "gs:ge1.r3", msg: "*avoir* es irregular: en **ayant**.", hard: true },
        { t: "swap", from: "^(etait|essant|soyant|sommant|etent)$", to: "^etant$", rule: "gs:ge1.r3", msg: "*être* es irregular: en **étant**.", hard: true },
        { t: "swap", from: "^\\w*(gant|cant)$", to: "^\\w*(geant|cant)$", rule: "gs:ge1.r2", msg: "Se guarda el sonido de *nous*: man**ge**ant, commen**ç**ant. Aquí, **{right}**.", hard: true },
        { t: "swap", if: "^(en|a)$", from: "^\\w+(er|ir|re|oir|ez|e|es|s|t|ons)$", to: "^\\w+ant$", rule: "gs:ge1.r1", msg: "La forma es la raíz de *nous* + **-ant**, y no cambia: **{right}**.", hard: true },
        { t: "swap", from: "^\\w+(ant|ent|endo|ando)$", to: "^\\w+ant$", rule: "gs:ge1.r1", msg: "La raíz es la de **nous**: *nous buv**ons*** → en buv**ant**. Aquí, **{right}**.", hard: true },
        { t: "swap", from: "^(a|au|quand|par|avec|pour|tout)$", to: "^en$", rule: "gs:ge2.r3", msg: "*Al llegar*, *leyendo* → **en** + *-ant*: en arrivant, en lisant.", hard: true },
        { t: "missing", tok: "^en$", rule: "gs:ge1.r1", msg: "Falta **en**: el gerundio del español lleva **en** en francés → **en** lisant." },
        { t: "pos", tok: "^(me|m'|te|t'|se|s'|lui|y)$", rule: "", msg: "El pronombre va entre **en** y el verbo: en **se** levant, en **le** lisant." },
      ],
      drills: [
        { id: "fv.ge1", t: "type", title: "en + raíz de nous + -ant", how: "Escribe el gérondif: *nous parlons* → en **parlant**.", gen: { kind: "conj", verbs: ["parler", "finir", "manger", "commencer", "boire", "être", "avoir", "savoir", "faire", "prendre", "lire", "voir", "écrire", "dormir"], tense: "ge" }, r: ["gs:ge1.r1", "gs:ge1.r2", "gs:ge1.r3"], n: 10 },
        { id: "fx.ge.1", t: "pick", title: "¿Cuál está bien?", how: "Elige la forma. Es *leyendo, al llegar*… o es *estoy leyendo*.", items: [
          { q: "Elle s'est fait mal ___ au tennis.", o: ["en jouant", "jouer", "en jouer"], a: ["en jouant"], r: ["gs:ge1.r1", "gs:ge2.r1"] },
          { q: "Chut ! Le bébé ___.", o: ["dort", "est dormant", "est en dormant"], a: ["dort"], r: ["gs:ge2.r1"] },
          { q: "___ de la gare, tu verras un grand hôtel.", o: ["En sortant", "Au sortant", "En sortir"], a: ["En sortant"], r: ["gs:ge2.r3"] },
          { q: "On apprend beaucoup ___ des erreurs.", o: ["en faisant", "en fairant", "en faire"], a: ["en faisant"], r: ["gs:ge2.r2", "gs:ge1.r1"] },
          { q: "Je ne peux pas parler, je suis ___ conduire.", o: ["en train de", "en", "à"], a: ["en train de"], r: ["gs:ge2.r1"] },
          { q: "Il a perdu dix kilos ___ moins de sucre.", o: ["en mangeant", "en mangant", "mangeant de"], a: ["en mangeant"], r: ["gs:ge1.r2", "gs:ge2.r2"] },
          { q: "Même ___ riche, il fait attention à ses dépenses.", o: ["en étant", "en être", "en soyant"], a: ["en étant"], r: ["gs:ge1.r3"] },
          { q: "Tu es parti ___ que j'étais malade ?", o: ["en sachant", "en savant", "en savoir"], a: ["en sachant"], r: ["gs:ge1.r3"] },
        ] },
        // ── 9.48: the form in a sentence ──
        { id: "f9.48", ex: "9.48", t: "type", title: "Escribe el gérondif", how: "Escribe el verbo del paréntesis con **en** (las dos palabras).", items: [
          { q: "Je prends mon petit-déjeuner ___ la radio. (écouter)", a: ["en écoutant"], r: ["gs:ge2.r1", "gs:ge1.r1"], vf: [["écouter", "ge", "je"]] },
          { q: "Il s'est coupé le doigt ___ les légumes. (préparer)", a: ["en préparant"], r: ["gs:ge2.r1", "gs:ge1.r1"], vf: [["préparer", "ge", "il"]] },
          { q: "Elle est devenue célèbre ___ des livres pour enfants. (écrire)", a: ["en écrivant"], r: ["gs:ge2.r2", "gs:ge1.r1"], vf: [["écrire", "ge", "il"]] },
          { q: "___ mon sac, j'ai trouvé une vieille photo. (ouvrir)", a: ["En ouvrant"], r: ["gs:ge2.r3"], vf: [["ouvrir", "ge", "je"]] },
          { q: "On fait des économies ___ à la maison. (manger)", a: ["en mangeant"], r: ["gs:ge1.r2", "gs:ge2.r2"], vf: [["manger", "ge", "il"]] },
          { q: "Tu vas te rendre malade ___ autant de café ! (boire)", a: ["en buvant"], r: ["gs:ge2.r2", "gs:ge1.r1"], vf: [["boire", "ge", "tu"]] },
          { q: "On ne se fait pas d'amis ___ toujours en retard. (être)", a: ["en étant"], r: ["gs:ge1.r3"], vf: [["être", "ge", "il"]] },
          { q: "Vous gagnerez du temps ___ par les questions faciles. (commencer)", a: ["en commençant"], r: ["gs:ge1.r2", "gs:ge2.r2"], vf: [["commencer", "ge", "vous"]] },
          { q: "___ la nouvelle, elle a pleuré de joie. (apprendre)", a: ["En apprenant"], r: ["gs:ge2.r3"], vf: [["apprendre", "ge", "il"]] },
          { q: "Il a accepté ce travail ___ bien que c'était difficile. (savoir)", a: ["en sachant"], r: ["gs:ge1.r3"], vf: [["savoir", "ge", "il"]] },
        ] },
        // ── 9.49: two actions → one sentence ──
        { id: "f9.49", ex: "9.49", t: "transform", title: "Dos cosas, una oración", how: "Lo marcado pasa a **en** + *-ant*. El orden no cambia.", place: false, d: ["à", "suis"], items: [
          { q: "Je cuisine et je chante.", hl: "et je chante", a: ["Je cuisine en chantant."], also: ["Je chante en cuisinant.", "Je cuisine tout en chantant."], r: ["gs:ge2.r1", "gs:ge1.r1"], vf: [["chanter", "ge", "je"]] },
          { q: "Quand elle est entrée, elle a souri.", hl: "Quand elle est entrée", a: ["En entrant, elle a souri."], also: ["Elle a souri en entrant."], r: ["gs:ge2.r3"], vf: [["entrer", "ge", "il"]] },
          { q: "Il gagne sa vie : il répare des vélos.", hl: "il répare des vélos", a: ["Il gagne sa vie en réparant des vélos."], r: ["gs:ge2.r2"], vf: [["réparer", "ge", "il"]] },
          { q: "Nous parlons et nous mangeons.", hl: "et nous mangeons", a: ["Nous parlons en mangeant."], also: ["Nous mangeons en parlant."], r: ["gs:ge1.r2", "gs:ge2.r1"], vf: [["manger", "ge", "nous"]] },
          { q: "Quand j'ai vu la facture, j'ai eu peur.", hl: "Quand j'ai vu la facture", a: ["En voyant la facture, j'ai eu peur."], r: ["gs:ge2.r3"], vf: [["voir", "ge", "je"]] },
          { q: "Elle a appris l'espagnol : elle a regardé des séries.", hl: "elle a regardé des séries", a: ["Elle a appris l'espagnol en regardant des séries."], r: ["gs:ge2.r2"], vf: [["regarder", "ge", "il"]] },
          { q: "Ils sont tombés pendant qu'ils couraient.", hl: "pendant qu'ils couraient", a: ["Ils sont tombés en courant."], r: ["gs:ge2.r1"], vf: [["courir", "ge", "ils"]] },
          { q: "Je me repose et je lis un roman.", hl: "et je lis", a: ["Je me repose en lisant un roman."], r: ["gs:ge2.r1"], vf: [["lire", "ge", "je"]] },
          { q: "Quand tu pars, éteins la lumière.", hl: "Quand tu pars", a: ["En partant, éteins la lumière."], also: ["Éteins la lumière en partant."], r: ["gs:ge2.r3"], vf: [["partir", "ge", "tu"]] },
        ] },
        // ── the participe présent, as writing has it ──
        { id: "fx.ge.2", t: "transform", title: "En los letreros y las cartas: ayant, voulant…", how: "Al escribir, *que tienen un boleto* puede ser **ayant** un billet, sin *en*. Cambia lo marcado así.", place: false, d: ["en", "qui"], items: [
          { q: "Les personnes qui ont un billet peuvent entrer.", hl: "qui ont", a: ["Les personnes ayant un billet peuvent entrer."], r: ["gs:ge1.r3"], vf: [["avoir", "ge", "ils"]] },
          { q: "Les voyageurs qui vont à Lille changent ici.", hl: "qui vont", a: ["Les voyageurs allant à Lille changent ici."], r: ["gs:ge1.r1"], vf: [["aller", "ge", "ils"]] },
          { q: "Nous cherchons une personne qui parle espagnol.", hl: "qui parle", a: ["Nous cherchons une personne parlant espagnol."], r: ["gs:ge1.r1"], vf: [["parler", "ge", "il"]] },
          { q: "Les clients qui paient par carte passent à la caisse trois.", hl: "qui paient", a: ["Les clients payant par carte passent à la caisse trois."], r: ["gs:ge1.r1"], vf: [["payer", "ge", "ils"]] },
          { q: "Les clients qui attendent un colis doivent appeler ce numéro.", hl: "qui attendent", a: ["Les clients attendant un colis doivent appeler ce numéro."], r: ["gs:ge1.r1"], vf: [["attendre", "ge", "ils"]] },
          { q: "C'est un document qui contient des informations importantes.", hl: "qui contient", a: ["C'est un document contenant des informations importantes."], r: ["gs:ge1.r1"], vf: [["contenir", "ge", "il"]] },
          { q: "On demande un cuisinier qui sait faire le pain.", hl: "qui sait", a: ["On demande un cuisinier sachant faire le pain."], r: ["gs:ge1.r3"], vf: [["savoir", "ge", "il"]] },
          { q: "Les trains qui viennent de Paris sont en retard.", hl: "qui viennent", a: ["Les trains venant de Paris sont en retard."], r: ["gs:ge1.r1"], vf: [["venir", "ge", "ils"]] },
        ] },
        { id: "fx.ge.3", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: el gerundio no está bien, o ahí no va.", place: false, fix: true, items: [
          { q: "Il travaille écoutant de la musique.", a: ["Il travaille en écoutant de la musique."], r: ["gs:ge1.r1"], vf: [["écouter", "ge", "il"]] },
          { q: "Je suis mangeant.", a: ["Je suis en train de manger.", "Je mange."], r: ["gs:ge2.r1"] },
          { q: "Au arrivant, j'ai vu Paul.", a: ["En arrivant, j'ai vu Paul."], r: ["gs:ge2.r3"], vf: [["arriver", "ge", "je"]] },
          { q: "Elle a maigri en boivant de l'eau.", a: ["Elle a maigri en buvant de l'eau."], r: ["gs:ge1.r1"], vf: [["boire", "ge", "il"]] },
          { q: "J'ai compris en lire la lettre.", a: ["J'ai compris en lisant la lettre."], r: ["gs:ge1.r1"], vf: [["lire", "ge", "je"]] },
          { q: "En avant peur, on fait des erreurs.", a: ["En ayant peur, on fait des erreurs."], r: ["gs:ge1.r3"], vf: [["avoir", "ge", "il"]] },
          { q: "En commencant tôt, vous finirez tôt.", a: ["En commençant tôt, vous finirez tôt."], r: ["gs:ge1.r2"], vf: [["commencer", "ge", "vous"]] },
          { q: "Nous sommes en cherchant un appartement.", a: ["Nous sommes en train de chercher un appartement.", "Nous cherchons un appartement."], also: ["On cherche un appartement.", "On est en train de chercher un appartement."], r: ["gs:ge2.r1"] },
        ] },
        // ── production ──
        { id: "fx.ge.4", t: "answer", end: true, title: "¿Cómo? ¿Cuándo?", how: "Contesta con **en** + *-ant* y lo del paréntesis.", items: [
          { q: "Comment tu as appris le français ? (écouter des chansons)", a: ["En écoutant des chansons.", "J'ai appris le français en écoutant des chansons.", "Je l'ai appris en écoutant des chansons.", "J'ai appris en écoutant des chansons."], also: ["En écoutant des chansons françaises.", "J'ai appris le français en écoutant beaucoup de chansons."], r: ["gs:ge2.r2"], vf: [["écouter", "ge", "je"]] },
          { q: "Comment elle s'est cassé la jambe ? (faire du ski)", a: ["En faisant du ski.", "Elle s'est cassé la jambe en faisant du ski.", "Elle se l'est cassée en faisant du ski."], also: ["En skiant.", "Elle s'est cassé la jambe en skiant.", "C'est en faisant du ski."], r: ["gs:ge2.r1"], vf: [["faire", "ge", "il"]] },
          { q: "Quand est-ce que tu as perdu tes clés ? (descendre du bus)", a: ["En descendant du bus.", "J'ai perdu mes clés en descendant du bus.", "Je les ai perdues en descendant du bus."], r: ["gs:ge2.r3"], vf: [["descendre", "ge", "je"]] },
          { q: "Comment on peut faire des économies ? (prendre le vélo)", a: ["En prenant le vélo.", "On peut faire des économies en prenant le vélo.", "On peut en faire en prenant le vélo."], also: ["En prenant son vélo.", "On fait des économies en prenant le vélo."], r: ["gs:ge2.r2"], vf: [["prendre", "ge", "il"]] },
          { q: "Tu fais quoi quand tu cuisines ? (chanter)", a: ["Je chante en cuisinant.", "Je cuisine en chantant.", "En cuisinant, je chante."], also: ["Moi, je cuisine en chantant.", "Je chante tout en cuisinant."], r: ["gs:ge2.r1"] },
          { q: "Comment vous êtes entrés, toi et Tom ? (passer par la fenêtre)", a: ["En passant par la fenêtre.", "Nous sommes entrés en passant par la fenêtre.", "On est entrés en passant par la fenêtre.", "On est entré en passant par la fenêtre."], r: ["gs:ge2.r2"], vf: [["passer", "ge", "nous"]] },
          { q: "Tu peux venir m'aider ? (non / être en train de travailler)", a: ["Non, je suis en train de travailler."], also: ["Non, désolé, je suis en train de travailler.", "Non, je ne peux pas, je suis en train de travailler.", "Désolé, je suis en train de travailler."], r: ["gs:ge2.r1"] },
          { q: "Comment il a eu son accident ? (changer de file — cambiar de carril)", a: ["En changeant de file.", "Il a eu son accident en changeant de file.", "Il l'a eu en changeant de file.", "Il a eu un accident en changeant de file."], also: ["C'est en changeant de file."], r: ["gs:ge1.r2", "gs:ge2.r1"], vf: [["changer", "ge", "il"]] },
        ] },
        // ── 9.50: production — from Spanish ──
        { id: "f9.50", ex: "9.50", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. *Leyendo, al llegar* → **en** + *-ant*. *Estoy leyendo* no.", items: [
          { q: "Aprendí francés viendo películas.", a: ["J'ai appris le français en regardant des films.", "J'ai appris le français en voyant des films."], also: ["Moi, j'ai appris le français en regardant des films.", "C'est en regardant des films que j'ai appris le français."], r: ["gs:ge2.r2"] },
          { q: "Al llegar a casa, encendí la luz.", a: ["En arrivant à la maison, j'ai allumé la lumière.", "En arrivant chez moi, j'ai allumé la lumière.", "En rentrant à la maison, j'ai allumé la lumière.", "En rentrant chez moi, j'ai allumé la lumière.", "J'ai allumé la lumière en arrivant à la maison.", "J'ai allumé la lumière en arrivant chez moi.", "J'ai allumé la lumière en rentrant à la maison.", "J'ai allumé la lumière en rentrant chez moi."], also: ["En entrant chez moi, j'ai allumé la lumière."], r: ["gs:ge2.r3"], diag: [{ t: "swap", from: "^quand$", to: "^en$", rule: "gs:ge2.r3", msg: "*Quand je suis arrivé* también es francés. Aquí se practica lo corto, *al llegar* → **en** + *-ant*.", hard: true }] },
          { q: "Estoy comiendo.", a: ["Je suis en train de manger.", "Je mange."], also: ["Je suis en train de déjeuner.", "Je suis en train de dîner."], r: ["gs:ge2.r1"] },
          { q: "Se fue llorando. (ella)", a: ["Elle est partie en pleurant."], also: ["Elle s'en est allée en pleurant.", "Elle est repartie en pleurant."], r: ["gs:ge2.r1", "gs:ge1.r1"], vf: [["pleurer", "ge", "il"]] },
          { q: "No hables comiendo. (tú)", a: ["Ne parle pas en mangeant."], r: ["gs:ge1.r2", "gs:ge2.r1"], vf: [["manger", "ge", "tu"]], diag: [{ t: "swap", from: "^(bouche|pleine)$", to: "^(en|mangeant)$", rule: "gs:ge2.r1", msg: "*La bouche pleine* también se dice. Aquí se practica *comiendo* → **en mangeant**.", hard: true }] },
          { q: "Se gana dinero trabajando.", a: ["On gagne de l'argent en travaillant."], also: ["C'est en travaillant qu'on gagne de l'argent."], r: ["gs:ge2.r2", "gs:ge1.r1"], vf: [["travailler", "ge", "il"]] },
          { q: "¿Qué estás haciendo?", a: ["Qu'est-ce que tu fais ?", "Qu'est-ce que tu es en train de faire ?", "Tu fais quoi ?", "Tu es en train de faire quoi ?", "Que fais-tu ?", "Qu'est-ce que vous faites ?", "Que faites-vous ?"], also: ["Tu fais quoi, là ?", "Qu'es-tu en train de faire ?", "Qu'est-ce que tu fais là ?"], r: ["gs:ge2.r1"] },
          { q: "Al salir, cierra la puerta. (tú)", a: ["En sortant, ferme la porte.", "En partant, ferme la porte.", "Ferme la porte en sortant.", "Ferme la porte en partant."], r: ["gs:ge2.r3"] },
          { q: "Sabiendo la verdad, no puedo callarme.", a: ["En sachant la vérité, je ne peux pas me taire.", "Sachant la vérité, je ne peux pas me taire."], also: ["Je ne peux pas me taire en sachant la vérité.", "Connaissant la vérité, je ne peux pas me taire."], r: ["gs:ge1.r3"], vf: [["savoir", "ge", "je"]] },
        ] },
        { id: "fx.ge.5", t: "compose", end: true, title: "Constrúyela tú", how: "El segundo verbo va con **en** + *-ant*. El primero, en presente.", items: [
          { w: ["il", "travailler", "écouter", "de la musique"], a: ["Il travaille en écoutant de la musique."], r: ["gs:ge2.r1"], vf: [["écouter", "ge", "il"]] },
          { w: ["on", "apprendre", "faire", "des erreurs"], a: ["On apprend en faisant des erreurs."], r: ["gs:ge2.r2", "gs:ge1.r1"], vf: [["faire", "ge", "il"]] },
          { w: ["elle", "téléphoner", "conduire"], a: ["Elle téléphone en conduisant."], r: ["gs:ge2.r1"], vf: [["conduire", "ge", "elle"]] },
          { w: ["nous", "perdre", "du temps", "chercher", "les clés"], a: ["Nous perdons du temps en cherchant les clés."], r: ["gs:ge2.r2"], vf: [["chercher", "ge", "nous"]] },
          { w: ["je", "prendre", "un café", "arriver", "au bureau"], a: ["Je prends un café en arrivant au bureau."], r: ["gs:ge2.r3"], vf: [["arriver", "ge", "je"]] },
          { w: ["les enfants", "faire", "du bruit", "manger"], a: ["Les enfants font du bruit en mangeant."], r: ["gs:ge1.r2", "gs:ge2.r1"], vf: [["manger", "ge", "ils"]] },
          { w: ["tu", "maigrir", "faire", "du sport"], a: ["Tu maigris en faisant du sport."], r: ["gs:ge2.r2"], vf: [["faire", "ge", "tu"]] },
          { w: ["il", "réussir", "avoir", "de la patience"], a: ["Il réussit en ayant de la patience."], r: ["gs:ge1.r3"], vf: [["avoir", "ge", "il"]] },
        ] },
        // ── 9.51: production — write your own ──
        { id: "f9.51", ex: "9.51", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "¿Cómo aprendes mejor un idioma? Da tres maneras.", model: ["J'apprends en lisant, en écoutant la radio et en parlant avec mes collègues."], check: ["en + -ant, tres veces"], r: ["gs:ge2.r2"] },
          { q: "¿Qué haces al levantarte? ¿Y al llegar del trabajo?", model: ["En me levant, je bois un verre d'eau. En rentrant du travail, j'enlève mes chaussures."], check: ["en me + -ant"], r: ["gs:ge2.r3"] },
          { q: "Dos cosas que haces al mismo tiempo.", model: ["Je repasse en regardant des séries et je conduis en chantant."], check: ["en + -ant"], r: ["gs:ge2.r1"] },
          { q: "Un consejo para ahorrar dinero.", model: ["On peut dépenser moins en mangeant à la maison et en achetant au marché."], check: ["en mangeant, con e"], r: ["gs:ge1.r2"] },
          { q: "Un pequeño accidente: ¿cómo pasó?", model: ["Je suis tombé en descendant l'escalier parce que je regardais mon téléphone."], check: ["en + -ant"], r: ["gs:ge2.r1"] },
          { q: "¿Qué estás haciendo ahora? ¿Y los demás en tu casa?", model: ["Je suis en train d'écrire, mon fils joue et ma femme est en train de lire."], check: ["être en train de + infinitivo"], r: ["gs:ge2.r1"] },
          { q: "Un anuncio: buscas compañero de departamento. Usa **ayant** o **parlant**.", model: ["Je cherche une personne aimant les animaux et ayant un travail stable."], check: ["participio en -ant, sin en"], r: ["gs:ge1.r3"] },
          { q: "¿Cómo se puede cuidar el planeta?", model: ["On peut aider la planète en prenant moins l'avion et en éteignant la lumière."], check: ["en + -ant"], r: ["gs:ge2.r2"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.48": "f9.48", "9.49": "f9.49", "9.50": "f9.50", "9.51": "f9.51" });
