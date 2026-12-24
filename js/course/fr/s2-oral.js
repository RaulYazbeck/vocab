// ── COURSE PACK (FRANÇAIS) · Stage 2 · El francés hablado ──
// What people really say: the ne that falls (je sais pas), on for nous, t'as,
// y a, and the little words (ben, du coup, en fait, quoi, hein, genre). To be
// understood everywhere, used with friends — and left out of a letter or of
// the DELF essay. Every drill says which one it asks for: spoken or written.
// (`ne: true`: the ne is the point, so an answer without it is a miss here —
// everywhere else the app takes it with a note.)
// The inventory's 17.8–17.12.
cxPack({
  id: "fr-s2-oral",
  sections: {
    "s2.oral": {
      rules: {
        "orl.ne": "el ne que se cae: je sais pas",
        "orl.on": "on por nous; t'as, t'es, y a, faut",
        "orl.mots": "ben, du coup, en fait, quoi, hein, genre",
        "orl.reg": "con quién sí y con quién no",
      },
      sheets: [
        { id: "cxf.orl1", title: "Je sais pas, t'as vu, y a…", qn: 3,
          struct: [["Je", "who"], ["(ne)", "mid"], ["sais", "verb"], ["pas", "aux"]],
          why: "El francés que se oye en la calle no es el de los libros: el **ne** se cae, **nous** se vuelve **on**, **tu as** se vuelve **t'as**. Entiéndelo siempre; úsalo con amigos; no lo escribas en una carta ni en el DELF.",
          rid: ["orl.ne", "orl.on", "orl.mots", "orl.reg"],
          rules: [
            "Entre amigos, el **ne** se cae y **pas** se queda: Je ne sais pas → **Je sais pas** · Ce n'est pas grave → **C'est pas grave**.",
            "**nous** → **on**; **tu** + vocal → **t'**; *il y a* → **y a**; *il faut* → **faut**: **On** y va ? · **T'as** faim ? · **Y a** du monde.",
            "Palabritas → **ben / bah** (*pues*), **du coup** (*así que*), **en fait** (*en realidad*), **genre** (*como, tipo*); al final, **hein** (*¿no?*, *¿eh?*) y **quoi** (*o sea*).",
            "Con **vous**, por escrito o en un examen, todo vuelve: **ne**, **nous**, **tu as**, **il y a**: Je **ne** peux **pas** venir, madame.",
          ],
          table: { head: ["Escrito", "Hablado, entre amigos"], rows: [
            ["je **ne** sais **pas**", "je sais **pas**"],
            ["**nous** allons au parc", "**on** va au parc"],
            ["**tu as** vu ? · **tu es** où ?", "**t'as** vu ? · **t'es** où ?"],
            ["**il y a** du bruit", "**y a** du bruit"],
            ["**il faut** partir", "**faut** partir"],
            ["**eh bien**, oui", "**ben**, oui"],
          ] },
          ex: [
            ["**Ben**, je **sais pas**, moi !", "¡Pues yo qué sé!"],
            ["**Y a** plus de bus, **du coup** **on** rentre à pied.", "Ya no hay camiones, así que nos vamos a pie."],
            ["**En fait**, il est sympa, **hein** ?", "En realidad es buena onda, ¿no?"],
          ],
          trap: "**Je sais plus** quiere decir *ya no sé*: el **ne** se cayó, pero la negación sigue ahí. Y en un correo a tu jefe, ~~t'as reçu mon mail ?~~ → **Avez-vous reçu** mon message ?",
          quiz: [
            { at: "r1", k: "pick", q: "«C'est pas grave», por escrito:", o: ["Ce n'est pas grave.", "Ce est pas grave.", "Ne c'est pas grave."], a: 0, why: "Vuelve **ne**: ce **n'**est pas." },
            { at: "r1", k: "order", q: "Arma, entre amigos: No entiendo.", a: ["Je", "comprends", "pas"], why: "Al hablar, sin **ne**." },
            { at: "r2", k: "type", cx: true, q: "___ soif ? (tu as, entre amigos)", a: ["T'as"], r: ["orl.on"], why: "tu as → **t'as**." },
            { at: "r2", k: "pick", q: "«On y va ?» quiere decir…", o: ["¿Nos vamos?", "¿Se puede?", "¿Quién va?"], a: 0, why: "**on** = nosotros." },
            { at: "r3", k: "pick", q: "Il pleuvait, ___ on est restés à la maison.", o: ["du coup", "hein", "genre"], a: 0, why: "*Así que*: **du coup**." },
            { at: "r3", k: "type", cx: true, q: "Il fait froid, ___ ? (¿no?)", a: ["hein", "non", "pas vrai", "n'est-ce pas"], r: ["orl.mots"], why: "Al final: **hein ?**" },
            { at: "r4", k: "pick", q: "En un correo a un cliente:", o: ["Je ne peux pas venir demain.", "Je peux pas venir demain.", "Ben, demain, je peux pas."], a: 0, why: "Por escrito y con respeto: con **ne**." },
            { at: "table", k: "pick", q: "«Y a du monde», por escrito:", o: ["Il y a du monde.", "Il a du monde.", "Ça a du monde."], a: 0, why: "**y a** = il y a." },
            { at: "trap", k: "pick", q: "«Je fume plus.» ¿Qué dijo?", o: ["Ya no fuma.", "Fuma más que antes.", "Fuma mucho."], a: 0, why: "El **ne** se cayó: *je **ne** fume **plus***." },
          ] },
      ],
      diag: [
        { t: "extra", tok: "^(ne|n')$", rule: "orl.ne", msg: "Bien por escrito. Pero aquí hablas con un amigo: el **ne** se cae." },
        { t: "missing", tok: "^(ne|n')$", rule: "orl.reg", msg: "Aquí es francés escrito o de respeto: el **ne** vuelve (**n'** ante vocal)." },
        { t: "swap", from: "^nous$", to: "^on$", rule: "orl.on", msg: "Entre amigos, *nosotros* es **on**, con el verbo como *il*.", hard: true },
        { t: "swap", from: "^tu$", to: "^t'$", rule: "orl.on", msg: "Entre amigos, **tu** + vocal → **t'**: *t'as, t'es, t'aimes*.", hard: true },
        { t: "swap", from: "^t'$", to: "^tu$", rule: "orl.reg", msg: "**T'as** es hablado. Por escrito: **tu as**.", hard: true },
        { t: "swap", from: "^(tu|t')$", to: "^vous$", rule: "orl.reg", msg: "Con respeto, **vous**.", hard: true },
        { t: "missing", tok: "^il$", rule: "orl.reg", msg: "**Y a**, **faut** son hablados. Por escrito vuelve **il**: *il y a, il faut*." },
        { t: "missing", no: "^(aucune?|arrete|personne)$", tok: "^(pas|plus|rien|jamais)$", rule: "orl.ne", msg: "Falta la otra mitad de la negación: al hablar se cae el **ne**, pero **pas, plus, rien, jamais** nunca." },
      ],
      drills: [
        { id: "fx.orl.1", t: "pick", title: "¿A quién se lo dices?", how: "Todas se entienden. Elige la que va con esa persona o en ese lugar.", items: [
          { q: "A tu mejor amigo, en la calle: ___", o: ["T'as vu Paul ?", "Avez-vous vu Paul ?"], a: ["T'as vu Paul ?"], r: ["orl.reg"] },
          { q: "En una carta al director de una escuela: ___", o: ["Je ne peux pas assister à la réunion.", "Je peux pas venir à la réunion."], a: ["Je ne peux pas assister à la réunion."], r: ["orl.reg"] },
          { q: "A tu hermana, por teléfono: ___", o: ["Ben, on arrive !", "Eh bien, nous arrivons, madame."], a: ["Ben, on arrive !"], r: ["orl.mots"] },
          { q: "En el examen DELF, en tu texto: ___", o: ["Il n'y a pas assez de transports.", "Y a pas assez de transports, quoi."], a: ["Il n'y a pas assez de transports."], r: ["orl.reg"] },
          { q: "A un compañero de clase: ___", o: ["Faut qu'on parle, hein.", "Il est nécessaire que nous parlions."], a: ["Faut qu'on parle, hein."], r: ["orl.on"] },
          { q: "A la recepcionista de un hotel elegante: ___", o: ["Bonjour, avez-vous une chambre libre ?", "Salut, t'as une chambre ?"], a: ["Bonjour, avez-vous une chambre libre ?"], r: ["orl.reg"] },
          { q: "Tu amigo te pregunta algo y no sabes: ___", o: ["Bah, je sais pas.", "Je l'ignore, monsieur."], a: ["Bah, je sais pas."], r: ["orl.ne"] },
          { q: "En un correo a un cliente: ___", o: ["Nous n'avons pas encore reçu votre paiement.", "On a pas encore votre argent, du coup."], a: ["Nous n'avons pas encore reçu votre paiement."], r: ["orl.reg"] },
        ] },
        // ── 17.8 ──
        { id: "f17.8", ex: "17.8", t: "type", title: "La palabrita que se oye", how: "Hablas con un amigo. Escribe lo que falta **como se dice hablando**.", items: [
          { q: "J'ai raté mon train, ___ je suis en retard. (así que)", a: ["du coup"], r: ["orl.mots"] },
          { q: "___ faim ? Moi, oui. (tu as)", a: ["T'as"], r: ["orl.on"] },
          { q: "___, je croyais que tu étais belge. (en realidad)", a: ["En fait"], r: ["orl.mots"] },
          { q: "___ trop de monde ici ! (il y a)", a: ["Y a"], r: ["orl.on"] },
          { q: "Pourquoi je ris ? ___, parce que c'est drôle ! (pues)", a: ["Ben", "Bah", "Eh ben", "Beh", "Eh bien"], r: ["orl.mots"] },
          { q: "Ce soir, ___ mange chez Léa. (nosotros)", a: ["on"], r: ["orl.on"] },
          { q: "Il a ___ vingt ans, pas plus. (como, tipo)", a: ["genre"], r: ["orl.mots"] },
          { q: "Tu viens, ___ ? (¿eh?)", a: ["hein"], r: ["orl.mots"] },
          { q: "___ où ? Je t'attends ! (tu es)", a: ["T'es"], r: ["orl.on"] },
          { q: "C'est nul, ___ ! (o sea, al final)", a: ["quoi"], r: ["orl.mots"] },
        ] },
        // ── 17.9: written → spoken ──
        { id: "f17.9", ex: "17.9", t: "transform", title: "Del libro a la calle", how: "Escríbelo **como se habla entre amigos**: sin *ne*, con *on*, *t'as*, *y a*…", place: false, d: ["ne", "nous"], items: [
          { q: "Je ne sais pas.", a: ["Je sais pas.", "J'sais pas.", "Chais pas.", "J'en sais rien."], also: ["Je sais pas, moi."], r: ["orl.ne"] },
          { q: "Nous allons au cinéma.", a: ["On va au cinéma.", "On va au ciné."], r: ["orl.on"] },
          { q: "Il n'y a pas de pain.", a: ["Y a pas de pain.", "Il y a pas de pain."], also: ["Y'a pas de pain."], r: ["orl.ne"] },
          { q: "Tu as fini ?", a: ["T'as fini ?"], also: ["T'as terminé ?"], r: ["orl.on"] },
          { q: "Ce n'est pas grave.", a: ["C'est pas grave."], r: ["orl.ne"] },
          { q: "Nous ne mangeons jamais ici.", a: ["On mange jamais ici."], r: ["orl.ne"] },
          { q: "Il faut partir.", a: ["Faut partir.", "Faut y aller."], also: ["Faut qu'on parte."], r: ["orl.on"] },
          { q: "Tu n'es pas fatiguée ?", a: ["T'es pas fatiguée ?", "Tu es pas fatiguée ?"], r: ["orl.ne"] },
          { q: "Je ne comprends rien.", a: ["Je comprends rien.", "J'comprends rien."], r: ["orl.ne"] },
          { q: "Il y a du bruit.", a: ["Y a du bruit."], r: ["orl.on"] },
        ] },
        { id: "fx.orl.2", t: "transform", title: "De la calle al papel", how: "Ahora al revés: escríbelo **como se escribe**, con *ne* y sin abreviar.", place: false, d: ["pas", "a"], items: [
          { q: "T'as pas compris.", a: ["Tu n'as pas compris."], r: ["orl.reg"], ne: true },
          { q: "C'est pas vrai.", a: ["Ce n'est pas vrai."], r: ["orl.ne"], ne: true },
          { q: "Y a plus de lait.", a: ["Il n'y a plus de lait."], r: ["orl.ne"], ne: true },
          { q: "J'ai rien dit.", a: ["Je n'ai rien dit."], r: ["orl.reg", "orl.ne"], ne: true },
          { q: "Faut réserver.", a: ["Il faut réserver."], r: ["orl.on"] },
          { q: "On sait pas.", a: ["Nous ne savons pas.", "On ne sait pas."], r: ["orl.reg", "orl.ne"], ne: true },
          { q: "T'es où ?", a: ["Où es-tu ?", "Tu es où ?", "Où est-ce que tu es ?"], r: ["orl.on"] },
          { q: "Elle a jamais vu la neige.", a: ["Elle n'a jamais vu la neige."], r: ["orl.ne"], ne: true },
          { q: "Y a quelqu'un ?", a: ["Il y a quelqu'un ?", "Y a-t-il quelqu'un ?", "Est-ce qu'il y a quelqu'un ?"], r: ["orl.on"] },
        ] },
        { id: "fx.orl.3", t: "pick", title: "¿Qué dijo?", how: "Escucha: así se oye el francés de todos los días.", items: [
          { q: "¿**Je sais** o **je sais pas**?", o: ["Je sais pas.", "Je sais."], a: ["Je sais pas."], r: ["orl.ne"], ear: true },
          { q: "¿**rien** o **bien**?", o: ["J'ai rien vu.", "J'ai bien vu."], a: ["J'ai rien vu."], r: ["orl.ne"], ear: true },
          { q: "¿**t'as** o **t'es**?", o: ["T'as mal.", "T'es mal."], a: ["T'as mal."], r: ["orl.on"], ear: true },
          { q: "¿**y a pas** o **y a**?", o: ["Y a pas de problème.", "Y a un problème."], a: ["Y a pas de problème."], r: ["orl.ne"], ear: true },
          { q: "¿**plus** o **pas**?", o: ["On vient plus.", "On vient pas."], a: ["On vient plus."], r: ["orl.ne"], ear: true },
          { q: "¿**faut** o **faut pas**?", o: ["Faut y aller.", "Faut pas y aller."], a: ["Faut y aller."], r: ["orl.on"], ear: true },
          { q: "¿**du coup** o **d'un coup**?", o: ["Il est parti, du coup.", "Il est parti d'un coup."], a: ["Il est parti, du coup."], r: ["orl.mots"], ear: true },
          { q: "¿**c'est pas** o **c'est très**?", o: ["C'est pas cher.", "C'est très cher."], a: ["C'est pas cher."], r: ["orl.ne"], ear: true },
        ] },
        // ── 17.10: production — to a friend ──
        { id: "f17.10", ex: "17.10", t: "answer", end: true, title: "Contéstale a un amigo", how: "Contesta que no, **como se habla**: sin *ne*. Usa lo del paréntesis.", items: [
          { q: "Tu viens ce soir ? (non / pouvoir)", a: ["Non, je peux pas.", "Non, je peux pas venir.", "Non, j'peux pas."], also: ["Nan, je peux pas.", "Non, désolé, je peux pas.", "Ben non, je peux pas.", "Non, je peux pas ce soir."], r: ["orl.ne"] },
          { q: "Vous restez dîner ? (non / avoir le temps, on)", a: ["Non, on a pas le temps."], also: ["Non, désolé, on a pas le temps.", "Non, on peut pas, on a pas le temps."], r: ["orl.on"] },
          { q: "Il reste du fromage ? (non / y a plus)", a: ["Non, y a plus.", "Non, il y a plus.", "Non, y en a plus.", "Non, il y en a plus.", "Non, y a plus de fromage.", "Non, il y a plus de fromage.", "Non, il reste plus de fromage.", "Non, il en reste plus."], also: ["Non, y'en a plus.", "Ben non, y en a plus."], r: ["orl.ne"] },
          { q: "Tu connais ce groupe ? (non / connaître)", a: ["Non, je connais pas.", "Non, je le connais pas.", "Non, j'connais pas.", "Non, je connais pas ce groupe."], also: ["Non, je les connais pas.", "Non, je connais pas du tout."], r: ["orl.ne"] },
          { q: "C'est cher ? (non / être)", a: ["Non, c'est pas cher."], also: ["Non, c'est pas très cher.", "Nan, c'est pas cher."], r: ["orl.ne"] },
          { q: "Tu fumes encore ? (non / plus)", a: ["Non, je fume plus.", "Non, j'fume plus."], also: ["Non, je fume plus du tout."], r: ["orl.ne"] },
          { q: "Tu as entendu quelque chose ? (non / rien)", a: ["Non, j'ai rien entendu."], also: ["Non, j'ai rien entendu du tout.", "Nan, j'ai rien entendu."], r: ["orl.ne"] },
          { q: "Vous partez en vacances, toi et Zoé ? (non / jamais, on)", a: ["Non, on part jamais.", "Non, on part jamais en vacances."], also: ["Non, nous, on part jamais."], r: ["orl.on"] },
        ] },
        // ── 17.11: production — who are you talking to? ──
        { id: "f17.11", ex: "17.11", t: "translate", end: true, title: "¿A quién le hablas?", how: "**A un amigo**: como se habla, sin *ne*. **A tu jefe**: con *ne* y con *vous*.", items: [
          { q: "(a un amigo) No entiendo.", a: ["Je comprends pas.", "J'comprends pas.", "J'ai pas compris.", "Je comprends rien."], also: ["J'y comprends rien.", "Je pige pas.", "Je comprends pas, là."], r: ["orl.ne"] },
          { q: "(a tu jefe) No entiendo.", a: ["Je ne comprends pas.", "Je n'ai pas compris.", "Excusez-moi, je ne comprends pas."], also: ["Pardon, je ne comprends pas.", "Je suis désolé, je ne comprends pas.", "Je ne comprends pas bien."], r: ["orl.reg"], ne: true },
          { q: "(a un amigo) ¿Tienes hambre?", a: ["T'as faim ?"], also: ["T'as la dalle ?", "T'as faim, toi ?"], r: ["orl.on"] },
          { q: "(a tu jefe) ¿Tiene usted cinco minutos?", a: ["Vous avez cinq minutes ?", "Avez-vous cinq minutes ?", "Est-ce que vous avez cinq minutes ?", "Auriez-vous cinq minutes ?", "Vous auriez cinq minutes ?"], also: ["Bonjour, vous avez cinq minutes ?", "Avez-vous cinq minutes, s'il vous plaît ?", "Vous avez cinq minutes à m'accorder ?"], r: ["orl.reg"] },
          { q: "(a un amigo) Nos vamos, ¿eh?", a: ["On y va, hein ?", "On y va, hein", "On s'en va, hein ?", "On s'en va, hein", "On part, hein ?", "On part, hein"], also: ["Bon, on y va, hein.", "On y va, OK ?"], r: ["orl.mots"] },
          { q: "(a tu jefe) No puedo venir mañana.", a: ["Je ne peux pas venir demain.", "Je ne pourrai pas venir demain."], also: ["Désolé, je ne peux pas venir demain.", "Je suis désolé, mais je ne peux pas venir demain.", "Je ne peux pas être là demain."], r: ["orl.reg"], ne: true },
          { q: "(a un amigo) No hay problema.", a: ["Y a pas de problème.", "Il y a pas de problème.", "Pas de problème.", "Y a pas de souci.", "Pas de souci."], also: ["Y a aucun problème.", "Aucun problème.", "C'est pas un problème.", "T'inquiète."], r: ["orl.ne"] },
          { q: "(a un amigo) Pues, no sé.", a: ["Ben, je sais pas.", "Ben, j'sais pas.", "Ben, chais pas.", "Bah, je sais pas.", "Bah, j'sais pas.", "Bah, chais pas.", "Eh ben, je sais pas.", "Eh ben, j'sais pas.", "Eh ben, chais pas."], also: ["Bah, j'en sais rien.", "Ben, je sais pas, moi.", "Ben j'en sais rien."], r: ["orl.mots"] },
          { q: "(a tu jefe) No he terminado.", a: ["Je n'ai pas terminé.", "Je n'ai pas fini.", "Je n'ai pas encore terminé.", "Je n'ai pas encore fini."], also: ["Je n'ai pas tout à fait fini.", "Je n'ai pas encore tout à fait terminé.", "Je ne l'ai pas encore fini."], r: ["orl.reg"], ne: true },
        ] },
        // ── 17.12: production — write your own ──
        { id: "f17.12", ex: "17.12", t: "write", end: true, title: "Dos versiones", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Un mensaje de WhatsApp a un amigo: no puedes ir a su fiesta.", model: ["Coucou ! En fait, je peux pas venir samedi, j'ai trop de boulot. Du coup, on se voit dimanche ?"], check: ["sin ne", "en fait, du coup"], r: ["orl.ne"] },
          { q: "La misma noticia, en un correo a tu jefe: no puedes ir a la cena.", model: ["Bonjour, je vous remercie de votre invitation. Malheureusement, je ne peux pas venir samedi. Bonne soirée."], check: ["con ne", "vous"], r: ["orl.reg"] },
          { q: "Un diálogo corto entre dos amigos que tienen hambre.", model: ["— T'as faim ? — Ben, oui ! — On mange où ? — Je sais pas. Y a une pizzeria là-bas."], check: ["t'as, y a", "on"], r: ["orl.on"] },
          { q: "Un amigo te propone un plan que no te gusta. Contesta.", model: ["Bah, j'aime pas trop le foot, moi. On va plutôt au ciné ?"], check: ["ben / bah", "sin ne"], r: ["orl.mots"] },
          { q: "Un correo formal: faltan dos cosas en tu pedido.", model: ["Bonjour, il n'y a que trois livres dans mon colis et je n'ai pas reçu la facture. Pouvez-vous vérifier ?"], check: ["il y a, no y a", "con ne"], r: ["orl.reg"] },
          { q: "Cuéntale a un amigo algo que te pasó hoy, como lo dirías.", model: ["Tu sais quoi ? J'ai raté le bus, du coup je suis venu à pied. Genre une heure de marche, quoi !"], check: ["du coup, genre, quoi"], r: ["orl.mots"] },
          { q: "«Je suis pas d'accord»: escribe esa opinión para el examen, con una razón.", model: ["Je ne suis pas d'accord, car il n'y a pas assez de bus dans mon quartier."], check: ["ne … pas", "il n'y a pas"], r: ["orl.ne"] },
          { q: "Tu amigo no encuentra el bar. Escríbele tres mensajes.", model: ["T'es où ? Nous, on est au fond. Faut entrer par la petite porte, hein !"], check: ["t'es", "faut", "hein"], r: ["orl.on"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "17.8": "f17.8", "17.9": "f17.9", "17.10": "f17.10", "17.11": "f17.11", "17.12": "f17.12" });
