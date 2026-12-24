// ── COURSE PACK (FRANÇAIS) · Stage 2 · quelqu'un, quelque chose, n'importe qui, d'autres ──
// The small words for what isn't named. For a Spanish speaker: *algo bueno*
// takes de (quelque chose DE bon), *cualquiera* is n'importe qui / quoi / où —
// four words, not one — and *otro* always takes something before it (un autre,
// d'autres). quelqu'un and rien themselves are s1.neg2's.
// The inventory's 2.34–2.38.
cxPack({
  id: "fr-s2-indef",
  sections: {
    "s2.indef": {
      rules: {
        "idf.qq": "quelqu'un, quelque chose, quelque part",
        "idf.de": "quelque chose de bon, rien d'intéressant",
        "idf.nimp": "n'importe qui, quoi, où, quand",
        "idf.autre": "un autre, d'autres, autre chose, quelqu'un d'autre",
      },
      sheets: [
        { id: "cxf.idf1", title: "Quelque chose de bon, n'importe qui", qn: 3,
          struct: [["quelque chose", "obj"], ["de", "aux"], ["bon", "mid"], ["·", "mid"], ["n'importe", "aux"], ["qui", "who"]],
          why: "Para lo que no tiene nombre: *alguien, algo, cualquiera, otro*. Dos sorpresas: entre *algo* y el adjetivo va **de** (*algo bueno* → quelque chose **de** bon), y *cualquiera* se dice con **n'importe** + qui, quoi, où, quand.",
          rid: ["idf.qq", "idf.de", "idf.nimp", "idf.autre"],
          rules: [
            "**quelqu'un** (*alguien*), **quelque chose** (*algo*), **quelque part** (*en algún lado*): **Quelqu'un** a téléphoné · Je l'ai vu **quelque part**.",
            "Con un adjetivo → **de** + masculino, siempre: **quelque chose de** bon · **rien d'**intéressant · **quelqu'un de** sympa · **personne de** connu.",
            "*Cualquiera* → **n'importe** + **qui** (persona), **quoi** (cosa), **où** (lugar), **quand** (momento): **N'importe qui** peut le faire · Viens **n'importe quand**.",
            "*Otro* → **un autre, une autre**; *otros* → **d'autres**; *otra cosa* → **autre chose**; *otra persona* → **quelqu'un d'autre**: Tu en veux **un autre** ?",
          ],
          table: { head: ["Español", "Francés"], rows: [
            ["**algo** bueno", "**quelque chose de** bon"],
            ["**nada** nuevo", "**rien de** nouveau"],
            ["**cualquiera** lo sabe", "**n'importe qui** le sait"],
            ["come **cualquier cosa**", "il mange **n'importe quoi**"],
            ["**otros** libros", "**d'autres** livres"],
            ["**otra cosa**", "**autre chose**"],
          ] },
          ex: [
            ["Tu veux boire **quelque chose de** chaud ?", "¿Quieres tomar algo caliente?"],
            ["On peut s'asseoir **n'importe où**.", "Podemos sentarnos donde sea."],
            ["Il y a **d'autres** solutions.", "Hay otras soluciones."],
          ],
          trap: "*Algo interesante* → ~~quelque chose intéressant~~ → quelque chose **d'**intéressant. Y ojo: *Tu dis **n'importe quoi** !* casi siempre es *¡dices puras tonterías!*",
          quiz: [
            { at: "r1", k: "pick", q: "Perdí mis lentes en algún lado.", o: ["J'ai perdu mes lunettes quelque part.", "J'ai perdu mes lunettes en quelque part.", "J'ai perdu mes lunettes quelque lieu."], a: 0, why: "**quelque part**, sin preposición." },
            { at: "r1", k: "type", cx: true, q: "Il y a ___ à la porte. (alguien)", a: ["quelqu'un"], r: ["idf.qq"], why: "*Alguien* → **quelqu'un**." },
            { at: "r2", k: "order", q: "Arma: Quiero algo dulce.", a: ["Je veux", "quelque chose", "de", "sucré"], why: "quelque chose **de** + adjetivo." },
            { at: "r2", k: "type", cx: true, q: "Je n'ai rien ___ prévu ce soir.", a: ["de"], r: ["idf.de"], why: "rien **de** + adjetivo o participio." },
            { at: "r3", k: "pick", q: "Cualquiera puede aprender.", o: ["N'importe qui peut apprendre.", "N'importe quoi peut apprendre.", "Quelconque peut apprendre."], a: 0, why: "Una persona: n'importe **qui**." },
            { at: "r3", k: "type", cx: true, q: "Tu peux m'appeler n'importe ___, même la nuit.", a: ["quand"], r: ["idf.nimp"], why: "Un momento: n'importe **quand**." },
            { at: "r4", k: "pick", q: "¿Hay otras preguntas?", o: ["Il y a d'autres questions ?", "Il y a autres questions ?", "Il y a otres questions ?"], a: 0, why: "*Otros, otras* → **d'autres**." },
            { at: "table", k: "pick", q: "otra cosa", o: ["autre chose", "une autre quelque chose", "d'autre chose"], a: 0, why: "**autre chose**, sin artículo." },
            { at: "trap", k: "pick", q: "«Il raconte n'importe quoi.»", o: ["Dice puras tonterías.", "Lo cuenta todo.", "No le importa nada."], a: 0, why: "**n'importe quoi** = cualquier cosa, tonterías." },
          ] },
      ],
      diag: [
        { t: "missing", tok: "^(de|d')$", rule: "", msg: "Falta **de** (**d'** ante vocal), como en *quelque chose **de** bon, rien **de** nouveau, **d'**autres*." },
        { t: "swap", from: "^(alguien|algun|alguno|quelques|quelque|quiconque|un)$", to: "^quelqu'$", rule: "idf.qq", msg: "*Alguien* es **quelqu'un**.", hard: true },
        { t: "swap", from: "^(quelqu'|quelques|une|algo|quel|quelle|certaine)$", to: "^quelque$", rule: "idf.qq", msg: "*Algo* es **quelque chose**; *en algún lado*, **quelque part**.", hard: true },
        { t: "swap", from: "^(lieu|endroit|cote|place|lado)$", to: "^part$", rule: "idf.qq", msg: "*En algún lado* es **quelque part**.", hard: true },
        { t: "swap", from: "^(qui|quoi|ou|quand|que|quel|quelle|lequel|comment)$", to: "^(qui|quoi|ou|quand)$", rule: "idf.nimp", msg: "**n'importe** + *qui* (persona), *quoi* (cosa), *où* (lugar), *quand* (momento). Aquí: **{right}**.", hard: true },
        { t: "swap", from: "^(quelconque|cualquiera|chaque|tout|toute)$", to: "^(n'|importe)$", rule: "idf.nimp", msg: "*Cualquiera* es **n'importe qui**.", hard: true },
        { t: "swap", from: "^(des|les|de|un|une)$", to: "^d'$", rule: "", msg: "Aquí va **d'**: *d'autres amis, quelqu'un d'autre, rien d'intéressant*.", hard: true },
        { t: "missing", no: "^on$", tok: "^(un|une)$", rule: "idf.autre", msg: "Falta **un** o **une**: **un autre, une autre**, quelqu'**un**." },
        { t: "swap", from: "^(autres|otre|autre)$", to: "^autres?$", rule: "idf.autre", msg: "*Otro* → un **autre**; *otros* → d'**autres**; *otra persona* → quelqu'un d'**autre**.", hard: true },
        { t: "extra", if: "^(part|importe)$", tok: "^(en|a|dans)$", rule: "", msg: "**quelque part** y **n'importe où** van sin preposición." },
        { t: "ending", rule: "idf.de", msg: "Después de **quelque chose de, rien de, quelqu'un de**, el adjetivo va en masculino singular." },
      ],
      drills: [
        { id: "fx.idf.1", t: "pick", title: "¿Alguien, algo o en algún lado?", how: "Elige lo que completa la oración.", items: [
          { q: "___ a laissé un message pour toi.", o: ["Quelqu'un", "Quelque chose", "Quelque part"], a: ["Quelqu'un"], r: ["idf.qq"] },
          { q: "J'ai lu ça ___, mais je ne sais plus où.", o: ["quelque part", "en quelque part", "quelqu'un"], a: ["quelque part"], r: ["idf.qq"] },
          { q: "On a mangé quelque chose ___ délicieux.", o: ["de", "du", "que"], a: ["de"], r: ["idf.de"] },
          { q: "Ce café est froid. Je peux en avoir ___ ?", o: ["un autre", "autre", "d'autre"], a: ["un autre"], r: ["idf.autre"] },
          { q: "Tu veux ___ avec ton café ?", o: ["quelque chose", "quelqu'un", "quelque part"], a: ["quelque chose"], r: ["idf.qq"] },
          { q: "Il n'y a rien ___ intéressant à la télé.", o: ["d'", "de l'", "un"], a: ["d'"], r: ["idf.de"] },
          { q: "Paul est occupé. Demande à quelqu'un ___.", o: ["d'autre", "autre", "un autre"], a: ["d'autre"], r: ["idf.autre"] },
          { q: "C'est quelqu'un de très ___.", o: ["gentil", "gentille", "gentils"], a: ["gentil"], r: ["idf.de"] },
        ] },
        { id: "fx.idf.2", t: "pick", title: "¿Persona, cosa, lugar o momento?", how: "Elige lo que va con **n'importe**.", items: [
          { q: "Ne donne pas ton code à n'importe ___ !", o: ["qui", "où", "quand"], a: ["qui"], r: ["idf.nimp"] },
          { q: "Mon chien mange n'importe ___, même du papier.", o: ["quoi", "qui", "quand"], a: ["quoi"], r: ["idf.nimp"] },
          { q: "Avec ce travail, je peux vivre n'importe ___ dans le monde.", o: ["où", "qui", "quoi"], a: ["où"], r: ["idf.nimp"] },
          { q: "Passe à la maison n'importe ___ : je ne sors pas aujourd'hui.", o: ["quand", "qui", "quoi"], a: ["quand"], r: ["idf.nimp"] },
          { q: "C'est très facile, ___ peut le faire.", o: ["n'importe qui", "n'importe où", "n'importe quand"], a: ["n'importe qui"], r: ["idf.nimp"] },
          { q: "Arrête, tu dis ___ !", o: ["n'importe quoi", "n'importe qui", "n'importe où"], a: ["n'importe quoi"], r: ["idf.nimp"] },
          { q: "Il s'endort ___ : dans le bus, au cinéma, au bureau.", o: ["n'importe où", "n'importe qui", "n'importe quoi"], a: ["n'importe où"], r: ["idf.nimp"] },
          { q: "La pharmacie est ouverte jour et nuit : on peut y aller ___.", o: ["n'importe quand", "n'importe qui", "n'importe quoi"], a: ["n'importe quand"], r: ["idf.nimp"] },
        ] },
        // ── 2.34 ──
        { id: "f2.34", ex: "2.34", t: "type", title: "Completa", how: "Escribe lo que falta. El español del paréntesis te dice qué.", items: [
          { q: "Est-ce que ___ parle espagnol ici ? (alguien)", a: ["quelqu'un"], r: ["idf.qq"] },
          { q: "Je cherche quelque chose ___ moins cher.", a: ["de"], r: ["idf.de"] },
          { q: "___ peut gagner à ce jeu. (cualquiera)", a: ["N'importe qui"], r: ["idf.nimp"] },
          { q: "J'ai déjà vu cet homme ___. (en algún lado)", a: ["quelque part"], r: ["idf.qq"] },
          { q: "Nous avons ___ projets pour cet été. (otros)", a: ["d'autres"], r: ["idf.autre"] },
          { q: "Il n'a rien dit ___ nouveau.", a: ["de"], r: ["idf.de"] },
          { q: "Vous désirez ___ ? — Non, c'est tout. (otra cosa)", a: ["autre chose", "quelque chose d'autre"], r: ["idf.autre"] },
          { q: "Mets ta valise ___ : il y a de la place partout. (donde sea)", a: ["n'importe où"], r: ["idf.nimp"] },
          { q: "Il y a ___ dans ma soupe ! (algo)", a: ["quelque chose"], r: ["idf.qq"] },
          { q: "Ma voisine est quelqu'un ___ très discret.", a: ["de"], r: ["idf.de"] },
        ] },
        // ── 2.35 ──
        { id: "f2.35", ex: "2.35", t: "transform", title: "Dilo sin dar el nombre", how: "Cambia lo marcado por lo del paréntesis. El adjetivo, en masculino.", place: false, d: ["des", "une"], items: [
          { q: "On a mangé une bonne soupe. (quelque chose)", hl: "une bonne soupe", a: ["On a mangé quelque chose de bon."], also: ["On a mangé quelque chose de délicieux.", "Nous avons mangé quelque chose de bon."], r: ["idf.de"] },
          { q: "Tout le monde peut entrer. (n'importe qui)", hl: "Tout le monde", a: ["N'importe qui peut entrer."], r: ["idf.nimp"] },
          { q: "J'ai rencontré une personne intéressante. (quelqu'un)", hl: "une personne intéressante", a: ["J'ai rencontré quelqu'un d'intéressant."], r: ["idf.de"] },
          { q: "Mon passeport est dans un endroit de la maison. (quelque part)", hl: "dans un endroit de", a: ["Mon passeport est quelque part dans la maison.", "Mon passeport est quelque part à la maison."], r: ["idf.qq"] },
          { q: "Je voudrais le même gâteau. (un autre)", hl: "le même", a: ["Je voudrais un autre gâteau."], r: ["idf.autre"] },
          { q: "Il y a une belle maison à vendre. (rien)", hl: "Il y a une belle maison", a: ["Il n'y a rien de beau à vendre."], also: ["Il n'y a rien de joli à vendre."], r: ["idf.de"] },
          { q: "Tu peux venir à toutes les heures. (n'importe quand)", hl: "à toutes les heures", a: ["Tu peux venir n'importe quand."], r: ["idf.nimp"] },
          { q: "Je connais les mêmes restaurants. (d'autres)", hl: "les mêmes", a: ["Je connais d'autres restaurants."], r: ["idf.autre"] },
          { q: "Une dame a téléphoné. (quelqu'un)", hl: "Une dame", a: ["Quelqu'un a téléphoné."], also: ["Quelqu'un a appelé."], r: ["idf.qq"] },
        ] },
        { id: "fx.idf.3", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: falta algo, o la palabra no es esa.", place: false, fix: true, items: [
          { q: "Je veux manger quelque chose bon.", a: ["Je veux manger quelque chose de bon."], r: ["idf.de"] },
          { q: "Il n'y a rien intéressant ici.", a: ["Il n'y a rien d'intéressant ici."], r: ["idf.de"] },
          { q: "Je voudrais autre café, s'il vous plaît.", a: ["Je voudrais un autre café, s'il vous plaît."], r: ["idf.autre"] },
          { q: "N'importe quoi peut apprendre à nager : enfants, adultes…", a: ["N'importe qui peut apprendre à nager : enfants, adultes…"], r: ["idf.nimp"] },
          { q: "J'ai laissé mon sac en quelque part.", a: ["J'ai laissé mon sac quelque part."], r: ["idf.qq"] },
          { q: "Nous avons autres amis à Paris.", a: ["Nous avons d'autres amis à Paris."], r: ["idf.autre"] },
          { q: "C'est quelqu'un d'importante.", a: ["C'est quelqu'un d'important."], r: ["idf.de"] },
          { q: "Quelque un t'attend dehors.", a: ["Quelqu'un t'attend dehors."], r: ["idf.qq"] },
        ] },
        // ── 2.36: production — answer ──
        { id: "f2.36", ex: "2.36", t: "answer", end: true, title: "Contesta", how: "Contesta con una oración completa y lo del paréntesis.", items: [
          { q: "Qu'est-ce que tu veux boire ? (quelque chose / frais)", a: ["Je veux quelque chose de frais.", "Je voudrais quelque chose de frais.", "J'aimerais quelque chose de frais.", "Je veux boire quelque chose de frais.", "Je voudrais boire quelque chose de frais.", "J'aimerais boire quelque chose de frais.", "Quelque chose de frais."], also: ["Je prendrais bien quelque chose de frais.", "Je boirais bien quelque chose de frais.", "Quelque chose de bien frais.", "Je vais prendre quelque chose de frais.", "J'ai envie de quelque chose de frais.", "Quelque chose de frais, s'il te plaît."], r: ["idf.de"] },
          { q: "Où est-ce qu'on peut se garer ? (n'importe où)", a: ["N'importe où.", "On peut se garer n'importe où.", "Vous pouvez vous garer n'importe où.", "Tu peux te garer n'importe où."], also: ["Nous pouvons nous garer n'importe où.", "Gare-toi n'importe où.", "Garez-vous n'importe où.", "N'importe où dans la rue."], r: ["idf.nimp"] },
          { q: "Qui a cassé la fenêtre ? (quelqu'un / autre)", a: ["Quelqu'un d'autre.", "Quelqu'un d'autre a cassé la fenêtre.", "Quelqu'un d'autre l'a cassée.", "C'est quelqu'un d'autre.", "C'est quelqu'un d'autre qui a cassé la fenêtre.", "C'est quelqu'un d'autre qui l'a cassée."], also: ["Ce n'est pas moi, c'est quelqu'un d'autre.", "C'était quelqu'un d'autre.", "Pas moi, quelqu'un d'autre."], r: ["idf.autre"] },
          { q: "Tu as acheté quelque chose au marché ? (non / rien / intéressant)", a: ["Non, je n'ai rien acheté d'intéressant.", "Non, je n'ai rien trouvé d'intéressant.", "Non, je n'ai rien vu d'intéressant.", "Non, rien d'intéressant.", "Non, il n'y avait rien d'intéressant."], also: ["Non, il n'y avait rien d'intéressant au marché."], r: ["idf.de"] },
          { q: "Quand est-ce que je peux t'appeler ? (n'importe quand)", a: ["N'importe quand.", "Tu peux m'appeler n'importe quand.", "Appelle-moi n'importe quand.", "Vous pouvez m'appeler n'importe quand."], also: ["Tu peux appeler n'importe quand.", "Quand tu veux, n'importe quand."], r: ["idf.nimp"] },
          { q: "Il est comment, ton nouveau chef ? (quelqu'un / calme)", a: ["C'est quelqu'un de calme.", "Mon nouveau chef est quelqu'un de calme."], also: ["C'est quelqu'un de très calme.", "Mon chef, c'est quelqu'un de calme.", "C'est quelqu'un d'assez calme."], r: ["idf.de"] },
          { q: "Il n'y a que cette chambre ? (non / d'autres chambres)", a: ["Non, il y a d'autres chambres.", "Non, nous avons d'autres chambres.", "Non, on a d'autres chambres.", "Non, vous avez d'autres chambres.", "Non, il y en a d'autres.", "Non, nous en avons d'autres."], also: ["Non, il y a aussi d'autres chambres.", "Non, il y a d'autres chambres libres.", "Non, on en a d'autres.", "Non, il reste d'autres chambres."], r: ["idf.autre"] },
          { q: "Où est ton parapluie ? (quelque part / dans la voiture)", a: ["Quelque part dans la voiture.", "Il est quelque part dans la voiture.", "Mon parapluie est quelque part dans la voiture."], also: ["Il doit être quelque part dans la voiture.", "Il est dans la voiture, quelque part.", "Dans la voiture, quelque part.", "Je l'ai laissé quelque part dans la voiture."], r: ["idf.qq"] },
        ] },
        // ── 2.37: production — from Spanish ──
        { id: "f2.37", ex: "2.37", t: "translate", end: true, title: "Dilo en francés", how: "Traduce.", items: [
          { q: "Quiero comer algo bueno.", a: ["Je veux manger quelque chose de bon.", "Je voudrais manger quelque chose de bon.", "J'ai envie de quelque chose de bon.", "J'ai envie de manger quelque chose de bon.", "J'aimerais manger quelque chose de bon."], also: ["Je veux manger quelque chose de très bon.", "Je veux manger quelque chose de délicieux.", "J'ai envie de manger un truc bon."], r: ["idf.de"] },
          { q: "Alguien tocó a la puerta.", a: ["Quelqu'un a frappé à la porte.", "Quelqu'un a sonné à la porte.", "Quelqu'un a toqué à la porte.", "Quelqu'un a frappé."], also: ["On a frappé à la porte.", "Quelqu'un a tapé à la porte.", "Il y a quelqu'un qui a frappé à la porte."], r: ["idf.qq"] },
          { q: "Cualquiera puede hacerlo.", a: ["N'importe qui peut le faire.", "N'importe qui peut faire ça."], also: ["Ça, n'importe qui peut le faire.", "N'importe qui est capable de le faire.", "N'importe qui peut y arriver."], r: ["idf.nimp"] },
          { q: "¿Quieres otro café? (tú)", a: ["Tu veux un autre café ?", "Tu veux encore un café ?", "Tu voudrais un autre café ?"], also: ["Un autre café ?", "Tu veux un autre café, toi ?", "Tu reprends un café ?", "Encore un café ?"], r: ["idf.autre"] },
          { q: "No hay nada nuevo.", a: ["Il n'y a rien de nouveau.", "Il n'y a rien de neuf.", "Rien de nouveau.", "Rien de neuf."], also: ["Y a rien de nouveau.", "Y a rien de neuf."], r: ["idf.de"] },
          { q: "Podemos comer donde sea.", a: ["On peut manger n'importe où.", "Nous pouvons manger n'importe où."], also: ["On peut déjeuner n'importe où.", "Nous, on peut manger n'importe où."], r: ["idf.nimp"] },
          { q: "Hablemos de otra cosa.", a: ["Parlons d'autre chose.", "On parle d'autre chose", "On parle d'autre chose ?", "Si on parlait d'autre chose", "Si on parlait d'autre chose ?", "On va parler d'autre chose.", "Changeons de sujet."], also: ["Et si on parlait d'autre chose ?", "Parlons plutôt d'autre chose.", "Allez, parlons d'autre chose.", "Parlons de quelque chose d'autre."], r: ["idf.autre"] },
          { q: "La conozco de algún lado. (a ella)", a: ["Je la connais de quelque part.", "Je l'ai déjà vue quelque part."], also: ["Je l'ai vue quelque part.", "Elle, je la connais de quelque part."], r: ["idf.qq"] },
          { q: "¡Dices puras tonterías! (tú)", a: ["Tu dis n'importe quoi !", "Tu dis vraiment n'importe quoi !", "Tu racontes n'importe quoi !"], also: ["Toi, tu dis n'importe quoi !", "T'es en train de dire n'importe quoi !", "Tu ne dis que des bêtises !"], r: ["idf.nimp"] },
        ] },
        // ── 2.38: production — write your own ──
        { id: "f2.38", ex: "2.38", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "¿Qué se te antoja comer o tomar ahora?", model: ["J'ai envie de quelque chose de sucré, et de quelque chose de chaud à boire."], check: ["quelque chose de + adjetivo"], r: ["idf.de"] },
          { q: "Describe a un amigo con **quelqu'un de**.", model: ["Diego, c'est quelqu'un de généreux et de très drôle."], check: ["quelqu'un de + masculino"], r: ["idf.de"] },
          { q: "¿Qué puede hacer cualquiera, según tú?", model: ["N'importe qui peut apprendre à cuisiner. Il faut juste un peu de patience."], check: ["n'importe qui + verbo en singular"], r: ["idf.nimp"] },
          { q: "Oyes un ruido en la noche. ¿Qué pasa?", model: ["Il y a quelqu'un dans le jardin ! Non… c'est quelque chose de petit. C'est un chat."], check: ["quelqu'un, quelque chose"], r: ["idf.qq"] },
          { q: "Un hotel te da un cuarto malo. Pide otro.", model: ["Cette chambre est trop bruyante. Est-ce que vous en avez une autre ? Ou bien d'autres chambres au dernier étage ?"], check: ["une autre, d'autres"], r: ["idf.autre"] },
          { q: "¿Dónde dejaste algo que no encuentras?", model: ["Mon chargeur est quelque part dans la maison, mais je ne sais pas où."], check: ["quelque part, sin en"], r: ["idf.qq"] },
          { q: "Un fin de semana aburrido: ¿qué pasó?", model: ["Rien de spécial. Je n'ai vu personne et je n'ai rien fait d'intéressant."], check: ["rien de / rien d'"], r: ["idf.de"] },
          { q: "Tu trabajo ideal: ¿dónde y cuándo trabajarías?", model: ["Je pourrais travailler n'importe où et n'importe quand, avec un ordinateur et un bon café."], check: ["n'importe où, n'importe quand"], r: ["idf.nimp"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "2.34": "f2.34", "2.35": "f2.35", "2.36": "f2.36", "2.37": "f2.37", "2.38": "f2.38" });
