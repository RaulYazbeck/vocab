// ── COURSE PACK (FRANÇAIS) · Stage 2 · ni … ni, aucun, nulle part, plus jamais, sans rien ──
// Spanish stacks negatives too (nunca más nadie), so the pairs come easily; the
// traps are the pas that must go (never pas + ni, pas + aucun), the article
// that falls (ni café ni thé), aucun always singular, and *en ninguna parte*.
// The inventory's 5.14–5.18.
cxPack({
  id: "fr-s2-neg3",
  sections: {
    "s2.neg3": {
      rules: {
        "ngn.ni": "ne … ni … ni (sin pas) · soit … soit",
        "ngn.aucun": "aucun, aucune: siempre en singular",
        "ngn.part": "nulle part: en ningún lado",
        "ngn.plus": "plus jamais, plus rien, plus personne · sans rien",
      },
      sheets: [
        { id: "cxf.ngn1", title: "Ni … ni, aucun, nulle part, plus jamais", qn: 3,
          struct: [["Je", "who"], ["ne", "aux"], ["bois", "verb"], ["ni", "aux"], ["café", "obj"], ["ni", "aux"], ["thé", "obj"]],
          why: "*No tomo **ni** café **ni** té*: casi igual que en español. Al escribir, **ne** se queda antes del verbo, pero **pas** desaparece: **ni, aucun, nulle part** ya son negativos.",
          rid: ["ngn.ni", "ngn.aucun", "ngn.part", "ngn.plus"],
          rules: [
            "**ne … ni … ni**, sin *pas* y sin *du, de la, des*: Je **ne** bois **ni** café **ni** thé. *Le, la, les* sí se quedan: ni **le** café ni **le** thé. *O… o…* → **soit … soit**: On part **soit** lundi, **soit** mardi.",
            "**aucun, aucune** (*ningún, ninguna*), siempre en **singular**: Je n'ai **aucune idée** · **Aucun** magasin **n'**est ouvert.",
            "**nulle part** (*en ningún lado, a ningún lado*), después del verbo o del participio: Je **ne** vais **nulle part** · Je **ne** l'ai trouvé **nulle part**.",
            "Se juntan sin *pas*: ne … **plus jamais** (*nunca más*), **plus rien** (*ya nada*), **plus personne** (*ya nadie*). Con **sans** no va *ne*: **sans rien** dire, **sans personne**.",
          ],
          table: { head: ["Español", "Francés"], rows: [
            ["no tengo **ni** hermanos **ni** hermanas", "je n'ai **ni** frères **ni** sœurs"],
            ["**o** el lunes **o** el martes", "**soit** lundi, **soit** mardi"],
            ["no tengo **ninguna** idea", "je n'ai **aucune** idée"],
            ["no está **en ningún lado**", "il n'est **nulle part**"],
            ["**nunca más** vuelvo", "je ne reviens **plus jamais**"],
            ["**ya no** hay **nadie**", "il n'y a **plus personne**"],
            ["**sin** decir **nada**", "**sans rien** dire"],
          ] },
          ex: [
            ["Elle ne parle **ni** français **ni** anglais.", "No habla ni francés ni inglés."],
            ["**Aucun** élève n'a répondu.", "Ningún alumno contestó."],
            ["Je ne veux **plus** voir **personne** ce soir.", "Ya no quiero ver a nadie esta noche."],
          ],
          trap: "*No tengo **ninguna** idea* → ~~je n'ai pas aucune idée~~ → je n'ai **aucune** idée. *No tomo ni café ni té* → ~~je ne bois pas ni café ni thé~~ → je **ne** bois **ni** café **ni** thé.",
          quiz: [
            { at: "r1", k: "pick", q: "No como ni carne ni pescado.", o: ["Je ne mange ni viande ni poisson.", "Je ne mange pas ni viande ni poisson.", "Je mange ni de la viande ni du poisson pas."], a: 0, why: "**ne … ni … ni**, sin *pas*." },
            { at: "r1", k: "type", cx: true, q: "Il n'a ni voiture ___ vélo.", a: ["ni"], r: ["ngn.ni"], why: "**ni** … **ni**." },
            { at: "r1", k: "pick", q: "Vienes o hoy o mañana.", o: ["Tu viens soit aujourd'hui, soit demain.", "Tu viens ni aujourd'hui, ni demain.", "Tu viens sois aujourd'hui, sois demain."], a: 0, why: "Para elegir: **soit … soit**." },
            { at: "r2", k: "pick", q: "No hay ningún problema.", o: ["Il n'y a aucun problème.", "Il n'y a pas aucun problème.", "Il n'y a aucuns problèmes."], a: 0, why: "**aucun** + singular, sin *pas*." },
            { at: "r2", k: "type", cx: true, q: "Je n'ai ___ envie de sortir. (ninguna)", a: ["aucune"], r: ["ngn.aucun"], why: "*envie* es femenino: **aucune**." },
            { at: "r3", k: "order", q: "Arma: No lo encontré en ningún lado.", a: ["Je ne l'ai", "trouvé", "nulle", "part"], why: "**nulle part**." },
            { at: "r4", k: "pick", q: "Se fue sin decir nada.", o: ["Il est parti sans rien dire.", "Il est parti sans ne rien dire.", "Il est parti sans pas rien dire."], a: 0, why: "**sans rien** + infinitivo, sin *ne*." },
            { at: "r4", k: "type", cx: true, q: "Le frigo est vide : il n'y a ___ rien. (ya)", a: ["plus"], r: ["ngn.plus"], why: "*Ya nada*: **plus rien**." },
            { at: "table", k: "pick", q: "ya no hay nadie", o: ["il n'y a plus personne", "il n'y a plus pas personne", "il n'y a pas plus personne"], a: 0, why: "**plus personne**, sin *pas*." },
            { at: "trap", k: "pick", q: "No tengo ninguna idea.", o: ["Je n'ai aucune idée.", "Je n'ai pas aucune idée.", "Je n'ai aucunes idées."], a: 0, why: "**aucune** ya es negativo." },
          ] },
      ],
      diag: [
        { t: "extra", if: "^(ni|aucune?s?|nulle|plus|jamais|rien|personne)$", tok: "^pas$", rule: "", msg: "Sobra **pas**: **ni, aucun, nulle part, plus, jamais, rien, personne** ya son negativos." },
        { t: "swap", from: "^(aucuns|aucunes)$", to: "^(aucun|aucune)$", rule: "ngn.aucun", msg: "**aucun, aucune** van siempre en singular, y lo que sigue también.", hard: true },
        { t: "swap", from: "^aucune?$", to: "^aucune?$", rule: "ngn.aucun", msg: "Mira el género: aquí, **{right}**.", hard: true },
        { t: "swap", from: "^(ninguna?|nul|nulle|un|une|quelque|quelques)$", to: "^aucune?$", rule: "ngn.aucun", msg: "*Ningún, ninguna* es **{right}**.", hard: true },
        { t: "swap", from: "^(et|ou|non|ne)$", to: "^ni$", rule: "ngn.ni", msg: "En negativo se repite **ni**: ni … **ni**.", hard: true },
        { t: "swap", from: "^(ou|ni|sois|soient)$", to: "^soit$", rule: "ngn.ni", msg: "Para elegir entre dos, se repite **soit**: **soit** … **soit**.", hard: true },
        { t: "missing", tok: "^soit$", rule: "ngn.ni", msg: "Falta **soit**, dos veces: **soit** lundi, **soit** mardi." },
        { t: "missing", tok: "^ni$", rule: "ngn.ni", msg: "Falta **ni**, dos veces: ne … **ni** … **ni**." },
        { t: "seq", seq: ["ni", "(du|de|des|d')"], rule: "ngn.ni", msg: "Después de **ni** caen *du, de la, des*: *ni café ni thé*." },
        { t: "swap", from: "^(aucune?|quelque|toute|autre|nul)$", to: "^nulle$", rule: "ngn.part", msg: "*En ningún lado* es **nulle part**.", hard: true },
        { t: "extra", if: "^(part|nulle|cote|lieu|endroit)$", tok: "^(en|a|dans)$", rule: "ngn.part", msg: "*En / a ningún lado* es **nulle part**, sin preposición." },
        { t: "extra", ifA: "^sans$", tok: "^(ne|n')$", rule: "ngn.plus", msg: "Con **sans** no va *ne*: **sans rien** dire." },
        { t: "swap", from: "^(encore|deja|non|mais)$", to: "^plus$", rule: "ngn.plus", msg: "*Ya no, nunca más* → ne … **plus**: plus rien, plus jamais.", hard: true },
        { t: "swap", from: "^(quelqu'un|quelque|quelqu'|toujours|tout)$", to: "^(personne|jamais|rien)$", rule: "ngn.plus", msg: "Después de **sans** o **plus** va la palabra negativa: **{right}**.", hard: true },
        { t: "missing", tok: "^(ne|n')$", rule: "", msg: "Al escribir, falta **ne** (**n'** ante vocal) antes del verbo." },
        { t: "pos", tok: "^(rien|personne|jamais|plus|nulle)$", rule: "", msg: "El orden: *je n'ai **plus rien** vu, je n'ai vu **personne**, je ne l'ai vu **nulle part***." },
      ],
      drills: [
        { id: "fx.ngn.1", t: "pick", title: "¿Qué negación?", how: "Elige la palabra que completa la oración.", items: [
          { q: "Je n'ai ___ nouvelle de lui depuis un mois.", o: ["aucune", "aucun", "pas aucune"], a: ["aucune"], r: ["ngn.aucun"] },
          { q: "Il ne boit ni bière ___ vin.", o: ["ni", "et", "pas"], a: ["ni"], r: ["ngn.ni"] },
          { q: "J'ai cherché partout, je ne le trouve ___.", o: ["nulle part", "aucune part", "en nulle part"], a: ["nulle part"], r: ["ngn.part"] },
          { q: "Après cette histoire, je ne lui ai ___ parlé.", o: ["plus jamais", "jamais pas", "pas plus"], a: ["plus jamais"], r: ["ngn.plus"] },
          { q: "Il est entré sans ___ dire.", o: ["rien", "ne rien", "pas"], a: ["rien"], r: ["ngn.plus"] },
          { q: "___ bus ne passe le dimanche.", o: ["Aucun", "Aucuns", "Pas aucun"], a: ["Aucun"], r: ["ngn.aucun"] },
          { q: "Ce week-end, on ne va ___ : on se repose.", o: ["nulle part", "à nulle part", "aucun part"], a: ["nulle part"], r: ["ngn.part"] },
          { q: "Je n'aime ni ___ hiver ni la pluie.", o: ["l'", "de l'", "d'"], a: ["l'"], r: ["ngn.ni"] },
          { q: "À minuit, il n'y avait plus ___ dans la rue.", o: ["personne", "quelqu'un", "aucun"], a: ["personne"], r: ["ngn.plus"] },
        ] },
        // ── 5.14 ──
        { id: "f5.14", ex: "5.14", t: "type", title: "Completa la negación", how: "Escribe lo que falta. El español del paréntesis te dice qué.", items: [
          { q: "Je n'ai ___ idée. (ninguna)", a: ["aucune"], r: ["ngn.aucun"] },
          { q: "Elle ne va ___ sans son chien. (a ningún lado)", a: ["nulle part"], r: ["ngn.part"] },
          { q: "Il ne reste ___ rien dans le frigo. (ya no… nada)", a: ["plus"], r: ["ngn.plus"] },
          { q: "Nous n'avons ___ chat ni chien.", a: ["ni"], r: ["ngn.ni"] },
          { q: "Je ne prendrai ___ l'avion ! (nunca más)", a: ["plus jamais", "jamais plus"], r: ["ngn.plus"] },
          { q: "___ restaurant n'était ouvert. (ningún)", a: ["Aucun"], r: ["ngn.aucun"] },
          { q: "Ces lunettes ? Je ne les ai vues ___. (en ningún lado)", a: ["nulle part"], r: ["ngn.part"] },
          { q: "Elle est partie sans ___ à personne. (hablar)", a: ["parler"], r: ["ngn.plus"] },
          { q: "Ni Paul ___ Léa ne sont venus.", a: ["ni"], r: ["ngn.ni"] },
          { q: "Il n'y a ___ raison de s'inquiéter. (ninguna)", a: ["aucune"], r: ["ngn.aucun"] },
        ] },
        // ── 5.15 ──
        { id: "f5.15", ex: "5.15", t: "transform", title: "Dilo en negativo", how: "Haz la oración negativa con lo del paréntesis, sin *pas*.", place: false, d: ["pas", "du"], items: [
          { q: "Je mange du fromage et du beurre. (ni … ni)", a: ["Je ne mange ni fromage ni beurre."], also: ["Je ne mange ni beurre ni fromage."], r: ["ngn.ni"] },
          { q: "J'ai un doute. (aucun)", a: ["Je n'ai aucun doute."], r: ["ngn.aucun"] },
          { q: "Il va quelque part ce soir. (nulle part)", a: ["Il ne va nulle part ce soir.", "Ce soir, il ne va nulle part."], r: ["ngn.part"] },
          { q: "Elle a une sœur et un frère. (ni … ni)", a: ["Elle n'a ni sœur ni frère."], r: ["ngn.ni"] },
          { q: "Il y a encore quelque chose à boire. (plus rien)", a: ["Il n'y a plus rien à boire."], r: ["ngn.plus"] },
          { q: "J'ai compris une question. (aucune)", a: ["Je n'ai compris aucune question."], r: ["ngn.aucun"] },
          { q: "Je connais encore quelqu'un ici. (plus personne)", a: ["Je ne connais plus personne ici."], also: ["Ici, je ne connais plus personne."], r: ["ngn.plus"] },
          { q: "J'aime le froid et la neige. (ni … ni)", a: ["Je n'aime ni le froid ni la neige."], also: ["Je n'aime ni la neige ni le froid."], r: ["ngn.ni"] },
          { q: "On a trouvé cette pièce quelque part. (nulle part)", a: ["On n'a trouvé cette pièce nulle part.", "On n'a trouvé nulle part cette pièce."], r: ["ngn.part"] },
          { q: "Nous y retournerons. (plus jamais)", a: ["Nous n'y retournerons plus jamais.", "Nous n'y retournerons jamais plus."], r: ["ngn.plus"] },
        ] },
        { id: "fx.ngn.2", t: "transform", title: "Corrige el error", how: "Escribe la oración bien, como se escribe: sobra algo, o la palabra no es esa.", place: false, fix: true, items: [
          { q: "Je ne bois pas ni café ni thé.", a: ["Je ne bois ni café ni thé."], r: ["ngn.ni"] },
          { q: "Je n'ai pas aucune idée.", a: ["Je n'ai aucune idée."], r: ["ngn.aucun"] },
          { q: "Il n'y a aucuns problèmes.", a: ["Il n'y a aucun problème."], r: ["ngn.aucun"] },
          { q: "Je ne vais à nulle part.", a: ["Je ne vais nulle part."], r: ["ngn.part"] },
          { q: "Elle est sortie sans ne rien dire.", a: ["Elle est sortie sans rien dire."], r: ["ngn.plus"] },
          { q: "Il n'y a pas plus personne au bureau.", a: ["Il n'y a plus personne au bureau."], r: ["ngn.plus"] },
          { q: "Nous n'avons ni de la viande ni du riz.", a: ["Nous n'avons ni viande ni riz."], r: ["ngn.ni"] },
          { q: "Je ne trouve mes clés en aucune part.", a: ["Je ne trouve mes clés nulle part.", "Je ne trouve nulle part mes clés."], r: ["ngn.part"] },
        ] },
        // ── 5.16: production — answer ──
        { id: "f5.16", ex: "5.16", t: "answer", end: true, title: "Todo que no", how: "Contesta que no, con una oración completa y lo del paréntesis.", items: [
          { q: "Tu parles allemand et russe ? (ni … ni)", a: ["Non, je ne parle ni allemand ni russe.", "Non, je ne parle ni l'allemand ni le russe."], also: ["Non, ni allemand ni russe.", "Non, ni l'un ni l'autre."], r: ["ngn.ni"] },
          { q: "Tu as une idée pour ce soir ? (aucune)", a: ["Non, je n'ai aucune idée.", "Non, je n'ai aucune idée pour ce soir.", "Non, je n'en ai aucune.", "Non, aucune."], r: ["ngn.aucun"] },
          { q: "Vous partez quelque part cet été, toi et ta femme ? (nulle part)", a: ["Non, nous ne partons nulle part.", "Non, nous ne partons nulle part cet été.", "Non, on ne part nulle part.", "Non, on ne part nulle part cet été.", "Non, nous n'allons nulle part.", "Non, nous n'allons nulle part cet été.", "Non, on ne va nulle part.", "Non, on ne va nulle part cet été."], also: ["Non, nulle part.", "Non, cet été, on ne part nulle part."], r: ["ngn.part"] },
          { q: "Il reste du gâteau ? (plus rien)", a: ["Non, il ne reste plus rien.", "Non, il n'y a plus rien."], also: ["Non, plus rien.", "Non, il ne reste plus rien du gâteau."], r: ["ngn.plus"] },
          { q: "Tu veux du sucre ou du lait dans ton café ? (ni … ni)", a: ["Je ne veux ni sucre ni lait.", "Je ne veux ni sucre ni lait dans mon café.", "Ni sucre ni lait.", "Ni sucre ni lait dans mon café.", "Non, je ne veux ni sucre ni lait.", "Non, je ne veux ni sucre ni lait dans mon café.", "Non, ni sucre ni lait.", "Non, ni sucre ni lait dans mon café.", "Non, ni l'un ni l'autre.", "Ni l'un ni l'autre."], also: ["Ni sucre ni lait, merci.", "Non merci, ni sucre ni lait.", "Je ne prends ni sucre ni lait.", "Je ne veux ni l'un ni l'autre."], r: ["ngn.ni"] },
          { q: "Tu connais encore des gens dans ton village ? (plus personne)", a: ["Non, je n'y connais plus personne.", "Non, je ne connais plus personne.", "Non, je ne connais plus personne dans mon village.", "Non, je ne connais plus personne là-bas."], also: ["Non, plus personne.", "Dans mon village, je ne connais plus personne."], r: ["ngn.plus"] },
          { q: "Est-ce qu'un magasin est ouvert le 1er janvier ? (aucun)", a: ["Non, aucun magasin n'est ouvert.", "Non, aucun magasin n'est ouvert le 1er janvier.", "Non, aucun n'est ouvert.", "Non, aucun."], also: ["Non, il n'y a aucun magasin ouvert.", "Non, aucun magasin n'est ouvert ce jour-là.", "Non, le 1er janvier, aucun magasin n'est ouvert."], r: ["ngn.aucun"] },
          { q: "Tu as trouvé mes lunettes ? (nulle part)", a: ["Non, je ne les ai trouvées nulle part.", "Non, je ne les trouve nulle part.", "Non, je ne les ai vues nulle part."], also: ["Non, nulle part.", "Non, je ne les vois nulle part.", "Non, elles ne sont nulle part."], r: ["ngn.part"] },
        ] },
        // ── 5.17: production — from Spanish ──
        { id: "f5.17", ex: "5.17", t: "translate", end: true, title: "Dilo en francés", how: "Traduce como se escribe, con **ne**, y sin *pas*.", items: [
          { q: "No como ni carne ni pescado.", a: ["Je ne mange ni viande ni poisson."], also: ["Moi, je ne mange ni viande ni poisson.", "Je ne mange pas de viande ni de poisson."], r: ["ngn.ni"] },
          { q: "No tengo ningún problema.", a: ["Je n'ai aucun problème.", "Je n'ai aucun souci."], also: ["Je n'ai aucun problème, moi."], r: ["ngn.aucun"] },
          { q: "No vamos a ningún lado.", a: ["Nous n'allons nulle part.", "On ne va nulle part.", "Nous ne partons nulle part.", "On ne part nulle part."], also: ["Nous, on ne va nulle part."], r: ["ngn.part"] },
          { q: "Nunca más lo volveré a ver. (a él)", a: ["Je ne le reverrai plus jamais.", "Je ne le reverrai jamais plus.", "Je ne le verrai plus jamais.", "Je ne le verrai jamais plus.", "Je ne vais plus jamais le revoir.", "Plus jamais je ne le reverrai.", "Je ne le reverrai jamais."], also: ["Je ne vais plus jamais le voir.", "Plus jamais je ne le verrai.", "Jamais plus je ne le reverrai."], r: ["ngn.plus"] },
          { q: "Se fue sin despedirse de nadie. (ella)", a: ["Elle est partie sans dire au revoir à personne.", "Elle est partie sans saluer personne."], also: ["Elle s'en est allée sans dire au revoir à personne.", "Elle est partie sans dire adieu à personne.", "Elle est partie sans prendre congé de personne."], r: ["ngn.plus"] },
          { q: "Ninguno de mis amigos habla francés.", a: ["Aucun de mes amis ne parle français."], also: ["Aucun de mes amis ne parle le français."], r: ["ngn.aucun"] },
          { q: "Ni Ana ni Luis quieren venir.", a: ["Ni Ana ni Luis ne veulent venir.", "Ni Ana ni Luis ne veut venir."], also: ["Ni Luis ni Ana ne veulent venir."], r: ["ngn.ni"] },
          { q: "No encuentro mi celular en ningún lado.", a: ["Je ne trouve mon téléphone nulle part.", "Je ne trouve mon portable nulle part.", "Je ne trouve nulle part mon téléphone.", "Je ne trouve nulle part mon portable."], also: ["Je ne trouve mon téléphone portable nulle part.", "Je ne trouve nulle part mon téléphone portable.", "Je ne retrouve mon téléphone nulle part.", "Je n'arrive à trouver mon téléphone nulle part.", "Mon téléphone, je ne le trouve nulle part."], r: ["ngn.part"] },
          { q: "Ya no hay nada que hacer.", a: ["Il n'y a plus rien à faire.", "On ne peut plus rien faire."], also: ["Il ne reste plus rien à faire."], r: ["ngn.plus"] },
        ] },
        // ── soit … soit ──
        { id: "fx.ngn.3", t: "translate", end: true, title: "O… o…, ni… ni…", how: "Traduce. Para elegir: **soit … soit**. Para negar las dos: **ne … ni … ni**.", items: [
          { q: "Tomamos o el tren o el avión.", a: ["On prend soit le train, soit l'avion.", "Nous prenons soit le train, soit l'avion."], also: ["On prend ou le train ou l'avion.", "On va prendre soit le train, soit l'avion."], r: ["ngn.ni"] },
          { q: "Llego o el lunes o el martes.", a: ["J'arrive soit lundi, soit mardi."], also: ["J'arrive soit le lundi, soit le mardi.", "J'arriverai soit lundi, soit mardi.", "J'arrive ou lundi ou mardi."], r: ["ngn.ni"] },
          { q: "No me gusta ni el frío ni la lluvia.", a: ["Je n'aime ni le froid ni la pluie."], r: ["ngn.ni"] },
          { q: "O está enfermo o está cansado.", a: ["Soit il est malade, soit il est fatigué.", "Il est soit malade, soit fatigué."], also: ["Ou il est malade ou il est fatigué."], r: ["ngn.ni"] },
          { q: "No tenemos ni tiempo ni dinero.", a: ["Nous n'avons ni temps ni argent.", "On n'a ni temps ni argent."], also: ["Nous n'avons ni le temps ni l'argent.", "On n'a ni le temps ni l'argent."], r: ["ngn.ni"] },
          { q: "Puedes pagar o con tarjeta o en efectivo.", a: ["Tu peux payer soit par carte, soit en espèces."], also: ["Vous pouvez payer soit par carte, soit en espèces.", "Tu peux payer soit par carte, soit en liquide.", "Tu peux payer soit avec une carte, soit en espèces.", "On peut payer soit par carte, soit en espèces."], r: ["ngn.ni"] },
          { q: "O me ayudas o me voy.", a: ["Soit tu m'aides, soit je pars.", "Soit tu m'aides, soit je m'en vais."], also: ["Ou tu m'aides ou je pars.", "Soit vous m'aidez, soit je pars."], r: ["ngn.ni"] },
          { q: "Ella no come ni carne ni queso.", a: ["Elle ne mange ni viande ni fromage."], r: ["ngn.ni"] },
        ] },
        // ── 5.18: production — write your own ──
        { id: "f5.18", ex: "5.18", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Dos cosas que no comes o no tomas nunca.", model: ["Je ne mange ni olives ni champignons, et je ne bois jamais de bière."], check: ["ne … ni … ni, sin artículo"], r: ["ngn.ni"] },
          { q: "Algo que no volverás a hacer nunca. ¿Por qué?", model: ["Je ne prêterai plus jamais ma voiture : mon cousin me l'a rendue cassée."], check: ["ne … plus jamais"], r: ["ngn.plus"] },
          { q: "Perdiste algo y lo buscaste por toda la casa.", model: ["J'ai cherché ma bague partout, mais je ne l'ai trouvée nulle part."], check: ["nulle part al final"], r: ["ngn.part"] },
          { q: "¿De qué no tienes ninguna duda, ninguna gana, ninguna idea?", model: ["Je n'ai aucun doute : c'est le bon choix. Mais je n'ai aucune envie de déménager."], check: ["aucun / aucune según el género"], r: ["ngn.aucun"] },
          { q: "Un domingo tranquilo: no vas a ningún lado, no ves a nadie.", model: ["Le dimanche, je ne vais nulle part et je ne vois personne. Je lis dans mon lit."], check: ["ne … nulle part", "ne … personne"], r: ["ngn.part"] },
          { q: "Un lugar que cambió mucho: ¿qué ya no hay?", model: ["Dans mon village, il n'y a plus personne en hiver. L'école est fermée et il n'y a plus rien à faire."], check: ["plus personne, plus rien"], r: ["ngn.plus"] },
          { q: "Alguien salió de tu vida sin decir nada. Cuéntalo.", model: ["Il est parti un matin, sans rien dire et sans prévenir personne."], check: ["sans rien, sans … personne, sin ne"], r: ["ngn.plus"] },
          { q: "Una mala noche en un hotel: todo lo que faltaba.", model: ["Il n'y avait ni eau chaude ni savon. Aucune lampe ne marchait."], check: ["ni … ni", "aucune … ne"], r: ["ngn.aucun"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "5.14": "f5.14", "5.15": "f5.15", "5.16": "f5.16", "5.17": "f5.17", "5.18": "f5.18" });
