// The words Session 3 appended to the French decks (PLAN-FR.md §10,
// tools/decks/PARITY.md). Kept as data so `append.mjs --check` can prove each
// one sits at the end of its deck, after every word that was there before.
// Each card is in the decks' own format: en (Spanish), fr, hint (Spanish),
// g for an l' noun, one example { fr, en }.
export const ADDITIONS = {
  a1_saludos: [
    { en: "mucho gusto (al conocer a alguien)", fr: "enchanté", hint: "expresión (al presentarse; una mujer la escribe con una e más)", examples: [{ fr: "Enchanté, je m'appelle Hugo.", en: "Mucho gusto, me llamo Hugo." }] },
    { en: "que tenga buen día", fr: "bonne journée", hint: "despedida (de día)", examples: [{ fr: "Merci, bonne journée !", en: "¡Gracias, que tenga buen día!" }] },
    { en: "que tenga buena noche", fr: "bonne soirée", hint: "despedida (por la tarde y la noche)", examples: [{ fr: "Au revoir, bonne soirée !", en: "¡Adiós, que pase buena noche!" }] },
    { en: "mis mejores deseos", fr: "meilleurs vœux", hint: "felicitación (sobre todo de Año Nuevo)", examples: [{ fr: "Meilleurs vœux pour la nouvelle année !", en: "¡Mis mejores deseos para el año nuevo!" }] },
  ],
  a1_numeros: [
    { en: "cero", fr: "zéro", hint: "número", examples: [{ fr: "Mon numéro commence par zéro six.", en: "Mi número empieza con cero seis." }] },
    { en: "setenta y uno", fr: "soixante et onze", hint: "número (60 + 11)", examples: [{ fr: "Ma grand-mère a soixante et onze ans.", en: "Mi abuela tiene setenta y un años." }] },
    { en: "noventa y uno", fr: "quatre-vingt-onze", hint: "número (4 × 20 + 11)", examples: [{ fr: "Il habite au quatre-vingt-onze, rue de la République.", en: "Vive en el número noventa y uno de la calle de la República." }] },
  ],
  a1_familia: [
    { en: "la familia", fr: "la famille", hint: "sustantivo", examples: [{ fr: "Ma famille habite à Guadalajara.", en: "Mi familia vive en Guadalajara." }] },
    { en: "el niño / la niña (el hijo)", fr: "l'enfant", g: "mf", hint: "sustantivo (un enfant / une enfant)", examples: [{ fr: "Nous avons deux enfants.", en: "Tenemos dos hijos." }] },
    { en: "el hombre", fr: "l'homme", g: "m", hint: "sustantivo masculino (la h no se pronuncia)", examples: [{ fr: "Cet homme est le père de Chloé.", en: "Ese señor es el papá de Chloé." }] },
  ],
  a1_comida: [
    { en: "la pera", fr: "la poire", hint: "sustantivo", examples: [{ fr: "Je voudrais un kilo de poires.", en: "Quisiera un kilo de peras." }] },
    { en: "para llevar", fr: "à emporter", hint: "expresión (en un café o restaurante)", examples: [{ fr: "Un café à emporter, s'il vous plaît.", en: "Un café para llevar, por favor." }] },
    { en: "para comer aquí", fr: "sur place", hint: "expresión (en un café o restaurante)", examples: [{ fr: "Sur place ou à emporter ?", en: "¿Para comer aquí o para llevar?" }] },
    { en: "la baguette (el pan francés)", fr: "la baguette", hint: "sustantivo", examples: [{ fr: "Je passe à la boulangerie acheter une baguette.", en: "Paso a la panadería a comprar una baguette." }] },
    { en: "el cuernito (croissant)", fr: "le croissant", hint: "sustantivo", examples: [{ fr: "Le dimanche, on prend des croissants au petit-déjeuner.", en: "Los domingos desayunamos cuernitos." }] },
    { en: "la mermelada", fr: "la confiture", hint: "sustantivo (para untar en el pan del desayuno)", examples: [{ fr: "Tu veux du beurre et de la confiture ?", en: "¿Quieres mantequilla y mermelada?" }] },
  ],
  a1_compras: [
    { en: "la bolsa", fr: "le sac", hint: "sustantivo", examples: [{ fr: "Vous voulez un sac ? — Non merci, j'en ai un.", en: "¿Quiere una bolsa? — No, gracias, traigo una." }] },
    { en: "el estanquillo (vende timbres, boletos y periódicos)", fr: "le bureau de tabac", hint: "sustantivo (en la calle lo señala un rombo rojo)", examples: [{ fr: "On achète des timbres au bureau de tabac.", en: "Los timbres se compran en el estanquillo." }] },
  ],
  a1_transporte: [
    { en: "el boleto (de metro, de autobús)", fr: "le ticket", hint: "sustantivo (para el metro o el autobús; para el tren: le billet)", examples: [{ fr: "J'ai acheté un ticket de métro.", en: "Compré un boleto de metro." }] },
  ],
  a1_ciudad: [
    { en: "arriba de / encima de", fr: "au-dessus de", hint: "preposición", examples: [{ fr: "La chambre est au-dessus de la cuisine.", en: "La recámara está arriba de la cocina." }] },
    { en: "ahí / aquí (estar presente)", fr: "là", hint: "adverbio (para decir que alguien está o no está)", examples: [{ fr: "Paul n'est pas là, il est au travail.", en: "Paul no está, está en el trabajo." }] },
  ],
  a1_comunicacion: [
    { en: "la lada (el código del país)", fr: "l'indicatif", g: "m", hint: "sustantivo masculino", examples: [{ fr: "L'indicatif de la France, c'est le +33.", en: "La lada de Francia es +33." }] },
    { en: "presionar / apretar (un botón)", fr: "appuyer", hint: "verbo (appuyer sur…)", examples: [{ fr: "Appuyez sur le bouton vert.", en: "Presione el botón verde." }] },
    { en: "el lugar de nacimiento", fr: "le lieu de naissance", hint: "sustantivo (en los formularios)", examples: [{ fr: "Écrivez votre date et votre lieu de naissance.", en: "Escriba su fecha y su lugar de nacimiento." }] },
  ],
  a1_ocio: [
    { en: "favorito / preferido", fr: "préféré", hint: "participio usado como adjetivo (mon film préféré)", examples: [{ fr: "C'est mon film préféré.", en: "Es mi película favorita." }] },
    { en: "ver la tele", fr: "regarder la télé", hint: "expresión", examples: [{ fr: "Le soir, on regarde la télé en famille.", en: "En la noche vemos la tele en familia." }] },
    { en: "el juego", fr: "le jeu", hint: "sustantivo (plural: les jeux)", examples: [{ fr: "Les enfants adorent les jeux vidéo.", en: "A los niños les encantan los videojuegos." }] },
  ],
  a1_adjetivos: [
    { en: "totalmente / exactamente", fr: "tout à fait", hint: "adverbio", examples: [{ fr: "Tu as tout à fait raison.", en: "Tienes toda la razón." }] },
  ],
  a1_verbos: [
    { en: "irse / salir (de un lugar)", fr: "partir", hint: "verbo", examples: [{ fr: "Le train part à huit heures.", en: "El tren sale a las ocho." }] },
    { en: "entrar", fr: "entrer", hint: "verbo", examples: [{ fr: "Entrez, je vous en prie !", en: "¡Pase, por favor!" }] },
    { en: "oler / sentir", fr: "sentir", hint: "verbo", examples: [{ fr: "Ça sent bon ici !", en: "¡Aquí huele rico!" }] },
    { en: "estar de pie (parado)", fr: "être debout", hint: "expresión", examples: [{ fr: "Dans le bus, je reste debout.", en: "En el camión me quedo parado." }] },
    { en: "ir por (algo o alguien)", fr: "aller chercher", hint: "expresión verbal", examples: [{ fr: "Je vais chercher les enfants à l'école.", en: "Voy por los niños a la escuela." }] },
    { en: "presentarse", fr: "se présenter", hint: "verbo pronominal", examples: [{ fr: "Je me présente : je m'appelle Lucía et je suis mexicaine.", en: "Me presento: me llamo Lucía y soy mexicana." }] },
  ],
  a1_funcion: [
    { en: "eso / esto (familiar)", fr: "ça", hint: "pronombre", examples: [{ fr: "Ça coûte combien ?", en: "¿Cuánto cuesta esto?" }] },
    { en: "de dónde", fr: "d'où", hint: "palabra interrogativa", examples: [{ fr: "D'où venez-vous ? — Du Mexique.", en: "¿De dónde viene? — De México." }] },
    { en: "cuánto tiempo", fr: "combien de temps", hint: "palabra interrogativa", examples: [{ fr: "Tu restes combien de temps à Paris ?", en: "¿Cuánto tiempo te quedas en París?" }] },
  ],
  a1_naturaleza: [
    { en: "hace buen tiempo", fr: "il fait beau", hint: "expresión del clima", examples: [{ fr: "Il fait beau aujourd'hui, on va au parc ?", en: "Hoy hace buen tiempo, ¿vamos al parque?" }] },
    { en: "tener frío", fr: "avoir froid", hint: "expresión (como en español: con el verbo «tener», no con «être»)", examples: [{ fr: "Ferme la fenêtre, j'ai froid.", en: "Cierra la ventana, tengo frío." }] },
    { en: "tener calor", fr: "avoir chaud", hint: "expresión (como en español: con el verbo «tener», no con «être»)", examples: [{ fr: "J'ai chaud, je peux ouvrir la fenêtre ?", en: "Tengo calor, ¿puedo abrir la ventana?" }] },
  ],
  a2_ropa: [
    { en: "quedar bien (la ropa)", fr: "aller bien", hint: "expresión («ça te va bien»)", examples: [{ fr: "Cette robe te va très bien !", en: "¡Ese vestido te queda muy bien!" }] },
  ],
  a2_tiempo: [
    { en: "el tiempo (que pasa)", fr: "le temps", hint: "sustantivo (también «el clima»)", examples: [{ fr: "Je n'ai pas le temps aujourd'hui.", en: "Hoy no tengo tiempo." }] },
    { en: "los lunes (cada lunes)", fr: "le lundi", hint: "«le» + día = cada semana", examples: [{ fr: "Le lundi, je vais à la piscine.", en: "Los lunes voy a la alberca." }] },
  ],
  a2_adjetivos_cosas: [
    { en: "feo", fr: "laid", hint: "adjetivo — femenino: laide", examples: [{ fr: "Ce bâtiment est vraiment laid.", en: "Ese edificio está bien feo." }] },
    { en: "completamente / por completo", fr: "complètement", hint: "adverbio", examples: [{ fr: "J'ai complètement oublié ton anniversaire !", en: "¡Se me olvidó por completo tu cumpleaños!" }] },
  ],
  a2_funcion: [
    { en: "de otra manera", fr: "autrement", hint: "adverbio", examples: [{ fr: "On peut le faire autrement.", en: "Se puede hacer de otra manera." }] },
    { en: "sí (para contradecir una negación)", fr: "si", hint: "respuesta a una pregunta negativa", examples: [{ fr: "Tu ne viens pas ? — Si, je viens !", en: "¿No vienes? — ¡Sí, sí voy!" }] },
  ],
  a2_verbos: [
    { en: "preferir", fr: "préférer", hint: "verbo", examples: [{ fr: "Je préfère le thé au café.", en: "Prefiero el té al café." }] },
    { en: "pasar (tiempo)", fr: "passer", hint: "verbo", examples: [{ fr: "On a passé le week-end à Lyon.", en: "Pasamos el fin de semana en Lyon." }] },
    { en: "lograrlo / poder (con algo)", fr: "y arriver", hint: "expresión verbal", examples: [{ fr: "C'est difficile, mais j'y arrive.", en: "Está difícil, pero sí puedo." }] },
  ],
  b1_expresiones: [
    { en: "el truco (consejo práctico)", fr: "l'astuce", g: "f", hint: "sustantivo femenino", examples: [{ fr: "J'ai une astuce pour apprendre le vocabulaire.", en: "Tengo un truco para aprender vocabulario." }] },
  ],
  b1_sentimientos: [
    { en: "la desgracia / la mala suerte", fr: "le malheur", hint: "sustantivo (lo contrario de le bonheur)", examples: [{ fr: "Un malheur n'arrive jamais seul.", en: "Las desgracias nunca vienen solas." }] },
  ],
  b1_hogar: [
    { en: "el tazón", fr: "le bol", hint: "sustantivo (en Francia el café con leche se toma en bol)", examples: [{ fr: "Le matin, je bois mon café dans un grand bol.", en: "En la mañana me tomo el café en un tazón grande." }] },
    { en: "regar (las plantas)", fr: "arroser", hint: "verbo", examples: [{ fr: "Tu peux arroser les plantes pendant mes vacances ?", en: "¿Puedes regar las plantas mientras estoy de vacaciones?" }] },
  ],
  b1_comida: [
    { en: "el refresco de limón (tipo Sprite)", fr: "la limonade", hint: "sustantivo (ojo: el agua de limón natural es «la citronnade»)", examples: [{ fr: "Les enfants boivent de la limonade.", en: "Los niños toman refresco de limón." }] },
    { en: "el menú del día (la comida corrida)", fr: "le menu", hint: "sustantivo (ojo: la carta del restaurante es «la carte»)", examples: [{ fr: "Le menu du midi coûte quinze euros.", en: "La comida corrida cuesta quince euros." }] },
  ],
  b1_dinero: [
    { en: "el cajero automático", fr: "le distributeur de billets", hint: "sustantivo (se dice también «le DAB»)", examples: [{ fr: "Il y a un distributeur de billets près de la gare ?", en: "¿Hay un cajero automático cerca de la estación?" }] },
  ],
  b1_trabajo: [
    { en: "el trabajito (temporal)", fr: "le petit boulot", hint: "sustantivo (familiar)", examples: [{ fr: "Pendant ses études, elle a fait des petits boulots.", en: "Mientras estudiaba, tuvo varios trabajitos." }] },
  ],
  b1_educacion: [
    { en: "la exposición (en clase)", fr: "l'exposé", g: "m", hint: "sustantivo masculino", examples: [{ fr: "Demain, je fais un exposé sur le Mexique.", en: "Mañana doy una exposición sobre México." }] },
  ],
  b1_derecho: [
    { en: "los datos de contacto (dirección, teléfono)", fr: "les coordonnées", hint: "sustantivo femenino plural", examples: [{ fr: "Laissez-moi vos coordonnées, je vous rappelle.", en: "Déjeme sus datos y le devuelvo la llamada." }] },
    { en: "la solicitud (un trámite)", fr: "la demande", hint: "sustantivo (faire une demande = solicitar)", examples: [{ fr: "J'ai fait une demande de titre de séjour.", en: "Hice la solicitud del permiso de residencia." }] },
  ],
  b1_medios: [
    { en: "cargar (la batería)", fr: "recharger", hint: "verbo", examples: [{ fr: "Je dois recharger mon portable.", en: "Tengo que cargar mi celular." }] },
  ],
  b1_transporte: [
    { en: "abrocharse el cinturón", fr: "attacher sa ceinture", hint: "expresión", examples: [{ fr: "Attachez votre ceinture, s'il vous plaît.", en: "Abróchese el cinturón, por favor." }] },
  ],
  b1_ocio: [
    { en: "el disfraz", fr: "le déguisement", hint: "sustantivo", examples: [{ fr: "Pour le carnaval, les enfants portent un déguisement.", en: "Para el carnaval, los niños se ponen un disfraz." }] },
    { en: "el ganador", fr: "le gagnant", hint: "sustantivo", examples: [{ fr: "Le gagnant reçoit un prix.", en: "El ganador recibe un premio." }] },
    { en: "el perdedor", fr: "le perdant", hint: "sustantivo", examples: [{ fr: "Il est mauvais perdant.", en: "Es mal perdedor." }] },
    { en: "echarse un clavado / bucear", fr: "plonger", hint: "verbo", examples: [{ fr: "En été, on plonge dans la mer à Marseille.", en: "En verano nos echamos clavados al mar en Marsella." }] },
  ],
  b1_cantidades: [
    { en: "medir", fr: "mesurer", hint: "verbo", examples: [{ fr: "Je mesure un mètre soixante-dix.", en: "Mido un metro setenta." }] },
    { en: "pesar", fr: "peser", hint: "verbo", examples: [{ fr: "Le colis pèse deux kilos.", en: "El paquete pesa dos kilos." }] },
  ],
  b1_verbos_regulares: [
    { en: "conectar (a la corriente)", fr: "brancher", hint: "verbo", examples: [{ fr: "Tu peux brancher l'ordinateur ?", en: "¿Puedes conectar la compu?" }] },
    { en: "comprobar / notar (un hecho)", fr: "constater", hint: "verbo", examples: [{ fr: "J'ai constaté qu'il manquait un document.", en: "Noté que faltaba un documento." }] },
    { en: "molestar / incomodar", fr: "gêner", hint: "verbo", examples: [{ fr: "Ça vous gêne si j'ouvre la fenêtre ?", en: "¿Le molesta si abro la ventana?" }] },
    { en: "renunciar (a algo)", fr: "renoncer", hint: "verbo (renoncer à…)", examples: [{ fr: "Il a renoncé à son voyage.", en: "Renunció a su viaje." }] },
    { en: "atrapar / agarrar", fr: "attraper", hint: "verbo", examples: [{ fr: "J'ai attrapé un rhume.", en: "Agarré un resfriado." }] },
    { en: "empujar", fr: "pousser", hint: "verbo (lo contrario de «tirer»)", examples: [{ fr: "Poussez la porte pour entrer.", en: "Empuje la puerta para entrar." }] },
    { en: "jalar", fr: "tirer", hint: "verbo (ojo: no es «tirar»; tirar a la basura = jeter)", examples: [{ fr: "Pour ouvrir, tirez la porte.", en: "Para abrir, jale la puerta." }] },
    { en: "saltar / brincar", fr: "sauter", hint: "verbo", examples: [{ fr: "Les enfants sautent dans les flaques.", en: "Los niños brincan en los charcos." }] },
    { en: "obligar", fr: "obliger", hint: "verbo (obliger à…)", examples: [{ fr: "Personne ne t'oblige à venir.", en: "Nadie te obliga a venir." }] },
  ],
  b1_verbos_irregulares: [
    { en: "crecer", fr: "grandir", hint: "verbo", examples: [{ fr: "Les enfants grandissent vite !", en: "¡Los niños crecen rapidísimo!" }] },
    { en: "convenir / quedarle bien a alguien", fr: "convenir", hint: "verbo (se conjuga como venir, pero con avoir: ça m'a convenu)", examples: [{ fr: "Mardi à dix heures, ça vous convient ?", en: "El martes a las diez, ¿le conviene?" }] },
  ],
  b1_adjetivos_cosas: [
    { en: "excelente", fr: "excellent", hint: "adjetivo", examples: [{ fr: "Ce restaurant est excellent.", en: "Este restaurante es excelente." }] },
    { en: "magnífico / precioso", fr: "magnifique", hint: "adjetivo", examples: [{ fr: "La vue depuis la colline est magnifique.", en: "La vista desde la colina es preciosa." }] },
  ],
  b1_funcion: [
    { en: "al mismo tiempo", fr: "en même temps", hint: "expresión", examples: [{ fr: "Je ne peux pas travailler et écouter de la musique en même temps.", en: "No puedo trabajar y escuchar música al mismo tiempo." }] },
  ],
};
