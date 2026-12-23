// ── COURSE PACK (FRANÇAIS) · Stage 1 · Imperativo + pronombres ──
// One sheet: Donne-le-moi, vas-y, prends-en, ne le touche pas. Like dámelo,
// but joined by hyphens, with moi / toi at the end, and le before moi (the
// other way round from Spanish). In the negative everything goes back before
// the verb. The inventory's 8.31–8.35.
cxPack({
  id: "fr-s1-impron",
  sections: {
    "s1.impron": {
      rules: {
        "ipn.after": "afirmativo: el pronombre va después, con guion",
        "ipn.moi": "me, te → moi, toi · primero le, luego moi: donne-le-moi",
        "ipn.yen": "vas-y, manges-en: vuelve la -s antes de y, en",
        "ipn.neg": "negativo: antes del verbo, ne le touche pas",
      },
      sheets: [
        { id: "cxf.ipn1", title: "Donne-le-moi, ne le touche pas", qn: 3,
          struct: [["Donne", "verb"], ["-le", "thing"], ["-moi", "who"], ["·", "mid"], ["Ne", "mid"], ["le", "thing"], ["touche", "verb"], ["pas", "mid"]],
          why: "*Dá**melo*** / *no **me lo** des*: el español también pone los pronombres después de una orden y antes si es negativa. En francés van con **guiones** y en otro orden: primero *lo*, luego *a mí*.",
          rid: ["ipn.after", "ipn.moi", "ipn.yen", "ipn.neg"],
          rules: [
            "**Afirmativo**: verbo**-**pronombre: Regarde**-le** (míralo) · Appelez**-les** (llámenlos) · Dis**-lui** (dile).",
            "*Me* y *te* se vuelven **moi, toi**: Écoute**-moi** · Assieds**-toi**. Con dos, primero **le, la, les** y luego la persona: Donne**-le-moi** (dámelo) · Dis**-le-lui** (díselo).",
            "Antes de **y** y **en**, la orden a **tu** recupera la **-s**: **vas-y, penses-y, manges-en**. Y *moi* + *en* es **m'en**: Donne**-m'en** deux.",
            "**Negativo**: todo vuelve antes del verbo, en su forma normal y sin guiones: Ne **le** touche pas · Ne **me** regarde pas · N'**y** va pas · N'**en** achetez plus.",
          ],
          table: { head: ["Sí", "No"], rows: [
            ["Regarde-**le**.", "Ne **le** regarde pas."],
            ["Écoute-**moi**.", "Ne **m'**écoute pas."],
            ["Lève-**toi**.", "Ne **te** lève pas."],
            ["**Vas-y**.", "N'**y** va pas."],
            ["**Prends-en**.", "N'**en** prends pas."],
          ] },
          ex: [
            ["Ton livre ? Donne-**le-moi**.", "¿Tu libro? Dámelo."],
            ["Le musée est super : **allez-y** !", "El museo está padrísimo: ¡vayan!"],
            ["Ne **lui** dis rien.", "No le digas nada."],
            ["Ce fromage est bon, **goûte-le** !", "Este queso está rico, ¡pruébalo!"],
          ],
          trap: "~~Donne-me-le~~, ~~Donne-moi-le~~ → Donne**-le-moi**. ~~Me donne le livre~~ → Donne**-moi** le livre. ~~Va-y~~ → **Vas-y**. ~~Ne touche-le pas~~ → Ne **le** touche pas.",
          quiz: [
            { at: "r1", k: "pick", q: "Míralo.", o: ["Regarde-le.", "Le regarde.", "Regarde le."], a: 0, why: "Después del verbo y con guion." },
            { at: "r1", k: "type", cx: true, q: "Tes parents attendent : appelle-___ !", a: ["les"], r: ["ipn.after"], why: "tes parents → **les**." },
            { at: "r2", k: "pick", q: "Dámelo.", o: ["Donne-le-moi.", "Donne-moi-le.", "Donne-me-le."], a: 0, why: "Primero **le**, luego **moi**." },
            { at: "r2", k: "type", cx: true, q: "Écoute-___ ! (a mí)", a: ["moi"], r: ["ipn.moi"], why: "*me* → **moi**." },
            { at: "r3", k: "pick", q: "¡Ve!", o: ["Vas-y !", "Va-y !", "Va y !"], a: 0, why: "Con **y** vuelve la **-s**." },
            { at: "r3", k: "pick", q: "La soupe est bonne : ___ !", o: ["manges-en", "mange-en", "en mange"], a: 0, why: "Con **en** vuelve la **-s**." },
            { at: "r4", k: "order", q: "Arma: No lo toques.", a: ["Ne", "le", "touche", "pas"], why: "En negativo, antes del verbo." },
            { at: "table", k: "pick", q: "No me escuches.", o: ["Ne m'écoute pas.", "N'écoute-moi pas."], a: 0, why: "Negativo: antes, y *me* normal." },
            { at: "trap", k: "pick", q: "No lo compres.", o: ["Ne l'achète pas.", "N'achète-le pas."], a: 0, why: "En negativo no hay guiones: **ne l'achète pas**." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "seq", seq: ["(le|la|les|lui|leur|moi|toi|me|te|nous|y|en)", "pas"], rule: "ipn.neg", msg: "En negativo, el pronombre vuelve **antes** del verbo y sin guion: ne **le** touche pas, ne **me** regarde pas." },
        { t: "swap", from: "^va$", to: "^vas$", rule: "ipn.yen", msg: "Antes de **y** vuelve la **-s**: **vas-y**.", hard: true },
        { t: "grow", add: "s", tok: "(mang|parl|achet|pens|donn|regard|apport)es", rule: "ipn.yen", msg: "Antes de **y** y **en** vuelve la **-s**: **{right}**.", hard: true },
        { t: "swap", from: "^(me|m'|mi)$", to: "^moi$", rule: "ipn.moi", msg: "Después de una orden afirmativa, *me* es **moi**.", hard: true },
        { t: "swap", from: "^(te|t'|ti|se)$", to: "^toi$", rule: "ipn.moi", msg: "Después de una orden afirmativa, *te* es **toi**.", hard: true },
        { t: "swap", from: "^moi$", to: "^(me|m')$", rule: "", msg: "Aquí va **{right}**: *moi* solo va al final de una orden afirmativa.", hard: true },
        { t: "swap", from: "^toi$", to: "^(te|t')$", rule: "ipn.neg", msg: "En negativo, el pronombre vuelve a su forma normal: **{right}**.", hard: true },
        { t: "seq", seq: ["(moi|toi|lui|leur|nous)", "(le|la|les)"], rule: "ipn.moi", msg: "Primero **le, la, les**, luego la persona: donne**-le-moi**, dis**-le-lui**." },
        { t: "swap", from: "^(le|la|l'|les)$", to: "^(lui|leur)$", rule: "ipn.after", msg: "*A él, a ella* es **lui**; *a ellos*, **leur**. Aquí, **{right}**.", hard: true },
        { t: "swap", from: "^(lui|leur)$", to: "^(le|la|l'|les)$", rule: "ipn.after", msg: "Aquí es *lo, la, los, las*: **{right}**.", hard: true },
        { t: "swap", from: "^(le|la|les)$", to: "^(le|la|les)$", rule: "ipn.after", msg: "Concuerda con la cosa: aquí, **{right}**.", hard: true },
        { t: "missing", tok: "^(ne|n')$", rule: "ipn.neg", msg: "Falta **ne**: la orden negativa lleva *ne … pas*." },
        { t: "pos", tok: "^(le|la|l'|les|lui|leur|me|m'|te|t'|y|en|moi|toi)$", rule: "", msg: "Afirmativa: el pronombre va después del verbo, con guion. Negativa: antes. Aquí, {where}." },
        { t: "order", rule: "", msg: "Las palabras están bien; el orden no. Afirmativa: verbo + **le** + **moi**. Negativa: **ne** + pronombre + verbo + **pas**." },
      ],
      drills: [
        { id: "fx.ipn.1", t: "pick", title: "¿Cuál es la orden?", how: "Afirmativa: después y con guion. Negativa: antes.", items: [
          { q: "Llámame.", o: ["Appelle-moi.", "Appelle-me.", "M'appelle."], a: ["Appelle-moi."], tiles: ["appelle", "-moi"], r: ["ipn.moi", "ipn.after"] },
          { q: "No me esperes.", o: ["Ne m'attends pas.", "N'attends-moi pas.", "Ne moi attends pas."], a: ["Ne m'attends pas."], r: ["ipn.neg"] },
          { q: "¿Las llaves? Dámelas.", o: ["Donne-les-moi.", "Donne-moi-les.", "Me les donne."], a: ["Donne-les-moi."], tiles: ["donne", "-les", "-moi"], r: ["ipn.moi"] },
          { q: "¡Ve! (al concierto)", o: ["Vas-y !", "Va-y !", "Y va !"], a: ["Vas-y !"], tiles: ["vas", "-y"], r: ["ipn.yen"] },
          { q: "Dile la verdad.", o: ["Dis-lui la vérité.", "Dis-le la vérité.", "Lui dis la vérité."], a: ["Dis-lui la vérité."], tiles: ["dis", "-lui", "la", "vérité"], r: ["ipn.after"] },
          { q: "¿Uvas? Toma unas.", o: ["Prends-en.", "Prends-les-en.", "En prends."], a: ["Prends-en."], tiles: ["prends", "-en"], r: ["ipn.yen"] },
          { q: "¿Esta carta? No la abras.", o: ["Ne l'ouvre pas.", "N'ouvre-la pas.", "Ne la ouvre pas."], a: ["Ne l'ouvre pas."], r: ["ipn.neg"] },
          { q: "Siéntate.", o: ["Assieds-toi.", "Assieds-te.", "T'assieds."], a: ["Assieds-toi."], tiles: ["assieds", "-toi"], r: ["ipn.moi"] },
          { q: "Ayúdenlos.", o: ["Aidez-les.", "Aidez-leur.", "Les aidez."], a: ["Aidez-les."], tiles: ["aidez", "-les"], r: ["ipn.after"] },
        ] },
        // ── 8.31: the pronoun on its own ──
        { id: "f8.31", ex: "8.31", t: "type", title: "Escribe el pronombre", how: "¿Qué pronombre falta? Mira de quién o de qué se habla.", items: [
          { q: "Cette robe est belle : achète-___ !", a: ["la"], r: ["ipn.after"] },
          { q: "Ce gâteau est délicieux : goûte-___ !", a: ["le"], r: ["ipn.after"] },
          { q: "Tes amis arrivent : attends-___ !", a: ["les"], r: ["ipn.after"] },
          { q: "J'ai besoin d'aide : aidez-___ !", a: ["moi"], r: ["ipn.moi"] },
          { q: "Tu es en retard : dépêche-___ !", a: ["toi"], r: ["ipn.moi"] },
          { q: "Marie est triste : parle-___ !", a: ["lui"], r: ["ipn.after"] },
          { q: "La plage est tout près : allons-___ !", a: ["y"], r: ["ipn.yen"] },
          { q: "Il reste du pain : prends-___ !", a: ["en"], r: ["ipn.yen"] },
          { q: "Mes parents ne savent rien : ne ___ dis rien !", a: ["leur"], r: ["ipn.neg"] },
          { q: "Ce verre est sale : ne ___ prends pas !", a: ["le"], r: ["ipn.neg"] },
        ] },
        // ── 8.32: the noun becomes a pronoun ──
        { id: "f8.32", ex: "8.32", t: "transform", title: "Dilo con un pronombre", how: "Cambia lo marcado por un pronombre, después del verbo y con guion.", place: false, items: [
          { q: "Ferme la porte.", hl: "la porte", a: ["Ferme-la."], tiles: ["ferme", "-la"], r: ["ipn.after"] },
          { q: "Regardez ces photos.", hl: "ces photos", a: ["Regardez-les."], tiles: ["regardez", "-les"], r: ["ipn.after"] },
          { q: "Écris à ta grand-mère.", hl: "à ta grand-mère", a: ["Écris-lui."], tiles: ["écris", "-lui"], r: ["ipn.after"] },
          { q: "Réponds à tes parents.", hl: "à tes parents", a: ["Réponds-leur."], tiles: ["réponds", "-leur"], r: ["ipn.after"] },
          { q: "Va au supermarché.", hl: "au supermarché", a: ["Vas-y."], tiles: ["vas", "-y"], r: ["ipn.yen"] },
          { q: "Mange des légumes.", hl: "des légumes", a: ["Manges-en."], tiles: ["manges", "-en"], r: ["ipn.yen"] },
          { q: "Donne-moi le sel.", hl: "le sel", a: ["Donne-le-moi."], tiles: ["donne", "-le", "-moi"], r: ["ipn.moi"] },
          { q: "Montre les photos à Paul.", hl: "les photos", a: ["Montre-les à Paul."], tiles: ["montre", "-les", "à", "Paul"], r: ["ipn.after"] },
          { q: "Apportez-moi la carte.", hl: "la carte", a: ["Apportez-la-moi."], tiles: ["apportez", "-la", "-moi"], r: ["ipn.moi"] },
          { q: "Achète du lait.", hl: "du lait", a: ["Achètes-en."], tiles: ["achètes", "-en"], r: ["ipn.yen"] },
        ] },
        // ── affirmative → negative ──
        { id: "fx.ipn.2", t: "transform", title: "Ahora, que no", how: "Haz la orden negativa con **ne … pas**: el pronombre vuelve antes del verbo.", place: false, d: ["moi", "toi"], items: [
          { q: "Regarde-moi.", a: ["Ne me regarde pas."], r: ["ipn.neg"] },
          { q: "Achète-le.", a: ["Ne l'achète pas."], r: ["ipn.neg"] },
          { q: "Vas-y.", a: ["N'y va pas."], r: ["ipn.neg", "ipn.yen"] },
          { q: "Lève-toi.", a: ["Ne te lève pas."], r: ["ipn.neg"] },
          { q: "Appelez-les.", a: ["Ne les appelez pas."], r: ["ipn.neg"] },
          { q: "Prends-en.", a: ["N'en prends pas."], r: ["ipn.neg", "ipn.yen"] },
          { q: "Dites-lui la vérité.", a: ["Ne lui dites pas la vérité."], r: ["ipn.neg"] },
          { q: "Attends-nous.", a: ["Ne nous attends pas."], r: ["ipn.neg"] },
        ] },
        // ── negative → affirmative ──
        { id: "fx.ipn.3", t: "transform", title: "Ahora, que sí", how: "Haz la orden afirmativa: el pronombre va después, con guion.", place: false, d: ["me", "te"], items: [
          { q: "Ne me téléphone pas.", a: ["Téléphone-moi."], tiles: ["téléphone", "-moi"], r: ["ipn.moi"] },
          { q: "Ne la vendez pas.", a: ["Vendez-la."], tiles: ["vendez", "-la"], r: ["ipn.after"] },
          { q: "Ne t'arrête pas.", a: ["Arrête-toi."], tiles: ["arrête", "-toi"], r: ["ipn.moi"] },
          { q: "N'y allons pas.", a: ["Allons-y."], tiles: ["allons", "-y"], r: ["ipn.yen"] },
          { q: "Ne le lui donne pas.", a: ["Donne-le-lui."], tiles: ["donne", "-le", "-lui"], r: ["ipn.moi"] },
          { q: "N'en parle pas.", a: ["Parles-en."], tiles: ["parles", "-en"], r: ["ipn.yen"] },
          { q: "Ne m'écoutez pas.", a: ["Écoutez-moi."], tiles: ["écoutez", "-moi"], r: ["ipn.moi"] },
          { q: "Ne les invite pas.", a: ["Invite-les."], tiles: ["invite", "-les"], r: ["ipn.after"] },
        ] },
        { id: "fx.ipn.4", t: "transform", title: "Corrige el error", how: "Escribe la orden bien.", place: false, fix: true, items: [
          { q: "Me donne ton numéro.", a: ["Donne-moi ton numéro."], tiles: ["donne", "-moi", "ton", "numéro"], r: ["ipn.moi", "ipn.after"] },
          { q: "Va-y !", a: ["Vas-y !"], tiles: ["vas", "-y"], r: ["ipn.yen"] },
          { q: "Ne touche-le pas !", a: ["Ne le touche pas !"], r: ["ipn.neg"] },
          { q: "Dis-moi-le.", a: ["Dis-le-moi."], tiles: ["dis", "-le", "-moi"], r: ["ipn.moi"] },
          { q: "Assieds-te ici.", a: ["Assieds-toi ici.", "Assois-toi ici."], tiles: ["assieds", "-toi", "ici"], r: ["ipn.moi"] },
          { q: "Les attendez !", a: ["Attendez-les !"], tiles: ["attendez", "-les"], r: ["ipn.after"] },
          { q: "N'oublie-moi pas.", a: ["Ne m'oublie pas."], r: ["ipn.neg"] },
          { q: "Il y a du café : en bois !", a: ["Il y a du café : bois-en !"], tiles: ["il", "y", "a", "du", "café", "bois", "-en"], r: ["ipn.yen"] },
          { q: "Mon adresse ? La note.", a: ["Mon adresse ? Note-la."], tiles: ["mon", "adresse", "?", "Note", "-la"], r: ["ipn.after"] },
        ] },
        // ── 8.33: the pieces in order ──
        { id: "f8.33", ex: "8.33", t: "compose", end: true, title: "Pon las piezas en orden", how: "Arma la orden con todas las palabras. Con guion si es afirmativa.", items: [
          { w: ["moi", "montre", "les"], a: ["Montre-les-moi."], tiles: ["montre", "-les", "-moi"], r: ["ipn.moi"] },
          { w: ["la", "ne", "vends", "pas"], a: ["Ne la vends pas."], r: ["ipn.neg"] },
          { w: ["lui", "expliquez", "le"], a: ["Expliquez-le-lui."], tiles: ["expliquez", "-le", "-lui"], r: ["ipn.moi"] },
          { w: ["y", "pas", "allez", "n'"], a: ["N'y allez pas."], r: ["ipn.neg", "ipn.yen"] },
          { w: ["toi", "repose", "un peu"], a: ["Repose-toi un peu."], tiles: ["repose", "-toi", "un", "peu"], r: ["ipn.moi"] },
          { w: ["en", "deux", "achetez"], a: ["Achetez-en deux."], tiles: ["achetez", "-en", "deux"], r: ["ipn.yen"] },
          { w: ["lui", "pas", "ne", "réponds"], a: ["Ne lui réponds pas."], r: ["ipn.neg"] },
          { w: ["nous", "une lettre", "écrivez"], a: ["Écrivez-nous une lettre."], tiles: ["écrivez", "-nous", "une", "lettre"], r: ["ipn.after"] },
        ] },
        // ── production — answer with an order ──
        { id: "fx.ipn.5", t: "answer", end: true, title: "Contesta con una orden", how: "Contéstale con una orden y un pronombre: sí o no, según el paréntesis.", items: [
          { q: "J'achète ces chaussures ? (oui)", a: ["Oui, achète-les !", "Oui, achetez-les !", "Oui, achète-les.", "Oui, achetez-les."], tiles: ["oui", "achète", "-les"], r: ["ipn.after"] },
          { q: "Je t'attends ? (non)", a: ["Non, ne m'attends pas.", "Non, ne m'attendez pas."], r: ["ipn.neg"] },
          { q: "Je vais chez le médecin ? (oui)", a: ["Oui, vas-y.", "Oui, allez-y."], tiles: ["oui", "vas", "-y"], r: ["ipn.yen"] },
          { q: "Je prends du dessert ? (oui)", a: ["Oui, prends-en.", "Oui, prenez-en."], tiles: ["oui", "prends", "-en"], r: ["ipn.yen"] },
          { q: "Je te donne la clé ? (oui)", a: ["Oui, donne-la-moi.", "Oui, donnez-la-moi."], tiles: ["oui", "donne", "-la", "-moi"], r: ["ipn.moi"] },
          { q: "Je parle au directeur ? (non)", a: ["Non, ne lui parle pas.", "Non, ne lui parlez pas."], r: ["ipn.neg"] },
          { q: "Je t'appelle ce soir ? (oui)", a: ["Oui, appelle-moi.", "Oui, appelle-moi ce soir.", "Oui, appelez-moi.", "Oui, appelez-moi ce soir."], tiles: ["oui", "appelle", "-moi"], r: ["ipn.moi", "ipn.after"] },
          { q: "On regarde ce film ? (oui, nosotros)", a: ["Oui, regardons-le."], tiles: ["oui", "regardons", "-le"], r: ["ipn.after"] },
          { q: "J'ouvre les fenêtres ? (non)", a: ["Non, ne les ouvre pas.", "Non, ne les ouvrez pas."], r: ["ipn.neg"] },
        ] },
        // ── 8.34: production — from Spanish ──
        { id: "f8.34", ex: "8.34", t: "translate", end: true, title: "Dilo en francés", how: "Traduce. Le hablas de *tú* a un amigo, o a varios (*ustedes*).", items: [
          { q: "Escúchame.", a: ["Écoute-moi."], tiles: ["écoute", "-moi"], r: ["ipn.moi"] },
          { q: "¿El boleto? Muéstramelo.", a: ["Le billet ? Montre-le-moi.", "Ton billet ? Montre-le-moi.", "Le ticket ? Montre-le-moi."], tiles: ["le", "billet", "?", "Montre", "-le", "-moi"], r: ["ipn.moi"] },
          { q: "No lo compres, es muy caro.", a: ["Ne l'achète pas, c'est très cher.", "Ne l'achète pas, c'est trop cher.", "Ne l'achète pas, il est très cher.", "Ne l'achète pas, il est trop cher.", "C'est très cher, ne l'achète pas.", "C'est trop cher, ne l'achète pas."], r: ["ipn.neg"] },
          { q: "¡Vamos! (allá)", a: ["Allons-y !", "On y va !"], tiles: ["allons", "-y"], r: ["ipn.yen"] },
          { q: "Díganle que estoy aquí.", a: ["Dites-lui que je suis ici.", "Dites-lui que je suis là."], tiles: ["dites", "-lui", "que", "je", "suis", "ici"], r: ["ipn.after"] },
          { q: "No te preocupes.", a: ["Ne t'inquiète pas.", "Ne te fais pas de souci.", "Ne t'en fais pas.", "Ne sois pas inquiet.", "Ne sois pas inquiète."], r: ["ipn.neg"] },
          { q: "Hay pan: ¡come! (un poco)", a: ["Il y a du pain : manges-en !", "Il y a du pain : manges-en un peu !"], tiles: ["il", "y", "a", "du", "pain", "manges", "-en"], r: ["ipn.yen"] },
          { q: "Espérenme aquí, por favor.", a: ["Attendez-moi ici, s'il vous plaît.", "S'il vous plaît, attendez-moi ici."], tiles: ["attendez", "-moi", "ici", "s'il", "vous", "plaît"], r: ["ipn.moi"] },
          { q: "Tus llaves están en la mesa, tómalas.", a: ["Tes clés sont sur la table, prends-les.", "Tes clefs sont sur la table, prends-les."], tiles: ["tes", "clés", "sont", "sur", "la", "table", "prends", "-les"], r: ["ipn.after"] },
          { q: "¿Los niños? No los despierten.", a: ["Les enfants ? Ne les réveillez pas."], r: ["ipn.neg"] },
        ] },
        // ── 8.35: production — write your own ──
        { id: "f8.35", ex: "8.35", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Un amigo llega a tu casa: dile que entre, que se siente, que tome algo.", model: ["Entre, assieds-toi ! Il y a du café et des gâteaux : prends-en !"], check: ["assieds-toi", "prends-en"], r: ["ipn.moi", "ipn.yen"] },
          { q: "Te vas de viaje y alguien cuida tu casa: tres instrucciones.", model: ["Les plantes : arrose-les le lundi. Le chat : donne-lui à manger. Et n'ouvre pas la porte !"], check: ["guion y pronombre después"], r: ["ipn.after"] },
          { q: "Tu amigo quiere escribirle a su ex. ¿Qué le aconsejas?", model: ["Ne lui écris pas, ne l'appelle pas ! Parle-moi, si tu es triste."], check: ["negativo: antes", "parle-moi"], r: ["ipn.neg", "ipn.moi"] },
          { q: "Recomienda un restaurante: que vayan, que prueben algo.", model: ["Allez-y ! La soupe est excellente : goûtez-la, mais ne prenez pas le dessert."], check: ["allez-y", "goûtez-la"], r: ["ipn.yen", "ipn.after"] },
          { q: "Alguien tiene algo tuyo: pídeselo y dile para qué.", model: ["Tu as mon livre ? Rends-le-moi, s'il te plaît, j'en ai besoin demain."], check: ["le antes de moi"], r: ["ipn.moi"] },
          { q: "Alguien está enfermo: ¿qué debe hacer y qué no?", model: ["Repose-toi et ne te lève pas. Tes médicaments, prends-les après le repas."], check: ["repose-toi / ne te lève pas"], r: ["ipn.moi", "ipn.neg", "ipn.after"] },
          { q: "Un amigo no conoce tu platillo favorito: dile que lo pida, que lo pruebe, que no le ponga algo.", model: ["Commande des enchiladas et goûte-les tout de suite ! La sauce est très forte : n'en mets pas trop."], check: ["goûte-les", "n'en mets pas"], r: ["ipn.after", "ipn.neg"] },
          { q: "Un museo de tu ciudad: ¿vale la pena? Dile a un amigo que vaya o que no.", model: ["Le musée d'art ? Vas-y, mais n'y va pas le dimanche : il y a trop de monde."], check: ["vas-y / n'y va pas"], r: ["ipn.yen", "ipn.neg"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "8.31": "f8.31", "8.32": "f8.32", "8.33": "f8.33", "8.34": "f8.34", "8.35": "f8.35" });
