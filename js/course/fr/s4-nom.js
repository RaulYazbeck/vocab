// ── COURSE PACK (FRANÇAIS) · After B1 (bonus) · Del verbo al sustantivo ──
// Headlines, reports and formal mails pack an action into a noun: *le prix a
// augmenté* → l'augmentation du prix. Spanish does the same (aumento, cierre,
// llegada), so the idea is free; the traps are the gender (-ment and -age are
// masculine, -tion feminine), the noun that isn't the expected one (fermeture,
// not *fermement*) and the prepositions suite à, en raison de, lors de, grâce
// à. The inventory's 20.1–20.4.
cxPack({
  id: "fr-s4-nom",
  sections: {
    "s4.nom": {
      rules: {
        "nom.suffix": "-tion es la · -ment y -age son le",
        "nom.short": "Los que hay que saber: l'arrivée, le départ, la vente",
        "nom.de": "Quien lo hace o lo recibe va con de: l'arrivée du train",
        "nom.reg": "Mail y noticia: suite à, en raison de, lors de, grâce à",
      },
      sheets: [
        { id: "cxf.nom1", title: "L'augmentation du prix: la acción hecha sustantivo", qn: 3,
          struct: [["Le magasin est fermé", "who"], ["en raison de", "mid"], ["travaux", "thing"]],
          why: "Titulares, avisos y correos formales dicen la acción con un **sustantivo**, igual que en español: *subió el precio* → *el aumento del precio* = **l'augmentation du prix**. Hablando, usa el verbo.",
          rid: ["nom.suffix", "nom.short", "nom.de", "nom.reg"],
          rules: [
            "**-tion** es femenino: augmenter → **l'augmentation**, réparer → **la réparation**. **-ment** y **-age** son masculinos: changer → **le changement**, stationner → **le stationnement**; nettoyer → **le nettoyage**, se marier → **le mariage**.",
            "Otros se aprenden: arriver → **l'arrivée** (f.), partir → **le départ**, vendre → **la vente**, fermer → **la fermeture**, ouvrir → **l'ouverture** (f.), perdre → **la perte**, retarder → **le retard**.",
            "Quien lo hace o lo recibe va con **de**: le train arrive → l'arrivée **du** train · on ferme les écoles → la fermeture **des** écoles. El adverbio se vuelve adjetivo: *rapidement* → un départ **rapide**.",
            "En un correo o una noticia: **suite à** votre appel (*a raíz de*), **en raison de** la grève (*debido a*), **lors de** la réunion (*durante*), **grâce à** votre aide (*gracias a*).",
          ],
          table: { head: ["Verbo", "Sustantivo", "Español"], rows: [
            ["augmenter", "**l'**augment**ation** (f.)", "el aumento"],
            ["changer", "**le** change**ment**", "el cambio"],
            ["nettoyer", "**le** nettoy**age**", "la limpieza"],
            ["arriver", "**l'**arriv**ée** (f.)", "la llegada"],
            ["fermer", "**la** ferme**ture**", "el cierre"],
            ["partir", "**le** départ", "la salida"],
            ["vendre", "**la** vente", "la venta"],
          ] },
          ex: [
            ["**Suite à** notre conversation, je vous envoie les documents.", "A raíz de nuestra conversación, le envío los documentos."],
            ["La **fermeture** de la piscine a surpris les habitants.", "El cierre de la alberca sorprendió a los habitantes."],
            ["Le vol est annulé **en raison du** mauvais temps.", "El vuelo está cancelado debido al mal tiempo."],
          ],
          trap: "El género no siempre es el del español: *el aumento* → ~~le~~ augmentation → **l'**augmentation, **une** augmentation; *la limpieza* → ~~la nettoyage~~ → **le** nettoyage. Y *gracias a* → **grâce à**, no ~~merci à~~.",
          quiz: [
            { at: "r1", k: "pick", q: "___ du quartier (cambiar)", o: ["le changement", "la changement", "la change"], a: 0, why: "**-ment** es masculino." },
            { at: "r1", k: "type", cx: true, q: "réparer → la ___", a: ["réparation"], r: ["nom.suffix"], why: "réparer → la répara**tion**." },
            { at: "r2", k: "pick", q: "vendre →", o: ["la vente", "le vendement", "la vendation"], a: 0, why: "Se aprende así: **la vente**." },
            { at: "r3", k: "pick", q: "Les écoles ferment. → la fermeture ___ écoles", o: ["des", "les", "aux"], a: 0, why: "**de** + *les* → **des**." },
            { at: "r4", k: "pick", q: "Le concert est annulé ___ la pluie.", o: ["en raison de", "suite", "lors"], a: 0, why: "*Debido a* → **en raison de**." },
            { at: "table", k: "type", cx: true, q: "arriver → l'___", a: ["arrivée"], r: ["nom.short"], why: "**l'arrivée**, femenino." },
            { at: "trap", k: "pick", q: "la limpieza de la casa", o: ["le nettoyage de la maison", "la nettoyage de la maison", "la nettoyation de la maison"], a: 0, why: "**-age** es masculino: **le** nettoyage." },
          ] },
      ],
      diag: [
        { t: "swap", from: "^(la|le)$", to: "^l'$", rule: "nom.suffix", msg: "Antes de vocal, **le** y **la** se vuelven **l'**: *l'arrivée, l'augmentation*.", hard: true },
        { t: "swap", from: "^(la|une)$", to: "^(le|un)$", rule: "nom.suffix", msg: "Los sustantivos en **-ment** y **-age** son masculinos, y también *le départ, le retard*: aquí va **{right}**.", hard: true },
        { t: "swap", from: "^(le|un)$", to: "^(la|une)$", rule: "nom.suffix", msg: "Los sustantivos en **-tion**, **-ture** y **-ée** son femeninos, y también *la vente, la perte*: aquí va **{right}**.", hard: true },
        { t: "swap", from: "^merci$", to: "^grace$", rule: "nom.reg", msg: "*Gracias a* algo o a alguien → **grâce à**. *Merci* es para dar las gracias.", hard: true },
        { t: "swap", from: "^(a|au|aux|les|le|la|l')$", to: "^(de|du|des|d')$", rule: "nom.de", msg: "Aquí va con **de**, como en español: **{right}** (de + le = **du**, de + les = **des**).", hard: true },
        { t: "swap", from: "^(de|du|des|d')$", to: "^(a|au|aux)$", rule: "nom.reg", msg: "**suite à** y **grâce à** llevan **à**: aquí va **{right}**.", hard: true },
        { t: "swap", from: "^(cause|causa|raison|parce|par)$", to: "^(raison|cause)$", rule: "nom.reg", msg: "*À cause de* se dice al hablar. En un aviso o un correo: **en raison de**.", hard: true },
        { t: "swap", from: "^(partie|partida|partement|sortie)$", to: "^depart$", rule: "nom.short", msg: "partir → **le départ**.", hard: true },
        { t: "swap", from: "^(fermement|fermation|fermeture|ouvrement|ouvertion|arrivement|arrive|vendement|vendation|perdition|perdue|vendue|venda|fermee|ferme)$", to: "^(fermeture|ouverture|arrivee|vente|perte)$", rule: "nom.short", msg: "Este hay que aprenderlo tal cual: **{right}**.", hard: true },
        { t: "swap", from: "^(annulement|annulage|construisage|constructement|augmentement|reparement|preparement|signement|signation)$", to: "^(annulation|construction|augmentation|reparation|preparation|signature)$", rule: "nom.short", msg: "Este hay que aprenderlo tal cual: **{right}**.", hard: true },
        { t: "seq", seq: ["(suite|grace)", "(votre|ton|ta|son|sa|mon|ma|la|le|les|l'|un|une|de|d'|du)"], rule: "nom.reg", msg: "Falta **à**: *suite **à***, *grâce **à***.", hard: true },
        { t: "missing", tok: "^(de|d'|du|des)$", rule: "nom.reg", msg: "Falta **de** (o **du**, **des**): *l'augmentation **des** prix*, *en raison **de***.", hard: true },
        { t: "seq", seq: ["avant", "(de|du)"], rule: "nom.short", msg: "**avant** + sustantivo, sin *de*: *avant le départ*.", hard: true },
        { t: "seq", seq: ["(attend|attends|attendre|attendons|attendent)", "pour"], rule: "nom.short", msg: "*Esperar algo* → **attendre** quelque chose, sin *pour*.", hard: true },
        { t: "seq", seq: ["(inquiete|preoccupe)", "(a|au|aux)"], rule: "nom.suffix", msg: "**inquiéter** quelqu'un, sin *à*: *inquiète les familles*.", hard: true },
        { t: "swap", from: "^(tombe|prise|pris[et]+)$", to: "^pris$", rule: "nom.suffix", msg: "*Me tomó dos horas* → ça m'a **pris** deux heures.", hard: true },
      ],
      drills: [
        { id: "fx.nom.1", t: "pick", title: "¿Cuál es el sustantivo?", how: "Elige la única opción posible.", items: [
          { q: "___ des loyers inquiète les familles. (augmenter)", o: ["L'augmentation", "L'augmentement", "Le augmentation"], a: ["L'augmentation"], r: ["nom.suffix"] },
          { q: "Nous attendons ___ du médecin. (arriver)", o: ["l'arrivée", "l'arrivement", "la arrivée"], a: ["l'arrivée"], r: ["nom.short"] },
          { q: "___ des bureaux commence à sept heures. (nettoyer)", o: ["Le nettoyage", "La nettoyage", "Le nettoyement"], a: ["Le nettoyage"], r: ["nom.suffix"] },
          { q: "On a fêté ___ d'une nouvelle librairie. (ouvrir)", o: ["l'ouverture", "l'ouvrement", "l'ouvertion"], a: ["l'ouverture"], r: ["nom.short"] },
          { q: "Le métro est arrêté ___ d'un accident.", o: ["en raison", "suite", "grâce"], a: ["en raison"], r: ["nom.reg"] },
          { q: "J'ai trouvé ce travail ___ à toi.", o: ["grâce", "merci", "lors"], a: ["grâce"], r: ["nom.reg"] },
          { q: "La vente ___ maison a pris six mois.", o: ["de la", "la", "à la"], a: ["de la"], r: ["nom.de"] },
          { q: "___ des horaires pose un problème. (changer)", o: ["Le changement", "La changement", "La changation"], a: ["Le changement"], r: ["nom.suffix"] },
          { q: "Après ___ de ses clés, elle a changé la porte. (perdre)", o: ["la perte", "la perdition", "le perdement"], a: ["la perte"], r: ["nom.short"] },
        ] },
        // ── 20.1 ──
        { id: "f20.1", ex: "20.1", t: "type", title: "Del verbo al sustantivo", how: "Escribe el sustantivo del verbo entre paréntesis, con **le**, **la** o **l'**.", items: [
          { q: "___ du train est prévu à neuf heures. (partir)", a: ["Le départ"], r: ["nom.short"] },
          { q: "___ des billets commence lundi. (vendre)", a: ["La vente"], r: ["nom.short"] },
          { q: "___ de l'ascenseur a coûté cher. (réparer)", a: ["La réparation"], r: ["nom.suffix"] },
          { q: "___ est interdit devant l'école. (stationner)", a: ["Le stationnement"], r: ["nom.suffix"] },
          { q: "___ de l'usine a surpris tout le monde. (fermer)", a: ["La fermeture"], r: ["nom.short"] },
          { q: "___ de mon passeport m'a compliqué la vie. (perdre)", a: ["La perte"], r: ["nom.short"] },
          { q: "___ des plats prend deux heures. (préparer)", a: ["La préparation"], r: ["nom.suffix"] },
          { q: "___ de l'avion est affichée sur l'écran. (arriver)", a: ["L'arrivée"], r: ["nom.short"] },
          { q: "___ d'adresse se fait en ligne. (changer)", a: ["Le changement"], r: ["nom.suffix"] },
          { q: "___ de ma sœur a eu lieu à la mairie. (se marier)", a: ["Le mariage"], r: ["nom.suffix"] },
          { q: "___ du contrat aura lieu demain. (signer)", a: ["La signature"], r: ["nom.suffix", "nom.short"] },
        ] },
        // ── 20.2 ──
        { id: "f20.2", ex: "20.2", t: "transform", title: "Hazlo titular", how: "Convierte la oración en un titular: el sustantivo de la acción (con su artículo) + **de**.", place: false, d: ["la", "le", "augmenter"], items: [
          { q: "Les prix ont augmenté.", a: ["L'augmentation des prix"], also: ["Une augmentation des prix", "Augmentation des prix", "La hausse des prix", "Hausse des prix"], r: ["nom.suffix", "nom.de"] },
          { q: "On a fermé trois écoles.", a: ["La fermeture de trois écoles"], also: ["Fermeture de trois écoles"], r: ["nom.short", "nom.de"] },
          { q: "Le président est arrivé à Genève.", a: ["L'arrivée du président à Genève"], also: ["Arrivée du président à Genève", "L'arrivée à Genève du président"], r: ["nom.short", "nom.de"] },
          { q: "Un tableau de Picasso a été vendu.", a: ["La vente d'un tableau de Picasso"], also: ["Vente d'un tableau de Picasso"], r: ["nom.short", "nom.de"] },
          { q: "Un nouveau musée a ouvert.", a: ["L'ouverture d'un nouveau musée"], also: ["Ouverture d'un nouveau musée"], r: ["nom.short", "nom.de"] },
          { q: "On construit un pont.", a: ["La construction d'un pont"], also: ["Construction d'un pont"], r: ["nom.suffix", "nom.de"] },
          { q: "Les élèves sont partis en vacances.", a: ["Le départ des élèves en vacances"], also: ["Départ des élèves en vacances", "Le départ en vacances des élèves", "Départ en vacances des élèves"], r: ["nom.short", "nom.de"] },
          { q: "On a annulé le concert.", a: ["L'annulation du concert"], also: ["Annulation du concert"], r: ["nom.suffix", "nom.de"] },
          { q: "La loi va changer.", a: ["Le changement de la loi"], also: ["Changement de la loi", "Le changement de loi", "Changement de loi", "Un changement de loi", "Un changement de la loi"], r: ["nom.suffix", "nom.de"] },
          { q: "Des bénévoles ont nettoyé les plages.", a: ["Le nettoyage des plages par des bénévoles", "Le nettoyage des plages"], also: ["Nettoyage des plages par des bénévoles", "Nettoyage des plages", "Le nettoyage des plages par les bénévoles"], r: ["nom.suffix", "nom.de"] },
        ] },
        { id: "fx.nom.2", t: "transform", title: "Del mensaje al correo formal", how: "Escríbelo formal: cambia la parte con verbo por lo del paréntesis.", place: false, d: ["merci", "causa", "le"], items: [
          { q: "Je vous écris parce que vous m'avez appelé. (suite à / votre appel)", a: ["Je vous écris suite à votre appel."], also: ["Suite à votre appel, je vous écris."], r: ["nom.reg"] },
          { q: "Le musée est fermé parce qu'il y a des travaux. (en raison de)", a: ["Le musée est fermé en raison de travaux."], also: ["Le musée est fermé en raison des travaux.", "En raison de travaux, le musée est fermé."], r: ["nom.reg"] },
          { q: "Nous avons réussi parce que vous nous avez aidés. (grâce à / votre aide)", a: ["Nous avons réussi grâce à votre aide."], also: ["Grâce à votre aide, nous avons réussi.", "On a réussi grâce à votre aide."], r: ["nom.reg"] },
          { q: "On s'est rencontrés pendant qu'on visitait l'usine. (lors de / la visite)", a: ["Nous nous sommes rencontrés lors de la visite de l'usine.", "On s'est rencontrés lors de la visite de l'usine."], also: ["Lors de la visite de l'usine, nous nous sommes rencontrés.", "On s'est rencontré lors de la visite de l'usine.", "Nous nous sommes rencontrés lors d'une visite de l'usine.", "On s'est connus lors de la visite de l'usine."], r: ["nom.reg", "nom.de"] },
          { q: "Le bus ne passe pas parce que les chauffeurs font grève. (en raison de / la grève)", a: ["Le bus ne passe pas en raison de la grève des chauffeurs."], also: ["En raison de la grève des chauffeurs, le bus ne passe pas.", "Le bus ne passe pas en raison de la grève."], r: ["nom.reg", "nom.de"] },
          { q: "Appelez-nous avant que le train parte. (avant / le départ)", a: ["Appelez-nous avant le départ du train."], also: ["Appelez-nous avant le départ."], r: ["nom.short", "nom.de"] },
          { q: "Je suis restée chez moi parce que mon fils était malade. (en raison de / la maladie)", a: ["Je suis restée chez moi en raison de la maladie de mon fils."], also: ["En raison de la maladie de mon fils, je suis restée chez moi.", "Je suis resté chez moi en raison de la maladie de mon fils."], r: ["nom.reg", "nom.de"] },
          { q: "Vous recevrez les clés quand vous arriverez. (à / votre arrivée)", a: ["Vous recevrez les clés à votre arrivée."], also: ["À votre arrivée, vous recevrez les clés."], r: ["nom.short"] },
        ] },
        { id: "fx.nom.3", t: "answer", end: true, title: "En la oficina", how: "Contesta como en un aviso o un correo formal: con el sustantivo y lo del paréntesis.", items: [
          { q: "Pourquoi est-ce que la route est fermée ? (en raison de / un accident)", a: ["La route est fermée en raison d'un accident.", "Elle est fermée en raison d'un accident."], also: ["En raison d'un accident."], r: ["nom.reg"] },
          { q: "Quand est-ce que vous avez rencontré Mme Rey ? (lors de / une réunion)", a: ["Je l'ai rencontrée lors d'une réunion."], also: ["J'ai rencontré Mme Rey lors d'une réunion.", "Lors d'une réunion.", "Nous l'avons rencontrée lors d'une réunion.", "Nous avons rencontré Mme Rey lors d'une réunion.", "Nous nous sommes rencontrés lors d'une réunion.", "Je l'ai rencontrée lors d'une réunion de travail."], r: ["nom.reg"] },
          { q: "Pourquoi est-ce que vous nous écrivez ? (suite à / votre annonce)", a: ["Je vous écris suite à votre annonce."], also: ["Nous vous écrivons suite à votre annonce.", "Suite à votre annonce."], r: ["nom.reg"] },
          { q: "Comment est-ce que vous avez trouvé cet appartement ? (grâce à / une amie)", a: ["J'ai trouvé cet appartement grâce à une amie.", "Je l'ai trouvé grâce à une amie."], also: ["Nous l'avons trouvé grâce à une amie.", "On l'a trouvé grâce à une amie.", "Grâce à une amie.", "Je l'ai trouvé grâce à un ami."], r: ["nom.reg"] },
          { q: "Qu'est-ce qui vous inquiète ? (los precios suben: augmenter)", a: ["L'augmentation des prix m'inquiète.", "C'est l'augmentation des prix."], also: ["L'augmentation des prix.", "Ce qui m'inquiète, c'est l'augmentation des prix.", "C'est l'augmentation des prix qui m'inquiète.", "La hausse des prix m'inquiète.", "L'augmentation des prix nous inquiète.", "La hausse des prix.", "C'est la hausse des prix."], r: ["nom.suffix", "nom.de"] },
          { q: "Qu'est-ce que vous attendez ? (el paquete llega: arriver)", a: ["J'attends l'arrivée du colis.", "J'attends l'arrivée du paquet."], also: ["Nous attendons l'arrivée du colis.", "On attend l'arrivée du colis.", "J'attends l'arrivée de mon colis.", "L'arrivée du colis.", "J'attends l'arrivée d'un colis."], r: ["nom.short", "nom.de"] },
          { q: "Qu'est-ce qui est prévu lundi ? (reparar el techo: réparer)", a: ["La réparation du toit est prévue lundi.", "C'est la réparation du toit."], also: ["La réparation du toit.", "Lundi, la réparation du toit est prévue.", "Lundi, c'est la réparation du toit.", "La réparation du toit est prévue."], r: ["nom.suffix", "nom.de"] },
          { q: "Qu'est-ce qui a changé ? (abrieron un metro: ouvrir)", a: ["L'ouverture d'un métro a tout changé.", "L'ouverture du métro a tout changé."], also: ["C'est l'ouverture d'un métro.", "C'est l'ouverture du métro.", "L'ouverture d'un métro.", "L'ouverture du métro.", "L'ouverture d'une ligne de métro a tout changé."], r: ["nom.short", "nom.de"] },
        ] },
        // ── 20.3: production — from Spanish ──
        { id: "f20.3", ex: "20.3", t: "translate", end: true, title: "Dilo en francés", how: "Traduce con el sustantivo, como en un correo o una noticia.", items: [
          { q: "A raíz de su llamada, le envío el contrato. (vous)", a: ["Suite à votre appel, je vous envoie le contrat."], also: ["Suite à votre appel, je vous adresse le contrat.", "Je vous envoie le contrat suite à votre appel.", "À la suite de votre appel, je vous envoie le contrat.", "Suite à votre appel téléphonique, je vous envoie le contrat."], r: ["nom.reg"] },
          { q: "La tienda está cerrada debido a la huelga.", a: ["Le magasin est fermé en raison de la grève."], also: ["La boutique est fermée en raison de la grève.", "Le magasin est fermé à cause de la grève.", "En raison de la grève, le magasin est fermé."], r: ["nom.reg"] },
          { q: "La llegada del tren está prevista a las ocho.", a: ["L'arrivée du train est prévue à huit heures."], also: ["À huit heures, l'arrivée du train est prévue.", "L'arrivée du train est prévue pour huit heures."], r: ["nom.short", "nom.de"] },
          { q: "El aumento de los precios preocupa a las familias.", a: ["L'augmentation des prix inquiète les familles."], also: ["La hausse des prix inquiète les familles.", "L'augmentation des prix préoccupe les familles.", "La hausse des prix préoccupe les familles."], r: ["nom.suffix", "nom.de"] },
          { q: "Gracias a su ayuda, encontré trabajo. (vous)", a: ["Grâce à votre aide, j'ai trouvé du travail.", "Grâce à votre aide, j'ai trouvé un travail."], also: ["Grâce à vous, j'ai trouvé du travail.", "J'ai trouvé du travail grâce à votre aide.", "J'ai trouvé un travail grâce à votre aide.", "Grâce à votre aide, j'ai trouvé un emploi."], r: ["nom.reg"], diag: [{ t: "swap", from: "^(ton|ta)$", to: "^votre$", rule: "nom.reg", msg: "Aquí le hablas de *usted*: **votre** aide.", hard: true }] },
          { q: "El cierre de la escuela es una mala noticia.", a: ["La fermeture de l'école est une mauvaise nouvelle."], also: ["La fermeture de l'école, c'est une mauvaise nouvelle."], r: ["nom.short", "nom.de"] },
          { q: "Nos conocimos durante un viaje de trabajo. (lors de)", a: ["Nous nous sommes rencontrés lors d'un voyage d'affaires.", "On s'est rencontrés lors d'un voyage d'affaires."], also: ["Nous nous sommes connus lors d'un voyage d'affaires.", "On s'est connus lors d'un voyage d'affaires.", "Nous nous sommes rencontrés lors d'un voyage professionnel.", "On s'est rencontrés lors d'un voyage professionnel.", "Nous nous sommes rencontrés lors d'un voyage de travail.", "Nous nous sommes connus lors d'un voyage de travail.", "On s'est rencontré lors d'un voyage d'affaires."], r: ["nom.reg"], diag: [{ t: "swap", from: "^(pendant|durant)$", to: "^lors$", rule: "nom.reg", msg: "También se dice. Aquí practicas **lors de**.", hard: true }] },
          { q: "La limpieza de la cocina me tomó dos horas.", a: ["Le nettoyage de la cuisine m'a pris deux heures."], also: ["Le ménage de la cuisine m'a pris deux heures."], r: ["nom.suffix", "nom.de"] },
        ] },
        // ── 20.4: production — my own ──
        { id: "f20.4", ex: "20.4", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Tres titulares sobre tu ciudad, cada uno con un sustantivo de acción.", model: ["Ouverture d'une nouvelle ligne de métro. Augmentation du prix des loyers. Fermeture de la piscine pour travaux."], check: ["sustantivo + de", "género correcto"], r: ["nom.de"] },
          { q: "Un aviso para tu edificio: algo no funciona o va a cerrar.", model: ["En raison de travaux, l'ascenseur sera arrêté lundi. Merci de votre patience."], check: ["en raison de + sustantivo"], r: ["nom.reg"] },
          { q: "Un correo formal tras una llamada: di por qué escribes y qué envías.", model: ["Madame, suite à notre conversation, je vous envoie les documents pour la location de l'appartement. Cordialement."], check: ["suite à", "saludo y despedida"], r: ["nom.reg"] },
          { q: "Agradece a tu equipo o a un compañero por un éxito.", model: ["Grâce à votre travail, la préparation du projet a été rapide. Merci à tous."], check: ["grâce à + sustantivo"], r: ["nom.reg"] },
          { q: "¿Qué cambio de tu barrio te preocupa? Explica por qué.", model: ["La fermeture des petits magasins m'inquiète, parce que les personnes âgées ne peuvent pas aller loin."], check: ["la fermeture, l'augmentation, le changement…"], r: ["nom.short"] },
          { q: "Cancela una cita de manera formal.", model: ["En raison d'un départ en voyage, je dois annuler notre rendez-vous de jeudi. Je vous prie de m'excuser."], check: ["en raison de", "le départ"], r: ["nom.short"] },
          { q: "Cuenta algo que pasó durante una reunión o una visita.", model: ["Lors de la visite de l'usine, j'ai rencontré le directeur. Il nous a présenté les changements prévus."], check: ["lors de + sustantivo"], r: ["nom.reg"] },
          { q: "Tu mudanza en cuatro pasos, solo con sustantivos: la búsqueda, la firma, la limpieza…", model: ["La recherche de l'appartement, la signature du contrat, le nettoyage de l'ancien logement et l'arrivée des meubles."], check: ["-tion, -ture: la", "-age, -ment: le"], r: ["nom.suffix"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "20.1": "f20.1", "20.2": "f20.2", "20.3": "f20.3", "20.4": "f20.4" });
