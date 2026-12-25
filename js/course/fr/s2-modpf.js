// ── COURSE PACK (FRANÇAIS) · Stage 2 · J'ai dû, j'aurais dû: devoir, pouvoir, vouloir en pasado ──
// Spanish chooses the same way — tuve que / tenía que, pude / podía — so the
// tense comes free; the traps are the participles (dû, not devu), falloir with
// only il, and *debí haber llamado* = j'aurais dû appeler (an infinitive, no
// second participle). *Debe de haber olvidado* = il a dû oublier.
// The inventory's 9.52–9.56.
cxPack({
  id: "fr-s2-modpf",
  sections: {
    "s2.modpf": {
      rules: {
        "mpf.pc": "j'ai dû, pu, voulu + infinitivo",
        "mpf.im": "je devais (tenía que) · j'ai dû (tuve que)",
        "mpf.fallu": "il fallait · il a fallu · il faudrait",
        "mpf.cp": "j'aurais dû, pu, voulu (debí haber…)",
      },
      sheets: [
        { id: "cxf.mpf1", title: "J'ai dû partir · j'aurais dû partir", qn: 3,
          struct: [["J'", "who"], ["aurais", "aux"], ["dû", "verb"], ["partir", "inf"], ["plus tôt", "obj"]],
          why: "*Tuve que* es **j'ai dû**; *tenía que* es **je devais**; *debí haber* es **j'aurais dû**. Cambia solo el primer verbo: lo que sigue es siempre un **infinitivo**.",
          rid: ["mpf.pc", "mpf.im", "mpf.fallu", "mpf.cp"],
          rules: [
            "Pasó → **ai dû, ai pu, ai voulu** + infinitivo: J'**ai dû** partir (*tuve que irme*) · Je n'**ai pas pu** venir. **Il a dû** oublier es también *debe de haber olvidado*.",
            "Tenía que, podía, quería → **imparfait**: Je **devais** partir à huit heures, mais… (*no sé si me fui*). J'**ai dû** partir = me fui.",
            "**falloir** solo existe con **il**: **il fallait** (*había que*) · **il a fallu** (*hubo que*) · **il faudrait** (*habría que*).",
            "Arrepentirse o reclamar → **aurais dû, aurais pu, aurais voulu** + **infinitivo**: Tu **aurais dû** m'appeler (*debiste haberme llamado*).",
          ],
          table: { head: ["Español", "Francés"], rows: [
            ["**tuve que** pagar", "j'**ai dû** payer"],
            ["**tenía que** pagar", "je **devais** payer"],
            ["**debería** pagar", "je **devrais** payer"],
            ["**debí haber** pagado", "j'**aurais dû** payer"],
            ["**debe de haber** pagado (él)", "il **a dû** payer"],
            ["**hubo que** pagar", "il **a fallu** payer"],
          ] },
          ex: [
            ["Le dernier bus était parti : nous **avons dû** marcher.", "El último camión ya se había ido: tuvimos que caminar."],
            ["Tu **aurais pu** me prévenir !", "¡Habrías podido avisarme!"],
            ["Elle ne répond pas, elle **a dû** s'endormir.", "No contesta, se debe de haber dormido."],
          ],
          trap: "*Debí haber **llamado*** → ~~j'aurais dû avoir appelé~~ → j'aurais dû **appeler**: después de *dû*, un infinitivo. Y el participio es **dû**, nunca ~~devu~~.",
          quiz: [
            { at: "r1", k: "pick", q: "No pude dormir anoche.", o: ["Je n'ai pas pu dormir cette nuit.", "Je n'ai pas pouvu dormir cette nuit.", "Je n'ai pas pu dormi cette nuit."], a: 0, why: "**pu** + infinitivo." },
            { at: "r1", k: "type", cx: true, q: "Hier, j'ai ___ aller chez le dentiste. (devoir)", a: ["dû"], r: ["mpf.pc"], why: "devoir → **dû**." },
            { at: "r2", k: "pick", q: "Tenía que llamarte, pero se me olvidó.", o: ["Je devais t'appeler, mais j'ai oublié.", "J'ai dû t'appeler, mais j'ai oublié.", "Je devrais t'appeler, mais j'ai oublié."], a: 0, why: "No lo hizo: *tenía que* → **je devais**." },
            { at: "r3", k: "pick", q: "Hubo que esperar dos horas.", o: ["Il a fallu attendre deux heures.", "Il a fallé attendre deux heures.", "On a fallu attendre deux heures."], a: 0, why: "**il a fallu**, solo con *il*." },
            { at: "r3", k: "type", cx: true, q: "Avant, il ___ faire la queue. (falloir)", a: ["fallait"], r: ["mpf.fallu"], why: "*Había que* → **il fallait**." },
            { at: "r4", k: "pick", q: "Debiste habérmelo dicho.", o: ["Tu aurais dû me le dire.", "Tu devrais me le dire.", "Tu aurais dû me l'avoir dit."], a: 0, why: "**aurais dû** + infinitivo." },
            { at: "r4", k: "type", cx: true, q: "Vous ___ dû réserver ! (avoir)", a: ["auriez"], r: ["mpf.cp"], why: "Un reclamo: **auriez dû**." },
            { at: "table", k: "pick", q: "debí haber pagado", o: ["j'aurais dû payer", "je devrais payer", "j'ai dû payer"], a: 0, why: "*Debería* es **je devrais**; *debí haber*, **j'aurais dû**." },
            { at: "trap", k: "order", q: "Arma: Debimos haber salido antes.", a: ["Nous aurions", "dû", "partir", "plus tôt"], why: "**dû** + infinitivo." },
          ] },
      ],
      diag: [
        { t: "swap", from: "^(devu|devue|du|due|devi|deve|dut)$", to: "^du$", rule: "mpf.pc", msg: "El participio de *devoir* es **dû**.", hard: true },
        { t: "swap", from: "^(pouvu|peu|pouve|pus|put|pouvoir)$", to: "^pu$", rule: "mpf.pc", msg: "El participio de *pouvoir* es **pu**.", hard: true },
        { t: "swap", from: "^(voulue?|voulus|vouli|voule|voulait|vouloir)$", to: "^voulu$", rule: "mpf.pc", msg: "El participio de *vouloir* es **voulu**.", hard: true },
        { t: "swap", from: "^(falle|fallit|falli|falloir)$", to: "^fallu$", rule: "mpf.fallu", msg: "El participio de *falloir* es **fallu**.", hard: true },
        { t: "swap", from: "^(dois|doit|doivent|peut|peux)$", to: "^(ai|as|a|ont)$", rule: "mpf.pc", msg: "Ya pasó (*tuve que, se ha de haber…*): **{right} dû** + infinitivo.", hard: true },
        { t: "swap", if: "^(faut|fallait|fallu|faudra|faudrait)$", from: "^(on|nous|je|j')$", to: "^il$", rule: "mpf.fallu", msg: "*Falloir* solo existe con **il**: *il fallait, il a fallu*.", hard: true },
        { t: "swap", from: "^(suis|es|est|sommes|etes|sont|serais|serait|serions|seriez|seraient)$", to: "^(ai|as|a|avons|avez|ont|aurais|aurait|aurions|auriez|auraient)$", rule: "", msg: "*Devoir, pouvoir, vouloir* van con **avoir**, aunque después venga *partir* o *aller*: **{right}**.", hard: true },
        { t: "swap", from: "^(devrais|devrait|devrions|devriez|devraient)$", to: "^(aurais|aurait|aurions|auriez|auraient)$", rule: "mpf.cp", msg: "*Devrais* es *debería* (todavía se puede). *Debí haber…* → **{right} dû**.", hard: true },
        { t: "swap", from: "^(pourrais|pourrait|pourrions|pourriez|pourraient)$", to: "^(aurais|aurait|aurions|auriez|auraient)$", rule: "mpf.cp", msg: "*Pourrais* es *podrías* (todavía se puede). *Habrías podido…* → **{right} pu**.", hard: true },
        { t: "swap", from: "^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aurai|aura)$", to: "^(aurais|aurait|aurions|auriez|auraient)$", rule: "mpf.cp", msg: "No pasó, es un reclamo o un arrepentimiento: **{right} dû / pu / voulu**.", hard: true },
        { t: "swap", from: "^(aurais|aurait|aurions|auriez|auraient)$", to: "^(ai|as|a|avons|avez|ont)$", rule: "mpf.pc", msg: "Aquí sí pasó (*tuve que, pude*): **{right}** + participio.", hard: true },
        { t: "swap", from: "^(devais|devait|devions|deviez|devaient|pouvais|pouvait|pouvions|pouviez|pouvaient|voulais|voulait|voulions|vouliez|voulaient)$", to: "^(du|pu|voulu)$", rule: "mpf.im", msg: "Sí pasó, una vez (*tuve que, pude, quise*): passé composé, con **{right}**.", hard: true },
        { t: "swap", from: "^(du|pu|voulu|dois|doit|devons|peux|peut|veux|veut|devrais|devrait)$", to: "^(devais|devait|devions|deviez|devaient|pouvais|pouvait|pouvions|pouviez|pouvaient|voulais|voulait|voulions|vouliez|voulaient)$", rule: "mpf.im", msg: "*Tenía que, podía, quería*: imparfait → **{right}**.", hard: true },
        { t: "swap", from: "^(faut|fallait|faudra|faudrait)$", to: "^(fallu|fallait|faudrait)$", rule: "mpf.fallu", msg: "*Había que* → il **fallait** · *hubo que* → il a **fallu** · *habría que* → il **faudrait**.", hard: true },
        { t: "extra", tok: "^(avoir|etre)$", rule: "mpf.cp", msg: "Después de *dû, pu* va directo el **infinitivo**: *debí haber llamado* → j'aurais dû **appeler**." },
        { t: "extra", if: "^(du|pu|voulu|fallu|eu)$", no: "^parce$", tok: "^(que|qu'|de|d'|a)$", rule: "", msg: "Sin nada en medio: *tuve **que** salir* → j'ai dû **sortir**." },
        { t: "pos", tok: "^(pas|jamais|rien)$", rule: "", msg: "**pas** va entre el auxiliar y el participio: *je n'ai **pas** pu venir*." },
        { t: "pos", tok: "^(me|m'|te|t'|lui|se|s')$", rule: "", msg: "El pronombre va junto al infinitivo: *tu aurais dû **m'**appeler*." },
      ],
      drills: [
        { id: "fx.mpf.1", t: "pick", title: "¿Tuve que, tenía que, debí haber?", how: "Lee el español entre paréntesis y elige.", items: [
          { q: "Il n'y avait plus de train, nous ___ prendre un taxi. (tuvimos que)", o: ["avons dû", "aurions dû", "devrions"], a: ["avons dû"], r: ["mpf.pc"] },
          { q: "Tu ___ me prévenir, je t'ai attendu une heure ! (habrías podido)", o: ["aurais pu", "pourrais", "as pu"], a: ["aurais pu"], r: ["mpf.cp"] },
          { q: "Je ___ aller à la salle de sport, mais il pleuvait trop. (tenía que)", o: ["devais", "ai dû", "devrais"], a: ["devais"], r: ["mpf.im"] },
          { q: "Il ___ tout recommencer. (hubo que)", o: ["a fallu", "a fallé", "est fallu"], a: ["a fallu"], r: ["mpf.fallu"] },
          { q: "Elle n'est pas là ? Elle ___ rater son bus. (debe de haber)", o: ["a dû", "devait", "aurait dû"], a: ["a dû"], r: ["mpf.pc"] },
          { q: "À l'époque, il ___ écrire des lettres. (había que)", o: ["fallait", "fallu", "faudra"], a: ["fallait"], r: ["mpf.fallu"] },
          { q: "J'___ habiter à la montagne. (me habría gustado, habría querido)", o: ["aurais voulu", "ai voulu", "aurai voulu"], a: ["aurais voulu"], r: ["mpf.cp"] },
          { q: "Petit, il ___ devenir pompier. (quería)", o: ["voulait", "a voulu", "voudrait"], a: ["voulait"], r: ["mpf.im"] },
          { q: "Je n'___ ouvrir la porte : elle était bloquée. (no pude)", o: ["ai pas pu", "ai pas pouvu", "aurais pas pu"], a: ["ai pas pu"], r: ["mpf.pc"] },
        ] },
        // ── 9.52: the form ──
        { id: "f9.52", ex: "9.52", t: "type", title: "Escribe el verbo", how: "Escribe el verbo del paréntesis en el tiempo que indica.", items: [
          { q: "Hier, j'___ travailler jusqu'à minuit. (devoir, passé composé)", a: ["ai dû"], r: ["mpf.pc"], vf: [["devoir", "pc", "je"]] },
          { q: "Vous ___ goûter ce fromage, il était délicieux ! (devoir, conditionnel passé)", a: ["auriez dû"], r: ["mpf.cp"], vf: [["devoir", "cp", "vous"]] },
          { q: "Ils ___ visiter le musée : il était ouvert. (pouvoir, passé composé)", a: ["ont pu"], r: ["mpf.pc"], vf: [["pouvoir", "pc", "ils"]] },
          { q: "Quand j'étais petite, je ___ rentrer avant sept heures. (devoir, imparfait)", a: ["devais"], r: ["mpf.im"], vf: [["devoir", "im", "je"]] },
          { q: "Il ___ appeler les pompiers. (falloir, passé composé)", a: ["a fallu"], r: ["mpf.fallu"], vf: [["falloir", "pc", "il"]] },
          { q: "Nous ___ rester plus longtemps, mais nos vacances étaient finies. (vouloir, conditionnel passé)", a: ["aurions voulu"], r: ["mpf.cp"], vf: [["vouloir", "cp", "nous"]] },
          { q: "On ne ___ pas payer par carte, à cette époque. (pouvoir, imparfait)", a: ["pouvait"], r: ["mpf.im"], vf: [["pouvoir", "im", "il"]] },
          { q: "À la frontière, il ___ montrer son passeport. (falloir, imparfait)", a: ["fallait"], r: ["mpf.fallu"], vf: [["falloir", "im", "il"]] },
          { q: "Elle ___ étudier la médecine, mais c'était trop cher. (vouloir, imparfait)", a: ["voulait"], r: ["mpf.im"], vf: [["vouloir", "im", "il"]] },
        ] },
        // ── 9.53: from the present into the past ──
        { id: "f9.53", ex: "9.53", t: "transform", title: "Pásalo al pasado", how: "Dilo en passé composé, como si fuera ayer: *tengo que* → *tuve que*.", place: false, d: ["devu", "de"], items: [
          { q: "Je dois attendre une heure.", a: ["J'ai dû attendre une heure."], r: ["mpf.pc"], vf: [["devoir", "pc", "je"]] },
          { q: "Elle ne peut pas venir.", a: ["Elle n'a pas pu venir."], r: ["mpf.pc"], vf: [["pouvoir", "pc", "il"]] },
          { q: "Il faut changer de train.", a: ["Il a fallu changer de train."], also: ["Il a fallu qu'on change de train."], r: ["mpf.fallu"], vf: [["falloir", "pc", "il"]] },
          { q: "Nous devons annuler la réunion.", a: ["Nous avons dû annuler la réunion."], r: ["mpf.pc"], vf: [["devoir", "pc", "nous"]] },
          { q: "Les enfants ne veulent pas manger.", a: ["Les enfants n'ont pas voulu manger."], r: ["mpf.pc"], vf: [["vouloir", "pc", "ils"]] },
          { q: "Il faut tout payer d'avance.", a: ["Il a fallu tout payer d'avance."], r: ["mpf.fallu"], vf: [["falloir", "pc", "il"]] },
          { q: "Tu peux te reposer ?", a: ["Tu as pu te reposer ?"], r: ["mpf.pc"], vf: [["pouvoir", "pc", "tu"]] },
          { q: "Je dois me lever à cinq heures.", a: ["J'ai dû me lever à cinq heures."], r: ["mpf.pc"], vf: [["devoir", "pc", "je"]] },
        ] },
        { id: "fx.mpf.2", t: "transform", title: "Un reclamo, un arrepentimiento", how: "No se hizo. Dilo con **devoir** en conditionnel passé: *no llamaste* → *debiste haber llamado*.", place: false, d: ["devrais", "avoir"], items: [
          { q: "Tu n'as pas appelé.", a: ["Tu aurais dû appeler."], r: ["mpf.cp"], vf: [["devoir", "cp", "tu"]] },
          { q: "Je n'ai pas pris de parapluie.", a: ["J'aurais dû prendre un parapluie."], also: ["J'aurais dû prendre mon parapluie.", "J'aurais dû en prendre un."], r: ["mpf.cp"], vf: [["devoir", "cp", "je"]] },
          { q: "Vous n'avez pas réservé.", a: ["Vous auriez dû réserver."], r: ["mpf.cp"], vf: [["devoir", "cp", "vous"]] },
          { q: "Nous ne sommes pas partis plus tôt.", a: ["Nous aurions dû partir plus tôt."], r: ["mpf.cp"], vf: [["devoir", "cp", "nous"]] },
          { q: "Il ne m'a pas écouté.", a: ["Il aurait dû m'écouter."], r: ["mpf.cp"], vf: [["devoir", "cp", "il"]] },
          { q: "Elles ne se sont pas excusées.", a: ["Elles auraient dû s'excuser."], r: ["mpf.cp"], vf: [["devoir", "cp", "elles"]] },
          { q: "Tu ne m'as pas dit la vérité.", a: ["Tu aurais dû me dire la vérité."], also: ["Tu aurais dû me la dire."], r: ["mpf.cp"], vf: [["devoir", "cp", "tu"]] },
          { q: "On n'a pas pris de photo.", a: ["On aurait dû prendre une photo."], also: ["On aurait dû prendre des photos.", "Nous aurions dû prendre une photo.", "On aurait dû en prendre une."], r: ["mpf.cp"], vf: [["devoir", "cp", "il"]] },
        ] },
        { id: "fx.mpf.3", t: "transform", title: "Corrige el error", how: "Escribe la oración bien: algo falla en los verbos.", place: false, fix: true, items: [
          { q: "J'ai devu partir.", a: ["J'ai dû partir."], r: ["mpf.pc"], vf: [["devoir", "pc", "je"]] },
          { q: "Nous avons fallu attendre.", a: ["Il a fallu attendre."], r: ["mpf.fallu"], vf: [["falloir", "pc", "il"]], diag: [{ t: "swap", from: "^(nous|avons)$", to: "^(il|a)$", rule: "mpf.fallu", msg: "*Falloir* solo existe con **il**: **il a fallu**.", hard: true }] },
          { q: "Tu aurais dû avoir téléphoné.", a: ["Tu aurais dû téléphoner."], r: ["mpf.cp"], vf: [["devoir", "cp", "tu"]] },
          { q: "Elle est dû partir à midi.", a: ["Elle a dû partir à midi."], r: ["mpf.pc"], vf: [["devoir", "pc", "il"]] },
          { q: "Je n'ai pu pas dormir.", a: ["Je n'ai pas pu dormir."], r: ["mpf.pc"], vf: [["pouvoir", "pc", "je"]] },
          { q: "Il a dû de payer une amende.", a: ["Il a dû payer une amende."], r: ["mpf.pc"], vf: [["devoir", "pc", "il"]] },
          { q: "Quand j'étais petit, j'ai dû toujours manger de la soupe.", a: ["Quand j'étais petit, je devais toujours manger de la soupe."], r: ["mpf.im"], vf: [["devoir", "im", "je"]] },
          { q: "On fallait faire la queue pendant des heures.", a: ["Il fallait faire la queue pendant des heures."], r: ["mpf.fallu"], vf: [["falloir", "im", "il"]] },
        ] },
        // ── 9.54: production — answer ──
        { id: "f9.54", ex: "9.54", t: "answer", end: true, title: "¿Qué pasó?", how: "Contesta con una oración completa y lo del paréntesis.", items: [
          { q: "Pourquoi tu n'es pas venu hier ? (devoir travailler — tuve que)", a: ["J'ai dû travailler.", "Je ne suis pas venu parce que j'ai dû travailler.", "Parce que j'ai dû travailler."], also: ["Je n'ai pas pu, j'ai dû travailler.", "Désolé, j'ai dû travailler.", "J'ai dû travailler hier."], r: ["mpf.pc"], vf: [["devoir", "pc", "je"]] },
          { q: "Il est où, Karim ? (devoir oublier le rendez-vous — debe de haber)", a: ["Il a dû oublier.", "Il a dû oublier le rendez-vous.", "Il a dû oublier notre rendez-vous.", "Karim a dû oublier.", "Karim a dû oublier le rendez-vous.", "Karim a dû oublier notre rendez-vous."], also: ["Je ne sais pas, il a dû oublier.", "Il a dû oublier qu'on avait rendez-vous."], r: ["mpf.pc"], vf: [["devoir", "pc", "il"]] },
          { q: "Tu as mal au dos ? (oui / ne pas devoir porter ce carton — no debí haber)", a: ["Oui, je n'aurais pas dû porter ce carton.", "Oui, je n'aurais pas dû le porter."], also: ["Oui, je n'aurais jamais dû porter ce carton."], r: ["mpf.cp"], vf: [["devoir", "cp", "je"]] },
          { q: "Qu'est-ce que tu voulais faire quand tu étais petit ? (devenir cuisinier)", a: ["Je voulais devenir cuisinier.", "Je voulais être cuisinier.", "Quand j'étais petit, je voulais devenir cuisinier.", "Quand j'étais petit, je voulais être cuisinier.", "Je voulais devenir cuisinier quand j'étais petit.", "Je voulais être cuisinier quand j'étais petit."], also: ["Petit, je voulais devenir cuisinier.", "Je voulais devenir cuisinière.", "Quand j'étais petite, je voulais devenir cuisinière."], r: ["mpf.im"], vf: [["vouloir", "im", "je"]] },
          { q: "Comment vous êtes rentrés après la fête ? (il / falloir / marcher — hubo que)", a: ["Il a fallu marcher.", "Il a fallu marcher jusqu'à la maison."], also: ["Il nous a fallu marcher.", "Il a fallu rentrer à pied.", "Il a fallu qu'on marche."], r: ["mpf.fallu"], vf: [["falloir", "pc", "il"]] },
          { q: "Qu'est-ce qu'il fallait apporter à la mairie ? (un justificatif de domicile)", a: ["Il fallait apporter un justificatif de domicile.", "Il fallait y apporter un justificatif de domicile.", "Il fallait un justificatif de domicile."], also: ["Un justificatif de domicile."], r: ["mpf.fallu"], vf: [["falloir", "im", "il"]] },
          { q: "Vous n'êtes pas entrés dans le château, toi et Léa ? (non / ne pas pouvoir, c'était fermé)", a: ["Non, nous n'avons pas pu entrer, c'était fermé.", "Non, nous n'avons pas pu y entrer, c'était fermé.", "Non, on n'a pas pu entrer, c'était fermé.", "Non, on n'a pas pu y entrer, c'était fermé.", "Non, nous n'avons pas pu, c'était fermé.", "Non, on n'a pas pu, c'était fermé."], also: ["Non, on n'a pas pu entrer parce que c'était fermé.", "Non, nous n'avons pas pu parce que c'était fermé.", "Non, on n'a pas pu, il était fermé."], r: ["mpf.pc"] },
          { q: "À quelle heure tu devais arriver ? (à midi, mais / le train / avoir du retard)", a: ["Je devais arriver à midi, mais le train a eu du retard.", "Je devais arriver à midi, mais le train avait du retard."], also: ["À midi, mais le train a eu du retard.", "Je devais arriver à midi, mais mon train a eu du retard.", "À midi, mais le train avait du retard."], r: ["mpf.im"], vf: [["devoir", "im", "je"]] },
        ] },
        // ── 9.55: production — from Spanish ──
        { id: "f9.55", ex: "9.55", t: "translate", end: true, title: "Dilo en francés", how: "Traduce con **devoir, pouvoir, vouloir** o **falloir**.", items: [
          { q: "Tuve que esperar una hora.", a: ["J'ai dû attendre une heure.", "J'ai dû attendre pendant une heure."], also: ["Il m'a fallu attendre une heure."], r: ["mpf.pc"], vf: [["devoir", "pc", "je"]] },
          { q: "Debiste haberme llamado. (tú)", a: ["Tu aurais dû m'appeler.", "Tu aurais dû me téléphoner."], also: ["Tu aurais dû me passer un coup de fil."], r: ["mpf.cp"], vf: [["devoir", "cp", "tu"]] },
          { q: "No pudieron entrar. (ellos)", a: ["Ils n'ont pas pu entrer."], also: ["Ils n'ont pas pu rentrer.", "Eux, ils n'ont pas pu entrer."], r: ["mpf.pc"], vf: [["pouvoir", "pc", "ils"]] },
          { q: "Hubo que llamar a un médico.", a: ["Il a fallu appeler un médecin.", "Il a fallu faire venir un médecin.", "Il a fallu appeler un docteur."], also: ["On a dû appeler un médecin.", "Nous avons dû appeler un médecin.", "Il a fallu appeler le médecin.", "Il a fallu qu'on appelle un médecin."], r: ["mpf.fallu"], vf: [["falloir", "pc", "il"]] },
          { q: "Tenía que ir al banco, pero se me olvidó. (yo)", a: ["Je devais aller à la banque, mais j'ai oublié.", "Je devais aller à la banque, mais je l'ai oublié.", "Il fallait que j'aille à la banque, mais j'ai oublié."], also: ["Je devais passer à la banque, mais j'ai oublié.", "Je devais aller à la banque, mais j'ai complètement oublié.", "Je devais aller à la banque, mais ça m'est sorti de la tête."], r: ["mpf.im"] },
          { q: "Se debe de haber equivocado. (él)", a: ["Il a dû se tromper.", "Il doit s'être trompé."], also: ["Il a dû faire une erreur."], r: ["mpf.pc"] },
          { q: "Había que levantarse a las cinco.", a: ["Il fallait se lever à cinq heures.", "Il fallait se lever à cinq heures du matin."], also: ["À cinq heures, il fallait se lever.", "On devait se lever à cinq heures.", "Il fallait qu'on se lève à cinq heures.", "Il fallait se réveiller à cinq heures.", "Fallait se lever à cinq heures."], r: ["mpf.fallu"], vf: [["falloir", "im", "il"]] },
          { q: "Habrías podido ganar.", a: ["Tu aurais pu gagner."], also: ["Toi, tu aurais pu gagner."], r: ["mpf.cp"], vf: [["pouvoir", "cp", "tu"]] },
          { q: "Queríamos salir, pero llovía.", a: ["Nous voulions sortir, mais il pleuvait.", "On voulait sortir, mais il pleuvait."], r: ["mpf.im"] },
        ] },
        // ── 9.56: production — write your own ──
        { id: "f9.56", ex: "9.56", t: "write", end: true, title: "Escribe la tuya", how: "Escríbelo con tus palabras. Se guarda para que Claude lo corrija.", items: [
          { q: "Algo que tuviste que hacer esta semana sin ganas.", model: ["Mardi, j'ai dû refaire tout le dossier parce que l'ordinateur était en panne."], check: ["j'ai dû + infinitivo"], r: ["mpf.pc"] },
          { q: "Una vez que no pudiste entrar, llegar o dormir: ¿por qué?", model: ["Je n'ai pas pu entrer chez moi : j'avais laissé mes clés au bureau."], check: ["je n'ai pas pu + infinitivo"], r: ["mpf.pc"] },
          { q: "¿Qué debiste haber hecho el año pasado y no hiciste?", model: ["J'aurais dû faire plus de sport et j'aurais dû appeler ma grand-mère plus souvent."], check: ["j'aurais dû + infinitivo"], r: ["mpf.cp"] },
          { q: "¿Qué querías ser cuando eras niño o niña?", model: ["Je voulais être astronaute, mais j'avais peur de l'avion."], check: ["je voulais + infinitivo"], r: ["mpf.im"] },
          { q: "Un trámite pesado: ¿qué hubo que hacer?", model: ["Il a fallu prendre rendez-vous, attendre deux mois et apporter dix papiers."], check: ["il a fallu + infinitivo"], r: ["mpf.fallu"] },
          { q: "Las reglas de tu escuela: ¿qué había que hacer? ¿Qué no se podía?", model: ["Il fallait porter un uniforme et on ne pouvait pas parler en classe."], check: ["il fallait", "on ne pouvait pas"], r: ["mpf.fallu"] },
          { q: "Alguien no contesta tus mensajes. Imagina tres razones.", model: ["Il a dû perdre son téléphone. Ou il a dû s'endormir. Ou il n'a pas voulu me répondre."], check: ["il a dû + infinitivo"], r: ["mpf.pc"] },
          { q: "Tenías un plan y todo cambió. Cuéntalo.", model: ["Je devais partir à Nice, mais il y avait une grève, alors j'ai dû rester à Lyon."], check: ["je devais… (el plan)", "j'ai dû… (lo que pasó)"], r: ["mpf.im"] },
        ] },
      ],
    },
  },
});

// What each exercise of the inventory became (tools/course-fr/inventory.json).
cxCover({ "9.52": "f9.52", "9.53": "f9.53", "9.54": "f9.54", "9.55": "f9.55", "9.56": "f9.56" });
