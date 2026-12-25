// 📖 Textos para leer (course-read.js), como en el DELF: un cartel, un
// mensaje, un anuncio, un artículo. sec: la lección que va antes. mock: true —
// guardados para los simulacros (🎓). La opción correcta va primero aquí; la app las mezcla.
cxTexts([
  { id: "rd.lift", k: "read", lv: "A1", sec: "s0.recap", kind: "Aviso en la entrada", title: "L'ascenseur",
    lines: ["Chers voisins,", "l'ascenseur est en panne. Le technicien arrive mercredi matin, à huit heures. Prenez l'escalier, s'il vous plaît.", "Vous avez des sacs lourds ? Karim, le gardien, est là tous les jours, de neuf heures à midi. Il aide les personnes âgées.", "Merci de votre patience. La gardienne de nuit ne travaille pas cette semaine."],
    q: [
      { q: "Quel est le problème ?", o: ["L'ascenseur ne marche pas.", "Le gardien est malade.", "L'escalier est fermé."], why: "«L'ascenseur est **en panne**.»" },
      { q: "Quand est-ce que le technicien vient ?", o: ["mercredi", "tous les jours", "à midi"], why: "«Le technicien arrive **mercredi** matin.»" },
      { q: "Qui aide les voisins avec leurs sacs ?", o: ["Karim", "le technicien", "la gardienne de nuit"], why: "«**Karim**, le gardien, est là tous les jours.»" },
      { q: "Karim travaille l'après-midi.", o: ["Faux", "Vrai"], why: "Solo en la mañana: «**de neuf heures à midi**»." },
    ],
    gloss: [["en panne", "descompuesto"], ["l'escalier", "la escalera"], ["le gardien", "el conserje"], ["lourd", "pesado"]] },

  { id: "rd.picnic", k: "read", lv: "A1", sec: "s1.pc", kind: "Mensaje de una amiga", title: "Pique-nique dimanche ?",
    lines: ["Salut Pablo !", "Dimanche, on fait un pique-nique au parc avec Hugo et Léa. Tu viens ? On se retrouve à une heure devant la boulangerie de la place, et après on marche dix minutes.", "J'ai déjà acheté le fromage et les fruits. Hugo apporte du pain. Toi, tu peux prendre des boissons ? Pas de vin, Léa n'aime pas ça.", "S'il pleut, on va au cinéma. Il y a un nouveau film mexicain !", "Réponds-moi avant samedi. Bises, Zoé"],
    q: [
      { q: "Pourquoi est-ce que Zoé écrit ?", o: ["Elle invite Pablo.", "Elle cherche une boulangerie.", "Elle a oublié le pain."], why: "«Dimanche, on fait un pique-nique … **Tu viens ?**»" },
      { q: "Où est le rendez-vous ?", o: ["devant la boulangerie", "au parc", "au cinéma"], why: "«On se retrouve à une heure **devant la boulangerie**.» De ahí caminan al parque." },
      { q: "Qu'est-ce que Pablo doit apporter ?", o: ["des boissons", "du pain", "des fruits"], why: "«Toi, tu peux prendre **des boissons** ?»" },
      { q: "S'il pleut, ils restent à la maison.", o: ["Faux", "Vrai"], why: "«S'il pleut, on va **au cinéma**.»" },
    ],
    gloss: [["se retrouver", "encontrarse"], ["la boisson", "la bebida"], ["il pleut", "llueve"], ["bises", "besos"]] },

  { id: "rd.room", k: "read", lv: "A2", sec: "s1.yen", kind: "Anuncio", title: "Chambre à louer en colocation",
    lines: ["Nous sommes Inès (26 ans) et Tom (29 ans) et nous cherchons une troisième personne pour notre appartement, à partir du 1er avril. Il est au quatrième étage, sans ascenseur, mais il a un grand balcon plein sud.", "La chambre fait treize mètres carrés. Elle n'est pas meublée. Le loyer est de 480 euros par mois, avec l'eau et internet. L'électricité, on la partage à trois.", "Nous travaillons beaucoup la semaine et nous aimons le calme le soir. Le dimanche, on cuisine souvent ensemble. Vous fumez ? Sur le balcon seulement. Désolés, pas d'animaux : Tom est allergique.", "Ça vous intéresse ? Écrivez-nous quelques lignes pour vous présenter. Nous ne répondons pas aux appels."],
    q: [
      { q: "Que cherchent Inès et Tom ?", o: ["un nouveau colocataire", "un appartement plus grand", "quelqu'un pour cuisiner"], why: "«nous cherchons **une troisième personne** pour notre appartement»" },
      { q: "Qu'est-ce qui n'est pas dans le loyer ?", o: ["l'électricité", "internet", "l'eau"], why: "«… avec l'eau et internet. **L'électricité, on la partage** à trois.»" },
      { q: "On peut fumer dans la chambre.", o: ["Faux", "Vrai"], why: "«Sur le balcon **seulement**.»" },
      { q: "Pourquoi est-ce que les chats sont interdits ?", o: ["à cause de Tom", "à cause du balcon", "à cause du bruit"], why: "«pas d'animaux : **Tom est allergique**»" },
      { q: "Comment est-ce qu'on répond à l'annonce ?", o: ["par écrit", "par téléphone", "en passant le dimanche"], why: "«**Écrivez-nous** quelques lignes … Nous ne répondons pas aux appels.»" },
    ],
    gloss: [["la colocation", "compartir departamento"], ["le loyer", "la renta"], ["meublé", "amueblado"], ["l'appel", "la llamada"]] },

  { id: "rd.pool", k: "read", lv: "A2", sec: "s1.modal", kind: "Reglamento", title: "À la piscine",
    lines: ["Avant d'entrer dans l'eau, il faut prendre une douche. Le bonnet de bain est obligatoire pour tout le monde. Vous n'en avez pas ? On en vend à l'accueil, à trois euros.", "Les enfants de moins de dix ans doivent venir avec un adulte. Le grand bassin est réservé aux personnes qui savent nager.", "On peut manger à la cafétéria et sur l'herbe, mais jamais au bord de l'eau.", "Laissez vos objets de valeur à la maison. Pour les casiers, prévoyez une pièce d'un euro : la machine vous la rend à la fin.", "Tout le monde doit sortir de l'eau vingt minutes avant la fermeture."],
    q: [
      { q: "Que faire si on n'a pas de bonnet ?", o: ["en acheter un à l'accueil", "nager sans bonnet", "rentrer à la maison"], why: "«On **en vend à l'accueil**, à trois euros.» *Obligatoire*: sin gorra no se nada." },
      { q: "Une fille de huit ans veut aller à la piscine.", o: ["Elle doit venir avec un adulte.", "Elle peut venir seule.", "Elle ne peut pas venir."], why: "«Les enfants **de moins de dix ans** doivent venir **avec un adulte**.»" },
      { q: "Où est-ce qu'il est interdit de manger ?", o: ["au bord de l'eau", "sur l'herbe", "à la cafétéria"], why: "«mais **jamais au bord de l'eau**»" },
      { q: "À la fin, on récupère sa pièce d'un euro.", o: ["Vrai", "Faux"], why: "Pones una moneda, pero «la machine **vous la rend** à la fin»." },
      { q: "La piscine ferme à 20 h. À quelle heure est-ce qu'il faut sortir de l'eau ?", o: ["à 19 h 40", "à 20 h", "à 20 h 20"], why: "«**vingt minutes avant** la fermeture»" },
    ],
    gloss: [["le bonnet de bain", "la gorra de baño"], ["le bassin", "la alberca"], ["le casier", "el locker"], ["prévoir", "aquí: llevar"]] },

  { id: "rd.lyon", k: "read", lv: "A2", sec: "s1.pcim", kind: "Correo", title: "Enfin à Lyon !",
    lines: ["Chère madame Dubreuil,", "je suis arrivée à Lyon il y a trois mois et je pense souvent à vous. Au début, c'était difficile : je ne connaissais personne et les gens parlaient trop vite pour moi. Au bureau, maintenant, je comprends presque tout. Mais au marché, je demande encore de répéter !", "Depuis un mois, je vais à un cours de danse le jeudi soir. C'est ma voisine qui m'y a emmenée. Je danse assez mal, mais tout le monde rit avec moi et, après le cours, on va toujours manger quelque chose.", "Ce qui me manque ? La mer ! Je n'y suis pas allée une seule fois depuis mon arrivée. Cet été, ça va changer.", "Merci pour vos cours de français. Sans vous, je serais restée à Veracruz.", "Je vous embrasse, Lucía"],
    q: [
      { q: "Qui est madame Dubreuil ?", o: ["l'ancienne professeure de Lucía", "la voisine de Lucía", "la chef de Lucía"], why: "«Merci pour **vos cours de français**.»" },
      { q: "Où est-ce que Lucía ne comprend pas encore bien ?", o: ["au marché", "au bureau", "au cours de danse"], why: "«Mais **au marché**, je demande encore de répéter !»" },
      { q: "Depuis combien de temps est-ce qu'elle danse ?", o: ["un mois", "trois mois", "une semaine"], why: "«**Depuis un mois**, je vais à un cours de danse.» Hace tres meses llegó a Lyon." },
      { q: "Lucía ne danse pas très bien, mais elle s'amuse.", o: ["Vrai", "Faux"], why: "«Je danse **assez mal**, mais tout le monde rit avec moi.»" },
      { q: "Qu'est-ce qu'elle veut faire cet été ?", o: ["aller à la mer", "rentrer à Veracruz", "changer de bureau"], why: "Le falta el mar y no ha ido ni una vez: «Cet été, **ça va changer**.»" },
    ],
    gloss: [["emmener", "llevar (a alguien)"], ["ça me manque", "me hace falta"], ["ancien", "antes del sustantivo: ex, anterior"]] },

  { id: "rd.repair", k: "read", lv: "A2", sec: "s1.comp", kind: "Artículo corto", title: "Réparer au lieu de jeter",
    lines: ["Le premier samedi du mois, il y a du monde à la maison de quartier : sur les tables, des lampes, des radios, des pantalons. Au « Café répar' », des bénévoles aident les visiteurs à réparer leurs objets cassés.", "« La plupart des appareils ne sont pas vraiment morts », explique Marcel Pons, un électricien à la retraite qui est là depuis le début. « Souvent, c'est juste un fil. On en a pour cinq minutes. » Les appareils récents sont plus difficiles : beaucoup ne s'ouvrent même plus.", "L'aide est gratuite, on paie seulement les pièces neuves. Ceux qui veulent laissent un peu d'argent dans une boîte. Et pendant qu'on attend, il y a du gâteau. Pour certains, c'est même la meilleure raison de venir."],
    q: [
      { q: "Qui répare les objets ?", o: ["des personnes qui ne sont pas payées", "des vendeurs du quartier", "des élèves d'une école"], why: "«**des bénévoles** aident les visiteurs»: voluntarios." },
      { q: "D'après Marcel, les réparations sont souvent…", o: ["rapides", "chères", "impossibles"], why: "«**On en a pour cinq minutes**.»" },
      { q: "Les appareils récents sont plus faciles à réparer.", o: ["Faux", "Vrai"], why: "«Les appareils récents sont **plus difficiles**.»" },
      { q: "Qu'est-ce qu'il faut payer ?", o: ["les pièces neuves", "l'aide des bénévoles", "le gâteau"], why: "«L'aide est gratuite, on paie seulement **les pièces neuves**.»" },
    ],
    gloss: [["jeter", "tirar"], ["le / la bénévole", "voluntario, voluntaria"], ["la retraite", "la jubilación"], ["le fil", "el cable"]] },

  { id: "rd.nurse", k: "read", lv: "B1", sec: "s2.quand", kind: "Retrato en un periódico", title: "Tout recommencer à quarante ans",
    lines: ["Quand Rosa Mendes est arrivée en France, à dix-neuf ans, elle ne parlait pas un mot de français. Elle a fait des ménages, élevé deux enfants et appris la langue le soir, avec un vieux dictionnaire. « Chaque fois que j'étais fatiguée, je me disais : encore un mot », raconte-t-elle.", "Aujourd'hui, à quarante et un ans, elle est sur le point de devenir infirmière. Dans sa classe, c'est la plus âgée. Au début, cela la gênait, puis elle a remarqué que les jeunes venaient la voir dès qu'ils avaient besoin d'un conseil.", "Le plus dur n'a pas été la théorie, mais l'argent : pendant sa formation, elle gagne moins qu'avant, et la famille n'est pas partie en vacances depuis deux ans. Son fils, qui est lui-même apprenti, l'aide parfois à réviser.", "Et si c'était à refaire ? « Tout de suite, répond-elle. Mais dix ans plus tôt. »"],
    q: [
      { q: "Comment est-ce que Rosa a appris le français ?", o: ["seule, le soir", "dans une école de langues", "avec ses enfants"], why: "«appris la langue **le soir, avec un vieux dictionnaire**»" },
      { q: "Qu'est-ce qu'elle ressentait au début dans sa classe ?", o: ["Elle était mal à l'aise à cause de son âge.", "Elle était fière de tout savoir.", "Elle avait envie d'arrêter."], why: "Es la mayor: «Au début, **cela la gênait**.»" },
      { q: "Quelle a été la plus grande difficulté ?", o: ["le manque d'argent", "la théorie", "les vacances"], why: "«Le plus dur **n'a pas été la théorie, mais l'argent**.»" },
      { q: "Son fils fait aussi une formation.", o: ["Vrai", "Faux"], why: "«Son fils, qui est lui-même **apprenti** …»" },
      { q: "Qu'est-ce qu'elle veut dire à la fin ?", o: ["Elle aurait dû commencer plus tôt.", "Elle ne le referait pas.", "Il lui faut encore dix ans."], why: "Lo haría de nuevo, «mais **dix ans plus tôt**»." },
    ],
    gloss: [["faire des ménages", "limpiar casas"], ["être sur le point de", "estar a punto de"], ["gêner", "incomodar"], ["l'apprenti", "el aprendiz"]] },

  { id: "rd.phones", k: "read", lv: "B1", sec: "s2.cond", kind: "Correo de los lectores", title: "Faut-il interdire le portable à l'école ?",
    lines: [["Renée, professeure :", "Depuis que notre école ramasse les téléphones, j'entends de nouveau les enfants rire dans la cour. Bien sûr, ils ont protesté au début. Mais si c'était volontaire, tout le monde aurait vite son portable à la main."], ["Julien, père :", "Je comprends l'école, pourtant je trouve qu'interdire est une erreur. Les enfants doivent apprendre à se servir d'un téléphone. Où le feraient-ils, sinon là ? Il vaudrait mieux un cours où l'on en parle."], ["Aya, élève :", "En classe, je n'ai pas besoin de mon portable, je suis d'accord. Mais à midi, j'aimerais pouvoir écrire à ma mère. Pourquoi est-ce qu'on ne choisit pas un moment où c'est permis ?"]],
    q: [
      { q: "Qu'est-ce qui a changé dans l'école de Renée ?", o: ["Les enfants s'amusent plus ensemble.", "Les enfants laissent leur téléphone à la maison.", "Les parents ont protesté."], why: "«j'entends de nouveau **les enfants rire dans la cour**»" },
      { q: "Que propose Julien ?", o: ["d'apprendre aux enfants à utiliser le téléphone", "d'interdire le téléphone partout", "de donner un téléphone à chaque élève"], why: "«Il vaudrait mieux **un cours où l'on en parle**.»" },
      { q: "Qui est clairement pour l'interdiction ?", o: ["Renée", "Julien", "Aya"], why: "**Renée**: si fuera voluntario, todos tendrían pronto el celular en la mano." },
      { q: "Aya veut son téléphone pendant les cours.", o: ["Faux", "Vrai"], why: "«**En classe, je n'ai pas besoin** de mon portable.»" },
      { q: "Quelle est l'idée d'Aya ?", o: ["un moment de la journée où il est permis", "un cours sur les téléphones", "un téléphone pour toute la classe"], why: "«Pourquoi est-ce qu'on ne choisit pas **un moment où c'est permis** ?»" },
    ],
    gloss: [["ramasser", "recoger"], ["la cour", "el patio"], ["se servir de", "usar"], ["il vaudrait mieux", "sería mejor"]] },

  { id: "rd.nightwork", k: "read", lv: "B1", sec: "s2.recap", kind: "Artículo de revista", title: "Ceux qui travaillent la nuit",
    lines: ["Quand les autres vont se coucher, leur journée commence. En France, des millions de personnes travaillent la nuit, au moins de temps en temps. Ce ne sont pas seulement des médecins ou des policiers, mais aussi des boulangers, des chauffeurs routiers et ceux qui nettoient les trains.", "On sait depuis longtemps que le travail de nuit fatigue le corps : on dort moins et moins bien pendant la journée. Pourtant, certains ne voudraient pas changer. « J'emmène mes enfants à l'école avant de me coucher et, quand ils rentrent, je suis réveillé, explique Yann, boulanger. Mon frère, avec son travail de bureau, ne voit les siens que le soir. »", "Les spécialistes conseillent de dormir dans une chambre bien noire et d'éviter les repas lourds avant de se coucher. Ils recommandent aussi de travailler moins la nuit à mesure qu'on vieillit. Ce n'est pas une obligation, mais certaines entreprises proposent à leurs employés les plus âgés de passer à un horaire de jour."],
    q: [
      { q: "D'après le texte, qui travaille la nuit ?", o: ["des gens de métiers très différents", "surtout des médecins", "la moitié des Français"], why: "«**pas seulement** des médecins ou des policiers, **mais aussi** des boulangers …»" },
      { q: "Quel est l'inconvénient ?", o: ["On dort moins bien.", "On gagne moins d'argent.", "On mange trop peu."], why: "«on dort **moins et moins bien** pendant la journée»" },
      { q: "Pourquoi est-ce que Yann aime ses horaires ?", o: ["Il voit davantage ses enfants.", "Il travaille avec son frère.", "Il n'aime pas dormir la nuit."], why: "Los lleva a la escuela y está despierto cuando regresan; su hermano «ne voit les siens **que le soir**»." },
      { q: "La loi interdit aux employés âgés de travailler la nuit.", o: ["Faux", "Vrai"], why: "«**Ce n'est pas une obligation**.»" },
      { q: "Que conseillent les spécialistes ?", o: ["de manger léger avant de dormir", "de dormir avec une petite lumière", "de changer de métier"], why: "«**éviter les repas lourds** avant de se coucher»" },
    ],
    gloss: [["les siens", "los suyos"], ["éviter", "evitar"], ["à mesure que", "a medida que"], ["vieillir", "envejecer"]] },

  // ── para los simulacros ──
  { id: "rd.m.works", k: "read", lv: "A2", mock: true, sec: "s1.pc", kind: "Información para viajeros", title: "Travaux ce week-end",
    lines: ["Chers voyageurs,", "les 14 et 15 mai, il n'y a pas de trains entre Vienne et Valence. Nous changeons les rails.", "Prenez les cars : ils partent toutes les vingt minutes devant la gare, pas sur le quai. Le voyage dure environ une demi-heure de plus. Votre billet de train est valable dans le car.", "Attention, on ne peut pas mettre de vélos dans les cars. Pour les personnes en fauteuil roulant, il y a un taxi : appelez-nous la veille.", "Les trains circulent de nouveau lundi, à partir de cinq heures."],
    q: [
      { q: "Qu'est-ce qui change le 14 mai ?", o: ["Des cars remplacent les trains.", "Les trains partent toutes les vingt minutes.", "La gare de Vienne est fermée."], why: "«**il n'y a pas de trains** … Prenez **les cars**»" },
      { q: "Est-ce qu'il faut un nouveau billet ?", o: ["Non, le billet de train suffit.", "Oui, on l'achète dans le car.", "Non, le car est gratuit pour tous."], why: "«Votre billet de train est **valable dans le car**.»" },
      { q: "On peut voyager avec son vélo.", o: ["Faux", "Vrai"], why: "«**on ne peut pas** mettre de vélos dans les cars»" },
      { q: "Qui doit téléphoner avant ?", o: ["les personnes en fauteuil roulant", "les familles avec des enfants", "ceux qui voyagent lundi"], why: "«Pour les personnes **en fauteuil roulant** … appelez-nous **la veille**.»" },
      { q: "Où est-ce qu'on prend le car ?", o: ["devant la gare", "sur le quai", "au centre de Valence"], why: "«**devant la gare**, pas sur le quai»" },
    ],
    gloss: [["le car", "el autobús (entre ciudades)"], ["le quai", "el andén"], ["la veille", "un día antes"]] },

  { id: "rd.m.trip", k: "read", lv: "A2", mock: true, sec: "s1.prep", kind: "Carta a los padres", title: "Sortie de la classe de CE2",
    lines: ["Chers parents,", "mardi 8 juin, nous allons au parc animalier avec la classe. Rendez-vous à 8 h 15 devant l'école ; nous rentrons vers 16 heures.", "Donnez à votre enfant un pique-nique et une bouteille d'eau. Pas de bonbons ni d'argent, s'il vous plaît. Il faut de bonnes chaussures, parce que nous marchons une heure dans la forêt.", "S'il pleut, nous y allons jeudi. Dans ce cas, vous recevez un message le matin, avant sept heures.", "Je cherche encore deux parents pour nous accompagner. Si vous êtes libre, écrivez-moi avant vendredi.", "Cordialement, Pauline Garnier"],
    q: [
      { q: "Qui écrit cette lettre ?", o: ["la maîtresse", "une mère", "le directeur du parc"], why: "«**nous allons** au parc animalier **avec la classe**»" },
      { q: "Qu'est-ce que les enfants doivent apporter ?", o: ["à manger et à boire", "de l'argent pour le repas", "des bonbons"], why: "«**un pique-nique et une bouteille d'eau**»" },
      { q: "Pourquoi est-ce qu'il faut de bonnes chaussures ?", o: ["Ils marchent longtemps.", "Il pleut mardi.", "Ils font du sport à l'école."], why: "«parce que **nous marchons une heure** dans la forêt»" },
      { q: "Et s'il pleut mardi ?", o: ["Ils partent deux jours plus tard.", "Ils restent à l'école toute l'année.", "Ils partent quand même."], why: "«S'il pleut, nous y allons **jeudi**.»" },
      { q: "Que doivent faire les parents libres ce jour-là ?", o: ["écrire à madame Garnier", "préparer un repas pour la classe", "attendre un message mardi"], why: "«Si vous êtes libre, **écrivez-moi** avant vendredi.»" },
    ],
    gloss: [["la sortie", "la excursión"], ["le parc animalier", "parque de animales"], ["accompagner", "acompañar"]] },

  { id: "rd.m.parcel", k: "read", lv: "A2", mock: true, sec: "s1.modal", kind: "Aviso en tu puerta", title: "Avis de passage",
    lines: ["Bonjour madame Rivas,", "nous sommes passés aujourd'hui à 10 h 40 pour vous donner un colis, mais il n'y avait personne. Il est trop grand pour votre boîte aux lettres.", "Vous pouvez le retirer dès demain, à partir de 14 heures, au bureau de poste de la place du Marché. Apportez cet avis et une pièce d'identité. Nous gardons le colis quinze jours ; après, il repart chez l'expéditeur.", "Vous ne pouvez pas venir ? Signez au dos, et une autre personne peut le prendre pour vous.", "Vous préférez une deuxième livraison ? C'est gratuit : choisissez le jour sur notre site."],
    q: [
      { q: "Pourquoi est-ce que madame Rivas n'a pas eu son colis ?", o: ["Elle n'était pas chez elle.", "Elle n'a pas de boîte aux lettres.", "Elle n'a pas payé."], why: "«mais **il n'y avait personne**»" },
      { q: "À partir de quand est-ce qu'elle peut le prendre ?", o: ["demain après-midi", "aujourd'hui à 14 heures", "dans quinze jours"], why: "«**dès demain, à partir de 14 heures**»" },
      { q: "Qu'est-ce qu'il lui faut ?", o: ["l'avis et une pièce d'identité", "seulement son nom", "de l'argent"], why: "«Apportez **cet avis et une pièce d'identité**.»" },
      { q: "Son mari peut y aller si elle signe.", o: ["Vrai", "Faux"], why: "«**Signez au dos**, et **une autre personne peut** le prendre pour vous.»" },
      { q: "Combien coûte une deuxième livraison ?", o: ["rien", "quinze euros", "On ne sait pas."], why: "«**C'est gratuit**»" },
    ],
    gloss: [["le colis", "el paquete"], ["retirer", "recoger"], ["l'expéditeur", "el remitente"], ["la livraison", "la entrega"]] },

  { id: "rd.m.bike", k: "read", lv: "B1", mock: true, sec: "s2.pq", kind: "Artículo de periódico", title: "Le vélo qui est revenu",
    lines: ["Un matin d'octobre, quand Lucas Ferrand est sorti de chez lui, son vélo avait disparu. Il est allé au commissariat, mais on ne lui a pas donné beaucoup d'espoir : sur dix vélos volés, on en retrouve à peine un.", "Quatre mois plus tard, on a sonné à sa porte. C'était un vieux monsieur qu'il ne connaissait pas, avec le vélo, propre comme un sou neuf. Il l'avait acheté quatre-vingts euros au marché aux puces et, en le nettoyant, il avait trouvé sous la selle un papier avec le nom et l'adresse de Lucas.", "« Il n'a même pas voulu que je lui rende l'argent », raconte Lucas. Il l'a donc invité à dîner et, depuis, il leur arrive de rouler ensemble le dimanche. Lucas n'a pas enlevé le papier. Il y a seulement ajouté son numéro de téléphone."],
    q: [
      { q: "Qu'est-ce que la police a dit à Lucas ?", o: ["qu'il avait peu de chances de retrouver son vélo", "qu'elle connaissait le voleur", "qu'il fallait attendre quatre mois"], why: "«on ne lui a **pas donné beaucoup d'espoir**»" },
      { q: "Comment est-ce que le vieux monsieur avait eu le vélo ?", o: ["Il l'avait acheté.", "Il l'avait volé.", "Il l'avait trouvé dans la rue."], why: "«Il **l'avait acheté** quatre-vingts euros au marché aux puces.»" },
      { q: "Comment est-ce qu'il a trouvé Lucas ?", o: ["grâce à une adresse sous la selle", "grâce à la police", "grâce à un journal"], why: "«**sous la selle un papier** avec le nom et l'adresse de Lucas»" },
      { q: "Lucas a rendu quatre-vingts euros au monsieur.", o: ["Faux", "Vrai"], why: "«Il **n'a même pas voulu** que je lui rende l'argent.» Lucas lo invitó a cenar." },
      { q: "Aujourd'hui, les deux hommes…", o: ["font parfois du vélo ensemble.", "vendent des vélos.", "ne se voient plus."], why: "«**il leur arrive de rouler ensemble** le dimanche»: a veces." },
    ],
    gloss: [["voler", "robar"], ["le marché aux puces", "el tianguis de cosas usadas"], ["la selle", "el asiento"], ["il leur arrive de", "a veces"]] },

  { id: "rd.m.roof", k: "read", lv: "B1", mock: true, sec: "s2.on", kind: "Artículo de la prensa local", title: "Un jardin sur le parking",
    lines: ["Là où il y avait des voitures, au dernier étage du parking, poussent maintenant des tomates, des haricots et des herbes. Il y a deux ans, des voisins ont demandé à la ville s'ils pouvaient utiliser ce toit, presque toujours vide. Après de longues discussions, ils ont eu l'autorisation, d'abord pour un seul été.", "Aujourd'hui, plus de soixante personnes y jardinent. Certaines n'avaient jamais eu de plante ; d'autres viennent de la campagne et ont retrouvé le plaisir de travailler la terre. « Au début, c'était pour les légumes, dit Selma Aydin, qui a lancé le projet. Maintenant, ce sont les conversations qui comptent. »", "Tout le monde n'est pas ravi : quelques commerçants craignent qu'on manque bientôt de places de parking. La ville doit donc décider à l'automne de la suite. Selma, elle, reste calme. Elle vient de commander des pommiers qui ne donneront des fruits que dans trois ans."],
    q: [
      { q: "Pourquoi est-ce que les voisins ont choisi ce toit ?", o: ["On ne s'en servait presque pas.", "La ville le leur avait proposé.", "Il y avait déjà des plantes."], why: "«ce toit, **presque toujours vide**». Ellos se lo pidieron a la ciudad." },
      { q: "Obtenir l'autorisation a été…", o: ["long", "très cher", "immédiat"], why: "«**Après de longues discussions**, ils ont eu l'autorisation.»" },
      { q: "Pour Selma, qu'est-ce qui est le plus important aujourd'hui ?", o: ["que les gens se parlent", "qu'il y ait assez de légumes", "que le jardin soit beau"], why: "«ce sont **les conversations** qui comptent»" },
      { q: "De quoi ont peur certains commerçants ?", o: ["de ne plus avoir assez de places pour les voitures", "du bruit des voisins", "de vendre moins de légumes"], why: "«craignent qu'on **manque bientôt de places de parking**»" },
      { q: "Selma pense que le jardin va continuer.", o: ["Vrai", "Faux"], why: "Pidió manzanos «qui ne donneront des fruits **que dans trois ans**»." },
    ],
    gloss: [["pousser", "crecer (una planta)"], ["le toit", "el techo"], ["craindre", "temer"], ["ravi", "encantado"]] },

  { id: "rd.m.letter", k: "read", lv: "B1", mock: true, sec: "s2.disc", kind: "Carta de la universidad", title: "Votre inscription",
    lines: ["Monsieur Navarro,", "nous avons bien reçu votre demande d'inscription au cours de français du soir et nous vous en remercions. Pour que votre dossier soit complet, il nous manque encore deux documents : une copie de votre titre de séjour et le résultat de votre test de niveau.", "Vous pouvez nous les envoyer par mail ou les déposer à l'accueil, au plus tard le 30 septembre. Passé ce délai, votre place sera donnée à une autre personne : la liste d'attente est longue.", "Si vous n'avez pas encore passé le test, ne vous inquiétez pas. Il aura lieu dans nos locaux le 20 septembre à 18 heures et dure une quarantaine de minutes. Il est gratuit, mais il faut s'inscrire.", "Enfin, le paiement ne se fait qu'au premier cours. N'envoyez donc pas de chèque.", "Cordialement, le service des inscriptions"],
    q: [
      { q: "Pourquoi est-ce qu'on écrit à monsieur Navarro ?", o: ["Son dossier n'est pas complet.", "Il n'y a plus de place au cours.", "Il a raté son test."], why: "«**il nous manque encore deux documents**»" },
      { q: "Que se passe-t-il s'il répond en octobre ?", o: ["Il perd sa place.", "Il paie plus cher.", "Il commence plus tard."], why: "«Passé ce délai, **votre place sera donnée à une autre personne**.»" },
      { q: "Comment est-ce qu'il peut donner les documents ?", o: ["par mail ou sur place", "seulement par la poste", "au premier cours"], why: "«les envoyer **par mail** ou les déposer **à l'accueil**»" },
      { q: "On peut passer le test sans s'inscrire.", o: ["Faux", "Vrai"], why: "«Il est gratuit, mais **il faut s'inscrire**.»" },
      { q: "Quand est-ce qu'il doit payer ?", o: ["au premier cours", "tout de suite, par chèque", "le jour du test"], why: "«le paiement ne se fait **qu'au premier cours**»" },
    ],
    gloss: [["le dossier", "el expediente"], ["au plus tard", "a más tardar"], ["le délai", "el plazo"], ["les locaux", "las instalaciones"]] },
]);
