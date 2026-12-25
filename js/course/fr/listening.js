// 🎧 Audios para escuchar (course-read.js), como en el DELF: mensajes de voz,
// anuncios, una entrevista. El texto no se ve hasta contestar.
cxTexts([
  { id: "ls.dentist", k: "listen", lv: "A1", sec: "s0.recap", kind: "Mensaje de voz", title: "Votre rendez-vous chez le dentiste",
    lines: ["Bonjour, ici le cabinet du docteur Vidal.", "Vous avez rendez-vous demain à dix heures.", "Malheureusement, le docteur est malade.", "Est-ce que vous pouvez venir vendredi à deux heures et demie ?", "Appelez-nous aujourd'hui, s'il vous plaît, au zéro quatre, soixante-douze, treize, vingt, seize.", "Merci et au revoir."],
    q: [
      { q: "Quel est le problème ?", o: ["Le dentiste est malade.", "Le rendez-vous était hier.", "Le cabinet est trop loin."], why: "«Malheureusement, **le docteur est malade**.»" },
      { q: "Le nouveau rendez-vous est…", o: ["vendredi à 14 h 30", "vendredi à 12 h 30", "demain à 10 h"], why: "«vendredi à **deux heures et demie**». *Deux heures* se une con [z]; no es *douze*." },
      { q: "Qu'est-ce qu'il faut faire aujourd'hui ?", o: ["téléphoner", "venir au cabinet", "envoyer un mail"], why: "«**Appelez-nous** aujourd'hui.»" },
      { q: "Quel est le numéro ?", o: ["04 72 13 20 16", "04 62 13 20 16", "04 72 03 20 06"], why: "«**soixante-douze**» = 60 + 12 = 72; «**treize**» = 13; «**seize**» = 16." },
    ],
    gloss: [["le cabinet", "el consultorio"], ["malheureusement", "por desgracia"]] },

  { id: "ls.market", k: "listen", lv: "A1", sec: "s1.resp", kind: "Anuncio en una tienda", title: "Au supermarché",
    lines: ["Chers clients, bienvenue dans votre magasin.", "Aujourd'hui, les pommes de la région sont à un euro quatre-vingts le kilo.", "Au rayon fromages, venez goûter notre nouveau fromage de montagne.", "Attention, ce soir, nous fermons à dix-neuf heures et non à vingt heures.", "Demain, dimanche, nous sommes ouverts le matin, de neuf heures à midi. Bonne journée à tous."],
    q: [
      { q: "Qu'est-ce qui n'est pas cher aujourd'hui ?", o: ["les pommes", "le fromage", "le pain"], why: "«**les pommes** de la région sont à un euro quatre-vingts»" },
      { q: "Combien coûte un kilo ?", o: ["1,80 €", "1,24 €", "1,90 €"], why: "«un euro **quatre-vingts**» = 80." },
      { q: "À quelle heure ferme le magasin ce soir ?", o: ["à 19 h", "à 20 h", "à 12 h"], why: "«nous fermons à **dix-neuf** heures et **non** à vingt heures»" },
      { q: "Le magasin est ouvert dimanche matin.", o: ["Vrai", "Faux"], why: "«Demain, dimanche, nous sommes **ouverts le matin**.»" },
    ],
    gloss: [["le rayon", "la sección"], ["goûter", "probar"]] },

  { id: "ls.lost", k: "listen", lv: "A2", sec: "s1.pc", kind: "Conversación en una ventanilla", title: "Aux objets trouvés",
    lines: [["L'employé", "Bonjour, madame. Je peux vous aider ?"], ["Elena", "Bonjour. J'ai oublié mon sac à dos dans le bus, hier soir."], ["L'employé", "Quelle ligne avez-vous prise ?"], ["Elena", "La neuf, vers dix-huit heures. C'est un petit sac bleu."], ["L'employé", "Et qu'est-ce qu'il y avait dedans ?"], ["Elena", "Une veste, un livre et mes clés. Heureusement, mon portefeuille était dans ma poche."], ["L'employé", "Voyons… J'ai bien un sac bleu, mais on l'a trouvé dans la ligne douze et il est vide. Le vôtre n'est pas encore arrivé."], ["Elena", "Je reviens demain, alors ?"], ["L'employé", "Ce n'est pas la peine. Laissez-moi votre numéro et je vous appelle."]],
    q: [
      { q: "Où est-ce qu'Elena a oublié son sac ?", o: ["dans le bus", "dans le métro", "au bureau"], why: "«J'ai oublié mon sac à dos **dans le bus**.»" },
      { q: "Qu'est-ce qui n'était pas dans le sac ?", o: ["le portefeuille", "les clés", "la veste"], why: "«Heureusement, **mon portefeuille était dans ma poche**.»" },
      { q: "L'employé a trouvé le sac d'Elena.", o: ["Faux", "Vrai"], why: "«**Le vôtre n'est pas encore arrivé**.»" },
      { q: "Que va faire l'employé ?", o: ["appeler Elena", "envoyer le sac chez elle", "parler au chauffeur"], why: "«Laissez-moi votre numéro et **je vous appelle**.»" },
    ],
    gloss: [["le sac à dos", "la mochila"], ["la poche", "la bolsa del pantalón"], ["ce n'est pas la peine", "no hace falta"]] },

  { id: "ls.museum", k: "listen", lv: "A2", sec: "s3.way", kind: "Información por teléfono", title: "Le musée au téléphone",
    lines: ["Bonjour et bienvenue au musée des Transports.", "Nous sommes ouverts du mercredi au lundi, de dix heures à dix-huit heures. Le musée est fermé le mardi.", "L'entrée coûte neuf euros, six euros pour les étudiants. C'est gratuit pour les moins de douze ans.", "Depuis la gare, prenez le tramway, ligne deux, et descendez à l'arrêt Hôtel de Ville. Le musée est juste en face.", "Attention, il n'y a pas de parking.", "Pour réserver une visite guidée, tapez un."],
    q: [
      { q: "Quel jour est-ce que le musée est fermé ?", o: ["le mardi", "le mercredi", "le lundi"], why: "«Le musée est fermé **le mardi**.»" },
      { q: "Combien paie un étudiant ?", o: ["6 €", "9 €", "2 €"], why: "«neuf euros, **six euros pour les étudiants**»" },
      { q: "Comment est-ce qu'on y va depuis la gare ?", o: ["en tramway", "à pied", "en voiture"], why: "«prenez **le tramway**, ligne deux»" },
      { q: "Pourquoi est-ce qu'on tape un ?", o: ["pour réserver une visite", "pour acheter un billet", "pour parler à quelqu'un"], why: "«**Pour réserver une visite guidée**, tapez un.»" },
    ],
    gloss: [["l'arrêt", "la parada"], ["juste en face", "justo enfrente"], ["taper", "aquí: marcar (una tecla)"]] },

  { id: "ls.swap", k: "listen", lv: "A2", sec: "s1.modal", kind: "Mensaje de un colega", title: "Tu peux me remplacer ?",
    lines: ["Salut Marco, c'est Bruno.", "Écoute, j'ai un problème : ma fille a de la fièvre et elle ne peut pas aller à l'école demain.", "Ma femme est à Bordeaux toute la semaine, alors je dois rester à la maison.", "Est-ce que tu peux travailler à ma place ? Je commence à six heures et je finis à quatorze heures.", "En échange, je prends ton samedi. Comme ça, tu as tout le week-end !", "Le chef est déjà au courant, il est d'accord.", "Envoie-moi un message ce soir pour me dire si c'est possible. Merci !"],
    q: [
      { q: "Pourquoi est-ce que Bruno ne travaille pas demain ?", o: ["Sa fille est malade.", "Il est malade.", "Il va à Bordeaux."], why: "«**ma fille a de la fièvre**». En Burdeos está su esposa." },
      { q: "À quelle heure finit son travail ?", o: ["à 14 h", "à 4 h", "à 6 h"], why: "«je finis à **quatorze** heures»" },
      { q: "Qu'est-ce que Bruno propose ?", o: ["de travailler samedi pour Marco", "de payer Marco", "d'inviter Marco ce week-end"], why: "«En échange, **je prends ton samedi**.»" },
      { q: "Le chef ne sait rien.", o: ["Faux", "Vrai"], why: "«Le chef est déjà **au courant**.»" },
    ],
    gloss: [["remplacer", "cubrir"], ["à ma place", "en mi lugar"], ["être au courant", "estar enterado"]] },

  { id: "ls.weather", k: "listen", lv: "A2", sec: "s1.fu", kind: "El tiempo en la radio", title: "La météo de demain",
    lines: ["Et maintenant, la météo de demain, mercredi.", "Le matin, il y aura du brouillard dans les vallées, avec quatre degrés seulement.", "Vers midi, le soleil arrivera partout et il fera jusqu'à quatorze degrés.", "En montagne, le vent sera fort l'après-midi. Si vous partez en randonnée, prenez une veste chaude.", "Dans la nuit, il commencera à pleuvoir à l'ouest, et il neigera au-dessus de mille mètres.", "Ce week-end, le temps sera sec, mais il fera encore froid."],
    q: [
      { q: "Quel temps fera-t-il mercredi matin ?", o: ["Il y aura du brouillard.", "Il fera beau.", "Il pleuvra."], why: "«Le matin, il y aura **du brouillard** dans les vallées.»" },
      { q: "Quelle sera la température la plus haute ?", o: ["14 degrés", "4 degrés", "40 degrés"], why: "«jusqu'à **quatorze** degrés»" },
      { q: "Qu'est-ce qu'il faut prendre en montagne ?", o: ["une veste", "un parapluie", "des lunettes de soleil"], why: "Por el viento: «prenez **une veste chaude**»." },
      { q: "Quand est-ce que la pluie commencera ?", o: ["pendant la nuit", "à midi", "samedi"], why: "«**Dans la nuit**, il commencera à pleuvoir à l'ouest.»" },
      { q: "Ce week-end, il fera froid mais sec.", o: ["Vrai", "Faux"], why: "«Ce week-end, le temps sera **sec**, mais il fera encore **froid**.»" },
    ],
    gloss: [["le brouillard", "la niebla"], ["la randonnée", "la caminata"], ["au-dessus de", "arriba de"]] },

  { id: "ls.nocar", k: "listen", lv: "B1", sec: "s2.cond", kind: "Entrevista de radio", title: "Un an sans voiture",
    lines: [["La journaliste", "Notre invitée aujourd'hui s'appelle Claire Rousseau. Claire, il y a un an, vous avez vendu votre voiture. Pourquoi ?"], ["Claire", "Honnêtement, ce n'était pas pour la planète ! La voiture était en panne et la réparation aurait coûté deux mille euros. On s'est dit : et si on essayait sans ?"], ["La journaliste", "Et avec deux petits enfants, comment est-ce que vous faites ?"], ["Claire", "Au quotidien, c'est plus simple que je ne pensais. On a acheté un grand vélo pour les courses et pour emmener les enfants à la crèche. Ce qui est compliqué, c'est d'aller chez mes parents. Ils habitent un village où il n'y a qu'un bus toutes les deux heures."], ["La journaliste", "Alors, que faites-vous ?"], ["Claire", "De temps en temps, on loue une voiture. Ça nous revient quand même beaucoup moins cher que d'en avoir une."], ["La journaliste", "Donc, plus jamais de voiture ?"], ["Claire", "Je ne dis pas jamais. Si on déménageait à la campagne, il nous en faudrait sans doute une. Mais pour l'instant, rien ne me manque. À part chanter au volant, peut-être."]],
    q: [
      { q: "Pourquoi est-ce que Claire a vendu sa voiture ?", o: ["La réparation coûtait trop cher.", "Elle voulait protéger la planète.", "Elle a déménagé en ville."], why: "«**ce n'était pas pour la planète** ! … la réparation aurait coûté **deux mille euros**»" },
      { q: "Comment est-ce que les enfants vont à la crèche ?", o: ["à vélo", "en bus", "à pied"], why: "«On a acheté **un grand vélo** pour les courses et pour emmener les enfants à la crèche.»" },
      { q: "Quand est-ce que c'est difficile ?", o: ["pour aller voir ses parents", "pour faire les courses", "quand il pleut"], why: "«Ce qui est compliqué, c'est d'aller **chez mes parents**.»" },
      { q: "Louer une voiture de temps en temps coûte moins cher que d'en avoir une.", o: ["Vrai", "Faux"], why: "«Ça nous revient quand même **beaucoup moins cher**.»" },
      { q: "Qu'est-ce qu'elle dit de l'avenir ?", o: ["À la campagne, elle aurait besoin d'une voiture.", "Elle n'aura plus jamais de voiture.", "Elle va bientôt déménager."], why: "«**Si on déménageait** à la campagne, **il nous en faudrait** sans doute une.» Es solo una hipótesis." },
    ],
    gloss: [["les courses", "el mandado"], ["la crèche", "la guardería"], ["ça revient cher", "sale caro"], ["à part", "aparte de"]] },

  { id: "ls.later", k: "listen", lv: "B1", sec: "s2.connect", kind: "Pódcast", title: "Pourquoi on remet tout à demain",
    lines: ["Vous connaissez ça ? Vous devez remplir votre déclaration d'impôts et, tout à coup, il vous semble très important de laver les vitres.", "On croit souvent que c'est de la paresse. Mais le paresseux ne fait rien ! Celui qui remet à plus tard, lui, travaille beaucoup, simplement pas au bon endroit.", "D'après les spécialistes, ce n'est pas une question de temps, mais d'émotion : on évite ce qui nous fait peur ou ce qui nous ennuie.", "Que faire ? D'abord, commencer petit. Ne prévoyez pas de tout finir, prévoyez dix minutes. En général, on continue.", "Ensuite, parlez-en à quelqu'un. Il est bien plus difficile de décevoir une amie que de se décevoir soi-même.", "Enfin, ne soyez pas trop dur avec vous. Plus on se fait de reproches, plus on attend.", "Voilà. Et maintenant, éteignez-moi. Vous savez très bien pourquoi."],
    q: [
      { q: "Quelle est la différence avec la paresse ?", o: ["On fait quand même quelque chose, mais autre chose.", "On travaille plus lentement.", "Il n'y en a pas."], why: "«travaille beaucoup, simplement **pas au bon endroit**»" },
      { q: "D'après les spécialistes, quelle est la cause ?", o: ["une émotion désagréable", "le manque de temps", "trop de travail"], why: "«**ce n'est pas une question de temps, mais d'émotion**»: miedo o aburrimiento." },
      { q: "Quel est le premier conseil ?", o: ["travailler seulement quelques minutes pour commencer", "faire une liste complète", "se reposer dix minutes"], why: "«commencer petit … prévoyez **dix minutes**»" },
      { q: "Pourquoi est-ce qu'il faut en parler à quelqu'un ?", o: ["On n'aime pas décevoir les autres.", "Les amis font le travail avec nous.", "Les autres ont de meilleures idées."], why: "«bien plus difficile **de décevoir une amie** que de se décevoir soi-même»" },
      { q: "Il vaut mieux être dur avec soi-même.", o: ["Faux", "Vrai"], why: "«**ne soyez pas trop dur** avec vous»" },
    ],
    gloss: [["remettre à plus tard", "dejar para después"], ["les impôts", "los impuestos"], ["la vitre", "el vidrio"], ["décevoir", "decepcionar"]] },

  // ── para los simulacros ──
  { id: "ls.m.train", k: "listen", lv: "A2", mock: true, sec: "s1.pc", kind: "Anuncio en la estación", title: "À la gare",
    lines: ["Mesdames, messieurs, votre attention, s'il vous plaît.", "Le train de quinze heures douze pour Marseille partira aujourd'hui de la voie sept, et non de la voie quatre.", "Il a vingt minutes de retard, à cause d'un problème électrique.", "Les voitures de première classe sont en tête du train.", "Il n'y a pas de restaurant dans ce train. Vous pouvez acheter à boire et à manger dans le hall.", "Merci de votre compréhension."],
    q: [
      { q: "Où va le train ?", o: ["à Marseille", "à Versailles", "à Montpellier"], why: "«pour **Marseille**»" },
      { q: "De quelle voie est-ce qu'il part ?", o: ["de la voie 7", "de la voie 4", "de la voie 12"], why: "«de la voie **sept**, et **non** de la voie quatre»" },
      { q: "Quel est le problème ?", o: ["Il est en retard.", "Il est annulé.", "Il est complet."], why: "«Il a **vingt minutes de retard**.»" },
      { q: "On peut manger au restaurant du train.", o: ["Faux", "Vrai"], why: "«**Il n'y a pas de restaurant** dans ce train.»" },
    ],
    gloss: [["la voie", "la vía"], ["en tête", "al frente"], ["le hall", "el vestíbulo"]] },

  { id: "ls.m.party", k: "listen", lv: "A2", mock: true, sec: "s1.time", kind: "Mensaje de voz de una amiga", title: "L'anniversaire de Samir",
    lines: ["Coucou, c'est Julie !", "Je t'appelle pour l'anniversaire de Samir. Il va avoir trente ans samedi, mais il ne sait pas qu'on prépare une fête.", "On se retrouve chez moi à dix-neuf heures. Lui, il arrive à vingt heures, il croit qu'on dîne à deux.", "Pour le cadeau, on lui offre une guitare. Chacun donne quinze euros.", "Tu peux apporter un dessert ? Pas de gâteau, ma mère en fait un. Une salade de fruits, par exemple.", "Et surtout, ne lui dis rien ! Bisous."],
    q: [
      { q: "Pourquoi est-ce que Julie appelle ?", o: ["pour une fête surprise", "pour un dîner à deux", "pour demander une adresse"], why: "«il **ne sait pas** qu'on prépare une fête»" },
      { q: "À quelle heure arrivent les amis ?", o: ["à 19 h", "à 20 h", "à 15 h"], why: "«On se retrouve chez moi à **dix-neuf** heures.» Samir llega a las ocho." },
      { q: "Quel est le cadeau ?", o: ["une guitare", "un gâteau", "un voyage"], why: "«on lui offre **une guitare**»" },
      { q: "Qu'est-ce qu'il faut apporter ?", o: ["une salade de fruits", "un gâteau", "des boissons"], why: "«Pas de gâteau … **Une salade de fruits**, par exemple.»" },
      { q: "Il faut en parler à Samir.", o: ["Faux", "Vrai"], why: "«Et surtout, **ne lui dis rien** !»" },
    ],
    gloss: [["coucou", "hola (entre amigos)"], ["offrir", "regalar"], ["chacun", "cada quien"]] },

  { id: "ls.m.neigh", k: "listen", lv: "A2", mock: true, sec: "s1.comp", kind: "Conversación en la escalera", title: "La nouvelle voisine",
    lines: [["Paul", "Bonsoir ! Vous êtes la nouvelle voisine du deuxième ?"], ["Inès", "Oui, c'est ça. Je m'appelle Inès. On a emménagé la semaine dernière, mon mari, notre chien et moi."], ["Paul", "Enchanté, moi, c'est Paul. J'habite ici depuis vingt ans. L'appartement vous plaît ?"], ["Inès", "Beaucoup ! Il est plus clair que notre ancien appartement. Mais je ne sais pas où mettre les bouteilles."], ["Paul", "Il y a un conteneur au coin de la rue. Mais jamais après vingt-deux heures, sinon madame Vasseur se fâche !"], ["Inès", "Merci du conseil. Au fait, samedi, on fait une petite fête. Vous voulez venir ?"], ["Paul", "Samedi, je suis chez ma sœur. Mais venez prendre un café chez moi dimanche !"], ["Inès", "Avec plaisir. J'apporterai un gâteau."]],
    q: [
      { q: "Pourquoi est-ce qu'Inès aime son appartement ?", o: ["Il a plus de lumière que l'autre.", "Il est plus grand que l'autre.", "Il est moins cher que l'autre."], why: "«Il est **plus clair** que notre ancien appartement.»" },
      { q: "Quand est-ce qu'il ne faut pas jeter les bouteilles ?", o: ["tard le soir", "le matin", "le dimanche"], why: "«**jamais après vingt-deux heures**»" },
      { q: "Paul ira à la fête.", o: ["Faux", "Vrai"], why: "«Samedi, je suis **chez ma sœur**.»" },
      { q: "Qu'est-ce qu'ils vont faire dimanche ?", o: ["boire un café ensemble", "promener le chien", "aller chez la sœur de Paul"], why: "«venez **prendre un café** chez moi dimanche»" },
    ],
    gloss: [["emménager", "mudarse a"], ["le conteneur", "el contenedor"], ["se fâcher", "enojarse"], ["au fait", "por cierto"]] },

  { id: "ls.m.remote", k: "listen", lv: "B1", mock: true, sec: "s2.pq", kind: "Reportaje de radio", title: "Travailler au bord de la mer",
    lines: ["Il y a trois ans, Nadia était comptable à Paris. Elle passait deux heures par jour dans les transports et ne voyait presque jamais la lumière.", "Pendant ses vacances en Bretagne, elle avait remarqué une petite maison à louer. Elle a demandé à son chef si elle pouvait travailler à distance. Il a d'abord refusé, puis il a accepté pour six mois.", "Aujourd'hui, elle y est toujours. Elle va à Paris deux jours par mois, pour les réunions importantes.", "Tout n'est pas parfait. L'hiver est long, et ses collègues lui manquent. Elle a donc ouvert, avec d'autres, un bureau partagé dans l'ancienne école du village.", "Ils sont huit maintenant : un traducteur, une architecte, deux informaticiens… Et à midi, quand il fait beau, ils mangent sur la plage.", "Quand on lui demande si elle gagne moins, Nadia sourit : « Un peu. Mais je dépense beaucoup moins. »"],
    q: [
      { q: "Quel était le problème de Nadia à Paris ?", o: ["Elle passait trop de temps dans les transports.", "Elle n'avait pas de travail.", "Elle détestait ses collègues."], why: "«**deux heures par jour dans les transports**»" },
      { q: "Qu'a dit son chef ?", o: ["d'abord non, puis oui", "oui, tout de suite", "non, et elle est partie"], why: "«Il a **d'abord refusé, puis il a accepté** pour six mois.»" },
      { q: "Elle ne va plus jamais à Paris.", o: ["Faux", "Vrai"], why: "«Elle va à Paris **deux jours par mois**.»" },
      { q: "Pourquoi est-ce qu'elle a ouvert un bureau partagé ?", o: ["Elle se sentait seule.", "Sa maison était trop petite.", "L'école cherchait une comptable."], why: "«ses collègues **lui manquent**. Elle a **donc** ouvert …»" },
      { q: "Et l'argent ?", o: ["Elle gagne un peu moins, mais elle dépense moins.", "Elle gagne beaucoup plus qu'avant.", "Elle dépense plus qu'à Paris."], why: "«Un peu. Mais **je dépense beaucoup moins**.»" },
    ],
    gloss: [["le comptable", "el contador"], ["à distance", "a distancia"], ["partagé", "compartido"], ["l'informaticien", "el ingeniero en sistemas"]] },

  { id: "ls.m.library", k: "listen", lv: "B1", mock: true, sec: "s2.on", kind: "Entrevista de radio", title: "Une bibliothèque sans livres",
    lines: [["Le journaliste", "Madame Morel, dans votre bibliothèque, on peut emprunter une perceuse, mais pas un roman. Expliquez-nous."], ["Mme Morel", "C'est une bibliothèque d'objets. On y trouve des outils, des tentes, des machines à coudre… Tout ce qu'on utilise deux fois par an."], ["Le journaliste", "D'où vient l'idée ?"], ["Mme Morel", "Un jour, j'ai voulu acheter une échelle pour changer une ampoule. Mon voisin en avait une, et le voisin du dessous aussi. Je me suis dit que c'était absurde."], ["Le journaliste", "Combien ça coûte ?"], ["Mme Morel", "Vingt-cinq euros par an, et ensuite, chaque objet est gratuit pendant une semaine. Si on le rend en retard, on n'a pas d'amende, mais on doit nous aider une heure le samedi."], ["Le journaliste", "Et les objets reviennent en bon état ?"], ["Mme Morel", "Presque toujours. En trois ans, on n'en a perdu que deux. Le plus dur, ce n'est pas la casse : c'est de trouver de la place. Les gens nous donnent trop de choses !"]],
    q: [
      { q: "Qu'est-ce qu'on emprunte dans cette bibliothèque ?", o: ["des objets qu'on utilise rarement", "des romans et des films", "des livres sur le bricolage"], why: "«Tout ce qu'on utilise **deux fois par an**.»" },
      { q: "Comment est-ce que l'idée est née ?", o: ["Elle avait besoin d'une échelle.", "Son voisin avait perdu ses outils.", "Elle travaillait dans une librairie."], why: "«j'ai voulu acheter **une échelle** pour changer une ampoule»" },
      { q: "Que faut-il payer ?", o: ["une somme par an", "chaque objet", "rien du tout"], why: "«**Vingt-cinq euros par an**, et ensuite, chaque objet est gratuit.»" },
      { q: "Si on rend un objet en retard…", o: ["on donne un peu de son temps.", "on paie une amende.", "on ne peut plus emprunter."], why: "«on doit nous **aider une heure** le samedi»" },
      { q: "Quel est le plus grand problème ?", o: ["le manque de place", "les objets cassés", "les objets perdus"], why: "«Le plus dur … c'est de **trouver de la place**.»" },
    ],
    gloss: [["emprunter", "pedir prestado"], ["la perceuse", "el taladro"], ["l'échelle", "la escalera de mano"], ["l'amende", "la multa"], ["la casse", "lo que se rompe"]] },
]);
