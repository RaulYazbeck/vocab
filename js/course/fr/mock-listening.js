// 🎧 Audios para los simulacros (🎓 Examen, course-mock.js): se escuchan dos veces,
// con cinco preguntas que cuentan para la nota. Se guardan para eso (mock: true).
cxTexts([
  // ── A1 ──
  { id: "ls.m.hello", k: "listen", lv: "A1", mock: true, sec: "s0.gender", kind: "Presentación en un curso", title: "Je m'appelle Carmen",
    lines: ["Bonjour ! Je m'appelle Carmen et je suis mexicaine.", "J'ai vingt-huit ans et j'habite à Lyon avec ma sœur et un petit chat.", "Je travaille dans un hôtel, à la réception.", "Je parle espagnol, anglais et un peu français.", "J'aime la musique et la cuisine italienne. Le samedi, je danse avec des amis.", "Voilà, c'est moi ! Et vous ?"],
    q: [
      { q: "Quel âge a Carmen ?", o: ["28 ans", "18 ans", "38 ans"], why: "«J'ai **vingt-huit** ans.»" },
      { q: "Avec qui est-ce qu'elle habite ?", o: ["avec sa sœur", "avec une amie", "avec ses parents"], why: "«J'habite à Lyon **avec ma sœur** et un petit chat.»" },
      { q: "Où est-ce qu'elle travaille ?", o: ["dans un hôtel", "dans un restaurant", "dans une école"], why: "«Je travaille **dans un hôtel**, à la réception.»" },
      { q: "Carmen parle trois langues.", o: ["Vrai", "Faux"], why: "«Je parle **espagnol, anglais et un peu français**.»" },
      { q: "Que fait Carmen le samedi ?", o: ["Elle danse.", "Elle cuisine.", "Elle travaille."], why: "«Le samedi, **je danse** avec des amis.»" },
    ],
    gloss: [["la réception", "la recepción"], ["un peu", "un poco"], ["voilà", "eso es todo, ahí está"]] },

  { id: "ls.m.cafe", k: "listen", lv: "A1", mock: true, sec: "s0.wq", kind: "Conversación en un café", title: "Au café", voices: { "Le client": "m" },
    lines: [["La serveuse", "Bonjour, monsieur. Vous désirez ?"], ["Le client", "Bonjour. Je voudrais un café et un verre d'eau, s'il vous plaît."], ["La serveuse", "Et avec le café, un croissant ? Ils sont très bons."], ["Le client", "Non merci, mais est-ce que vous avez des sandwichs ?"], ["La serveuse", "Oui, au fromage ou au poulet."], ["Le client", "Alors, un sandwich au fromage. C'est combien ?"], ["La serveuse", "Sept euros cinquante, avec le café. Vous êtes en terrasse ?"], ["Le client", "Oui, je suis à la petite table, avec ma fille."]],
    q: [
      { q: "Que veut boire le client ?", o: ["un café et de l'eau", "un café et un jus", "un thé"], why: "«Je voudrais **un café et un verre d'eau**.»" },
      { q: "Il prend aussi un croissant.", o: ["Faux", "Vrai"], why: "«Un croissant ?» — «**Non merci.**»" },
      { q: "Qu'est-ce qu'il mange ?", o: ["un sandwich au fromage", "un sandwich au poulet", "une salade"], why: "«Alors, un sandwich **au fromage**.»" },
      { q: "Combien est-ce qu'il paie ?", o: ["7,50 €", "6,50 €", "7,15 €"], why: "«**Sept euros cinquante**, avec le café.»" },
      { q: "Avec qui est-ce qu'il est ?", o: ["avec sa fille", "avec sa femme", "avec un ami"], why: "«Je suis à la petite table, **avec ma fille**.»" },
    ],
    gloss: [["vous désirez ?", "¿qué va a tomar?"], ["le verre", "el vaso"], ["le poulet", "el pollo"], ["en terrasse", "en las mesas de afuera"]] },

  { id: "ls.m.tour", k: "listen", lv: "A1", mock: true, sec: "s0.place", kind: "Información para un grupo", title: "Le programme de la journée", voice: "m",
    lines: ["Bonjour à tous ! Je m'appelle Karim et je suis votre guide.", "Voici le programme. Ce matin, nous allons au château. La visite commence à dix heures et quart.", "À midi et demi, nous mangeons dans un petit restaurant près du pont.", "L'après-midi, il n'y a pas de visite : vous êtes libres. Il y a un marché sur la place et un joli parc au bord de la rivière.", "Le bus part à dix-huit heures, devant la gare. Pas devant l'hôtel !", "Vous avez des questions ? Mon numéro est sur votre billet."],
    q: [
      { q: "Où va le groupe ce matin ?", o: ["au château", "au marché", "au parc"], why: "«Ce matin, nous allons **au château**.»" },
      { q: "À quelle heure commence la visite ?", o: ["à 10 h 15", "à 10 h 45", "à 12 h 30"], why: "«La visite commence à **dix heures et quart**.»" },
      { q: "L'après-midi, le groupe a du temps libre.", o: ["Vrai", "Faux"], why: "«L'après-midi, il n'y a pas de visite : **vous êtes libres**.»" },
      { q: "D'où part le bus ?", o: ["de la gare", "de l'hôtel", "du pont"], why: "«Le bus part … **devant la gare**. Pas devant l'hôtel !»" },
      { q: "Où est le numéro du guide ?", o: ["sur le billet", "dans le bus", "au restaurant"], why: "«Mon numéro est **sur votre billet**.»" },
    ],
    gloss: [["le château", "el castillo"], ["le pont", "el puente"], ["au bord de", "a la orilla de"], ["le billet", "el boleto"]] },

  // ── A2 ──
  { id: "ls.m.bakery", k: "listen", lv: "A2", mock: true, sec: "s1.coi", kind: "Mensaje de voz de una compañera", title: "Ta première semaine à la boulangerie",
    lines: ["Salut Inés, c'est Sandrine, de la boulangerie. J'ai parlé avec le patron et je te donne les informations pour lundi.", "Tu commences à six heures et demie. Moi, j'arrive à cinq heures avec les boulangers, donc la porte est déjà ouverte. Passe par la cour, pas par le magasin.", "La première semaine, tu ne vas pas être à la caisse. Tu vas d'abord ranger le pain et préparer les sandwichs avec Youssef.", "Je t'ai trouvé une veste blanche, mais je n'ai pas de chaussures pour toi. Mets des chaussures fermées, c'est obligatoire.", "À dix heures, on fait une pause et on mange les croissants d'hier. C'est le meilleur moment !", "Si tu as un problème, appelle-moi. Ne téléphone pas au patron le matin, il dort encore. À lundi !"],
    q: [
      { q: "À quelle heure est-ce qu'Inés commence ?", o: ["à 6 h 30", "à 5 h", "à 10 h"], why: "«Tu commences à **six heures et demie**.» A las cinco llega Sandrine." },
      { q: "Par où est-ce qu'elle doit entrer ?", o: ["par la cour", "par le magasin", "par la cuisine"], why: "«Passe **par la cour**, pas par le magasin.»" },
      { q: "Que va faire Inés la première semaine ?", o: ["préparer des sandwichs", "travailler à la caisse", "faire le pain"], why: "«Tu vas d'abord ranger le pain et **préparer les sandwichs** avec Youssef.»" },
      { q: "Qu'est-ce qu'elle doit apporter ?", o: ["ses chaussures", "une veste blanche", "son déjeuner"], why: "«Je n'ai pas de chaussures pour toi. **Mets des chaussures fermées.**»" },
      { q: "En cas de problème, Inés doit appeler Sandrine.", o: ["Vrai", "Faux"], why: "«Si tu as un problème, **appelle-moi**.» La que habla es Sandrine." },
    ],
    gloss: [["le patron", "el jefe, el dueño"], ["la cour", "el patio"], ["la caisse", "la caja"], ["ranger", "acomodar"], ["obligatoire", "obligatorio"]] },

  { id: "ls.m.backpack", k: "listen", lv: "A2", mock: true, sec: "s1.quel", kind: "Conversación en una tienda", title: "Quel sac à dos choisir ?", voices: { "Le vendeur": "m" },
    lines: [["Le vendeur", "Bonjour, je peux vous aider ?"], ["La cliente", "Oui, je cherche un sac à dos pour ma fille. Elle part trois jours en montagne avec sa classe."], ["Le vendeur", "Elle a quel âge ?"], ["La cliente", "Onze ans. Elle n'est pas très grande."], ["Le vendeur", "Alors, j'ai ces deux modèles. Le vert est léger, mais il n'a pas de poches. Le gris en a quatre, et on peut y mettre une bouteille."], ["La cliente", "Lequel est le moins cher ?"], ["Le vendeur", "Le vert, il coûte trente-cinq euros. Le gris coûte quarante-neuf euros, mais il est garanti dix ans."], ["La cliente", "Elle perd toujours tout, alors les poches, c'est important. Je prends le gris. Je peux l'échanger si elle ne l'aime pas ?"], ["Le vendeur", "Bien sûr, pendant un mois. Gardez le ticket, je le mets dans la petite poche."]],
    q: [
      { q: "Pourquoi est-ce que la fille a besoin d'un sac ?", o: ["Elle part avec l'école.", "Elle a perdu son sac.", "C'est son anniversaire."], why: "«Elle part trois jours en montagne **avec sa classe**.»" },
      { q: "Quel est le problème du sac vert ?", o: ["Il n'a pas de poches.", "Il est trop lourd.", "Il est trop cher."], why: "«Le vert est léger, mais **il n'a pas de poches**.»" },
      { q: "Combien paie la cliente ?", o: ["49 euros", "35 euros", "45 euros"], why: "«Je prends **le gris**»: «Le gris coûte **quarante-neuf euros**»." },
      { q: "On peut échanger le sac pendant dix ans.", o: ["Faux", "Vrai"], why: "Se cambia «**pendant un mois**»; los diez años son la garantía." },
      { q: "Où est le ticket ?", o: ["dans le sac", "dans la main de la cliente", "à la caisse"], why: "«Je le mets **dans la petite poche**.»" },
    ],
    gloss: [["le sac à dos", "la mochila"], ["léger", "ligero"], ["la poche", "la bolsa, el bolsillo"], ["échanger", "cambiar"], ["garanti", "con garantía"]] },

  { id: "ls.m.lost", k: "listen", lv: "A2", mock: true, sec: "s1.refl", kind: "Conversación entre dos amigos", title: "Un dimanche raté", voices: { "Bastien": "m" },
    lines: [["Lola", "Alors, Bastien, ce dimanche à la campagne ?"], ["Bastien", "Une catastrophe ! D'abord, je ne me suis pas réveillé. Mon frère m'a attendu une demi-heure en bas."], ["Lola", "Et après ?"], ["Bastien", "Après, on s'est trompés de route. On a cherché le lac et on est arrivés devant une usine."], ["Lola", "Et vos téléphones ?"], ["Bastien", "Pas de réseau ! Un monsieur très gentil nous a montré le chemin, et on a enfin trouvé le lac, à deux heures de l'après-midi."], ["Lola", "Vous vous êtes baignés, au moins ?"], ["Bastien", "Avec quinze degrés ? Non, merci ! On s'est assis sur un banc pour manger, et un canard a pris mon sandwich."], ["Lola", "Non ! Tout le sandwich ?"], ["Bastien", "Tout. Mon frère a tellement ri qu'il est tombé du banc. Finalement, on a passé une très belle journée."]],
    q: [
      { q: "Pourquoi est-ce que Bastien et son frère sont partis en retard ?", o: ["Bastien a trop dormi.", "Son frère est arrivé en retard.", "Ils ont eu une panne."], why: "«D'abord, **je ne me suis pas réveillé**.»" },
      { q: "Où est-ce qu'ils sont arrivés d'abord ?", o: ["devant une usine", "au lac", "dans un village"], why: "«On a cherché le lac et on est arrivés **devant une usine**.»" },
      { q: "Qui les a aidés ?", o: ["un monsieur", "une amie", "personne"], why: "«**Un monsieur très gentil** nous a montré le chemin.»" },
      { q: "Ils se sont baignés dans le lac.", o: ["Faux", "Vrai"], why: "«**Avec quinze degrés ? Non, merci !** On s'est assis sur un banc.»" },
      { q: "Que s'est-il passé avec le sandwich de Bastien ?", o: ["Un animal l'a mangé.", "Son frère l'a mangé.", "Il est tombé dans l'eau."], why: "«… et **un canard a pris mon sandwich**.»" },
    ],
    gloss: [["se tromper", "equivocarse"], ["l'usine", "la fábrica"], ["le réseau", "la señal", "other"], ["se baigner", "meterse al agua"], ["le canard", "el pato"], ["le banc", "la banca"]] },

  { id: "ls.m.club", k: "listen", lv: "A2", mock: true, sec: "s1.fu", kind: "Anuncio en la radio local", title: "La fête du quartier", voice: "m",
    lines: ["Chers auditeurs, samedi prochain, le quartier Saint-Jacques fera la fête !", "Dès quatorze heures, il y aura des jeux pour les enfants dans la cour de l'école. L'inscription est gratuite, mais il faudra arriver avant treize heures trente.", "À partir de dix-huit heures, on mangera tous ensemble dans la rue. La mairie apportera les tables et les chaises. Vous, vous apporterez un plat à partager.", "Vers vingt et une heures, un groupe de musiciens du quartier jouera sur la place. Et à minuit, tout s'arrêtera : les voisins ont aussi le droit de dormir !", "La rue des Lilas sera fermée aux voitures de midi à une heure du matin.", "Et s'il pleut ? On ne changera pas de date, on ira simplement au gymnase. À samedi !"],
    q: [
      { q: "Que doivent faire les parents pour les jeux ?", o: ["inscrire les enfants avant 13 h 30", "payer à la mairie", "apporter une chaise"], why: "«**L'inscription** est gratuite, mais il faudra arriver **avant treize heures trente**.»" },
      { q: "Qu'est-ce qu'il faut apporter pour le dîner ?", o: ["quelque chose à manger", "une table", "de l'argent"], why: "«Vous, vous apporterez **un plat à partager**.» Las mesas las pone la mairie." },
      { q: "Quand est-ce que la musique commence ?", o: ["vers 21 heures", "à 18 heures", "à minuit"], why: "«**Vers vingt et une heures**, un groupe … jouera sur la place.»" },
      { q: "À minuit, la fête continue.", o: ["Faux", "Vrai"], why: "«Et à minuit, **tout s'arrêtera**.»" },
      { q: "S'il pleut, où sera la fête ?", o: ["au gymnase", "à l'école", "à la mairie"], why: "«… on ira simplement **au gymnase**.»" },
    ],
    gloss: [["le gymnase", "la cancha techada"], ["l'inscription", "la inscripción"], ["dès", "desde, a partir de"], ["la mairie", "el ayuntamiento"], ["avoir le droit de", "tener derecho a"]] },

  { id: "ls.m.doctor", k: "listen", lv: "A2", mock: true, sec: "s1.co", kind: "Llamada a un consultorio", title: "Prendre rendez-vous", voices: { "M. Lemaire": "m" },
    lines: [["La secrétaire", "Cabinet médical des Tilleuls, bonjour."], ["M. Lemaire", "Bonjour madame, je voudrais un rendez-vous avec le docteur Haddad, si possible cette semaine."], ["La secrétaire", "C'est pour quoi, monsieur ?"], ["M. Lemaire", "J'ai mal au dos depuis dix jours. J'ai porté une machine à laver avec mon voisin."], ["La secrétaire", "Le docteur Haddad est en vacances jusqu'à vendredi. Mais sa remplaçante, le docteur Morin, pourrait vous voir demain à onze heures quarante."], ["M. Lemaire", "Demain, je travaille jusqu'à midi. Vous n'auriez pas quelque chose l'après-midi ?"], ["La secrétaire", "Seize heures dix, alors ?"], ["M. Lemaire", "Parfait. Je dois apporter quelque chose ?"], ["La secrétaire", "Votre carte Vitale et la liste de vos médicaments. Vous devriez arriver dix minutes avant, parce que vous êtes un nouveau patient pour elle."], ["M. Lemaire", "D'accord. Et en attendant, qu'est-ce que je peux faire ?"], ["La secrétaire", "Je ne suis pas médecin, mais à votre place, je ne porterais plus de machine à laver !"]],
    q: [
      { q: "Pourquoi est-ce que M. Lemaire a mal au dos ?", o: ["Il a porté un objet lourd.", "Il est tombé.", "Il a trop travaillé au bureau."], why: "«**J'ai porté une machine à laver** avec mon voisin.»" },
      { q: "Qui est-ce que M. Lemaire va voir ?", o: ["le docteur Morin", "le docteur Haddad", "la secrétaire"], why: "«Mais **sa remplaçante, le docteur Morin**, pourrait vous voir demain.»" },
      { q: "À quelle heure est son rendez-vous ?", o: ["à 16 h 10", "à 11 h 40", "à midi"], why: "«**Seize heures dix**, alors ?» — «Parfait.»" },
      { q: "Qu'est-ce qu'il doit apporter ?", o: ["la liste de ses médicaments", "une radio de son dos", "de l'argent"], why: "«Votre carte Vitale et **la liste de vos médicaments**.»" },
      { q: "Il doit arriver un peu plus tôt.", o: ["Vrai", "Faux"], why: "«Vous devriez arriver **dix minutes avant**.»" },
    ],
    gloss: [["avoir mal au dos", "tener dolor de espalda"], ["la remplaçante", "la suplente"], ["la carte Vitale", "la tarjeta del seguro de salud (Francia)"], ["la machine à laver", "la lavadora"], ["à votre place", "en su lugar"]] },

  // ── B1 ──
  { id: "ls.m.accordion", k: "listen", lv: "B1", mock: true, sec: "s2.rel", kind: "Retrato en la radio", title: "Celle qui répare les accordéons",
    lines: ["À Tulle, il y a une petite rue où l'on entend de la musique du matin au soir. C'est là que travaille Marion Vialle, qui répare des accordéons.", "Dans un accordéon, il y a plus de trois mille pièces, et chacune peut casser. « Celui que vous voyez ici a passé trente ans dans une cave, dit-elle. Il était plein de souris. »", "Marion n'est pas musicienne. Avant, elle était infirmière. Un jour, elle a apporté l'accordéon cassé de son grand-père chez un artisan. Il cherchait quelqu'un pour prendre sa suite.", "Elle a appris le métier avec lui pendant quatre ans. Le plus difficile, c'était l'oreille : il faut entendre les notes qui sont un tout petit peu fausses.", "Ses clients viennent de toute l'Europe. Certains pleurent quand ils entendent de nouveau l'instrument d'un parent.", "Et celui de son grand-père ? Il est toujours sur l'étagère. « Je répare d'abord ceux des autres », explique Marion."],
    q: [
      { q: "Quel était le problème de l'accordéon que Marion montre ?", o: ["Des animaux vivaient dedans.", "Il manquait la moitié des pièces.", "Il était tombé dans l'eau."], why: "«Il était **plein de souris**.»" },
      { q: "Quel était le métier de Marion avant ?", o: ["infirmière", "musicienne", "vendeuse"], why: "«**Avant, elle était infirmière.**»" },
      { q: "Comment a-t-elle découvert ce travail ?", o: ["Elle est allée chez un réparateur.", "Elle jouait dans un groupe.", "Elle a lu une annonce."], why: "«Elle a apporté **l'accordéon cassé de son grand-père chez un artisan**. Il cherchait quelqu'un pour prendre sa suite.»" },
      { q: "Pour Marion, le plus dur était d'entendre les petites erreurs.", o: ["Vrai", "Faux"], why: "«Le plus difficile, c'était **l'oreille** : il faut entendre les notes qui sont un tout petit peu fausses.»" },
      { q: "Qu'est-ce qu'on apprend sur l'accordéon de son grand-père ?", o: ["Il attend encore.", "Il est réparé depuis longtemps.", "Elle l'a vendu à un client."], why: "«Il est **toujours sur l'étagère**.» Primero repara los de los demás." },
    ],
    gloss: [["casser", "romperse"], ["la cave", "el sótano"], ["la souris", "el ratón", "other"], ["l'artisan", "el artesano"], ["prendre la suite de", "tomar el lugar de"], ["l'étagère", "el estante"]] },

  { id: "ls.m.contract", k: "listen", lv: "B1", mock: true, sec: "s2.relprep", kind: "Llamada a atención a clientes", title: "Arrêter un abonnement", voices: { "M. Roche": "m" },
    lines: [["La conseillère", "Service clients, bonjour. Que puis-je faire pour vous ?"], ["M. Roche", "Bonjour, monsieur Roche à l'appareil. Je voudrais arrêter mon abonnement à la salle de sport."], ["La conseillère", "Très bien. Quelle est la raison pour laquelle vous partez ?"], ["M. Roche", "Je déménage à Brest le mois prochain, et vous n'avez pas de salle là-bas."], ["La conseillère", "En effet. Votre contrat va normalement jusqu'en décembre. Mais en cas de déménagement, ce qui compte, c'est la preuve : une facture d'électricité avec votre nouvelle adresse, par exemple."], ["M. Roche", "Je ne l'aurai que dans trois semaines."], ["La conseillère", "Ce n'est pas grave. Écrivez-nous dès aujourd'hui, et envoyez la facture plus tard. Ce dont j'ai besoin maintenant, c'est de votre lettre."], ["M. Roche", "Un mail suffit ?"], ["La conseillère", "Non, malheureusement. Nous n'avons pas de service en ligne : il faut un courrier avec votre signature. Vous paierez encore un mois, et après, c'est terminé."], ["M. Roche", "Et la carte avec laquelle j'entre dans la salle ?"], ["La conseillère", "Rendez-la à l'accueil le dernier jour, on vous rendra vos dix euros."]],
    q: [
      { q: "Pourquoi est-ce que M. Roche veut arrêter ?", o: ["Il change de ville.", "Il n'a plus le temps.", "Il trouve la salle trop chère."], why: "«**Je déménage à Brest** le mois prochain.»" },
      { q: "Qu'est-ce qu'il devra montrer ?", o: ["un papier avec sa nouvelle adresse", "un mot du médecin", "son ancien contrat"], why: "«… une facture d'électricité **avec votre nouvelle adresse**.»" },
      { q: "Qu'est-ce qu'il doit faire tout de suite ?", o: ["envoyer une lettre", "envoyer la facture", "écrire un mail"], why: "«**Ce dont j'ai besoin maintenant, c'est de votre lettre.**»" },
      { q: "Combien de temps est-ce qu'il paiera encore ?", o: ["un mois", "trois semaines", "jusqu'en décembre"], why: "«Vous paierez **encore un mois**, et après, c'est terminé.»" },
      { q: "M. Roche peut garder sa carte.", o: ["Faux", "Vrai"], why: "«**Rendez-la à l'accueil** le dernier jour, on vous rendra vos dix euros.»" },
    ],
    gloss: [["l'abonnement", "la suscripción", "other"], ["la preuve", "la prueba, el comprobante"], ["le courrier", "la carta, el correo"], ["la signature", "la firma"], ["rendre", "devolver"]] },

  { id: "ls.m.projector", k: "listen", lv: "B1", mock: true, sec: "s2.dpron", kind: "Conversación entre vecinos", title: "Le vidéoprojecteur a disparu", voices: { "Denis": "m" },
    lines: [["Sabine", "Denis, le film pour les enfants commence dans une heure, et le vidéoprojecteur n'est plus dans l'armoire !"], ["Denis", "Pas de panique. Je l'ai prêté à Karima samedi, pour les photos de son mariage."], ["Sabine", "Et elle te l'a rendu ?"], ["Denis", "Non. Elle est venue me le rapporter dimanche, mais je n'étais pas là. Elle l'a donc laissé au gardien."], ["Sabine", "Je viens de chez lui ! Il m'a dit qu'il n'avait rien pour nous."], ["Denis", "Attends, le dimanche, c'est son fils qui le remplace. Il l'a peut-être mis dans l'autre bureau, celui du garage."], ["Sabine", "On a la clé ?"], ["Denis", "Moi, non, mais madame Olivier l'a. Demande-la-lui, elle habite au premier. Moi, pendant ce temps, j'installe les chaises."], ["Sabine", "Et si on ne le retrouve pas ?"], ["Denis", "Alors je leur raconterai une histoire. J'en connais une excellente, avec un gardien et un trésor."], ["Sabine", "Je cours chez madame Olivier."]],
    q: [
      { q: "Pourquoi est-ce qu'ils ont besoin du vidéoprojecteur ?", o: ["pour montrer un film", "pour montrer des photos", "pour une fête de mariage"], why: "«**Le film pour les enfants** commence dans une heure.»" },
      { q: "À qui est-ce que Karima l'a laissé ?", o: ["au gardien", "à Denis", "à madame Olivier"], why: "«Elle l'a donc **laissé au gardien**.»" },
      { q: "Pourquoi est-ce que le gardien ne sait rien ?", o: ["Il ne travaillait pas ce jour-là.", "Il a oublié.", "Il était au mariage."], why: "«Le dimanche, **c'est son fils qui le remplace**.»" },
      { q: "Que va faire Sabine maintenant ?", o: ["chercher une clé", "installer les chaises", "téléphoner à Karima"], why: "«Je cours chez madame Olivier»: ella tiene **la clé** («Demande-la-lui»)." },
      { q: "Denis a une idée si on ne retrouve pas l'appareil.", o: ["Vrai", "Faux"], why: "«Alors **je leur raconterai une histoire**.»" },
    ],
    gloss: [["le vidéoprojecteur", "el proyector"], ["prêter", "prestar"], ["rapporter", "traer de vuelta"], ["remplacer", "sustituir"], ["le trésor", "el tesoro"]] },

  { id: "ls.m.classtrip", k: "listen", lv: "B1", mock: true, sec: "s2.sjuse", kind: "Junta de padres", title: "Cinq jours sans téléphone", voices: { "M. Ferry": "m" },
    lines: [["M. Ferry", "Bonsoir à tous. En mai, la classe de CM2 partira cinq jours à la montagne. Je sais que certains d'entre vous sont inquiets, alors posez vos questions."], ["Une mère", "Est-ce que les enfants pourront nous appeler ?"], ["M. Ferry", "Non. Nous préférons qu'ils n'aient pas de téléphone. J'écrirai un message tous les soirs sur le site de l'école, avec des photos."], ["Une mère", "Et si ma fille est triste ? Elle n'a jamais dormi hors de la maison."], ["M. Ferry", "Il est normal qu'elle ait un peu peur. Je pense que ça passera dès le deuxième jour. Mais si cela ne va vraiment pas, je vous appellerai moi-même."], ["Une mère", "Combien est-ce que ça coûte ?"], ["M. Ferry", "Cent quatre-vingts euros. Il ne faut pas que l'argent soit un problème : la mairie peut payer la moitié. Il suffit de m'en parler avant le 15 mars, je resterai discret."], ["Une mère", "Qu'est-ce qu'ils doivent emporter ?"], ["M. Ferry", "Je veux que chacun ait de vraies chaussures de marche. Pour le reste, vous recevrez une liste. Et pas de bonbons : l'année dernière, nous avons eu la visite d'une famille de souris."]],
    q: [
      { q: "Comment est-ce que les parents auront des nouvelles chaque soir ?", o: ["sur internet", "par téléphone", "par la poste"], why: "«J'écrirai un message tous les soirs **sur le site de l'école**.»" },
      { q: "Que pense M. Ferry des enfants tristes ?", o: ["Ça ne durera pas.", "Ils devront rentrer.", "Il vaut mieux qu'ils ne viennent pas."], why: "«Je pense que **ça passera dès le deuxième jour**.»" },
      { q: "Une famille n'a pas assez d'argent. Que peut-elle faire ?", o: ["en parler à M. Ferry", "écrire à la mairie", "payer après le 15 mars"], why: "«Il suffit de **m'en parler** avant le 15 mars.»" },
      { q: "Quel objet est obligatoire ?", o: ["de bonnes chaussures", "un appareil photo", "un sac de couchage"], why: "«Je veux que chacun ait **de vraies chaussures de marche**.»" },
      { q: "L'année dernière, il y a eu des souris à cause des bonbons.", o: ["Vrai", "Faux"], why: "«**Et pas de bonbons** : l'année dernière, nous avons eu la visite d'**une famille de souris**.»" },
    ],
    gloss: [["inquiet", "preocupado"], ["le CM2", "5.º de primaria"], ["hors de", "fuera de"], ["discret", "discreto"], ["emporter", "llevar consigo"]] },

  { id: "ls.m.walk", k: "listen", lv: "B1", mock: true, sec: "s2.quand", kind: "Entrevista en la radio", title: "Mille kilomètres avec un âne", voices: { "Thomas": "m" },
    lines: [["La journaliste", "Thomas Keller, dans trois jours, vous partirez à pied de Strasbourg pour aller jusqu'à la mer. Mille kilomètres, avec un âne. Pourquoi un âne ?"], ["Thomas", "Parce que j'ai mal au dos ! Il portera la tente et la nourriture. Et puis, quand on voyage avec un âne, les gens viennent vous parler."], ["La journaliste", "Combien de temps durera le voyage ?"], ["Thomas", "Environ trois mois. S'il fait trop chaud, on marchera seulement le matin."], ["La journaliste", "Vous vous êtes entraîné ?"], ["Thomas", "Moi, oui, tous les week-ends depuis janvier. Lui, moins. Il s'arrête dès qu'il voit une fleur. Je crois que c'est lui qui décidera."], ["La journaliste", "Et votre travail ?"], ["Thomas", "J'ai pris un congé sans solde, donc trois mois sans salaire. Quand je reviendrai, je raconterai le voyage à mes élèves : je suis professeur d'histoire-géo."], ["La journaliste", "Qu'est-ce que vous ferez quand vous arriverez à la mer ?"], ["Thomas", "J'enlèverai mes chaussures. Ensuite, je chercherai un camion pour rentrer. L'âne a déjà dit non pour le retour à pied."]],
    q: [
      { q: "À quoi servira l'âne ?", o: ["à porter les affaires", "à porter Thomas", "à trouver le chemin"], why: "«**Il portera la tente et la nourriture.**»" },
      { q: "Quel autre avantage est-ce que Thomas voit ?", o: ["On rencontre des gens.", "On va plus vite.", "On dépense moins."], why: "«Quand on voyage avec un âne, **les gens viennent vous parler**.»" },
      { q: "Qu'est-ce qui changera s'il fait très chaud ?", o: ["les heures de marche", "la route", "la date du départ"], why: "«S'il fait trop chaud, on marchera **seulement le matin**.»" },
      { q: "Thomas sera payé pendant son voyage.", o: ["Faux", "Vrai"], why: "«J'ai pris un congé sans solde, donc trois mois **sans salaire**.»" },
      { q: "Comment est-ce qu'il rentrera ?", o: ["en camion", "à pied", "en train"], why: "«Ensuite, **je chercherai un camion** pour rentrer.»" },
    ],
    gloss: [["l'âne", "el burro"], ["la nourriture", "la comida"], ["s'entraîner", "entrenar"], ["dès que", "en cuanto"], ["le congé sans solde", "el permiso sin goce de sueldo"]] },

  { id: "ls.m.passport", k: "listen", lv: "B1", mock: true, sec: "s3.office", kind: "Llamada al ayuntamiento", title: "Un passeport avant l'été", voices: { "L'employé": "m" },
    lines: [["L'employé", "Mairie de Vannes, service des passeports, bonjour."], ["Mme Aubert", "Bonjour monsieur. Je voudrais savoir combien de temps il faut pour avoir un passeport. On part au Canada le 2 juillet, et celui de mon fils n'est plus valable."], ["L'employé", "En ce moment, il faut compter six semaines après le rendez-vous. Mais le premier rendez-vous libre est le 9 juin."], ["Mme Aubert", "Ce sera trop tard ! Qu'est-ce que je peux faire ?"], ["L'employé", "Vous n'êtes pas obligée de venir ici : vous pouvez faire la demande dans toutes les mairies qui font les passeports. À Auray, ils ont encore des places la semaine prochaine."], ["Mme Aubert", "Et je pourrai aller le chercher chez vous ?"], ["L'employé", "Non, il faut le retirer là où on a fait la demande. Remplissez d'abord le formulaire en ligne, vous gagnerez du temps."], ["Mme Aubert", "Quels documents est-ce que je dois apporter ?"], ["L'employé", "L'ancien passeport, une photo de moins de six mois et une preuve de votre adresse. Pour un enfant, il faut aussi votre pièce d'identité. Et votre fils doit venir avec vous."], ["Mme Aubert", "Il a quinze ans, il sera ravi."]],
    q: [
      { q: "Pourquoi est-ce que Mme Aubert appelle ?", o: ["Son fils a besoin d'un passeport.", "Elle a perdu son passeport.", "Elle veut changer un rendez-vous."], why: "«… et **celui de mon fils n'est plus valable**.»" },
      { q: "Quel est le problème à Vannes ?", o: ["Il n'y a pas de rendez-vous assez tôt.", "Le service est fermé en juin.", "Le passeport est trop cher."], why: "«Le premier rendez-vous libre est **le 9 juin**», más seis semanas: demasiado tarde para el 2 de julio." },
      { q: "Quelle solution est-ce que l'employé propose ?", o: ["aller dans une autre ville", "partir plus tard", "payer un supplément"], why: "«… **dans toutes les mairies qui font les passeports**. À Auray, ils ont encore des places.»" },
      { q: "Elle pourra retirer le passeport à Vannes.", o: ["Faux", "Vrai"], why: "«Non, il faut le retirer **là où on a fait la demande**.»" },
      { q: "Qui doit aller au rendez-vous ?", o: ["la mère et le fils", "la mère seule", "le fils seul"], why: "«Et **votre fils doit venir avec vous**.»" },
    ],
    gloss: [["valable", "vigente, válido"], ["il faut compter", "hay que calcular"], ["retirer", "recoger"], ["en ligne", "en línea"], ["ravi", "encantado"]] },

  { id: "ls.m.canteen", k: "listen", lv: "B1", mock: true, sec: "s2.cond", kind: "Debate en la radio local", title: "Et si la cantine était gratuite ?", voices: { "M. Lacaze": "m" },
    lines: [["La journaliste", "Notre ville se pose la question : et si la cantine était gratuite pour tous les élèves ? Madame Traoré, vous êtes pour."], ["Mme Traoré", "Oui. Si tous les enfants mangeaient à la cantine, ils auraient au moins un vrai repas par jour. Aujourd'hui, dans ma classe, certains arrivent l'après-midi avec le ventre vide, et ils n'osent pas le dire."], ["La journaliste", "Monsieur Lacaze, vous êtes chargé des finances de la ville."], ["M. Lacaze", "L'idée est belle, mais elle coûterait deux millions d'euros par an. Si on dépensait cet argent, on devrait le prendre ailleurs, à la piscine ou aux bibliothèques. Et pourquoi offrir le repas à ceux qui gagnent bien leur vie ?"], ["Mme Traoré", "Parce que, si c'était pour tout le monde, personne n'aurait honte."], ["M. Lacaze", "Je propose autre chose : un repas à un euro pour les familles modestes. Ce serait possible dès septembre."], ["La journaliste", "Madame Traoré, ça vous irait ?"], ["Mme Traoré", "Ce serait un début. Mais je continuerai à me battre pour le reste."]],
    q: [
      { q: "Quel est le métier de Mme Traoré ?", o: ["Elle est professeure.", "Elle est cuisinière.", "Elle travaille à la mairie."], why: "«Aujourd'hui, **dans ma classe**, certains arrivent l'après-midi avec le ventre vide.»" },
      { q: "Qu'est-ce que certains enfants cachent ?", o: ["qu'ils n'ont pas mangé", "qu'ils n'aiment pas la cantine", "que leurs parents travaillent"], why: "«… **avec le ventre vide**, et ils n'osent pas le dire.»" },
      { q: "Que craint M. Lacaze ?", o: ["qu'il y ait moins d'argent pour le reste", "que la cantine soit trop petite", "que les repas soient mauvais"], why: "«… **on devrait le prendre ailleurs**, à la piscine ou aux bibliothèques.»" },
      { q: "M. Lacaze propose un prix très bas pour certaines familles.", o: ["Vrai", "Faux"], why: "«Je propose autre chose : **un repas à un euro** pour les familles modestes.»" },
      { q: "Comment est-ce que Mme Traoré réagit à cette idée ?", o: ["Elle l'accepte, mais elle veut plus.", "Elle la refuse.", "Elle est tout à fait satisfaite."], why: "«**Ce serait un début.** Mais je continuerai à me battre.»" },
    ],
    gloss: [["la cantine", "el comedor escolar"], ["le ventre", "el vientre, el estómago"], ["ailleurs", "en otra parte"], ["modeste", "de pocos recursos", "other"], ["se battre", "luchar"]] },

  { id: "ls.m.florist", k: "listen", lv: "B1", mock: true, sec: "s3.work", kind: "Entrevista de trabajo", title: "Un poste chez une fleuriste", voices: { "Kevin": "m" },
    lines: [["Mme Blanc", "Asseyez-vous, Kevin. Votre CV m'a surprise : vous avez travaillé cinq ans dans une banque."], ["Kevin", "Oui, et je m'ennuyais. Depuis deux ans, j'aide un ami le week-end, il décore des mariages. J'ai compris que c'était ce que je voulais faire."], ["Mme Blanc", "Vous savez qu'on ne passe pas la journée à faire des bouquets ? On porte des seaux d'eau, on nettoie, et l'hiver, il fait cinq degrés dans la boutique."], ["Kevin", "Je sais. L'hiver dernier, j'ai travaillé dehors sur un marché."], ["Mme Blanc", "Bien. Et avec les clients difficiles ?"], ["Kevin", "À la banque, j'en avais tous les jours. Je les laisse parler, puis je propose deux solutions, jamais dix."], ["Mme Blanc", "Je cherche quelqu'un pour quatre jours par semaine, samedi compris. La veille de la Saint-Valentin et de la fête des Mères, on commence à trois heures du matin."], ["Kevin", "Ça me convient. Est-ce que vous me formeriez ?"], ["Mme Blanc", "Bien sûr. Je vous propose un essai de trois jours, payé. Si nous sommes contents tous les deux, vous commencerez en février."], ["Kevin", "Juste avant la Saint-Valentin !"], ["Mme Blanc", "Exactement. On apprend vite, cette semaine-là."]],
    q: [
      { q: "Pourquoi est-ce que Kevin a quitté la banque ?", o: ["Le travail ne l'intéressait plus.", "Il gagnait trop peu.", "La banque a fermé."], why: "«Oui, et **je m'ennuyais**.»" },
      { q: "De quoi Mme Blanc veut-elle le prévenir ?", o: ["Le travail est physique.", "Les clients sont rares.", "Il devra acheter ses outils."], why: "«On **porte des seaux d'eau**, on nettoie, et l'hiver, il fait cinq degrés.»" },
      { q: "Que fait Kevin avec un client difficile ?", o: ["Il l'écoute d'abord.", "Il appelle son chef.", "Il lui fait dix propositions."], why: "«**Je les laisse parler**, puis je propose deux solutions.»" },
      { q: "Kevin travaillerait aussi le samedi.", o: ["Vrai", "Faux"], why: "«… quatre jours par semaine, **samedi compris**.»" },
      { q: "Qu'est-ce qui se passera d'abord ?", o: ["un essai de trois jours", "une formation d'un an", "un deuxième entretien"], why: "«Je vous propose **un essai de trois jours**, payé.»" },
    ],
    gloss: [["le seau", "la cubeta"], ["la veille de", "la víspera de"], ["compris", "incluido"], ["former", "capacitar"], ["l'essai", "la prueba"]] },

  { id: "ls.m.posture", k: "listen", lv: "B1", mock: true, sec: "s2.ge", kind: "Programa de salud", title: "Bouger en travaillant",
    lines: ["Bonjour et bienvenue dans « Ma santé ». Aujourd'hui, une question d'un auditeur : est-il dangereux de rester assis toute la journée ?", "Oui, si l'on reste assis sans bouger. Même les gens qui font du sport le soir ne compensent pas complètement huit heures sur une chaise.", "La bonne nouvelle, c'est qu'on peut changer beaucoup de choses en faisant de petits gestes. Levez-vous toutes les demi-heures, même une minute.", "Téléphonez en marchant. Allez parler à votre collègue au lieu de lui écrire. En buvant plus d'eau, vous devrez de toute façon vous lever !", "Et les bureaux où l'on travaille debout ? Ils sont utiles à condition de changer de position. En restant debout toute la journée, on a mal aux jambes, et on n'a rien gagné.", "Dernier point : le déjeuner. Ne mangez pas devant votre écran. En sortant vingt minutes, vous bougez et vous voyez la lumière du jour, ce qui aide aussi à mieux dormir.", "La semaine prochaine, nous parlerons des yeux. D'ici là, levez-vous !"],
    q: [
      { q: "Que dit-on du sport qu'on fait le soir ?", o: ["Ça ne suffit pas tout à fait.", "Avec ça, il n'y a plus de risque.", "Il vaut mieux en faire le matin."], why: "«… **ne compensent pas complètement** huit heures sur une chaise.»" },
      { q: "Quel conseil est donné pour le téléphone ?", o: ["marcher en parlant", "écrire au lieu d'appeler", "appeler moins souvent"], why: "«**Téléphonez en marchant.**»" },
      { q: "Pourquoi est-il utile de boire plus d'eau ?", o: ["On doit se lever plus souvent.", "On a moins faim.", "On dort mieux."], why: "«En buvant plus d'eau, **vous devrez de toute façon vous lever** !»" },
      { q: "Il vaut mieux travailler debout toute la journée.", o: ["Faux", "Vrai"], why: "«**En restant debout toute la journée, on a mal aux jambes**, et on n'a rien gagné.»" },
      { q: "Quel est l'avantage de sortir à midi ?", o: ["On dort mieux la nuit.", "On finit plus tôt.", "On mange moins."], why: "«… vous voyez la lumière du jour, **ce qui aide aussi à mieux dormir**.»" },
    ],
    gloss: [["assis", "sentado"], ["debout", "de pie"], ["le geste", "el gesto, la acción"], ["à condition de", "siempre y cuando"], ["d'ici là", "mientras tanto"]] },

  { id: "ls.m.roofing", k: "listen", lv: "B1", mock: true, sec: "s2.faire", kind: "Conversación entre amigos", title: "Les travaux n'en finissent pas", voices: { "Julien": "m" },
    lines: [["Anaïs", "Julien, tu as l'air épuisé. C'est encore la maison ?"], ["Julien", "Oui. On fait refaire le toit depuis mars. Ça devait durer trois semaines, on est en juin."], ["Anaïs", "Qu'est-ce qui s'est passé ?"], ["Julien", "D'abord, il a plu. Ensuite, en enlevant les tuiles, les ouvriers ont trouvé du bois pourri. Il a fallu faire venir un charpentier, et il était pris jusqu'en mai."], ["Anaïs", "Vous dormez où, avec tout ça ?"], ["Julien", "Dans le salon, tous les quatre. Les enfants trouvent ça génial. On les laisse même regarder un film au lit, parce qu'on n'a plus la force de dire non."], ["Anaïs", "Et le prix ?"], ["Julien", "Neuf mille euros de plus que prévu. J'ai fait vérifier la facture par mon beau-frère, elle est correcte, malheureusement."], ["Anaïs", "Écoute, ma sœur part quinze jours en juillet. Son appartement sera vide. Tu veux que je lui demande ?"], ["Julien", "Ce serait formidable. Mais ne dis rien aux enfants, ils ne voudront pas quitter le salon !"]],
    q: [
      { q: "Combien de temps est-ce que les travaux devaient durer ?", o: ["trois semaines", "quinze jours", "trois mois"], why: "«**Ça devait durer trois semaines**, on est en juin.»" },
      { q: "Qu'est-ce que les ouvriers ont découvert ?", o: ["du bois en mauvais état", "des tuiles volées", "de l'eau dans le salon"], why: "«Les ouvriers ont trouvé **du bois pourri**.»" },
      { q: "Les enfants sont tristes de dormir dans le salon.", o: ["Faux", "Vrai"], why: "«**Les enfants trouvent ça génial.**»" },
      { q: "Qu'est-ce que Julien a fait avec la facture ?", o: ["Il l'a montrée à quelqu'un.", "Il a refusé de la payer.", "Il l'a perdue."], why: "«**J'ai fait vérifier la facture par mon beau-frère.**»" },
      { q: "Qu'est-ce qu'Anaïs propose ?", o: ["de leur trouver un logement", "de leur prêter de l'argent", "de garder les enfants"], why: "«**Son appartement sera vide.** Tu veux que je lui demande ?»" },
    ],
    gloss: [["épuisé", "agotado"], ["le toit", "el techo"], ["la tuile", "la teja"], ["pourri", "podrido"], ["le charpentier", "el carpintero (de techos)"], ["le beau-frère", "el cuñado"]] },

  { id: "ls.m.grades", k: "listen", lv: "B1", mock: true, sec: "s3.opinion", kind: "Mesa redonda en la radio", title: "Une école sans notes ?", voices: { "M. Perrin": "m" },
    lines: [["L'animatrice", "Dans le collège de monsieur Perrin, il n'y a presque plus de notes depuis trois ans. Monsieur Perrin, pourquoi ce choix ?"], ["M. Perrin", "Parce que les élèves ne lisaient que le chiffre. Quand j'écrivais dix lignes de conseils, personne ne les regardait. Maintenant, je n'écris que les conseils, et ils les lisent."], ["L'animatrice", "Madame Costa, votre fille est dans ce collège. Vous étiez contre, au départ."], ["Mme Costa", "Tout à fait. J'avais peur que ma fille travaille moins. En réalité, elle travaille autant, mais elle dort mieux avant les contrôles. Cela dit, je ne sais pas toujours où elle en est. Un chiffre, c'est clair."], ["M. Perrin", "C'est vrai, certains parents nous le reprochent. Nous les recevons donc trois fois par an, au lieu d'une."], ["L'animatrice", "Et le lycée, où les notes existent toujours ?"], ["M. Perrin", "À mon avis, c'est la vraie difficulté. C'est pourquoi nous remettons des notes en troisième, la dernière année, pour que les élèves s'habituent."], ["Mme Costa", "Moi, je serais favorable à un système entre les deux : des conseils toute l'année, et une note en juin."]],
    q: [
      { q: "Pourquoi est-ce que M. Perrin a supprimé les notes ?", o: ["Les élèves ne lisaient pas ses conseils.", "Les parents le demandaient.", "Il n'avait plus le temps d'écrire."], why: "«**Quand j'écrivais dix lignes de conseils, personne ne les regardait.**»" },
      { q: "Qu'est-ce qui a changé pour la fille de Mme Costa ?", o: ["Elle est moins stressée.", "Elle travaille moins.", "Elle a changé de collège."], why: "«Elle travaille autant, mais **elle dort mieux avant les contrôles**.»" },
      { q: "Mme Costa regrette un peu les notes.", o: ["Vrai", "Faux"], why: "«**Je ne sais pas toujours où elle en est.** Un chiffre, c'est clair.»" },
      { q: "Qu'est-ce que le collège fait pour les parents ?", o: ["Il les rencontre plus souvent.", "Il leur envoie des chiffres.", "Il leur donne des cours."], why: "«Nous les recevons donc **trois fois par an, au lieu d'une**.»" },
      { q: "Pourquoi y a-t-il des notes la dernière année ?", o: ["pour préparer les élèves au lycée", "pour rassurer les professeurs", "pour choisir les meilleurs"], why: "«… nous remettons des notes en troisième … **pour que les élèves s'habituent**.»" },
    ],
    gloss: [["la note", "la calificación"], ["le contrôle", "el examen"], ["reprocher", "reprochar"], ["le collège", "la secundaria"], ["la troisième", "3.º de secundaria"], ["cela dit", "dicho esto"]] },

  { id: "ls.m.kiosk", k: "listen", lv: "B1", mock: true, sec: "s2.relief", kind: "Reportaje en la radio", title: "Le dernier kiosque", voice: "m",
    lines: ["Place de la Liberté, à six heures, il fait encore nuit. Une seule lumière est allumée : c'est celle du kiosque de Mireille.", "Des kiosques, il y en avait onze dans la ville quand elle a commencé, il y a trente et un ans. Aujourd'hui, c'est le dernier.", "Ce qui se vend encore ? Les mots croisés, les magazines pour enfants et, le mercredi, le journal local. Les quotidiens nationaux, presque personne ne les achète.", "Ce n'est donc pas la presse qui sauve Mireille, ce sont les services. Chez elle, on dépose ses clés, on retire un colis, on laisse un mot pour un voisin.", "Il y a deux ans, elle a voulu fermer. C'est un client, un ancien avocat, qui a écrit à la mairie. Six cents personnes ont signé sa lettre, et la ville a baissé le loyer de moitié.", "À huit heures, un petit garçon s'arrête et achète une bande dessinée avec ses pièces. Il compte lentement. Derrière lui, la file attend sans rien dire.", "« Voilà pourquoi je me lève », dit Mireille."],
    q: [
      { q: "Combien de kiosques reste-t-il dans la ville ?", o: ["un", "onze", "trente et un"], why: "«**Aujourd'hui, c'est le dernier.**»" },
      { q: "Qu'est-ce qui se vend mal ?", o: ["les journaux nationaux", "les magazines pour enfants", "les mots croisés"], why: "«**Les quotidiens nationaux, presque personne ne les achète.**»" },
      { q: "Grâce à quoi est-ce que le kiosque vit ?", o: ["grâce aux petits services", "grâce à la presse", "grâce aux touristes"], why: "«Ce n'est donc pas la presse qui sauve Mireille, **ce sont les services**.»" },
      { q: "Mireille a elle-même écrit à la mairie.", o: ["Faux", "Vrai"], why: "«**C'est un client**, un ancien avocat, **qui a écrit à la mairie**.»" },
      { q: "Qu'a fait la ville ?", o: ["Elle a demandé moins d'argent à Mireille.", "Elle a acheté le kiosque.", "Elle a ouvert un autre kiosque."], why: "«La ville a **baissé le loyer** de moitié.»" },
    ],
    gloss: [["les mots croisés", "los crucigramas"], ["le quotidien", "el diario", "other"], ["baisser", "bajar"], ["le loyer", "la renta"], ["la bande dessinée", "el cómic"], ["la file", "la fila"]] },

  { id: "ls.m.bulletin", k: "listen", lv: "B1", mock: true, sec: "s2.recap", kind: "Noticias de la región", title: "Le journal de dix-huit heures",
    lines: ["Dix-huit heures, voici les informations de la région.", "Le pont de Saint-Aubin restera fermé jusqu'à lundi. En le contrôlant, des techniciens ont découvert une fissure. Les automobilistes devront passer par Tours, ce qui rallonge le trajet d'un quart d'heure. Les piétons, eux, peuvent encore traverser.", "À Blois, une boulangère a retrouvé son chien grâce à une bonne idée. Il avait disparu depuis neuf jours. Elle avait imprimé sa photo sur les sacs à pain, et c'est un facteur qui l'a reconnu, à quarante kilomètres de là.", "Sport : malgré une blessure au genou, la nageuse Clara Lenoir participera aux championnats de France. Son entraîneur aurait préféré qu'elle attende, mais les médecins ont donné leur accord.", "Enfin, la météo. La pluie s'arrêtera dans la nuit, et samedi sera ensoleillé. Profitez-en, car dimanche, la pluie reviendra dès midi.", "Et n'oubliez pas : dans la nuit de samedi à dimanche, on change d'heure. À trois heures, il sera deux heures. Vous dormirez donc une heure de plus."],
    q: [
      { q: "Qui peut encore utiliser le pont ?", o: ["les gens à pied", "les bus", "personne"], why: "«**Les piétons, eux, peuvent encore traverser.**»" },
      { q: "Comment est-ce que la boulangère a cherché son chien ?", o: ["avec une photo sur les sacs", "avec une annonce à la radio", "en allant chez ses clients"], why: "«**Elle avait imprimé sa photo sur les sacs à pain.**»" },
      { q: "Qui n'était pas d'accord avec le choix de Clara Lenoir ?", o: ["son entraîneur", "ses médecins", "sa famille"], why: "«**Son entraîneur aurait préféré qu'elle attende.**»" },
      { q: "Quel est le meilleur jour pour sortir ?", o: ["samedi", "lundi", "dimanche"], why: "«**Samedi sera ensoleillé**», y el domingo «la pluie reviendra»." },
      { q: "La nuit de samedi à dimanche sera plus longue.", o: ["Vrai", "Faux"], why: "«**Vous dormirez donc une heure de plus.**»" },
    ],
    gloss: [["la fissure", "la grieta"], ["rallonger", "alargar"], ["le trajet", "el trayecto"], ["reconnaître", "reconocer"], ["la blessure", "la lesión"], ["l'entraîneur", "el entrenador"]] },
]);
