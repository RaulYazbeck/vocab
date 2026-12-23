// ── EL DIARIO DE ESCRITURA (FRANÇAIS) ──
// The French writing journal: the same shape as the German one
// (js/course/writing.js). The task is in Spanish, the title and the starters
// in French (tap one to type it); the words asked: A1 40 · A2 80 · B1 160
// (CXF.journalMin — DELF B1's essay is 160 words or more). Saved as written,
// never graded here: it goes into the learning log for Claude to correct.
//   { id, th: its theme, lv: "A1" | "A2" | "B1", de: a title (French), t: the
//     situation (Spanish), help: starters, min?: words, sec?: only once this
//     section is done (it practises that section's grammar) }
// Later packs may add their own with cxJournal([...]).
//
// The themes of ✍️ Escritura, each with a one-line task per level — used
// when the theme has no prompt of its own at that level.
cxJournalThemes([
  { id: "me", ico: "👋", name: "Yo y mi familia", de: "Moi et ma famille",
    A1: "Preséntate, o presenta a alguien de tu familia: nombre, edad, dónde vive, qué hace y qué le gusta.",
    A2: "Un día o una fiesta en familia que recuerdas: quién estaba, qué hicieron, qué tuvo de especial.",
    B1: "La vida en familia en México y en Francia: en qué se parecen, en qué no, y qué te gustaría conservar de cada una." },
  { id: "home", ico: "🏠", name: "La casa", de: "À la maison",
    A1: "Tu departamento o tu cuarto: qué hay, qué te gusta y qué falta.",
    A2: "Cómo encontraste el lugar donde vives, o cómo sería el departamento de tus sueños.",
    B1: "¿Vivir en el centro o en las afueras? Compara las dos opciones y di qué prefieres y por qué." },
  { id: "day", ico: "⏰", name: "El día a día", de: "Mon quotidien",
    A1: "Un día normal: mañana, mediodía y noche, qué haces y a qué hora.",
    A2: "Ayer, desde que te levantaste hasta que te acostaste: qué hiciste y cómo te fue.",
    B1: "Una costumbre que quieres cambiar en tu vida diaria: por qué, y cómo piensas lograrlo." },
  { id: "food", ico: "🥖", name: "La comida", de: "À table",
    A1: "Qué comes y qué tomas en un día, qué te gusta y qué no.",
    A2: "Un platillo de tu país: qué lleva, cómo se prepara y cuándo se come.",
    B1: "¿Es fácil comer sano hoy en día? Da tu opinión con ejemplos de tu vida." },
  { id: "shop", ico: "🛒", name: "Compras y dinero", de: "Les courses",
    A1: "Tu lista del súper: qué necesitas, cuánto, y dónde lo compras.",
    A2: "Una compra que salió mal: qué compraste, qué problema tenía y qué hiciste.",
    B1: "Comprar por internet o en las tiendas del barrio: ventajas, desventajas y tu opinión." },
  { id: "city", ico: "🚇", name: "La ciudad y el transporte", de: "En ville",
    A1: "Tu barrio: qué hay, qué está cerca y cómo te mueves.",
    A2: "Explícale a un amigo cómo llegar a tu casa desde la estación.",
    B1: "¿Hay que prohibir los carros en el centro de las ciudades? Da tu opinión y tus razones." },
  { id: "travel", ico: "🧳", name: "Viajes", de: "En voyage",
    A1: "Un lugar que te gusta: dónde está, qué hay y cómo es el clima.",
    A2: "Tu último viaje: a dónde fuiste, con quién, qué viste y qué comiste.",
    B1: "Un viaje en el que algo salió mal: cuenta qué pasó, cómo te sentiste y cómo terminó." },
  { id: "free", ico: "🎨", name: "Tiempo libre", de: "Mon temps libre",
    A1: "Qué te gusta hacer el fin de semana, y qué no haces nunca.",
    A2: "Una película, una serie o un libro que te gustó: de qué trata y por qué te gustó.",
    B1: "¿Pasamos demasiado tiempo frente a las pantallas? Da tu opinión, con ejemplos." },
  { id: "work", ico: "💼", name: "Trabajo y estudios", de: "Le travail",
    A1: "Tu trabajo o tus estudios: dónde, a qué hora, con quién y si te gusta.",
    A2: "Tu primer día en un trabajo o en una escuela: cómo fue y a quién conociste.",
    B1: "¿Trabajar desde casa o en la oficina? Compara las dos y explica qué te conviene." },
  { id: "health", ico: "🩺", name: "La salud", de: "La santé",
    A1: "Hoy no te sientes bien: di qué te duele y qué vas a hacer.",
    A2: "Una vez que te enfermaste: qué tenías, a dónde fuiste y qué te dijo el doctor.",
    B1: "Qué hace falta para vivir bien y sin estrés: tus consejos, con razones." },
  { id: "admin", ico: "🗂️", name: "Trámites y cartas", de: "Les démarches",
    A1: "Un mensaje corto a una oficina: quién eres, qué necesitas y cuándo puedes ir.",
    A2: "Un correo a tu casero: algo no funciona en el departamento; explica y pide que lo arreglen.",
    B1: "Un correo de reclamación: explica el problema con detalle, lo que ya hiciste y lo que pides." },
  { id: "people", ico: "💬", name: "Amigos y vecinos", de: "Les autres",
    A1: "Tu mejor amigo o amiga: cómo es, qué hace y qué hacen juntos.",
    A2: "Cómo conociste a un buen amigo: dónde, cuándo y qué pasó después.",
    B1: "¿Se puede tener una amistad de verdad por internet? Da tu opinión con ejemplos." },
]);

cxJournal([
  // ── A1 · 40 words ──
  { id: "w.me", th: "me", lv: "A1", de: "Je me présente", t: "Preséntate: tu nombre, tu edad, de dónde eres, dónde vives, qué haces y qué te gusta.", help: ["Je m'appelle …", "J'ai … ans.", "Je viens de …", "J'habite à …", "J'aime …"] },
  { id: "w.family", th: "me", lv: "A1", de: "Ma famille", t: "Presenta a tu familia: quiénes son, cuántos años tienen, dónde viven y qué hacen.", help: ["Dans ma famille, il y a …", "Mon frère s'appelle …", "Ma mère habite …", "Ils ont …"], sec: "s0.poss" },
  { id: "w.notlike", th: "food", lv: "A1", de: "Je n'aime pas ça", t: "Tres cosas que no te gustan o que no tienes, y qué prefieres.", help: ["Je n'aime pas …", "Je ne mange pas de …", "Je n'ai pas de …", "Je préfère …"], sec: "s0.neg" },
  { id: "w.breakfast", th: "food", lv: "A1", de: "Mes repas", t: "¿Qué comes y qué tomas en la mañana, a mediodía y en la noche? Di también cuánto.", help: ["Le matin, je mange du …", "À midi, je prends de la …", "Je bois beaucoup de …", "Le soir, …"], sec: "s0.partitif" },
  { id: "w.list", th: "shop", lv: "A1", de: "La liste de courses", t: "Un amigo va a hacer el súper por ti. Escríbele qué necesitas, cuánto y dónde comprarlo.", help: ["Salut ! Il n'y a plus de …", "Il faut un kilo de …", "Tu peux acheter … ?", "Merci beaucoup !"], sec: "s0.partitif" },
  { id: "w.flat", th: "home", lv: "A1", de: "Mon appartement", t: "Describe tu departamento: los cuartos, los muebles, los colores, y qué no hay.", help: ["J'habite dans un … appartement.", "Il y a …", "La cuisine est …", "Il n'y a pas de …"], sec: "s0.plural" },
  { id: "w.day", th: "day", lv: "A1", de: "Ma journée", t: "Un día normal entre semana: a qué hora te levantas, trabajas, comes y te duermes.", help: ["Je me lève à …", "Le matin, …", "À midi, …", "Le soir, je …"], sec: "s0.num" },
  { id: "w.town", th: "city", lv: "A1", de: "Mon quartier", t: "Tu barrio: qué hay, dónde está cada cosa y a dónde vas cada semana.", help: ["Dans mon quartier, il y a …", "La boulangerie est …", "Le samedi, je vais au …", "C'est …"], sec: "s0.place" },
  { id: "w.newfriend", th: "people", lv: "A1", de: "Un message à un correspondant", t: "Vas a escribirte con alguien de Francia. Preséntate en dos líneas y hazle al menos cuatro preguntas.", help: ["Bonjour ! Je m'appelle …", "Tu habites où ?", "Est-ce que tu aimes … ?", "Qu'est-ce que tu fais … ?"], sec: "s0.wq" },
  { id: "w.photo", th: "me", lv: "A1", de: "Une photo", t: "Mira una foto tuya con otras personas: di quiénes son, cómo son y dónde están.", help: ["Sur la photo, il y a …", "C'est …", "Il est …", "Elle est …", "Nous sommes …"], sec: "s0.cest" },
  { id: "w.invite", th: "people", lv: "A1", de: "Une invitation", t: "Invita a un amigo a tu casa el sábado: a qué hora, para qué, quién viene y qué puede traer.", help: ["Salut … !", "Samedi, je fais …", "Tu veux venir … ?", "À samedi !"] },
  { id: "w.weekend", th: "free", lv: "A1", de: "Mon week-end", t: "¿Qué vas a hacer el fin de semana? Cuenta tus planes para el sábado y el domingo.", help: ["Samedi, je vais …", "Le soir, on va …", "Dimanche, je ne vais pas …", "Je voudrais …"], sec: "s0.verbs" },

  // ── A2 · 80 words ──
  { id: "w.yesterday", th: "day", lv: "A2", de: "Hier", t: "Cuenta tu día de ayer, de la mañana a la noche: qué hiciste, a quién viste, qué comiste y cómo te fue.", help: ["Hier matin, j'ai …", "Ensuite, je suis allé(e) …", "À midi, …", "Le soir, …"], sec: "s1.pc" },
  { id: "w.trip", th: "travel", lv: "A2", de: "Une carte postale", t: "Estás de viaje. Escríbele a un amigo: dónde estás, cómo está el clima, qué has visto y qué vas a hacer mañana.", help: ["Cher … / Chère …,", "Je suis en vacances à …", "Hier, j'ai visité …", "Demain, on va …", "Bises,"] },
  { id: "w.apology", th: "people", lv: "A2", de: "Désolé, je ne peux pas venir", t: "Un amigo te invitó a su cumpleaños y no puedes ir. Dale las gracias, discúlpate, explica por qué y propón otro día.", help: ["Merci pour ton invitation !", "Malheureusement, je ne peux pas …", "parce que …", "On peut se voir … ?"] },
  { id: "w.recipe", th: "food", lv: "A2", de: "Une recette de chez moi", t: "Un amigo francés quiere cocinar algo mexicano. Dale una receta: qué necesita, qué hace primero y qué después.", help: ["Il faut …", "D'abord, …", "Ensuite, tu ajoutes …", "À la fin, …", "Bon appétit !"] },
  { id: "w.landlord", th: "admin", lv: "A2", de: "Un problème dans l'appartement", t: "En tu departamento algo no funciona. Escríbele al dueño: qué pasa, desde cuándo, y pide que alguien vaya.", help: ["Madame, Monsieur,", "Je vous écris parce que …", "Depuis lundi, …", "Est-ce que quelqu'un peut … ?", "Cordialement,"] },
  { id: "w.doctor", th: "health", lv: "A2", de: "Je suis malade", t: "Hoy no puedes ir a trabajar. Escríbele a tu jefe: qué tienes, qué dijo el doctor y cuándo regresas.", help: ["Bonjour,", "Je ne peux pas venir aujourd'hui …", "J'ai mal à …", "Le médecin a dit …", "Je reviens …"] },
  { id: "w.compare", th: "city", lv: "A2", de: "Deux villes", t: "Compara dos ciudades que conoces: el tamaño, los precios, la gente, el transporte. ¿Cuál prefieres?", help: ["… est plus grand que …", "Les gens sont …", "C'est moins cher …", "Je préfère … parce que …"], sec: "s1.comp" },
  { id: "w.film", th: "free", lv: "A2", de: "Un film que j'ai aimé", t: "Cuenta una película o una serie que te gustó: de qué trata, quién sale y por qué la recomiendas.", help: ["J'ai vu …", "C'est l'histoire de …", "J'ai aimé …", "Je le conseille parce que …"] },
  { id: "w.firstday", th: "work", lv: "A2", de: "Mon premier jour", t: "Tu primer día en un trabajo, en una escuela o en una ciudad nueva: cómo era el lugar, a quién conociste, qué sentiste.", help: ["Le premier jour, …", "Il y avait …", "J'étais …", "J'ai rencontré …"] },
  { id: "w.directions", th: "city", lv: "A2", de: "Pour venir chez moi", t: "Un amigo llega en tren y viene a tu casa por primera vez. Explícale el camino paso a paso.", help: ["Tu sors de la gare et …", "Tu prends le bus …", "Tu descends à …", "Tu tournes à …", "C'est en face de …"] },

  { id: "w.habits", th: "day", lv: "A2", de: "Mes petites habitudes", t: "¿Qué haces siempre, seguido y a veces? Cuenta tus costumbres entre semana y el fin de semana, y algo que todavía no haces pero quieres hacer.", help: ["Le matin, je … toujours …", "Je … souvent …", "Le week-end, …", "Je n'ai pas encore …"], sec: "s1.order" },
  { id: "w.nevermore", th: "me", lv: "A2", de: "Jamais, plus, rien", t: "Lo que nunca has hecho, lo que ya no haces y lo que solo haces en vacaciones. Explica por qué.", help: ["Je n'ai jamais …", "Avant, … mais je ne … plus …", "Je ne … que …", "Personne ne …"], sec: "s1.neg2" },
  { id: "w.present", th: "people", lv: "A2", de: "Un cadeau", t: "Es el cumpleaños de alguien que quieres mucho. Cuenta quién es, qué le vas a regalar, por qué, y qué le vas a escribir en la tarjeta.", help: ["C'est l'anniversaire de …", "Je lui achète …", "Je vais lui dire …", "Il / Elle aime …"], sec: "s1.coi" },
  { id: "w.market", th: "food", lv: "A2", de: "Au marché", t: "Vas al mercado de tu ciudad: cuándo vas, qué compras y cuánto, qué ya no hay cuando llegas tarde y qué te dice el vendedor.", help: ["J'y vais …", "Des tomates ? J'en prends …", "Il n'y en a plus …", "Le vendeur me dit …"], sec: "s1.yen" },
  { id: "w.interview", th: "work", lv: "A2", de: "Mes questions", t: "Vas a entrevistar a una persona que admiras. Di quién es y escribe al menos ocho preguntas: su trabajo, su vida, sus gustos.", help: ["Qu'est-ce que vous … ?", "Qu'est-ce qui vous plaît … ?", "Quel est … ?", "Avec qui … ?", "De quoi … ?"], sec: "s1.quel" },
  { id: "w.whereis", th: "city", lv: "A2", de: "Où est-ce que ça se trouve ?", t: "Un amigo va a pasar una semana en tu departamento mientras tú no estás. Dile dónde están las cosas en la casa y qué hay cerca: el súper, la parada, un buen café.", help: ["Les clés sont …", "Dans la cuisine, …", "En face de l'immeuble, il y a …", "C'est tout près de …"], sec: "s1.prep" },
  { id: "w.sincewhen", th: "me", lv: "A2", de: "Depuis quand ?", t: "Tu vida en fechas: desde cuándo vives en tu ciudad, cuánto tiempo viviste en otra, hace cuánto conociste a alguien importante y qué vas a hacer dentro de un año.", help: ["J'habite à … depuis …", "J'ai vécu à … pendant …", "Il y a … ans, …", "Dans un an, …"], sec: "s1.time" },
  { id: "w.houserules", th: "home", lv: "A2", de: "Les règles de la maison", t: "Llega un nuevo compañero de departamento. Explícale las reglas: qué hay que hacer, qué no se puede, qué tiene que pagar y por qué.", help: ["Il faut …", "Il ne faut pas …", "Tu peux …, mais tu ne peux pas …", "On doit … parce que …"], sec: "s1.modal" },
  { id: "w.childhood", th: "me", lv: "A2", de: "Quand j'étais petit", t: "Tu infancia: dónde vivías, cómo eras, qué hacías en las vacaciones, y un día que nunca vas a olvidar.", help: ["Quand j'étais petit(e), …", "Tous les étés, on …", "Un jour, …", "Tout à coup, …"], sec: "s1.pcim" },
  { id: "w.dream", th: "free", lv: "A2", de: "Mes rêves et mes envies", t: "¿Con qué sueñas? ¿Qué necesitas para lograrlo y en quién piensas cuando lo imaginas? Cuenta también qué se te antoja hacer este año.", help: ["Je rêve de …", "J'ai besoin de …", "Je pense souvent à …", "Cette année, j'ai envie de …"], sec: "s1.verbprep" },
  { id: "w.tenyears", th: "me", lv: "A2", de: "Dans dix ans", t: "Imagina tu vida dentro de diez años: dónde vivirás, en qué trabajarás, quién estará contigo y qué podrás hacer que hoy no puedes.", help: ["Dans dix ans, je serai …", "J'habiterai …", "Je pourrai …", "Quand j'aurai …, je …"], sec: "s1.fu" },
  { id: "w.beautiful", th: "travel", lv: "A2", de: "Un bel endroit", t: "Describe el lugar más bonito que conoces: qué hay, de qué color es, qué es viejo y qué es nuevo, y cuándo fuiste la última vez.", help: ["C'est un bel endroit …", "Il y a de vieilles maisons …", "La plus belle rue …", "J'y suis allé(e) l'année dernière …"], sec: "s1.adj" },
  { id: "w.resolutions", th: "health", lv: "A2", de: "Mes bonnes résolutions", t: "Es enero. Cuenta qué decidiste hacer este año, qué vas a dejar de hacer, qué quieres aprender y para qué.", help: ["J'ai décidé de …", "Je vais arrêter de …", "Je veux apprendre à …", "… pour être en forme", "Avant de dormir, …"], sec: "s1.inf" },
  { id: "w.hotelmail", th: "admin", lv: "A2", de: "Un mail à l'hôtel", t: "Escríbele un correo amable a un hotel: quisieras un cuarto para dos noches, preguntas si podrían darte uno tranquilo y si sería posible llegar tarde.", help: ["Bonjour Madame, bonjour Monsieur,", "Je voudrais réserver …", "Est-ce que vous pourriez … ?", "Est-ce que ce serait possible de … ?", "Cordialement,"], sec: "s1.co" },
  { id: "w.neighbours", th: "home", lv: "A2", de: "Mon immeuble", t: "Tu edificio o tu calle: ¿quién vive ahí? Qué hacen todos los días, qué hace cada uno, qué les gusta a algunos y qué no les gusta a otros.", help: ["Tous les matins, …", "Chacun a …", "Certains voisins …, d'autres …", "Il y a plusieurs …"], sec: "s1.tout" },

  // ── B1 · 160 words (DELF B1: a letter, a forum post, an essay) ──
  { id: "w.forum", th: "free", lv: "B1", de: "Le forum : vivre sans téléphone ?", t: "En un foro preguntan: «¿Podrías vivir una semana sin teléfono?». Escribe tu respuesta: tu opinión, dos razones y un ejemplo tuyo.", help: ["Bonjour à tous,", "À mon avis, …", "D'un côté, … de l'autre, …", "Par exemple, …", "Et vous, qu'en pensez-vous ?"] },
  { id: "w.complaint", th: "admin", lv: "B1", de: "Une réclamation", t: "Compraste algo por internet: llegó tarde y roto, y nadie te contesta. Escribe un correo formal: cuenta lo que pasó, lo que ya hiciste y lo que pides.", help: ["Madame, Monsieur,", "Le …, j'ai commandé …", "Malheureusement, …", "Je vous demande donc de …", "Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées."] },
  { id: "w.adventure", th: "travel", lv: "B1", de: "Un voyage pas comme les autres", t: "Cuenta un viaje en el que nada salió como esperabas: la situación, lo que pasó, cómo te sentiste y qué aprendiste.", help: ["C'était en …", "Il faisait …", "Tout à coup, …", "J'étais vraiment …", "Finalement, …"] },
  { id: "w.article", th: "city", lv: "B1", de: "Une ville sans voitures", t: "El periódico de tu ciudad pide opiniones: ¿hay que prohibir los carros en el centro? Escribe un texto con tu opinión, un argumento en contra y una propuesta.", help: ["Aujourd'hui, on parle beaucoup de …", "Je suis pour … / contre …", "Certains disent que …", "Cependant, …", "Pour conclure, …"] },
  { id: "w.advice", th: "people", lv: "B1", de: "Des conseils à un ami", t: "Un amigo quiere irse a vivir a Francia y tiene miedo. Contéstale: cuéntale tu experiencia (real o inventada) y dale al menos tres consejos.", help: ["Salut … !", "J'ai bien reçu ton message …", "Quand je suis arrivé(e), …", "À ta place, je …", "Tu devrais …"] },
  { id: "w.language", th: "work", lv: "B1", de: "Apprendre une langue", t: "¿Cuál es la mejor manera de aprender un idioma: en clase, solo o viviendo en el país? Da tu opinión, con ventajas, desventajas y tu propia experiencia.", help: ["Selon moi, …", "L'avantage, c'est que …", "En revanche, …", "Moi, j'ai commencé …", "En conclusion, …"] },
  { id: "w.traditions", th: "me", lv: "B1", de: "Une fête de mon pays", t: "Una revista francesa publica un número sobre las fiestas del mundo. Presenta una de tu país: su historia, cómo se festeja y qué significa para ti.", help: ["Dans mon pays, …", "Cette fête a lieu …", "On prépare …", "Quand j'étais petit(e), …", "Pour moi, c'est …"] },
  { id: "w.health", th: "health", lv: "B1", de: "Vivre mieux", t: "Tu empresa quiere que los empleados estén mejor. Escríbele a tu jefa con tres propuestas (deporte, comida, horarios…) y explica por qué ayudarían.", help: ["Madame,", "Je me permets de vous écrire …", "Je propose de …", "Cela permettrait de …", "Dans l'attente de votre réponse, …"] },
  // (Session 8 · Stage 2A: they open with their lesson)
  { id: "w.person", th: "people", lv: "B1", de: "Quelqu'un qui compte pour moi", t: "Presenta a la persona que más te ha marcado: alguien que…, a quien le debes…, con quien…. Cuenta el día en que la conociste, lo que te enseñó y lo que te gusta de ella.", help: ["C'est quelqu'un qui …", "Je me souviens du jour où …", "Ce que j'aime chez lui / elle, c'est …", "La personne avec qui …"], sec: "s2.relprep" },
  { id: "w.wishes", th: "home", lv: "B1", de: "Ce que je voudrais changer", t: "Vives con otras personas (familia, pareja, compañeros) y hay cosas que no funcionan. Escríbeles una carta amable: qué te gusta, qué te molesta, qué quisieras que hicieran y qué esperas.", help: ["Je suis content(e) que …", "J'aimerais que …", "Il faut que nous …", "J'espère que …"], sec: "s2.sjuse" },
  { id: "w.debate", th: "work", lv: "B1", de: "La semaine de quatre jours", t: "En un foro preguntan si hay que trabajar solo cuatro días por semana. Da tu opinión: qué crees, qué dudas, con qué condiciones funcionaría y para qué serviría.", help: ["Je pense que …", "Je ne crois pas que …", "… à condition que …", "… pour que …", "Bien que …"], sec: "s2.conj" },
  { id: "w.project", th: "me", lv: "B1", de: "Quand je pourrai …", t: "Un proyecto grande que tienes (mudarte, poner un negocio, aprender algo). Explica qué harás en cuanto puedas, cuando tengas el dinero o el tiempo, y qué harás si algo sale mal.", help: ["Dès que je pourrai, …", "Quand j'aurai …", "Si ça ne marche pas, …", "Ensuite, …"], sec: "s2.quand" },
  { id: "w.info", th: "admin", lv: "B1", de: "Demander des informations", t: "Quieres inscribirte en un curso de francés en Montreal. Escribe un correo formal para pedir información: si quedan lugares, cuánto cuesta, qué documentos se necesitan, dónde podrías vivir.", help: ["Madame, Monsieur,", "Je voudrais savoir si …", "Pourriez-vous me dire … ?", "J'aimerais aussi savoir ce que …", "Cordialement,"], sec: "s2.indq" },
  { id: "w.gossip", th: "free", lv: "B1", de: "Il m'a dit que …", t: "Cuenta una conversación que tuviste hace poco y que te sorprendió: qué te dijo la otra persona, qué te preguntó, qué te pidió y qué le contestaste tú.", help: ["Il / Elle m'a dit que …", "Je lui ai demandé si …", "Il / Elle m'a demandé de …", "J'ai répondu que …"], sec: "s2.disc" },
]);
