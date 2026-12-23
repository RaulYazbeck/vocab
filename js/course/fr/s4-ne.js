// ── COURSE PACK (FRANÇAIS) · After B1 (bonus) · El ne de los libros ──
// *J'ai peur qu'il ne soit malade* does NOT say *no*: a formal *ne* that adds
// nothing, after avoir peur que, avant que, à moins que and in plus… que je ne
// pensais. Spanish has the same ghost (*hasta que no llegue*), and the danger is reading it as a negation. People leave it out
// when they speak, and that's right too. The inventory's 5.19–5.22.
cxPack({
  id: "fr-s4-ne",
  sections: {
    "s4.ne": {
      rules: {
        "nex.expl": "Un ne que no niega: j'ai peur qu'il ne soit malade",
        "nex.trig": "avoir peur que, avant que, à moins que, plus… que",
        "nex.alone": "ne solo que sí niega: je n'ose le dire, il ne cesse de",
        "nex.neg": "Si de verdad es no: j'ai peur qu'il ne vienne pas",
      },
      sheets: [
        { id: "cxf.nex1", title: "J'ai peur qu'il ne soit malade: un ne que no niega", qn: 3,
          struct: [["J'ai peur", "who"], ["qu'", "mid"], ["il", "who"], ["ne", "mid"], ["soit", "verb"], ["malade", "end"]],
          why: "Este **ne** es de adorno: *me temo que **esté** enfermo*. En español tienes uno parecido: *hasta que **no** llegue, no comemos*. Es de textos cuidados; hablando casi nadie lo dice, y **sin él también está bien**.",
          rid: ["nex.expl", "nex.trig", "nex.alone", "nex.neg"],
          rules: [
            "Sin **pas**, este **ne** no niega nada: J'ai peur qu'il **ne** soit malade = J'ai peur qu'il soit malade = *Temo que **esté** enfermo*.",
            "Aparece tras **avoir peur que, craindre que, éviter que, avant que, à moins que** (con subjonctif), y al comparar: C'est **plus** cher **que** je **ne** pensais (*más caro de lo que pensaba*).",
            "Con **oser, cesser de, pouvoir, savoir**, un **ne** solo **sí** niega, sin *pas*, en textos cuidados: Je **n'ose** le dire (*no me atrevo*) · Il **ne cesse** de pleuvoir (*no deja de llover*).",
            "¿Temes que algo **no** pase? Ahí va **ne… pas** completo: J'ai peur qu'il **ne** vienne **pas** (*temo que **no** venga*).",
          ],
          table: { head: ["Francés", "Español"], rows: [
            ["j'ai peur qu'il **ne** vienne", "temo que **venga**"],
            ["j'ai peur qu'il **ne** vienne **pas**", "temo que **no** venga"],
            ["avant qu'il **ne** pleuve", "antes de que **llueva**"],
            ["à moins que tu **ne** sois fatigué", "a menos que **estés** cansado"],
            ["plus tard que je **ne** pensais", "más tarde **de lo que** pensaba"],
            ["je **n'**ose le dire", "**no** me atrevo a decirlo"],
          ] },
          ex: [
            ["Partons avant qu'il **ne** fasse nuit.", "Vámonos antes de que oscurezca."],
            ["On ira à la plage, à moins qu'il **ne** pleuve.", "Iremos a la playa, a menos que llueva."],
            ["Il est plus malin que tu **ne** crois.", "Es más listo de lo que crees."],
          ],
          trap: "Al leer *je crains qu'elle **ne** parte*, no traduzcas *no*: teme que **se vaya**. Y al hablar, no lo pongas a la fuerza: *J'ai peur qu'elle parte* es buen francés.",
          quiz: [
            { at: "r1", k: "pick", q: "J'ai peur qu'il ne soit malade. ¿Qué temo?", o: ["que esté enfermo", "que no esté enfermo", "nada"], a: 0, why: "Sin *pas*, ese **ne** no niega." },
            { at: "r2", k: "pick", q: "Partons avant qu'il ___ trop tard.", o: ["ne soit", "n'est", "ne sera"], a: 0, why: "**avant que** + subjonctif, con el *ne* de adorno." },
            { at: "r2", k: "type", cx: true, q: "C'est plus loin que je ___ pensais. (el ne formal)", a: ["ne"], r: ["nex.trig"], why: "plus… que je **ne** pensais." },
            { at: "r3", k: "pick", q: "Il ne cesse de parler.", o: ["No deja de hablar.", "Deja de hablar.", "No habla."], a: 0, why: "Con *cesser*, el **ne** solo sí niega." },
            { at: "r4", k: "pick", q: "Temo que no venga.", o: ["J'ai peur qu'il ne vienne pas.", "J'ai peur qu'il ne vienne.", "J'ai peur qu'il vient pas."], a: 0, why: "Un *no* de verdad lleva **pas**." },
            { at: "table", k: "pick", q: "avant qu'il ne pleuve", o: ["antes de que llueva", "antes de que no llueva", "hasta que llueva"], a: 0, why: "El **ne** no se traduce." },
            { at: "trap", k: "pick", q: "Je crains qu'elle ne soit déçue.", o: ["Temo que esté decepcionada.", "Temo que no esté decepcionada.", "No temo que esté decepcionada."], a: 0, why: "Teme que **sí** lo esté: sin *pas*, no niega." },
          ] },
      ],
      diag: [
        { t: "swap", from: "^de$", to: "^(que|qu')$", rule: "nex.trig", msg: "*Más… de lo que* → **plus… que**; *antes de que* → **avant que**: sin *de*.", hard: true },
        { t: "extra", tok: "^de$", rule: "nex.trig", msg: "*Antes **de** que* → **avant que**, sin *de*.", hard: true },
        { t: "missing", tok: "^pas$", rule: "nex.neg", msg: "Aquí el *no* es de verdad: **ne… pas** completo. Sin *pas* dice lo contrario.", hard: true },
        { t: "extra", tok: "^pas$", rule: "", msg: "Con **pas** se vuelve un *no* de verdad y cambia el sentido. Aquí va sin *pas*.", hard: true },
        { t: "missing", tok: "^(ne|n')$", rule: "nex.expl", msg: "Así está bien al hablar. Aquí practicas el **ne** de los textos: ponlo antes del verbo.", hard: true },
        { t: "swap", from: "^(est|es|sont|etes|a|as|ont|fait|pleut|part|vient|viens|partira|viendra|sera|peut|partent|arrivera)$", to: "^(soit|sois|soient|soyez|ait|aies|aient|fasse|pleuve|parte|vienne|viennes|puisse|partent|arrive)$", rule: "nex.trig", msg: "Después de *avoir peur que, avant que, à moins que* va el subjonctif: **{right}**.", hard: true },
        { t: "swap", from: "^(?!soi)\\w{3,}(rai|ras|ra|rons|rez|ront)$", to: "^\\w+$", rule: "nex.trig", msg: "Aquí va el subjonctif, no el futuro: **{right}**.", hard: true },
        { t: "swap", from: "^(repond|reponds|dort|dorment|telephone|cierra)$", to: "^(reponde|dorme|dorment)$", rule: "nex.trig", msg: "Aquí va el subjonctif: **{right}**.", hard: true },
        { t: "seq", seq: ["(m'|me|t'|s')", "ose"], rule: "nex.alone", msg: "*Atreverse* → **oser**, sin pronombre: *je n'ose le dire*.", hard: true },
      ],
      drills: [
        { id: "fx.nex.1", t: "pick", title: "¿Niega o no niega?", how: "Elige la oración francesa que dice eso. Ojo con el **pas**.", items: [
          { q: "Temo que el camión venga tarde.", o: ["J'ai peur que le bus ne soit en retard.", "J'ai peur que le bus ne soit pas en retard.", "Je n'ai pas peur que le bus soit en retard."], a: ["J'ai peur que le bus ne soit en retard."], r: ["nex.expl"] },
          { q: "Teme que su hijo no apruebe.", o: ["Il a peur que son fils ne réussisse pas.", "Il a peur que son fils ne réussisse.", "Il n'a pas peur que son fils réussisse."], a: ["Il a peur que son fils ne réussisse pas."], r: ["nex.neg"] },
          { q: "Regresemos antes de que cierren las tiendas.", o: ["Rentrons avant que les magasins ne ferment.", "Rentrons avant que les magasins ne ferment pas.", "Rentrons quand les magasins ne ferment pas."], a: ["Rentrons avant que les magasins ne ferment."], r: ["nex.expl", "nex.trig"] },
          { q: "Trabaja sin parar.", o: ["Elle ne cesse de travailler.", "Elle cesse de travailler.", "Elle a cessé de travailler."], a: ["Elle ne cesse de travailler."], r: ["nex.alone"] },
          { q: "Voy a ir, salvo que quieras estar solo.", o: ["Je viendrai, à moins que tu ne préfères rester seul.", "Je viendrai, à moins que tu ne préfères pas rester seul.", "Je viendrai, parce que tu ne préfères pas rester seul."], a: ["Je viendrai, à moins que tu ne préfères rester seul."], r: ["nex.expl", "nex.trig"] },
          { q: "Es menos rico de lo que dicen.", o: ["Il est moins riche qu'on ne le dit.", "Il est moins riche qu'on ne le dit pas.", "Il n'est pas moins riche qu'on le dit."], a: ["Il est moins riche qu'on ne le dit."], r: ["nex.trig", "nex.expl"] },
          { q: "No me atrevo a pedírselo a usted.", o: ["Je n'ose vous le demander.", "J'ose vous le demander.", "Je n'ai pas osé vous le demander."], a: ["Je n'ose vous le demander."], r: ["nex.alone"] },
          { q: "Temen que cierre la fábrica.", o: ["On craint que l'usine ne ferme.", "On craint que l'usine ne ferme pas.", "On ne craint pas que l'usine ferme."], a: ["On craint que l'usine ne ferme."], r: ["nex.expl"] },
          { q: "Temo que no me creas.", o: ["J'ai peur que tu ne me croies pas.", "J'ai peur que tu ne me croies.", "Je n'ai pas peur que tu me croies."], a: ["J'ai peur que tu ne me croies pas."], r: ["nex.neg"] },
          { q: "Temo que mi carta no llegue.", o: ["J'ai peur que ma lettre n'arrive pas.", "J'ai peur que ma lettre n'arrive.", "J'ai peur quand ma lettre n'arrive pas."], a: ["J'ai peur que ma lettre n'arrive pas."], r: ["nex.neg"] },
        ] },
        // ── 5.19 ──
        { id: "f5.19", ex: "5.19", t: "type", title: "Un ne y su verbo", how: "Texto cuidado: escribe el **ne** (o **n'**) y el verbo del paréntesis.", items: [
          { q: "Je crains qu'il ___ trop tard. (être)", a: ["ne soit"], r: ["nex.expl", "nex.trig"], ne: true, vf: [["être", "sj", "il"]] },
          { q: "Ferme la fenêtre avant qu'il ___ froid. (faire)", a: ["ne fasse"], r: ["nex.trig"], ne: true, vf: [["faire", "sj", "il"]] },
          { q: "Nous mangerons dehors, à moins qu'il ___. (pleuvoir)", a: ["ne pleuve"], r: ["nex.trig"], ne: true, vf: [["pleuvoir", "sj", "il"]] },
          { q: "Ce film est plus long que je ___. (penser, imparfait)", a: ["ne pensais"], r: ["nex.trig"], ne: true, vf: [["penser", "im", "je"]] },
          { q: "J'ai peur que mes parents ___ mon secret. (apprendre)", a: ["n'apprennent"], r: ["nex.expl", "nex.trig"], ne: true, vf: [["apprendre", "sj", "ils"]] },
          { q: "Pour éviter que le chien ___, fermez la porte. (sortir)", a: ["ne sorte"], r: ["nex.trig"], ne: true, vf: [["sortir", "sj", "il"]] },
          { q: "Le bébé ___ de pleurer depuis hier. (cesser)", a: ["ne cesse"], r: ["nex.alone"], ne: true },
          { q: "Elle est moins sévère que vous ___. (croire)", a: ["ne croyez"], r: ["nex.trig"], ne: true },
          { q: "Je ___ lui dire la vérité. (oser)", a: ["n'ose"], r: ["nex.alone"], ne: true },
          { q: "Parlons-lui avant qu'elle ___. (partir)", a: ["ne parte"], r: ["nex.trig", "nex.expl"], ne: true, vf: [["partir", "sj", "elle"]] },
        ] },
        // ── 5.20 ──
        { id: "f5.20", ex: "5.20", t: "transform", title: "Del texto a la conversación", how: "Dilo como al hablar: quita el **ne** de adorno. Si el *no* es de verdad, va con **ne… pas**.", place: false, d: ["pas", "est", "n'"], items: [
          { q: "J'ai peur qu'elle ne soit fâchée.", a: ["J'ai peur qu'elle soit fâchée."], also: ["J'ai peur qu'elle soit en colère."], r: ["nex.expl"], vf: [["être", "sj", "il"]] },
          { q: "Appelle-moi avant que je ne parte.", a: ["Appelle-moi avant que je parte."], also: ["Appelle-moi avant que je m'en aille."], r: ["nex.expl", "nex.trig"], vf: [["partir", "sj", "je"]] },
          { q: "On sortira, à moins que tu ne sois malade.", a: ["On sortira, à moins que tu sois malade."], r: ["nex.trig"], vf: [["être", "sj", "tu"]] },
          { q: "C'est plus facile que je ne croyais.", a: ["C'est plus facile que je croyais."], also: ["C'est plus facile que je le croyais.", "C'est plus facile que ce que je croyais."], r: ["nex.trig"], vf: [["croire", "im", "je"]] },
          { q: "Je n'ose lui parler.", a: ["Je n'ose pas lui parler."], r: ["nex.alone"] },
          { q: "Elle ne cesse de m'appeler.", a: ["Elle n'arrête pas de m'appeler.", "Elle ne cesse pas de m'appeler."], r: ["nex.alone"] },
          { q: "Je ne sais que faire.", a: ["Je ne sais pas quoi faire."], also: ["Je ne sais pas ce que je dois faire.", "Je ne sais pas que faire."], r: ["nex.alone"] },
          { q: "Nous craignons que le vol ne soit annulé.", a: ["Nous avons peur que le vol soit annulé.", "Nous craignons que le vol soit annulé."], also: ["On a peur que le vol soit annulé.", "On craint que le vol soit annulé."], r: ["nex.expl"] },
          { q: "Je ne puis vous répondre.", a: ["Je ne peux pas vous répondre."], also: ["Je ne peux pas te répondre."], r: ["nex.alone"] },
          { q: "Il gagne moins qu'il ne le dit.", a: ["Il gagne moins qu'il le dit.", "Il gagne moins que ce qu'il dit."], also: ["Il gagne moins qu'il dit."], r: ["nex.trig"] },
        ] },
        { id: "fx.nex.2", t: "transform", title: "De la conversación al texto", how: "Escríbelo como en un libro o un correo muy cuidado: añade el **ne** que no niega.", place: false, items: [
          { q: "J'ai peur que tu sois déçu.", a: ["J'ai peur que tu ne sois déçu."], r: ["nex.expl"], ne: true },
          { q: "Il faut partir avant qu'il pleuve.", a: ["Il faut partir avant qu'il ne pleuve."], r: ["nex.trig"], ne: true },
          { q: "Je t'attends ici, à moins que tu aies froid.", a: ["Je t'attends ici, à moins que tu n'aies froid."], r: ["nex.trig"], ne: true },
          { q: "La ville est plus belle que j'imaginais.", a: ["La ville est plus belle que je n'imaginais."], also: ["La ville est plus belle que je ne l'imaginais."], r: ["nex.trig"], ne: true },
          { q: "Ils craignent que la situation devienne grave.", a: ["Ils craignent que la situation ne devienne grave."], r: ["nex.expl", "nex.trig"], ne: true },
          { q: "Rangeons tout avant que les clients arrivent.", a: ["Rangeons tout avant que les clients n'arrivent."], r: ["nex.trig"], ne: true },
          { q: "Elle est plus fatiguée qu'elle le dit.", a: ["Elle est plus fatiguée qu'elle ne le dit."], r: ["nex.trig", "nex.expl"], ne: true },
          { q: "J'ai peur qu'on ait oublié quelqu'un.", a: ["J'ai peur qu'on n'ait oublié quelqu'un."], r: ["nex.expl"], ne: true },
        ] },
        { id: "fx.nex.3", t: "answer", end: true, title: "Temores y condiciones", how: "Contesta con una oración completa y lo del paréntesis. El **ne** de adorno puedes ponerlo o no.", items: [
          { q: "De quoi est-ce que tu as peur ? (temo que mi hijo **esté** enfermo)", a: ["J'ai peur que mon fils ne soit malade.", "J'ai peur que mon fils soit malade."], also: ["J'ai peur que mon enfant soit malade.", "Je crains que mon fils ne soit malade."], r: ["nex.expl", "nex.trig"] },
          { q: "Pourquoi est-ce que tu m'appelles si tôt ? (temo que Paul **no** venga)", a: ["J'ai peur que Paul ne vienne pas."], also: ["Parce que j'ai peur que Paul ne vienne pas.", "Je t'appelle parce que j'ai peur que Paul ne vienne pas.", "J'ai peur qu'il ne vienne pas.", "Je crains que Paul ne vienne pas."], r: ["nex.neg"] },
          { q: "Tu viendras dimanche ? (oui, à moins que / je travaille)", a: ["Oui, à moins que je ne travaille.", "Oui, à moins que je travaille."], also: ["Oui, à moins que je doive travailler.", "Oui, à moins que je ne doive travailler.", "Oui, je viendrai, à moins que je ne travaille.", "Oui, je viendrai, à moins que je travaille.", "Oui, je viendrai dimanche, à moins que je ne travaille.", "Oui, je viens, à moins que je travaille.", "Oui, à moins que j'aie du travail."], r: ["nex.trig"], diag: [{ t: "seq", seq: ["sauf", "si"], rule: "nex.trig", msg: "También se dice. Aquí practicas **à moins que** + subjonctif.", hard: true }] },
          { q: "Quand est-ce qu'on rentre ? (avant que / il fait nuit)", a: ["On rentre avant qu'il ne fasse nuit.", "On rentre avant qu'il fasse nuit."], also: ["Avant qu'il ne fasse nuit.", "Avant qu'il fasse nuit.", "Nous rentrons avant qu'il ne fasse nuit.", "Nous rentrons avant qu'il fasse nuit.", "On rentrera avant qu'il fasse nuit.", "Nous rentrerons avant qu'il ne fasse nuit.", "On va rentrer avant qu'il fasse nuit."], r: ["nex.trig"], diag: [{ t: "seq", seq: ["la", "nuit"], rule: "nex.trig", msg: "Está bien dicho. Aquí practicas **avant que** + subjonctif.", hard: true }] },
          { q: "L'examen était difficile ? (plus difficile que / je pensais)", a: ["Oui, il était plus difficile que je ne pensais.", "Oui, il était plus difficile que je pensais."], also: ["Oui, il était plus difficile que je ne le pensais.", "Oui, il était plus difficile que je le pensais.", "Oui, plus difficile que je ne pensais.", "Oui, plus difficile que je pensais.", "Il était plus difficile que je ne pensais.", "Il était plus difficile que je pensais.", "Oui, l'examen était plus difficile que je ne pensais.", "Oui, c'était plus difficile que je ne pensais.", "Oui, c'était plus difficile que je pensais.", "Oui, il était plus dur que je pensais.", "Oui, plus difficile que ce que je pensais.", "Oui, il était plus difficile que ce que je pensais."], r: ["nex.trig"] },
          { q: "Qu'est-ce qui t'inquiète pour demain ? (temo que los niños **no** duerman)", a: ["J'ai peur que les enfants ne dorment pas."], also: ["J'ai peur que les enfants n'arrivent pas à dormir.", "Je crains que les enfants ne dorment pas.", "J'ai peur que mes enfants ne dorment pas."], r: ["nex.neg"] },
          { q: "Il pleut encore chez vous ? (oui / ne cesse de)", a: ["Oui, il ne cesse de pleuvoir."], also: ["Oui, il ne cesse pas de pleuvoir.", "Oui, il n'arrête pas de pleuvoir.", "Oui, ça ne cesse pas.", "Oui, il ne cesse de pleuvoir chez nous."], r: ["nex.alone"] },
          { q: "Pourquoi est-ce que tu parles si bas ? (temo que el bebé **se despierte**)", a: ["J'ai peur que le bébé ne se réveille.", "J'ai peur que le bébé se réveille."], also: ["Parce que j'ai peur que le bébé se réveille.", "Parce que j'ai peur que le bébé ne se réveille.", "Je crains que le bébé ne se réveille.", "J'ai peur que mon bébé se réveille."], r: ["nex.expl"], diag: [{ t: "missing", tok: "^peur$", rule: "nex.expl", msg: "Aquí practicas **j'ai peur que** + subjonctif.", hard: true }, { t: "seq", seq: ["de", "(que|qu')"], rule: "nex.expl", msg: "*Miedo **de** que* → **peur que**, sin *de*.", hard: true }, { t: "seq", seq: ["peur", "(de|d')"], rule: "nex.expl", msg: "Está bien dicho. Aquí practicas **avoir peur que** + subjonctif.", hard: true }] },
        ] },
        // ── 5.21: production — from Spanish ──
        { id: "f5.21", ex: "5.21", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. ¿El *no* es de verdad? Entonces **ne… pas**. El **ne** de adorno puedes ponerlo o no.", items: [
          { q: "Tengo miedo de que esté enferma.", a: ["J'ai peur qu'elle ne soit malade.", "J'ai peur qu'elle soit malade."], also: ["Je crains qu'elle ne soit malade.", "Je crains qu'elle soit malade.", "J'ai peur qu'elle soit souffrante."], r: ["nex.expl", "nex.trig"] },
          { q: "Tengo miedo de que no me conteste. (él)", a: ["J'ai peur qu'il ne me réponde pas."], also: ["Je crains qu'il ne me réponde pas."], r: ["nex.neg"] },
          { q: "Vámonos antes de que llegue el jefe.", a: ["Partons avant que le chef n'arrive.", "Partons avant que le chef arrive."], also: ["On y va avant que le chef arrive.", "On y va avant que le chef n'arrive.", "On y va avant que le patron arrive.", "Allons-y avant que le patron arrive.", "Allons-y avant que le chef n'arrive.", "Partons avant que le patron n'arrive.", "Partons avant que le patron arrive.", "On part avant que le chef arrive.", "On part avant que le chef n'arrive.", "Allons-nous-en avant que le chef arrive.", "Allons-y avant que le chef arrive.", "Partons avant que n'arrive le chef.", "Partons avant l'arrivée du chef.", "Partons avant l'arrivée du patron.", "On s'en va avant que le chef arrive.", "Il faut partir avant que le chef arrive."], r: ["nex.trig"] },
          { q: "Es más caro de lo que pensaba.", a: ["C'est plus cher que je ne pensais.", "C'est plus cher que je pensais."], also: ["C'est plus cher que prévu.", "C'est plus cher que je ne l'imaginais.", "C'est plus cher que je ne le pensais.", "C'est plus cher que je le pensais.", "C'est plus cher que ce que je pensais.", "C'est plus cher que je ne croyais.", "C'est plus cher que je croyais.", "Il est plus cher que je pensais.", "C'est plus cher que ce que je croyais."], r: ["nex.trig"] },
          { q: "Iremos a pie, a menos que estés cansado.", a: ["Nous irons à pied, à moins que tu ne sois fatigué.", "On ira à pied, à moins que tu sois fatigué."], also: ["On ira à pied, à moins que tu ne sois fatigué.", "Nous irons à pied, à moins que tu sois fatigué.", "On ira à pied, sauf si tu es fatigué.", "Nous irons à pied, sauf si tu es fatigué.", "Nous irons à pied, à moins que vous soyez fatigué.", "On y va à pied, à moins que tu sois fatigué."], r: ["nex.trig"] },
          { q: "No deja de llover. (ne cesse de)", a: ["Il ne cesse de pleuvoir."], also: ["Il ne cesse pas de pleuvoir.", "Il n'arrête pas de pleuvoir.", "Ça n'arrête pas de pleuvoir."], r: ["nex.alone"] },
          { q: "Temo que no haya lugar.", a: ["J'ai peur qu'il n'y ait pas de place."], also: ["Je crains qu'il n'y ait pas de place.", "J'ai peur qu'il n'y ait plus de place.", "Je crains qu'il n'y ait plus de place.", "J'ai peur qu'il n'y ait pas de places.", "J'ai peur qu'il n'y ait plus de places."], r: ["nex.neg"] },
          { q: "No me atrevo a decirlo. (formal, sin *pas*)", a: ["Je n'ose le dire."], also: ["Je n'ose pas le dire."], r: ["nex.alone"] },
        ] },
        // ── 5.22: production — my own ──
        { id: "f5.22", ex: "5.22", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Dos cosas que temes que pasen este año.", model: ["J'ai peur que mon loyer n'augmente et que mon meilleur ami ne parte."], check: ["avoir peur que + subjonctif", "sin pas: no niega"], r: ["nex.expl"] },
          { q: "Algo que temes que **no** pase.", model: ["J'ai peur que mes papiers n'arrivent pas à temps."], check: ["ne… pas completo"], r: ["nex.neg"] },
          { q: "Planes para el fin de semana, con una condición.", model: ["Samedi, nous irons à la montagne, à moins qu'il ne neige."], check: ["à moins que + subjonctif"], r: ["nex.trig"] },
          { q: "Compara un viaje o un trabajo con lo que esperabas.", model: ["Le travail est plus fatigant que je ne pensais, mais mes collègues sont plus gentils que je n'imaginais."], check: ["plus… que je ne pensais"], r: ["nex.trig"] },
          { q: "¿Qué quieres hacer antes de que sea tarde?", model: ["Je veux apprendre à nager avant qu'il ne soit trop tard."], check: ["avant que + subjonctif"], r: ["nex.trig"] },
          { q: "Un correo muy formal: pides algo con cuidado.", model: ["Je crains que ma demande ne vous dérange, mais pourriez-vous m'envoyer le contrat ?"], check: ["je crains que… ne", "vous"], r: ["nex.expl"] },
          { q: "Algo que alguien no deja de hacer, y te molesta o te gusta.", model: ["Mon voisin ne cesse de chanter, même la nuit."], check: ["ne cesse de + infinitivo"], r: ["nex.alone"] },
          { q: "Un consejo a un amigo para evitar un problema.", model: ["Réserve vite, avant que l'hôtel ne soit plein. J'ai peur que tu ne trouves pas de chambre."], check: ["el ne de adorno", "ne… pas cuando sí niega"], r: ["nex.neg"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "5.19": "f5.19", "5.20": "f5.20", "5.21": "f5.21", "5.22": "f5.22" });
