// ── COURSE PACK (FRANÇAIS) · Stage 0 · Números, hora y fechas ──
// Two sheets: counting (soixante-dix, quatre-vingts, et un, prices), then the
// hour and the date. Numbers are typed in letters: that is what's hard. The
// inventory's 6.1–6.7.
cxPack({
  id: "fr-s0-numbers",
  sections: {
    "s0.num": {
      testout: { n: 7, miss: 1 },
      rules: {
        "nbr.big": "70 = 60 + 10 · 80 = 4 × 20 · 90 = 80 + 10",
        "nbr.et": "21, 31… 71 llevan et; 81 y 91, no",
        "nbr.s": "quatre-vingts y deux cents con -s, solo al final",
        "nbr.prix": "precios: deux euros cinquante",
        "tme.heure": "la hora: il est deux heures — heures nunca se quita",
        "tme.quart": "et quart, et demie, moins le quart",
        "tme.date": "la fecha: le premier mai, le deux mai",
      },
      sheets: [
        { id: "cxf.nbr1", title: "Contar: soixante-dix, quatre-vingts", qn: 3,
          struct: [["60 + 10", "who"], ["soixante-dix", "verb"], ["·", "mid"], ["4 × 20", "who"], ["quatre-vingts", "verb"], ["·", "mid"], ["80 + 10", "who"], ["quatre-vingt-dix", "end"]],
          why: "Hasta 69 el francés cuenta como nosotros. Después **hace cuentas**: 70 es *sesenta y diez*, 80 es *cuatro veintes*, 90 es *cuatro veintes y diez*. Los mayas también contaban de veinte en veinte.",
          rid: ["nbr.big", "nbr.et", "nbr.s", "nbr.prix"],
          rules: [
            "**70–79** = 60 + 10…19: soixante-**dix** (70), soixante-**douze** (72), soixante-**quinze** (75). **80** = quatre-vingts. **90–99** = 80 + 10…19: quatre-vingt-**dix** (90), quatre-vingt-**quinze** (95), quatre-vingt-**dix-neuf** (99).",
            "Con 1 hay **et**: vingt **et un** (21), trente **et un** (31)… y soixante **et onze** (71). Pero 81 y 91 van sin *et*: quatre-vingt-**un**, quatre-vingt-**onze**. Los demás, con guion: vingt-deux.",
            "**quatre-vingts** y **deux cents** llevan **-s** solo si no sigue otro número: quatre-vingt**s** → quatre-vingt-trois; deux cent**s** → deux cent dix. **mille** nunca la lleva: deux mille.",
            "En los precios, *euros* va en medio: 2,50 € → deux euros cinquante. El francés escribe la **coma** donde en México va el punto: 3,20 € = trois euros vingt.",
          ],
          table: { head: ["Número", "Se dice", "Cuenta"], rows: [
            ["70", "soixante-dix", "60 + 10"],
            ["75", "soixante-quinze", "60 + 15"],
            ["80", "quatre-vingts", "4 × 20"],
            ["90", "quatre-vingt-dix", "80 + 10"],
            ["98", "quatre-vingt-dix-huit", "80 + 18"],
          ] },
          ex: [
            ["Ma grand-mère a **quatre-vingts** ans.", "Mi abuela tiene ochenta años."],
            ["Ça fait **soixante-quinze** euros.", "Son setenta y cinco euros."],
            ["Le café coûte **deux euros cinquante**.", "El café cuesta dos euros con cincuenta."],
          ],
          trap: "Si oyes *soixante…*, **espera**: puede ser 60 o 70 y tantos. *Soixante-**douze*** es 72, no 62. Y *quatre-vingt…* puede ser 80 o 90 y tantos.",
          quiz: [
            { at: "r1", k: "pick", q: "75", o: ["soixante-quinze", "soixante-cinq", "septante-dix"], a: 0, why: "60 + 15." },
            { at: "r1", k: "pick", q: "*quatre-vingt-douze* es…", o: ["92", "82", "72"], a: 0, why: "80 + 12 = 92." },
            { at: "r2", k: "pick", q: "21", o: ["vingt et un", "vingt-un", "vingt-et"], a: 0, why: "Con 1 hay **et**: vingt **et** un." },
            { at: "r2", k: "pick", q: "81", o: ["quatre-vingt-un", "quatre-vingt et un", "quatre-vingts-et-un"], a: 0, why: "81 va sin *et*." },
            { at: "r3", k: "pick", q: "83", o: ["quatre-vingt-trois", "quatre-vingts-trois", "quatre-vingt et trois"], a: 0, why: "Sigue otro número: sin **-s**." },
            { at: "r3", k: "pick", q: "200", o: ["deux cents", "deux cent", "deux-cent"], a: 0, why: "Nada después: cent**s**." },
            { at: "r4", k: "pick", q: "2,50 €", o: ["deux euros cinquante", "deux cinquante euros", "deux et cinquante euros"], a: 0, why: "*euros* va en medio." },
            { at: "table", k: "type", cx: true, q: "90 = quatre-vingt-___", a: ["dix"], r: ["nbr.big"], why: "80 + 10." },
            { at: "trap", k: "pick", q: "Oyes *soixante-douze*. ¿Qué número es?", o: ["72", "62", "82"], a: 0, why: "60 + 12 = 72." },
          ] },
        { id: "cxf.tme1", title: "La hora y la fecha", qn: 3,
          struct: [["Il est", "verb"], ["deux", "aux"], ["heures", "who"], ["et quart", "end"]],
          why: "El español dice *son las dos*, sin más. El francés dice siempre la palabra **heure**: *il est deux **heures***. Y la fecha va casi como en español, sin *de*: *le deux mai*.",
          rid: ["tme.heure", "tme.quart", "tme.date"],
          rules: [
            "**Il est** + número + **heure(s)**, siempre con *il est*, en singular: Il est **une heure** · Il est **deux heures**. *¿A qué hora?* → **à** : à huit heures. 12:00 es **midi**; 0:00 es **minuit**.",
            "**et quart** (y cuarto), **et demie** (y media), **moins le quart** (cuarto para), **moins dix** (diez para): deux heures et quart, trois heures moins le quart. Trenes y citas usan 24 horas: 14 h 30 = quatorze heures trente.",
            "**le** + número + mes, sin *de*: le deux mai. Solo el día 1 es ordinal: **le premier** mai (le 1er mai). Con día de la semana: **le lundi** trois juin. *El lunes* (este) → **lundi**; *los lunes* → **le lundi**.",
          ],
          table: { head: ["Hora", "Se dice"], rows: [
            ["1:00", "une heure"],
            ["2:15", "deux heures **et quart**"],
            ["2:30", "deux heures **et demie**"],
            ["2:45", "trois heures **moins le quart**"],
            ["12:00", "midi"],
          ] },
          ex: [
            ["Il est **huit heures et demie**.", "Son las ocho y media."],
            ["Le train part **à midi**.", "El tren sale a las doce."],
            ["Mon anniversaire, c'est **le premier** mai.", "Mi cumpleaños es el primero de mayo."],
            ["**Le lundi**, je travaille.", "Los lunes trabajo."],
          ],
          trap: "~~Il est deux~~ y ~~il est deux heure~~: la palabra **heures** no se quita, y desde las dos lleva **-s**. Tampoco ~~le un mai~~ ni ~~le deux de mai~~ → **le premier** mai, **le deux** mai.",
          quiz: [
            { at: "r1", k: "pick", q: "Son las tres.", o: ["Il est trois heures.", "Ils sont trois heures.", "Il est trois."], a: 0, why: "Siempre **il est**, y con **heures**." },
            { at: "r1", k: "type", cx: true, q: "Il est une ___. (1:00)", a: ["heure"], r: ["tme.heure"], why: "Una sola: **heure**, sin -s." },
            { at: "r2", k: "pick", q: "2:45", o: ["trois heures moins le quart", "deux heures moins le quart", "trois heures et quart"], a: 0, why: "Un cuarto **menos** que las tres." },
            { at: "r2", k: "pick", q: "4:30", o: ["quatre heures et demie", "quatre heures et quart", "quatre et demie"], a: 0, why: "*y media* → **et demie**." },
            { at: "r3", k: "pick", q: "1 de mayo", o: ["le premier mai", "le un mai", "le premier de mai"], a: 0, why: "El día 1 es **premier**, y sin *de*." },
            { at: "r3", k: "pick", q: "*Le lundi, je travaille* quiere decir…", o: ["Los lunes trabajo.", "El lunes que viene trabajo.", "Trabajé el lunes."], a: 0, why: "Con **le**: cada lunes." },
            { at: "table", k: "type", cx: true, q: "12:00 → Il est ___.", a: ["midi"], r: ["tme.heure"], why: "Las doce del día: **midi**." },
            { at: "trap", k: "pick", q: "5 de junio", o: ["le cinq juin", "le cinq de juin", "la cinq juin"], a: 0, why: "Sin *de*: le cinq juin." },
          ] },
      ],
      // What a wrong answer gives away — the first that fits names the rule.
      diag: [
        { t: "swap", from: "^heure$", to: "^heures$", rule: "tme.heure", msg: "Desde las dos, **heures** lleva **-s**.", hard: true },
        { t: "swap", from: "^heures$", to: "^heure$", rule: "tme.heure", msg: "Una sola hora: **une heure**, sin -s.", hard: true },
        { t: "missing", tok: "^heures?$", rule: "tme.heure", msg: "Falta **heure(s)**: en francés nunca se quita." },
        { t: "swap", from: "^(sont|ils)$", to: "^(est|il)$", rule: "tme.heure", msg: "La hora va siempre en singular: **il est**." },
        { t: "swap", from: "^(un|1)$", to: "^premier$", rule: "tme.date", msg: "El día 1 del mes es **le premier**." },
        { t: "extra", count: true, tok: "^(de|d')$", rule: "tme.date", msg: "La fecha va sin *de*: le deux mai." },
        { t: "extra", count: true, tok: "^et$", rule: "nbr.et", msg: "Aquí no va *et*: solo con 1 (vingt et un) y en soixante et onze." },
        { t: "missing", tok: "^et$", rule: "", msg: "Falta **et**: vingt **et** un, deux heures **et** quart." },
        { t: "swap", from: "^(vingts|cents)$", to: "^(vingt|cent)$", rule: "nbr.s", msg: "Si sigue otro número, va sin **-s**: {right}.", hard: true },
        { t: "swap", from: "^(vingt|cent)$", to: "^(vingts|cents)$", rule: "nbr.s", msg: "Al final, sin otro número después, lleva **-s**: {right}.", hard: true },
      ],
      drills: [
        // ── 6.1: read the number ──
        { id: "f6.1", ex: "6.1", t: "pick", title: "¿Qué número es?", how: "Lee el número y elige.", items: [
          { q: "soixante-dix = ___", o: ["70", "60", "80"], a: ["70"], r: ["nbr.big"] },
          { q: "quatre-vingts = ___", o: ["80", "24", "90"], a: ["80"], r: ["nbr.big"] },
          { q: "quatre-vingt-dix = ___", o: ["90", "80", "70"], a: ["90"], r: ["nbr.big"] },
          { q: "soixante-quinze = ___", o: ["75", "65", "85"], a: ["75"], r: ["nbr.big"] },
          { q: "quatre-vingt-deux = ___", o: ["82", "92", "72"], a: ["82"], r: ["nbr.big"] },
          { q: "quatre-vingt-quinze = ___", o: ["95", "85", "75"], a: ["95"], r: ["nbr.big"] },
          { q: "cinquante-quatre = ___", o: ["54", "44", "64"], a: ["54"], r: ["nbr.big"] },
          { q: "soixante et onze = ___", o: ["71", "61", "81"], a: ["71"], r: ["nbr.big", "nbr.et"] },
          { q: "quatre-vingt-dix-huit = ___", o: ["98", "88", "78"], a: ["98"], r: ["nbr.big"] },
          { q: "deux cent dix = ___", o: ["210", "200", "110"], a: ["210"], r: ["nbr.s"] },
        ] },
        // ── 🎧 the number you hear ──
        { id: "fx.nbr.1", t: "pick", title: "🎧 ¿Qué número escuchas?", how: "Escucha y elige. Espera al final: puede ser 60 o 70.", items: [
          { q: "¿**62** o **72**?", o: ["soixante-douze", "soixante-deux"], a: ["soixante-douze"], r: ["nbr.big"], ear: true },
          { q: "¿**80** o **90**?", o: ["quatre-vingt-dix", "quatre-vingts"], a: ["quatre-vingt-dix"], r: ["nbr.big"], ear: true },
          { q: "¿**65** o **75**?", o: ["soixante-cinq", "soixante-quinze"], a: ["soixante-cinq"], r: ["nbr.big"], ear: true },
          { q: "¿**84** o **94**?", o: ["quatre-vingt-quatorze", "quatre-vingt-quatre"], a: ["quatre-vingt-quatorze"], r: ["nbr.big"], ear: true },
          { q: "¿**6** o **10**?", o: ["dix", "six"], a: ["dix"], r: ["nbr.big"], ear: true },
          { q: "¿**13** o **16**?", o: ["seize", "treize"], a: ["seize"], r: ["nbr.big"], ear: true },
          { q: "¿**2 h** o **12 h**?", o: ["deux heures", "douze heures"], a: ["deux heures"], r: ["tme.heure"], ear: true },
          { q: "¿**71** o **81**?", o: ["soixante et onze", "quatre-vingt-un"], a: ["soixante et onze"], r: ["nbr.big", "nbr.et"], ear: true },
        ] },
        // ── 6.2: in letters ──
        { id: "f6.2", ex: "6.2", t: "type", title: "Escríbelo con letras", how: "Escribe con letras la parte que falta.", items: [
          { q: "70 = soixante-___", a: ["dix"], r: ["nbr.big"] },
          { q: "21 = vingt ___ un", a: ["et"], r: ["nbr.et"] },
          { q: "90 = quatre-vingt-___", a: ["dix"], r: ["nbr.big"] },
          { q: "72 = soixante-___", a: ["douze"], r: ["nbr.big"] },
          { q: "80 = quatre-___", a: ["vingts"], r: ["nbr.s"] },
          { q: "71 = soixante ___ onze", a: ["et"], r: ["nbr.et"] },
          { q: "93 = quatre-vingt-___", a: ["treize"], r: ["nbr.big"] },
          { q: "45 = quarante-___", a: ["cinq"], r: ["nbr.big"] },
          { q: "300 = trois ___", a: ["cents"], r: ["nbr.s"] },
          { q: "99 = quatre-vingt-dix-___", a: ["neuf"], r: ["nbr.big"] },
        ] },
        // ── 6.3: prices ──
        { id: "f6.3", ex: "6.3", t: "type", title: "¿Cuánto cuesta?", how: "Escribe con letras lo que falta del precio.", items: [
          { q: "Le café coûte deux euros ___. (2,50 €)", a: ["cinquante"], r: ["nbr.prix"] },
          { q: "Le livre coûte ___ euros. (15 €)", a: ["quinze"], r: ["nbr.prix"] },
          { q: "Le pain coûte un euro ___. (1,20 €)", a: ["vingt"], r: ["nbr.prix"] },
          { q: "La chambre coûte ___ euros. (80 €)", a: ["quatre-vingts"], r: ["nbr.s"] },
          { q: "Le billet coûte ___ euros. (75 €)", a: ["soixante-quinze"], r: ["nbr.big"] },
          { q: "Le jus coûte trois euros ___. (3,40 €)", a: ["quarante"], r: ["nbr.prix"] },
          { q: "Les chaussures coûtent ___ euros. (100 €)", a: ["cent"], r: ["nbr.s"] },
          { q: "Le menu coûte ___ euros. (12 €)", a: ["douze"], r: ["nbr.prix"] },
        ] },
        // ── 6.5: the clock ──
        { id: "f6.5", ex: "6.5", t: "pick", title: "¿Qué hora es?", how: "Elige cómo se dice.", items: [
          { q: "8:30 → Il est ___.", o: ["huit heures et demie", "huit heures et quart", "neuf heures et demie"], a: ["huit heures et demie"], r: ["tme.quart"] },
          { q: "2:15 → Il est ___.", o: ["deux heures et quart", "deux heures moins le quart", "deux et quart"], a: ["deux heures et quart"], r: ["tme.quart"] },
          { q: "12:00 → Il est ___.", o: ["midi", "minuit", "midi heures"], a: ["midi"], r: ["tme.heure"] },
          { q: "9:45 → Il est ___.", o: ["dix heures moins le quart", "neuf heures moins le quart", "dix heures et quart"], a: ["dix heures moins le quart"], r: ["tme.quart"] },
          { q: "1:00 → Il est ___.", o: ["une heure", "un heure", "une heures"], a: ["une heure"], r: ["tme.heure"] },
          { q: "6:50 → Il est ___.", o: ["sept heures moins dix", "six heures moins dix", "sept heures dix"], a: ["sept heures moins dix"], r: ["tme.quart"] },
          { q: "5:20 → Il est ___.", o: ["cinq heures vingt", "cinq vingt", "cinq heure vingt"], a: ["cinq heures vingt"], r: ["tme.heure"] },
          { q: "0:00 → Il est ___.", o: ["minuit", "midi", "zéro"], a: ["minuit"], r: ["tme.heure"] },
        ] },
        // ── the word that's missing ──
        { id: "fx.tme.1", t: "type", title: "La hora y la fecha", how: "Escribe la palabra que falta.", items: [
          { q: "Il est trois ___. (3:00)", a: ["heures"], r: ["tme.heure"] },
          { q: "Il est une ___. (1:00)", a: ["heure"], r: ["tme.heure"] },
          { q: "C'est le ___ janvier. (1)", a: ["premier"], r: ["tme.date"] },
          { q: "Il est six heures et ___. (6:30)", a: ["demie"], r: ["tme.quart"] },
          { q: "Le film commence ___ huit heures.", a: ["à"], r: ["tme.heure"] },
          { q: "Il est onze heures moins le ___. (10:45)", a: ["quart"], r: ["tme.quart"] },
          { q: "On mange à ___. (12:00)", a: ["midi"], r: ["tme.heure"] },
          { q: "Aujourd'hui, c'est ___ dix mai.", a: ["le"], r: ["tme.date"] },
        ] },
        // ── correct the mistake ──
        { id: "fx.nbr.2", t: "transform", title: "Corrige el error", how: "Escribe la oración bien.", place: false, fix: true, items: [
          { q: "Il est deux heure.", a: ["Il est deux heures."], r: ["tme.heure"] },
          { q: "Ils sont trois heures.", a: ["Il est trois heures."], r: ["tme.heure"] },
          { q: "C'est le un mai.", a: ["C'est le premier mai.", "C'est le 1er mai."], r: ["tme.date"] },
          { q: "C'est le cinq de juin.", a: ["C'est le cinq juin.", "C'est le 5 juin."], r: ["tme.date"] },
          { q: "Elle a vingt-un ans.", a: ["Elle a vingt et un ans.", "Elle a 21 ans."], r: ["nbr.et"] },
          { q: "Il a quatre-vingts-deux ans.", a: ["Il a quatre-vingt-deux ans.", "Il a 82 ans."], r: ["nbr.s"] },
          { q: "Le train part à neuf.", a: ["Le train part à neuf heures."], r: ["tme.heure"] },
          { q: "Ça coûte trois cinquante euros. (3,50 €)", a: ["Ça coûte trois euros cinquante."], r: ["nbr.prix"] },
        ] },
        // ── 6.4: production — numbers in letters ──
        { id: "f6.4", ex: "6.4", t: "translate", end: true, title: "Dilo con letras", how: "Traduce. Escribe los números con letras.", items: [
          { q: "Mi abuelo tiene ochenta años.", a: ["Mon grand-père a quatre-vingts ans."], r: ["nbr.s"] },
          { q: "Cuesta setenta euros.", a: ["Ça coûte soixante-dix euros.", "Il coûte soixante-dix euros.", "Elle coûte soixante-dix euros.", "Cela coûte soixante-dix euros.", "C'est soixante-dix euros.", "Ça fait soixante-dix euros."], r: ["nbr.big"] },
          { q: "Tengo veintiún años.", a: ["J'ai vingt et un ans."], r: ["nbr.et"] },
          { q: "El boleto cuesta noventa euros.", a: ["Le billet coûte quatre-vingt-dix euros.", "Le ticket coûte quatre-vingt-dix euros."], r: ["nbr.big"] },
          { q: "Hay setenta y cinco sillas.", a: ["Il y a soixante-quinze chaises."], r: ["nbr.big"] },
          { q: "El café cuesta dos euros con cincuenta.", a: ["Le café coûte deux euros cinquante."], also: ["Le café coûte deux euros cinquante centimes.", "Le café coûte deux euros et cinquante centimes.", "Un café coûte deux euros cinquante."], r: ["nbr.prix"] },
          { q: "Tengo treinta y un libros.", a: ["J'ai trente et un livres."], r: ["nbr.et"] },
          { q: "doscientos euros", a: ["deux cents euros"], r: ["nbr.s"] },
        ] },
        // ── 6.6: production — the hour and the date ──
        { id: "f6.6", ex: "6.6", t: "translate", end: true, title: "La hora y la fecha en francés", how: "Traduce. Escribe la hora con letras.", items: [
          { q: "Son las dos.", a: ["Il est deux heures.", "Il est quatorze heures."], also: ["Il est deux heures de l'après-midi.", "Il est deux heures du matin."], r: ["tme.heure"] },
          { q: "Es la una y media.", a: ["Il est une heure et demie.", "Il est une heure trente.", "Il est treize heures trente."], r: ["tme.heure", "tme.quart"] },
          { q: "El tren sale a las ocho.", a: ["Le train part à huit heures.", "Le train part à vingt heures.", "À huit heures, le train part."], r: ["tme.heure"] },
          { q: "Es cuarto para las cinco.", a: ["Il est cinq heures moins le quart.", "Il est quatre heures quarante-cinq.", "Il est seize heures quarante-cinq."], also: ["Il est cinq heures moins quart."], r: ["tme.quart"] },
          { q: "Hoy es primero de mayo.", a: ["Aujourd'hui, c'est le premier mai.", "Aujourd'hui, c'est le 1er mai.", "Aujourd'hui, nous sommes le premier mai.", "Aujourd'hui, nous sommes le 1er mai.", "Aujourd'hui, on est le premier mai.", "Aujourd'hui, on est le 1er mai.", "C'est le premier mai aujourd'hui.", "C'est le 1er mai aujourd'hui."], also: ["On est le premier mai.", "Nous sommes le premier mai.", "C'est le premier mai.", "On est le premier mai aujourd'hui."], r: ["tme.date"] },
          { q: "Los lunes trabajo.", a: ["Le lundi, je travaille.", "Tous les lundis, je travaille."], also: ["Je travaille les lundis.", "Les lundis, je travaille.", "Je travaille tous les lundis.", "Chaque lundi, je travaille."], r: ["tme.date"] },
          { q: "Comemos a las doce y cuarto.", a: ["On mange à midi et quart.", "On mange à midi quinze.", "Nous mangeons à midi et quart.", "Nous mangeons à midi quinze.", "On déjeune à midi et quart.", "On déjeune à midi quinze.", "Nous déjeunons à midi et quart.", "Nous déjeunons à midi quinze."], also: ["À midi et quart, on mange.", "À midi et quart, nous mangeons.", "On mange à douze heures quinze."], r: ["tme.heure", "tme.quart"] },
          { q: "Mi cumpleaños es el tres de junio.", a: ["Mon anniversaire, c'est le trois juin.", "Mon anniversaire est le trois juin.", "Mon anniversaire, c'est le 3 juin.", "Mon anniversaire est le 3 juin."], also: ["Le trois juin, c'est mon anniversaire.", "C'est le trois juin, mon anniversaire."], r: ["tme.date"] },
        ] },
        // ── 6.7: production — write your own ──
        { id: "f6.7", ex: "6.7", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras y los números con letras. Se guarda para que Claude lo corrija.", items: [
          { q: "¿Qué hora es ahora?", model: ["Il est neuf heures et quart."], check: ["il est … heure(s)"], r: ["tme.heure", "tme.quart"] },
          { q: "¿A qué hora te levantas, comes y te acuestas?", model: ["Je me lève à sept heures, je mange à midi et je me couche à onze heures."], check: ["à … heures", "midi, sin heures"], r: ["tme.heure"] },
          { q: "¿Cuándo es tu cumpleaños?", model: ["Mon anniversaire, c'est le douze octobre."], check: ["le + número + mes, sin de", "el 1: le premier"], r: ["tme.date"] },
          { q: "La edad de dos personas de tu familia.", model: ["Ma mère a soixante-deux ans et mon grand-père a quatre-vingt-dix ans."], check: ["avoir … ans", "70 y 90: soixante-dix, quatre-vingt-dix"], r: ["nbr.big", "nbr.s"] },
          { q: "Tres precios de cosas que compras.", model: ["Le pain coûte un euro vingt, le café deux euros et le fromage cinq euros cinquante."], check: ["euros en medio"], r: ["nbr.prix"] },
          { q: "Un número de teléfono francés, de dos en dos.", model: ["Zéro six, soixante-quinze, vingt et un, quatre-vingts, quatorze."], check: ["los franceses lo dicen de dos en dos"], r: ["nbr.big", "nbr.et", "nbr.s"] },
          { q: "¿Qué haces los sábados? Con dos horas.", model: ["Le samedi, je fais les courses à dix heures et je vais au cinéma à huit heures."], check: ["le samedi = los sábados", "à … heures"], r: ["tme.heure", "tme.date"] },
          { q: "La fecha de hoy y la de un día de fiesta.", model: ["Aujourd'hui, c'est le deux mars. Le quatorze juillet, c'est la fête nationale."], check: ["sin de entre el día y el mes"], r: ["tme.date"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({
  "6.1": "f6.1", "6.2": "f6.2", "6.3": "f6.3", "6.5": "f6.5", "6.4": "f6.4", "6.6": "f6.6", "6.7": "f6.7",
});
