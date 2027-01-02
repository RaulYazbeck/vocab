// 📖 Texts to read (course-read.js): the kinds the fide test uses — a note, a
// message, a sign, a letter from the office, a short article. sec: the lesson
// that must be done first.
// The right option comes first here; the app mixes them.
cxTexts([
  { id: "rd.notice", k: "read", lv: "A1", sec: "s0.recap", kind: "Sign at the entrance", title: "In der Waschküche",
    lines: ["Liebe Mieterinnen und Mieter,", "die Waschmaschine ist kaputt. Der Techniker kommt am Donnerstag um neun Uhr. Bis dann ist die Waschküche im Haus nebenan offen, jeden Tag von acht bis zwanzig Uhr.", "Der Schlüssel ist bei Frau Keller im ersten Stock. Am Sonntag waschen wir nicht!", "Danke, Ihre Hausverwaltung"],
    q: [
      { q: "Was ist das Problem?", o: ["Eine Maschine ist kaputt.", "Der Schlüssel ist weg.", "Frau Keller ist krank."], why: "«Die **Waschmaschine ist kaputt**.»" },
      { q: "Wann kommt der Techniker?", o: ["am Donnerstag", "am Sonntag", "jeden Tag"], why: "«Der Techniker kommt **am Donnerstag** um neun Uhr.»" },
      { q: "Wo ist der Schlüssel?", o: ["bei Frau Keller", "im Haus nebenan", "in der Waschküche"], why: "«Der Schlüssel ist **bei Frau Keller** im ersten Stock.» The house next door is where you wash." },
      { q: "Am Sonntag kann man waschen.", o: ["Falsch", "Richtig"], why: "«**Am Sonntag waschen wir nicht!**»" },
    ],
    gloss: [["die Waschküche", "laundry room"], ["nebenan", "next door"], ["der Stock", "floor"], ["die Hausverwaltung", "building management"]] },

  { id: "rd.invite", k: "read", lv: "A1", sec: "s1.pf", kind: "Message from a friend", title: "Kommst du am Samstag?",
    lines: ["Hallo Mia!", "Am Samstag habe ich Geburtstag und ich mache ein Picknick am See. Wir treffen uns um zwei Uhr beim Bahnhof. Mit dem Velo brauchen wir dann nur zehn Minuten.", "Ich habe schon Brot und Käse gekauft, und Leo bringt Getränke mit. Kannst du vielleicht einen Salat machen? Ein Geschenk brauche ich nicht!", "Wenn es regnet, essen wir bei mir zu Hause.", "Schreib mir bitte bis Freitag. Liebe Grüße, Nora"],
    q: [
      { q: "Warum schreibt Nora?", o: ["Sie lädt Mia ein.", "Sie braucht ein neues Velo.", "Sie ist krank geworden."], why: "«Am Samstag habe ich **Geburtstag** und ich mache ein **Picknick**.»" },
      { q: "Wo treffen sie sich?", o: ["beim Bahnhof", "am See", "bei Nora zu Hause"], why: "«Wir **treffen uns** um zwei Uhr **beim Bahnhof**.» They ride to the lake together after that." },
      { q: "Was soll Mia mitbringen?", o: ["einen Salat", "ein Geschenk", "Getränke"], why: "«Kannst du vielleicht **einen Salat** machen?» Leo brings the drinks." },
      { q: "Was passiert, wenn es regnet?", o: ["Sie essen in Noras Wohnung.", "Es gibt kein Fest.", "Sie fahren mit dem Zug."], why: "«Wenn es regnet, essen wir **bei mir zu Hause**.»" },
    ],
    gloss: [["der See", "lake"], ["sich treffen", "to meet"], ["mitbringen", "to bring along"], ["bis Freitag", "by Friday"]] },

  { id: "rd.flat", k: "read", lv: "A2", sec: "s1.dat", kind: "Advert", title: "Zimmer in einer WG frei",
    lines: ["Wir sind Sara (27) und Tim (31) und suchen ab dem 1. März eine Person für unser drittes Zimmer. Die Wohnung liegt im vierten Stock, leider ohne Lift, aber mit einem großen Balkon.", "Das Zimmer ist 14 Quadratmeter groß und nicht möbliert. Es kostet 750 Franken im Monat, Strom und Internet sind schon dabei.", "Wir arbeiten beide viel und haben es am Abend gern ruhig. Einmal in der Woche kochen wir zusammen. Rauchen darf man nur auf dem Balkon. Haustiere passen leider nicht zu uns, denn Tim ist allergisch.", "Hast du Interesse? Dann ruf uns nicht an, sondern schreib uns eine Nachricht mit ein paar Sätzen über dich."],
    q: [
      { q: "Wen suchen Sara und Tim?", o: ["eine Person für ein Zimmer", "eine neue Wohnung mit Balkon", "jemanden, der für sie kocht"], why: "They look for «**eine Person für unser drittes Zimmer**»." },
      { q: "Was ist im Preis dabei?", o: ["Strom und Internet", "Möbel und ein Bett", "das Essen"], why: "«**Strom und Internet sind schon dabei**.» The room is *nicht möbliert*." },
      { q: "Man darf nirgends rauchen.", o: ["Falsch", "Richtig"], why: "You may, on the balcony: «Rauchen darf man **nur auf dem Balkon**.»" },
      { q: "Warum darf man keine Katze haben?", o: ["Tim ist allergisch.", "Es gibt keinen Lift.", "Es ist zu laut."], why: "«Haustiere passen leider nicht zu uns, **denn Tim ist allergisch**.»" },
      { q: "Was soll man machen, wenn man das Zimmer will?", o: ["eine Nachricht schreiben", "am Abend anrufen", "am 1. März vorbeikommen"], why: "«Ruf uns **nicht** an, **sondern schreib** uns eine Nachricht.»" },
    ],
    gloss: [["die WG", "shared flat"], ["möbliert", "furnished"], ["der Strom", "electricity"], ["das Haustier", "pet"]] },

  { id: "rd.library", k: "read", lv: "A2", sec: "s1.datprep", kind: "Information sheet", title: "Willkommen in der Stadtbibliothek",
    lines: ["Mit der Bibliothekskarte können Sie Bücher, Filme und Spiele nach Hause nehmen. Für Kinder bis sechzehn Jahre ist die Karte gratis, Erwachsene zahlen 40 Franken pro Jahr.", "Bücher dürfen Sie vier Wochen behalten, Filme nur eine Woche. Brauchen Sie mehr Zeit? Auf unserer Webseite können Sie die Ausleihe zweimal verlängern. Wer zu spät kommt, zahlt pro Woche zwei Franken.", "Wir sind von Dienstag bis Samstag für Sie da. Am Montag ist die Bibliothek geschlossen, aber Sie können Ihre Bücher in den Kasten neben der Tür legen.", "Jeden Mittwoch um 15 Uhr lesen wir Geschichten für Kinder vor. Eine Anmeldung ist nicht nötig."],
    q: [
      { q: "Wer zahlt nichts für die Karte?", o: ["ein Kind von zwölf Jahren", "eine Studentin von zwanzig Jahren", "alle, die nur Bücher nehmen"], why: "«Für Kinder **bis sechzehn Jahre** ist die Karte gratis.»" },
      { q: "Wie lange darf man einen Film behalten?", o: ["eine Woche", "zwei Wochen", "vier Wochen"], why: "«Bücher dürfen Sie vier Wochen behalten, **Filme nur eine Woche**.»" },
      { q: "Man möchte ein Buch länger behalten. Was macht man?", o: ["Man verlängert es im Internet.", "Man ruft am Montag an.", "Man zahlt vorher zwei Franken."], why: "«**Auf unserer Webseite** können Sie die Ausleihe zweimal **verlängern**.»" },
      { q: "Am Montag kann man Bücher zurückgeben.", o: ["Richtig", "Falsch"], why: "The library is closed, but «Sie können Ihre Bücher **in den Kasten** neben der Tür legen»." },
      { q: "Was gibt es am Mittwoch?", o: ["Geschichten für Kinder", "Filme für Erwachsene", "einen Kurs mit Anmeldung"], why: "«Jeden Mittwoch … lesen wir **Geschichten für Kinder** vor.»" },
    ],
    gloss: [["die Ausleihe", "loan"], ["verlängern", "to extend"], ["der Kasten", "box"], ["die Anmeldung", "registration"]] },

  { id: "rd.moved", k: "read", lv: "A2", sec: "s1.times", kind: "Email", title: "Endlich in Bern!",
    lines: ["Liebe Frau Aeschbacher,", "vor drei Monaten bin ich nach Bern gezogen, und ich wollte Ihnen schon lange schreiben. In den ersten Wochen war alles neu für mich: die Arbeit, die Leute und natürlich das Berndeutsch! Im Büro verstehe ich inzwischen fast alles, aber beim Bäcker muss ich noch oft nachfragen.", "Seit einem Monat gehe ich jeden Dienstag in einen Chor. Meine Nachbarin hat mich mitgenommen. Ich singe nicht besonders gut, aber das stört niemanden, und nach der Probe gehen wir immer zusammen etwas trinken.", "Nur die Berge fehlen mir ein bisschen: Man sieht sie von hier, aber ich war noch kein einziges Mal dort. Im Sommer möchte ich das ändern.", "Vielen Dank für Ihren Deutschkurs. Ohne Sie hätte ich den Schritt nicht gemacht.", "Herzliche Grüße, Daniel Ortiz"],
    q: [
      { q: "Wer ist Frau Aeschbacher?", o: ["Daniels frühere Lehrerin", "Daniels neue Chefin", "Daniels Nachbarin"], why: "«Vielen Dank für **Ihren Deutschkurs**.»" },
      { q: "Wo versteht Daniel die Leute noch nicht so gut?", o: ["beim Bäcker", "im Büro", "im Chor"], why: "«Im Büro verstehe ich inzwischen fast alles, aber **beim Bäcker** muss ich noch oft nachfragen.»" },
      { q: "Wie lange singt er schon im Chor?", o: ["seit einem Monat", "seit drei Monaten", "seit einer Woche"], why: "«**Seit einem Monat** gehe ich jeden Dienstag in einen Chor.» Three months ago he moved." },
      { q: "Daniel singt sehr gut.", o: ["Falsch", "Richtig"], why: "«Ich singe **nicht besonders gut**.»" },
      { q: "Was will er im Sommer machen?", o: ["in die Berge fahren", "in eine andere Stadt ziehen", "einen Deutschkurs besuchen"], why: "He hasn't been to the mountains once: «Im Sommer möchte ich **das ändern**.»" },
    ],
    gloss: [["inzwischen", "by now"], ["nachfragen", "to ask again"], ["die Probe", "rehearsal"], ["der Schritt", "step"]] },

  { id: "rd.gym", k: "read", lv: "A2", sec: "s1.modal", kind: "House rules", title: "Regeln im Schwimmbad",
    lines: ["Bevor Sie ins Wasser gehen, müssen Sie duschen. Straßenschuhe sind nur bis zu den Garderoben erlaubt.", "Kinder unter acht Jahren dürfen nur mit einer erwachsenen Person ins Bad. Im großen Becken muss jedes Kind sicher schwimmen können.", "Essen darf man im Bistro und auf der Wiese, aber nicht am Becken. Glasflaschen sind im ganzen Bad verboten.", "Bitte nehmen Sie Ihre Wertsachen nicht mit ans Wasser. Für den Kasten in der Garderobe brauchen Sie ein Zweifrankenstück; Sie bekommen es zurück.", "Eine halbe Stunde bevor wir schließen, müssen alle aus dem Wasser."],
    q: [
      { q: "Was muss man zuerst machen?", o: ["duschen", "essen", "zahlen"], why: "«**Bevor** Sie ins Wasser gehen, müssen Sie **duschen**.»" },
      { q: "Ein Kind ist sieben Jahre alt. Was gilt?", o: ["Es darf nur mit einem Erwachsenen kommen.", "Es darf nicht ins Bad.", "Es darf allein ins große Becken."], why: "«Kinder **unter acht Jahren** dürfen **nur mit einer erwachsenen Person** ins Bad.»" },
      { q: "Wo darf man essen?", o: ["auf der Wiese", "am Becken", "in der Garderobe"], why: "«Essen darf man im Bistro und **auf der Wiese**, aber nicht am Becken.»" },
      { q: "Das Zweifrankenstück bekommt man am Schluss zurück.", o: ["Richtig", "Falsch"], why: "The locker needs the coin, but «Sie bekommen es **zurück**»." },
      { q: "Das Bad schließt um 20 Uhr. Wann muss man aus dem Wasser?", o: ["um 19.30 Uhr", "um 20 Uhr", "um 20.30 Uhr"], why: "«**Eine halbe Stunde bevor** wir schließen.»" },
    ],
    gloss: [["das Becken", "pool"], ["die Garderobe", "changing room", "other"], ["die Wiese", "lawn"], ["die Wertsachen", "valuables"]] },

  { id: "rd.repair", k: "read", lv: "A2", sec: "s1.comp", kind: "Short article", title: "Reparieren statt wegwerfen",
    lines: ["Am ersten Samstag im Monat ist im Quartierzentrum viel los: Auf den Tischen liegen Lampen, Radios und Hosen, und überall wird geschraubt und genäht. Im «Repair-Café» helfen Freiwillige den Besuchern, ihre kaputten Sachen zu reparieren.", "«Die meisten Geräte sind gar nicht richtig kaputt», sagt Heinz Brunner. Der pensionierte Elektriker ist von Anfang an dabei. «Oft ist nur ein Kabel locker. Das dauert fünf Minuten.» Schwieriger sind neue Geräte: Viele kann man gar nicht mehr öffnen.", "Die Hilfe ist gratis, nur neue Teile muss man selbst bezahlen. Wer will, wirft etwas in die Kaffeekasse. Und während man wartet, gibt es Kuchen. Für einige ist das sogar der wichtigste Grund, zu kommen."],
    q: [
      { q: "Wer hilft im Repair-Café?", o: ["Menschen, die kein Geld dafür bekommen", "Verkäufer aus einem Geschäft", "Schüler, die einen Kurs machen"], why: "«… helfen **Freiwillige** den Besuchern»: volunteers." },
      { q: "Was sagt Heinz Brunner?", o: ["Viele Reparaturen gehen schnell.", "Neue Geräte sind einfacher als alte.", "Die meisten Sachen kann man nicht mehr reparieren."], why: "«Oft ist nur ein Kabel locker. **Das dauert fünf Minuten**.» The new ones are harder: *schwieriger*." },
      { q: "Was muss man bezahlen?", o: ["neue Teile", "die Hilfe", "den Eintritt"], why: "«Die Hilfe ist gratis, **nur neue Teile** muss man selbst bezahlen.»" },
      { q: "Einige kommen vor allem wegen des Kuchens.", o: ["Richtig", "Falsch"], why: "Cake while you wait is «sogar **der wichtigste Grund**, zu kommen» for some." },
    ],
    gloss: [["wegwerfen", "to throw away"], ["der/die Freiwillige", "volunteer"], ["locker", "loose"], ["das Gerät", "device"]] },

  { id: "rd.training", k: "read", lv: "B1", sec: "s2.alswenn", kind: "Portrait in a newspaper", title: "Mit vierzig noch einmal von vorn",
    lines: ["Als Milena Horvat mit neunzehn in die Schweiz kam, sprach sie kein Wort Deutsch. Sie putzte Büros, zog zwei Kinder groß und lernte abends mit einem alten Wörterbuch. «Immer wenn ich müde war, habe ich mir gesagt: Ein Wort noch», erzählt sie.", "Heute, mit einundvierzig, steht sie kurz vor dem Abschluss ihrer Ausbildung zur Pflegefachfrau. In der Klasse ist sie die Älteste. Am Anfang war ihr das unangenehm, doch dann merkte sie, dass die Jungen oft zu ihr kamen, wenn sie einen Rat brauchten.", "Am schwersten fiel ihr nicht die Theorie, sondern das Geld: Während der Ausbildung verdient sie weniger als vorher. Ihre Familie hat deshalb zwei Jahre lang auf Ferien verzichtet. Ihr Sohn, der selbst gerade eine Lehre macht, hilft ihr manchmal beim Lernen.", "Ob sie es wieder tun würde? «Sofort», sagt sie. «Nur zehn Jahre früher.»"],
    q: [
      { q: "Wie hat Milena Deutsch gelernt?", o: ["allein, am Abend", "in einer Sprachschule", "mit ihren Kindern"], why: "She «lernte **abends mit einem alten Wörterbuch**»." },
      { q: "Wie fühlte sie sich zuerst in der Klasse?", o: ["nicht wohl, weil sie älter war", "stolz, weil sie mehr wusste", "müde, weil sie noch putzte"], why: "She is the oldest: «Am Anfang war ihr das **unangenehm**.»" },
      { q: "Was war am schwierigsten?", o: ["dass sie weniger Geld hatte", "dass die Theorie so schwer war", "dass sie keine Zeit für Ferien hatte"], why: "«Am schwersten fiel ihr **nicht** die Theorie, **sondern das Geld**.» They gave up holidays because of the money." },
      { q: "Ihr Sohn macht auch eine Ausbildung.", o: ["Richtig", "Falsch"], why: "«Ihr Sohn, der selbst gerade **eine Lehre macht** …»" },
      { q: "Was meint sie am Schluss?", o: ["Sie hätte früher anfangen sollen.", "Sie würde es nicht noch einmal machen.", "Sie braucht noch zehn Jahre."], why: "She'd do it again at once, «nur **zehn Jahre früher**»." },
    ],
    gloss: [["der Abschluss", "completion, final exam"], ["die Pflegefachfrau", "nurse"], ["unangenehm", "uncomfortable"], ["verzichten auf", "to do without"], ["die Lehre", "apprenticeship"]] },

  { id: "rd.letters", k: "read", lv: "B1", sec: "s2.cond", kind: "Readers' letters", title: "Handy-Verbot an der Schule?",
    lines: [["Renate F., Lehrerin:", "Seit unsere Schule die Handys einsammelt, höre ich in den Pausen wieder Kinder lachen. Natürlich gab es am Anfang Protest. Aber wenn wir es freiwillig machen würden, hätte bald wieder jeder sein Telefon in der Hand."], ["Jonas B., Vater:", "Ich verstehe die Schule, trotzdem finde ich ein Verbot falsch. Kinder müssen lernen, mit dem Handy umzugehen. Wo sollen sie das tun, wenn nicht dort? Besser wäre ein Fach, in dem man darüber spricht."], ["Aylin K., Schülerin:", "Im Unterricht brauche ich mein Handy nicht, da bin ich einverstanden. Aber am Mittag möchte ich meiner Mutter schreiben können. Warum gibt es nicht einfach eine Zeit, in der es erlaubt ist?"]],
    q: [
      { q: "Was hat sich an Renates Schule geändert?", o: ["Die Kinder sprechen in der Pause wieder mehr miteinander.", "Die Kinder geben ihr Handy freiwillig ab.", "Die Eltern haben protestiert."], why: "«Seit unsere Schule die Handys einsammelt, höre ich in den Pausen **wieder Kinder lachen**.»" },
      { q: "Was möchte Jonas?", o: ["dass Kinder in der Schule den Umgang mit dem Handy lernen", "dass die Schule alle Handys verbietet", "dass Kinder das Handy nur zu Hause benutzen"], why: "«Besser wäre **ein Fach**, in dem man darüber spricht.»" },
      { q: "Aylin braucht ihr Handy während der Stunde nicht.", o: ["Richtig", "Falsch"], why: "«**Im Unterricht brauche ich mein Handy nicht**, da bin ich einverstanden.»" },
      { q: "Wer ist klar für das Verbot?", o: ["Renate", "Jonas", "Aylin"], why: "**Renate**: if it were voluntary, everyone would soon have the phone back in their hand." },
      { q: "Was schlägt Aylin vor?", o: ["eine feste Zeit für das Handy", "ein neues Schulfach", "ein Telefon für alle"], why: "«Warum gibt es nicht einfach **eine Zeit, in der es erlaubt ist**?»" },
    ],
    gloss: [["einsammeln", "to collect"], ["freiwillig", "voluntarily"], ["umgehen mit", "to handle, use well"], ["das Fach", "school subject"]] },

  { id: "rd.night", k: "read", lv: "B1", sec: "s2.recap", kind: "Magazine article", title: "Wer nachts arbeitet",
    lines: ["Wenn andere ins Bett gehen, beginnt für sie der Tag: In der Schweiz arbeitet ungefähr jede zwanzigste Person regelmäßig in der Nacht. Dazu gehören nicht nur Ärztinnen und Polizisten, sondern auch Bäcker, Lastwagenfahrer und Leute, die Züge putzen.", "Dass Nachtarbeit den Körper belastet, weiß man seit Langem. Wer am Tag schläft, schläft kürzer und schlechter. Trotzdem wollen manche nicht tauschen. «Ich bringe die Kinder zur Schule, bevor ich mich hinlege, und wenn sie nach Hause kommen, bin ich wach», sagt der Bäcker Urs Meier. «Mein Bruder mit seinem Bürojob sieht seine Kinder nur am Abend.»", "Fachleute raten, das Zimmer ganz dunkel zu machen und vor dem Schlafen nichts Schweres zu essen. Außerdem sollte man, je älter man wird, desto seltener nachts arbeiten. Eine Pflicht gibt es dafür nicht. Einige Firmen bieten ihren älteren Angestellten aber an, auf Tagschichten zu wechseln."],
    q: [
      { q: "Wer arbeitet laut Text in der Nacht?", o: ["Menschen aus vielen verschiedenen Berufen", "vor allem Ärztinnen und Polizisten", "die Hälfte aller Angestellten"], why: "«**Nicht nur** Ärztinnen und Polizisten, **sondern auch** Bäcker, Lastwagenfahrer …»" },
      { q: "Was ist ein Problem?", o: ["Am Tag schläft man nicht so gut.", "Nachts verdient man weniger.", "Man findet am Tag keinen Arzt."], why: "«Wer am Tag schläft, schläft **kürzer und schlechter**.»" },
      { q: "Warum gefällt Urs Meier seine Arbeit?", o: ["Er hat Zeit für seine Kinder.", "Er arbeitet mit seinem Bruder.", "Er steht gern früh auf."], why: "He takes them to school and is awake when they come home; his brother sees his «nur am Abend»." },
      { q: "Ältere Angestellte dürfen nachts nicht arbeiten.", o: ["Falsch", "Richtig"], why: "It's only advised: «**Eine Pflicht gibt es dafür nicht**.»" },
      { q: "Was empfehlen Fachleute?", o: ["in einem dunklen Zimmer zu schlafen", "vor dem Schlafen viel zu essen", "jede zweite Nacht zu arbeiten"], why: "«das Zimmer **ganz dunkel** zu machen und … **nichts Schweres** zu essen»" },
    ],
    gloss: [["belasten", "to strain"], ["tauschen", "to swap"], ["sich hinlegen", "to lie down"], ["die Schicht", "shift"], ["die Pflicht", "obligation"]] },

  // (asked by the mocks until the end of 2026 — a mock ends with a recording now)
  { id: "rd.m.train", k: "read", lv: "A2", sec: "s1.pf", kind: "Information for travellers", title: "Bauarbeiten am Wochenende",
    lines: ["Liebe Reisende,", "am Wochenende vom 14. und 15. Mai fahren zwischen Olten und Aarau keine Züge. Wir bauen neue Gleise.", "Nehmen Sie bitte die Busse. Sie fahren alle fünfzehn Minuten vor dem Bahnhof ab, nicht am Gleis. Die Reise dauert etwa dreißig Minuten länger als sonst. Ihr Billett ist auch im Bus gültig.", "Leider können wir in den Bussen keine Velos transportieren. Für Reisende im Rollstuhl gibt es ein Taxi; bitte rufen Sie uns einen Tag vorher an.", "Ab Montag, 5 Uhr, fahren die Züge wieder normal."],
    q: [
      { q: "Was ist am 14. Mai anders?", o: ["Statt Zügen fahren Busse.", "Die Züge fahren alle fünfzehn Minuten.", "Der Bahnhof ist geschlossen."], why: "«… fahren zwischen Olten und Aarau **keine Züge** … Nehmen Sie bitte **die Busse**.»" },
      { q: "Braucht man für den Bus ein neues Billett?", o: ["Nein, das Zugbillett reicht.", "Ja, man kauft es im Bus.", "Nein, der Bus ist gratis für alle."], why: "«**Ihr Billett ist auch im Bus gültig**.»" },
      { q: "Man darf das Velo mitnehmen.", o: ["Falsch", "Richtig"], why: "«Leider können wir in den Bussen **keine Velos** transportieren.»" },
      { q: "Wer muss vorher anrufen?", o: ["Reisende im Rollstuhl", "Reisende mit Kindern", "alle, die am Montag fahren"], why: "«Für Reisende **im Rollstuhl** gibt es ein Taxi; bitte rufen Sie uns einen Tag vorher an.»" },
      { q: "Wo fahren die Busse ab?", o: ["vor dem Bahnhof", "am Gleis 5", "in der Mitte von Olten"], why: "«Sie fahren … **vor dem Bahnhof** ab, nicht am Gleis.»" },
    ],
    gloss: [["das Gleis", "track, platform"], ["gültig", "valid"], ["der Rollstuhl", "wheelchair"]] },

  { id: "rd.m.school", k: "read", lv: "A2", sec: "s1.datprep", kind: "Letter to parents", title: "Schulausflug der Klasse 3b",
    lines: ["Liebe Eltern,", "am Dienstag, 8. Juni, machen wir mit der Klasse einen Ausflug in den Tierpark. Wir treffen uns um 8.15 Uhr auf dem Schulhof und sind gegen 16 Uhr wieder zurück.", "Bitte geben Sie Ihrem Kind ein Mittagessen und genug Wasser mit. Süßigkeiten und Geld braucht es nicht. Gute Schuhe sind wichtig, denn wir gehen ungefähr eine Stunde zu Fuß durch den Wald.", "Bei Regen fahren wir am Donnerstag. In diesem Fall bekommen Sie am Morgen vor sieben Uhr eine Nachricht.", "Wir suchen noch zwei Eltern, die mitkommen. Wer Zeit hat, meldet sich bitte bis Freitag bei mir.", "Freundliche Grüße, Petra Zaugg"],
    q: [
      { q: "Wer schreibt den Brief?", o: ["die Lehrerin", "eine Mutter", "der Tierpark"], why: "She writes to the parents: «machen **wir mit der Klasse** einen Ausflug»." },
      { q: "Was sollen die Kinder mitnehmen?", o: ["Essen und Wasser", "Geld für das Mittagessen", "etwas Süßes"], why: "«Bitte geben Sie Ihrem Kind **ein Mittagessen und genug Wasser** mit.»" },
      { q: "Warum brauchen sie gute Schuhe?", o: ["Sie gehen lange zu Fuß.", "Es regnet am Dienstag.", "Sie spielen auf dem Schulhof."], why: "«…, **denn wir gehen ungefähr eine Stunde zu Fuß** durch den Wald.»" },
      { q: "Was passiert, wenn es am Dienstag regnet?", o: ["Der Ausflug ist zwei Tage später.", "Der Ausflug findet nicht statt.", "Die Kinder gehen ins Museum."], why: "«Bei Regen fahren wir **am Donnerstag**.»" },
      { q: "Was möchte Frau Zaugg bis Freitag wissen?", o: ["welche Eltern mitkommen können", "welche Kinder krank sind", "wer schon bezahlt hat"], why: "«Wir suchen noch **zwei Eltern, die mitkommen** … bis Freitag.»" },
    ],
    gloss: [["der Ausflug", "outing"], ["der Schulhof", "schoolyard"], ["sich melden", "to get in touch"]] },

  { id: "rd.m.parcel", k: "read", lv: "A2", sec: "s1.modal", kind: "Note at your door", title: "Wir haben Sie nicht angetroffen",
    lines: ["Guten Tag, Frau Pereira", "Heute um 10.40 Uhr wollten wir Ihnen ein Paket bringen, aber Sie waren nicht zu Hause. Das Paket ist zu groß für Ihren Briefkasten.", "Sie können es ab morgen, 14 Uhr, bei der Post am Marktplatz abholen. Bringen Sie bitte diesen Zettel und einen Ausweis mit. Wir behalten das Paket sieben Tage, danach schicken wir es zurück.", "Sie können nicht selbst kommen? Dann unterschreiben Sie auf der Rückseite, und eine andere Person darf das Paket für Sie holen.", "Oder möchten Sie, dass wir noch einmal kommen? Das kostet nichts. Wählen Sie den Tag auf unserer Webseite."],
    q: [
      { q: "Warum hat Frau Pereira kein Paket bekommen?", o: ["Es war niemand da.", "Sie hat keinen Briefkasten.", "Sie hatte keinen Ausweis."], why: "«…, aber **Sie waren nicht zu Hause**.»" },
      { q: "Wann kann sie das Paket holen?", o: ["ab morgen Nachmittag", "heute um 14 Uhr", "erst in sieben Tagen"], why: "«Sie können es **ab morgen, 14 Uhr**, … abholen.»" },
      { q: "Was braucht sie bei der Post?", o: ["den Zettel und einen Ausweis", "nur ihren Namen", "Geld für das Paket"], why: "«Bringen Sie bitte **diesen Zettel und einen Ausweis** mit.»" },
      { q: "Ihr Mann darf das Paket holen, wenn sie unterschreibt.", o: ["Richtig", "Falsch"], why: "«Dann **unterschreiben Sie** …, und **eine andere Person darf** das Paket für Sie holen.»" },
      { q: "Was kostet es, wenn die Post noch einmal kommt?", o: ["nichts", "zehn Franken vierzig", "Das steht nur auf der Webseite."], why: "«**Das kostet nichts**.» On the website you only choose the day." },
    ],
    gloss: [["der Zettel", "slip of paper"], ["der Ausweis", "ID"], ["die Rückseite", "back"]] },

  { id: "rd.m.course", k: "read", lv: "A2", sec: "s1.comp", kind: "Course programme", title: "Kurse im Quartier",
    lines: ["**Kochen aus aller Welt.** Jede Woche zeigt uns jemand aus dem Quartier ein Gericht aus seiner Heimat. Dienstags, 18.30 bis 21 Uhr, sechs Abende, 180 Franken. Die Lebensmittel sind inbegriffen.", "**Computer für Anfänger.** Sie möchten E-Mails schreiben und Fotos speichern? Wir üben langsam und in kleinen Gruppen. Mittwochs, 9.30 bis 11 Uhr. Bringen Sie wenn möglich Ihren eigenen Laptop mit.", "**Yoga am Mittag.** Eine Dreiviertelstunde Pause für den Kopf. Montags und donnerstags um 12.15 Uhr. Man muss sich nicht anmelden: einfach kommen und zwölf Franken mitbringen.", "Mit dem Quartierausweis sind alle Kurse zwanzig Prozent günstiger."],
    q: [
      { q: "Wer unterrichtet im Kochkurs?", o: ["Leute aus dem Quartier", "ein bekannter Koch", "eine Lehrerin für Anfänger"], why: "«Jede Woche zeigt uns **jemand aus dem Quartier** ein Gericht.»" },
      { q: "Was ist im Preis des Kochkurses dabei?", o: ["das Essen", "die Getränke am Mittag", "der Quartierausweis"], why: "«Die **Lebensmittel sind inbegriffen**.»" },
      { q: "Sie arbeiten bis 17 Uhr. Welcher Kurs passt?", o: ["Kochen", "Computer", "keiner"], why: "**Kochen** starts at 18.30; the computer course is in the morning, yoga at midday." },
      { q: "Für Yoga muss man sich anmelden.", o: ["Falsch", "Richtig"], why: "«**Man muss sich nicht anmelden**: einfach kommen.»" },
      { q: "Wer zahlt weniger?", o: ["wer einen Quartierausweis hat", "wer zwei Kurse macht", "wer den eigenen Laptop mitbringt"], why: "«**Mit dem Quartierausweis** sind alle Kurse zwanzig Prozent **günstiger**.»" },
    ],
    gloss: [["das Gericht", "dish"], ["inbegriffen", "included"], ["günstiger", "cheaper"]] },

  { id: "rd.m.bike", k: "read", lv: "B1", sec: "s2.alswenn", kind: "Newspaper article", title: "Das Velo, das zurückkam",
    lines: ["Als Lukas Frei an einem Morgen im Oktober aus dem Haus trat, war sein Velo verschwunden. Er meldete den Diebstahl der Polizei, doch große Hoffnung machte man ihm dort nicht: Nur eines von zehn gestohlenen Velos taucht wieder auf.", "Vier Monate später klingelte es an seiner Tür. Draußen stand ein älterer Mann, den er nicht kannte, und neben ihm das Velo, frisch geputzt. Der Mann hatte es am Flohmarkt für achtzig Franken gekauft. Beim Putzen fand er unter dem Sattel einen Zettel mit Lukas' Namen und Adresse.", "«Er wollte nicht einmal das Geld zurück», erzählt Lukas. Er hat den Mann dann zum Essen eingeladen, und seither fahren die beiden manchmal am Sonntag zusammen aus. Den Zettel hat Lukas nicht entfernt. Er hat nur seine Telefonnummer dazugeschrieben."],
    q: [
      { q: "Was sagte die Polizei?", o: ["dass man das Velo wahrscheinlich nicht findet", "dass man den Dieb schon kennt", "dass Lukas vier Monate warten muss"], why: "«**Große Hoffnung machte man ihm dort nicht**»: only one in ten turns up again." },
      { q: "Wie kam der ältere Mann zu dem Velo?", o: ["Er hatte es gekauft.", "Er hatte es gestohlen.", "Er hatte es vor dem Haus gefunden."], why: "«Der Mann hatte es **am Flohmarkt … gekauft**.»" },
      { q: "Warum wusste er, wem es gehört?", o: ["Er fand eine Adresse am Velo.", "Er kannte Lukas schon.", "Er las es in der Zeitung."], why: "«unter dem Sattel **einen Zettel mit Lukas' Namen und Adresse**»" },
      { q: "Lukas musste achtzig Franken bezahlen.", o: ["Falsch", "Richtig"], why: "«Er wollte **nicht einmal das Geld zurück**.» Lukas invited him to a meal." },
      { q: "Was machen die beiden heute?", o: ["Sie fahren manchmal zusammen Velo.", "Sie verkaufen Velos am Flohmarkt.", "Sie haben keinen Kontakt mehr."], why: "«Seither **fahren die beiden manchmal am Sonntag zusammen aus**.»" },
    ],
    gloss: [["der Diebstahl", "theft"], ["auftauchen", "to turn up"], ["der Sattel", "saddle"], ["seither", "since then"]] },

  { id: "rd.m.office", k: "read", lv: "B1", sec: "s2.cond", kind: "Letter from the Gemeinde", title: "Ihre Anmeldung in der Gemeinde",
    lines: ["Sehr geehrter Herr Navarro", "Willkommen in Wabern! Sie haben sich am 3. September bei uns angemeldet. Damit wir Ihr Dossier abschließen können, fehlen uns noch zwei Unterlagen: eine Kopie Ihres Mietvertrags und die Bestätigung Ihrer Krankenkasse.", "Bitte senden Sie uns diese bis zum 30. September per Post oder bringen Sie sie persönlich vorbei. Per E-Mail können wir sie aus Gründen des Datenschutzes leider nicht annehmen.", "Falls Sie noch keine Krankenkasse gewählt haben: In der Schweiz haben Sie dafür nach Ihrer Ankunft drei Monate Zeit. In diesem Fall genügt es, wenn Sie uns kurz informieren. Sie müssen dann nicht noch einmal kommen.", "Am 12. Oktober um 19 Uhr laden wir alle, die neu in der Gemeinde wohnen, zu einem Rundgang mit Apéro ein. Wir würden uns freuen, Sie dort kennenzulernen.", "Freundliche Grüße, Einwohnerdienste Wabern"],
    q: [
      { q: "Warum schreibt die Gemeinde?", o: ["Es fehlen noch Dokumente.", "Herr Navarro hat sich zu spät angemeldet.", "Der Mietvertrag ist falsch."], why: "«**fehlen uns noch zwei Unterlagen**»" },
      { q: "Wie darf er die Unterlagen schicken?", o: ["mit der Post", "per E-Mail", "auf beide Arten"], why: "By post or in person; «**per E-Mail** können wir sie … leider **nicht** annehmen»." },
      { q: "Er hat noch keine Krankenkasse. Was soll er tun?", o: ["es der Gemeinde kurz sagen", "sofort eine Kasse wählen", "sich noch einmal anmelden"], why: "He has three months: «In diesem Fall genügt es, **wenn Sie uns kurz informieren**.»" },
      { q: "Der Abend am 12. Oktober ist für alle Einwohner.", o: ["Falsch", "Richtig"], why: "For «alle, die **neu** in der Gemeinde wohnen»." },
      { q: "Was gibt es an diesem Abend?", o: ["einen Spaziergang und etwas zu trinken", "Informationen über Krankenkassen", "einen Termin im Büro"], why: "«zu **einem Rundgang mit Apéro**»" },
    ],
    gloss: [["die Unterlagen", "documents"], ["die Bestätigung", "confirmation"], ["der Datenschutz", "data protection"], ["der Rundgang", "tour on foot"]] },

  { id: "rd.m.garden", k: "read", lv: "B1", sec: "s2.rel", kind: "Article in the local paper", title: "Ein Garten auf dem Parkhaus",
    lines: ["Wo früher auf dem obersten Deck Autos standen, wachsen heute Tomaten, Bohnen und Kräuter. Vor zwei Jahren hat eine Gruppe von Nachbarn die Stadt gefragt, ob sie das Dach des Parkhauses benutzen dürfte, das fast immer leer war. Nach langem Hin und Her bekam sie die Erlaubnis, zuerst nur für einen Sommer.", "Inzwischen gärtnern dort über sechzig Personen. Manche haben noch nie eine Pflanze gehabt, andere kommen vom Land und vermissen die Arbeit mit der Erde. «Am Anfang ging es uns ums Gemüse», sagt die Gründerin Selma Yildiz. «Jetzt sind die Gespräche wichtiger.»", "Nicht alle sind begeistert: Ein paar Geschäfte befürchten, dass bald Parkplätze fehlen. Die Stadt will deshalb im Herbst entscheiden, wie es weitergeht. Selma Yildiz bleibt ruhig. Sie hat schon Apfelbäume bestellt, die erst in drei Jahren Früchte tragen."],
    q: [
      { q: "Warum wählten die Nachbarn dieses Dach?", o: ["Es wurde kaum gebraucht.", "Die Stadt hatte es angeboten.", "Dort wuchsen schon Pflanzen."], why: "The roof «das **fast immer leer** war»; they had to ask the city for it." },
      { q: "Wie war es, die Erlaubnis zu bekommen?", o: ["Es dauerte lange.", "Es ging sofort.", "Es war sehr teuer."], why: "«**Nach langem Hin und Her** bekam sie die Erlaubnis.»" },
      { q: "Was ist für Selma heute am wichtigsten?", o: ["dass man miteinander redet", "dass es genug Gemüse gibt", "dass viele vom Land kommen"], why: "«Jetzt sind **die Gespräche** wichtiger.»" },
      { q: "Wovor haben einige Geschäfte Angst?", o: ["dass es zu wenig Parkplätze gibt", "dass der Garten zu laut ist", "dass niemand mehr Gemüse kauft"], why: "«Ein paar Geschäfte befürchten, dass bald **Parkplätze fehlen**.»" },
      { q: "Selma glaubt, dass der Garten bleibt.", o: ["Richtig", "Falsch"], why: "She has ordered apple trees «die **erst in drei Jahren** Früchte tragen»." },
    ],
    gloss: [["das Parkhaus", "multi-storey car park"], ["die Erlaubnis", "permission"], ["befürchten", "to fear"], ["begeistert", "enthusiastic"]] },

  // ── more to read, A2 (for Today: one a week) ──
  { id: "rd.review", k: "read", lv: "A2", sec: "s3.food", kind: "Review on the internet", title: "Geburtstag im Gasthaus Krone",
    lines: ["Gestern haben wir im Gasthaus Krone den Geburtstag von meinem Vater gefeiert. Wir hatten eine Reservierung für sechs Personen auf der Terrasse. Leider hat es geregnet, aber der Kellner hat uns sofort einen Tisch am Fenster gegeben.", "Das Essen war sehr gut. Mein Vater hat den Fisch genommen und alles aufgegessen. Meine Schwester isst kein Fleisch, und auch für sie gab es drei Gerichte zur Auswahl.", "Nicht so gut war, dass wir fast eine Stunde auf das Essen warten mussten. Ein Kind am Nachbartisch ist sogar eingeschlafen! Der Chef hat sich entschuldigt, und den Kaffee mussten wir nicht bezahlen.", "Die Preise sind ein bisschen hoch, aber die Portionen sind groß. Wir kommen gern wieder, nur nicht mehr am Samstagabend.", "Mein Tipp: Bestellen Sie den Schokoladenkuchen, und zwar ein Stück für zwei Personen!"],
    q: [
      { q: "Warum war die Familie nicht auf der Terrasse?", o: ["Das Wetter war schlecht.", "Die Terrasse war voll.", "Sie hatte nicht reserviert."], why: "«Leider **hat es geregnet**.»" },
      { q: "Für die Schwester gab es nichts zu essen.", o: ["Falsch", "Richtig"], why: "«Meine Schwester isst kein Fleisch, und **auch für sie gab es drei Gerichte**.»" },
      { q: "Was hat der Familie nicht gefallen?", o: ["Das Essen ist spät gekommen.", "Der Fisch war kalt.", "Der Kellner war unfreundlich."], why: "«Nicht so gut war, dass wir **fast eine Stunde auf das Essen warten** mussten.»" },
      { q: "Was war gratis?", o: ["der Kaffee", "der Kuchen", "der Fisch"], why: "«**Den Kaffee** mussten wir nicht bezahlen.»" },
      { q: "Was schreibt die Person am Ende?", o: ["Sie möchte wiederkommen.", "Sie findet die Portionen zu klein.", "Sie geht nur noch am Samstag hin."], why: "«**Wir kommen gern wieder**, nur nicht mehr am Samstagabend.»" },
    ],
    gloss: [["das Gasthaus", "inn, restaurant"], ["das Gericht", "dish"], ["aufessen", "to eat up"], ["und zwar", "that is, namely"]] },

  { id: "rd.cat", k: "read", lv: "A2", sec: "s1.adj", kind: "Notice on a tree", title: "Wer hat Mimi gesehen?",
    lines: ["Seit Sonntagabend suchen wir unsere kleine graue Katze. Sie heißt Mimi, hat weiße Pfoten und trägt ein rotes Halsband. An ihrem linken Ohr fehlt ein kleines Stück.", "Mimi ist zehn Jahre alt und hat Angst vor fremden Leuten. Bitte laufen Sie ihr nicht nach, sonst versteckt sie sich. Rufen Sie uns lieber sofort an, auch mitten in der Nacht!", "Wir wohnen erst seit zwei Wochen im Quartier. Vielleicht sucht Mimi den Weg zurück zu unserem alten Haus beim Bahnhof.", "Bitte schauen Sie auch in Ihrem Keller und in Ihrer Garage nach. Letztes Jahr war Mimi drei Tage lang in einem fremden Gartenhaus, und niemand hat sie gehört.", "Wer sie findet, bekommt von uns einen großen Apfelkuchen.", "Familie Studer, Lindenweg 4. Unsere Telefonnummer steht unten auf den kleinen Zetteln."],
    q: [
      { q: "Wie sieht Mimi aus?", o: ["Sie ist grau und hat weiße Pfoten.", "Sie ist weiß und hat ein graues Ohr.", "Sie ist groß und hat rote Haare."], why: "«… unsere kleine **graue** Katze. Sie heißt Mimi, hat **weiße Pfoten** …» Red is only her collar." },
      { q: "Was soll man machen, wenn man Mimi sieht?", o: ["die Familie anrufen", "die Katze fangen", "ihr etwas zu essen geben"], why: "«Bitte laufen Sie ihr nicht nach … **Rufen Sie uns lieber sofort an**.»" },
      { q: "Die Familie wohnt schon lange im Quartier.", o: ["Falsch", "Richtig"], why: "«Wir wohnen **erst seit zwei Wochen** im Quartier.»" },
      { q: "Warum soll man im Keller nachsehen?", o: ["Vielleicht ist Mimi dort.", "Dort steht das Essen für Mimi.", "Dort ist es für Katzen gefährlich."], why: "Last year she sat for three days «in einem **fremden Gartenhaus**, und niemand hat sie gehört»." },
      { q: "Was bekommt man, wenn man Mimi findet?", o: ["einen Kuchen", "Geld", "eine Einladung zum Essen"], why: "«Wer sie findet, bekommt von uns einen großen **Apfelkuchen**.»" },
    ],
    gloss: [["die Pfote", "paw"], ["das Halsband", "collar"], ["sich verstecken", "to hide"], ["fremd", "strange, not known to you"], ["der Zettel", "slip of paper"]] },

  { id: "rd.heating", k: "read", lv: "A2", sec: "s3.home", kind: "Email to the landlord", title: "Zwei Probleme im Haus",
    lines: ["Sehr geehrter Herr Lüthi,", "ich wohne seit Oktober im dritten Stock an der Gartenstraße 12. Seit vorgestern ist die Heizung in meinem Schlafzimmer kalt. In den anderen Zimmern ist es warm, aber im Schlafzimmer habe ich am Morgen nur noch vierzehn Grad.", "Ich habe schon versucht, das Problem selbst zu lösen, aber es hat nicht geklappt. Könnten Sie bitte so schnell wie möglich einen Techniker schicken? Ich arbeite bis halb vier und bin ab vier Uhr zu Hause. Am Vormittag kann meine Nachbarin, Frau Haas, die Tür öffnen. Sie hat einen Schlüssel von mir.", "Noch etwas: Im Treppenhaus ist seit einer Woche das Licht kaputt. Das ist am Abend gefährlich, vor allem für ältere Leute. Wissen Sie schon, wann jemand kommt, um es zu reparieren?", "Vielen Dank für Ihre Hilfe.", "Freundliche Grüße, Elif Demir"],
    q: [
      { q: "Wo ist es kalt?", o: ["im Schlafzimmer", "in der ganzen Wohnung", "bei der Nachbarin"], why: "«Seit vorgestern ist die Heizung **in meinem Schlafzimmer** kalt. In den anderen Zimmern ist es warm.»" },
      { q: "Was möchte Frau Demir?", o: ["Ein Techniker soll kommen.", "Die Miete soll billiger werden.", "Sie möchte umziehen."], why: "«Könnten Sie bitte so schnell wie möglich **einen Techniker schicken**?»" },
      { q: "Wer kann am Vormittag die Tür öffnen?", o: ["Frau Haas", "Frau Demir", "Herr Lüthi"], why: "«Am Vormittag kann **meine Nachbarin, Frau Haas**, die Tür öffnen.»" },
      { q: "Um fünf Uhr ist Frau Demir zu Hause.", o: ["Richtig", "Falsch"], why: "«Ich … bin **ab vier Uhr** zu Hause.»" },
      { q: "Was ist im Treppenhaus kaputt?", o: ["das Licht", "die Tür", "die Heizung"], why: "«Im Treppenhaus ist seit einer Woche **das Licht** kaputt.»" },
    ],
    gloss: [["die Heizung", "heating, radiator"], ["vorgestern", "the day before yesterday"], ["es klappt", "it works out"], ["das Treppenhaus", "stairwell"]] },

  // ── more to read, B1 (for Today: one a week) ──
  { id: "rd.pool", k: "read", lv: "B1", sec: "s1.recap", kind: "Flyer from the outdoor pool", title: "Die Saison im Freibad beginnt",
    lines: ["Am Samstag, dem 8. Mai, öffnet unser Freibad wieder. Bis Ende August sind wir jeden Tag von 9 bis 20 Uhr für Sie da, im September nur noch bis 18.30 Uhr. Bei Gewitter müssen alle Gäste sofort aus dem Wasser.", "Neu gibt es am Morgen das Frühschwimmen: Dienstags und donnerstags können Sie schon ab 6.30 Uhr Ihre Bahnen ziehen. Das Restaurant ist dann noch zu, aber am Automaten bekommen Sie Kaffee.", "Der Eintritt kostet wie letztes Jahr acht Franken, für Kinder vier. Ab 17 Uhr bezahlen Sie nur noch die Hälfte. Ein Saisonabo lohnt sich ab dem dreizehnten Besuch.", "Kinder unter acht Jahren dürfen nur mit einer erwachsenen Person ins Bad. Hunde müssen leider draußen bleiben, auch wenn sie sehr gut schwimmen.", "Am ersten Tag laden wir alle zu einer Glace ein. Wir freuen uns auf Sie!"],
    q: [
      { q: "Was ist diesen Sommer neu?", o: ["Man kann zweimal pro Woche früher schwimmen.", "Das Freibad hat jeden Tag bis 20 Uhr offen.", "Das Restaurant öffnet schon um 6.30 Uhr."], why: "«**Neu** gibt es am Morgen das **Frühschwimmen**: Dienstags und donnerstags …»" },
      { q: "Wie ist der Eintrittspreis im Vergleich zum letzten Jahr?", o: ["gleich hoch", "höher", "tiefer"], why: "«Der Eintritt kostet **wie letztes Jahr** acht Franken.»" },
      { q: "Was bezahlt eine erwachsene Person um 18 Uhr?", o: ["vier Franken", "acht Franken", "nichts"], why: "«**Ab 17 Uhr** bezahlen Sie nur noch **die Hälfte**»: half of eight." },
      { q: "Ein Kind von sieben Jahren darf allein ins Bad.", o: ["Falsch", "Richtig"], why: "«Kinder unter acht Jahren dürfen **nur mit einer erwachsenen Person** ins Bad.»" },
      { q: "Was gibt es am 8. Mai gratis?", o: ["ein Eis", "den Eintritt", "einen Kaffee"], why: "«Am ersten Tag laden wir alle zu **einer Glace** ein.» (die Glace is Swiss for das Eis)" },
    ],
    gloss: [["das Freibad", "outdoor pool"], ["Bahnen ziehen", "to swim lengths"], ["das Saisonabo", "season ticket"], ["sich lohnen", "to be worth it"], ["die Glace", "ice cream (Swiss)"]] },

  { id: "rd.project", k: "read", lv: "B1", sec: "s3.school", kind: "Letter from the school", title: "Eine Woche ohne Stundenplan",
    lines: ["Liebe Eltern", "In der ersten Juniwoche bleiben die Schulbücher zu: Dann findet unsere Projektwoche statt. Die Kinder der vierten bis sechsten Klasse arbeiten in kleinen Gruppen an einem Thema, das sie selbst gewählt haben. Zur Auswahl stehen Kochen, Theater, Holz und «Leben am Bach».", "Der Unterricht dauert in dieser Woche für alle von 8.15 bis 14 Uhr. Am Mittag essen wir gemeinsam in der Turnhalle. Die Gruppe Kochen kümmert sich darum, Sie müssen also nichts mitgeben außer einer Trinkflasche.", "Bitte füllen Sie das Formular auf der Rückseite aus: Ist Ihr Kind gegen etwas allergisch? Wir brauchen das Formular bis zum 14. Mai zurück.", "Für die Gruppe am Bach suchen wir noch zwei Erwachsene, die am Dienstag oder am Mittwoch mitkommen. Fachwissen brauchen Sie nicht, nur gute Schuhe.", "Am Freitag um 17 Uhr zeigen die Kinder, was sie gemacht haben. Dazu sind auch Großeltern und Geschwister eingeladen.", "Freundliche Grüße, Regula Frick, Schulleiterin"],
    q: [
      { q: "Wer hat entschieden, in welche Gruppe ein Kind kommt?", o: ["das Kind selbst", "die Eltern", "die Schulleiterin"], why: "«… an einem Thema, das **sie selbst gewählt** haben.»" },
      { q: "Was sollen die Kinder mitbringen?", o: ["etwas zu trinken", "ein Mittagessen", "ihre Schulbücher"], why: "«Sie müssen also nichts mitgeben **außer einer Trinkflasche**.» The cooking group makes lunch." },
      { q: "Was möchte die Schule bis zum 14. Mai wissen?", o: ["Hat das Kind eine Allergie?", "Welches Thema möchte das Kind?", "Wer kommt am Freitag?"], why: "«**Ist Ihr Kind gegen etwas allergisch?**»" },
      { q: "Wen sucht die Schule für die Gruppe am Bach?", o: ["Erwachsene, die einen Tag Zeit haben", "eine Fachfrau für Tiere", "Kinder mit guten Schuhen"], why: "«… **zwei Erwachsene**, die am Dienstag oder am Mittwoch mitkommen. **Fachwissen brauchen Sie nicht**.»" },
      { q: "Am Freitag sind nur die Eltern eingeladen.", o: ["Falsch", "Richtig"], why: "«Dazu sind **auch Großeltern und Geschwister** eingeladen.»" },
    ],
    gloss: [["der Stundenplan", "timetable"], ["der Bach", "stream"], ["die Turnhalle", "gym hall"], ["das Fachwissen", "expert knowledge"], ["die Geschwister", "brothers and sisters"]] },

  { id: "rd.advice", k: "read", lv: "B1", sec: "s2.conj3", kind: "Advice column in a magazine", title: "Meine Nachbarin redet und redet",
    lines: ["Frage: Meine Nachbarin ist achtzig und sehr nett. Aber jedes Mal, wenn ich nach Hause komme, steht sie im Treppenhaus und erzählt eine halbe Stunde lang. Obwohl ich nach der Arbeit müde bin, höre ich zu, weil ich nicht unhöflich sein will. Letzte Woche habe ich sogar im Auto gewartet, bis das Licht im Treppenhaus aus war. Was kann ich tun? Jasmin, 34", "Antwort: Liebe Jasmin, Sie sind nicht unhöflich, Sie sind müde. Das darf Ihre Nachbarin wissen. Wahrscheinlich ist sie viel allein und wartet den ganzen Tag auf ein Gespräch.", "Bevor Sie das nächste Mal im Auto sitzen bleiben, machen Sie ihr doch einen Vorschlag: «Unter der Woche bin ich am Abend kaputt. Aber am Sonntag trinke ich gern einen Kaffee mit Ihnen.» So sagen Sie Nein und Ja in einem Satz.", "Wichtig ist nur, dass Sie den Kaffee dann auch wirklich trinken. Und vielleicht hören Sie am Sonntag Geschichten, für die Sie am Dienstag keine Geduld hatten."],
    q: [
      { q: "Warum hört Jasmin immer zu?", o: ["Sie will nett sein.", "Sie findet die Geschichten spannend.", "Sie hat am Abend nichts vor."], why: "«… höre ich zu, **weil ich nicht unhöflich sein will**.»" },
      { q: "Warum ist Jasmin im Auto geblieben?", o: ["Sie wollte die Nachbarin nicht treffen.", "Sie hat im Auto geschlafen.", "Das Licht im Haus war kaputt."], why: "She waited in the car «**bis das Licht im Treppenhaus aus war**», that is, until her neighbour had gone in." },
      { q: "Was denkt die Zeitschrift über die Nachbarin?", o: ["Sie ist oft einsam.", "Sie ist unhöflich.", "Sie ist krank."], why: "«Wahrscheinlich ist sie **viel allein**.»" },
      { q: "Was soll Jasmin vorschlagen?", o: ["ein Treffen am Wochenende", "ein kurzes Gespräch jeden Abend", "einen Kaffee nach der Arbeit"], why: "«Aber **am Sonntag** trinke ich gern einen Kaffee mit Ihnen.»" },
      { q: "Was ist laut der Antwort besonders wichtig?", o: ["Jasmin muss ihr Wort halten.", "Jasmin muss mehr Geduld haben.", "Jasmin muss mehr von sich erzählen."], why: "«Wichtig ist nur, dass Sie den Kaffee dann **auch wirklich trinken**.»" },
    ],
    gloss: [["unhöflich", "impolite"], ["der Vorschlag", "suggestion"], ["kaputt sein", "to be worn out (informal)"], ["die Geduld", "patience"], ["sein Wort halten", "to keep one's word"]] },

  { id: "rd.telephone", k: "read", lv: "B1", sec: "s2.alswenn", kind: "Story in the village paper", title: "Als es bei uns nur ein Telefon gab",
    lines: ["Als ich ein Kind war, gab es in unserem Dorf genau ein Telefon. Es hing im Restaurant Linde, zwischen der Küche und der Toilette. Wenn jemand anrief, lief der Sohn der Wirtin durchs Dorf und holte die richtige Person. Das konnte dauern, und deshalb rief niemand ohne guten Grund an.", "Als meine Tante in Kanada ein Kind bekam, war es bei uns zwei Uhr nachts. Die Wirtin weckte zuerst ihren Sohn, dann weckte er meine Großmutter, und am Ende stand die halbe Straße im Nachthemd in der Linde. Verstanden hat man kaum etwas, so schlecht war die Verbindung. Geklatscht haben trotzdem alle.", "1964 bekamen wir ein eigenes Telefon. Ich war stolz, doch meine Großmutter war enttäuscht. «Jetzt weiß man ja gar nichts mehr», sagte sie.", "Heute habe ich mein Telefon immer in der Tasche. Wenn es klingelt, nehme ich meistens nicht ab.", "Hans Zumbrunn, 74"],
    q: [
      { q: "Was passierte, wenn früher jemand anrief?", o: ["Ein Junge holte die Person.", "Die Wirtin schrieb alles auf.", "Man musste am nächsten Tag zurückrufen."], why: "«… lief **der Sohn der Wirtin** durchs Dorf und **holte die richtige Person**.»" },
      { q: "Wer kam in der Nacht in die Linde?", o: ["viele Leute aus der Straße", "nur die Großmutter", "nur die Wirtin und ihr Sohn"], why: "«… am Ende stand **die halbe Straße** im Nachthemd in der Linde.»" },
      { q: "Beim Anruf aus Kanada hörte man alles sehr gut.", o: ["Falsch", "Richtig"], why: "«**Verstanden hat man kaum etwas**, so schlecht war die Verbindung.»" },
      { q: "Warum war die Großmutter 1964 enttäuscht?", o: ["Sie erfuhr weniger von den anderen.", "Das neue Telefon war zu teuer.", "Sie konnte es nicht bedienen."], why: "«**Jetzt weiß man ja gar nichts mehr**»: before, the whole village shared the news." },
      { q: "Was macht Hans heute oft, wenn jemand anruft?", o: ["Er geht nicht ans Telefon.", "Er geht nach draußen.", "Er ruft sofort zurück."], why: "«Wenn es klingelt, **nehme ich meistens nicht ab**.»" },
    ],
    gloss: [["die Wirtin", "landlady (of a restaurant)"], ["das Nachthemd", "nightshirt"], ["die Verbindung", "connection, line"], ["klatschen", "to clap"], ["abnehmen", "to answer (the phone)", "other"]] },

  { id: "rd.lamp", k: "read", lv: "B1", sec: "s2.k2", kind: "Email to an online shop", title: "Die falsche Lampe",
    lines: ["Guten Tag", "Am 2. November habe ich bei Ihnen eine grüne Stehlampe bestellt (Bestellnummer 48 213). Gestern ist das Paket endlich angekommen, zehn Tage später als versprochen. Leider ist die Lampe nicht grün, sondern orange, und der Schirm hat auf einer Seite ein kleines Loch.", "Ich hätte gern die Lampe, die ich bestellt habe. Könnten Sie mir bitte sagen, wie lange das dauern würde? Ich bräuchte sie spätestens am 20. Dezember, denn sie ist ein Geschenk. Wenn das nicht möglich ist, möchte ich mein Geld zurück.", "Außerdem wäre ich froh, wenn Sie die falsche Lampe bei mir abholen würden. Das Paket ist sehr groß, und ich habe kein Auto.", "Ich bestelle seit Jahren bei Ihnen und war immer zufrieden. Deshalb hoffe ich, dass wir auch dieses Mal eine gute Lösung finden.", "Freundliche Grüße, Katrin Wyss", "PS: Ein Foto vom Loch hänge ich an."],
    q: [
      { q: "Was ist an der Lampe nicht in Ordnung?", o: ["die Farbe und der Schirm", "die Farbe und die Größe", "die Größe und der Schirm"], why: "The lamp is «**nicht grün, sondern orange**», and «der **Schirm** hat auf einer Seite **ein kleines Loch**». Only the parcel is big." },
      { q: "Wann sollte das Paket ankommen?", o: ["zehn Tage früher", "am 2. November", "am 20. Dezember"], why: "«Gestern ist das Paket endlich angekommen, **zehn Tage später als versprochen**.»" },
      { q: "Was möchte Frau Wyss am liebsten?", o: ["die grüne Lampe", "ihr Geld", "einen tieferen Preis"], why: "«Ich hätte gern **die Lampe, die ich bestellt habe**.» The money only if that isn't possible." },
      { q: "Warum soll das Geschäft die Lampe abholen?", o: ["Frau Wyss kann sie nicht gut transportieren.", "Frau Wyss ist am 20. Dezember nicht da.", "Die Post nimmt keine Lampen an."], why: "«Das Paket ist sehr groß, und **ich habe kein Auto**.»" },
      { q: "Frau Wyss hat schon oft in diesem Geschäft eingekauft.", o: ["Richtig", "Falsch"], why: "«**Ich bestelle seit Jahren bei Ihnen** und war immer zufrieden.»" },
    ],
    gloss: [["die Stehlampe", "floor lamp"], ["der Schirm", "(here) lampshade"], ["versprochen", "promised"], ["anhängen", "to attach"], ["die Lösung", "solution"]] },

  { id: "rd.nighttrain", k: "read", lv: "B1", sec: "s3.travel", kind: "Travel blog", title: "Im Nachtzug nach Hamburg",
    lines: ["Um 20 Uhr steige ich in Zürich ein, um 8 Uhr soll ich in Hamburg sein. Im Abteil sind sechs schmale Betten. Meins ist ganz oben, und wenn man sich dort umziehen will, sollte man Yoga machen.", "Unter mir liegt ein Ehepaar aus Bern, das zum ersten Mal seit dreißig Jahren ohne Kinder verreist. Gegenüber sitzt eine Musikerin mit ihrem Cello. Das Cello hat ein eigenes Bett, sie hat extra dafür bezahlt.", "Schlafe ich gut? Nein. Der Zug bremst, jemand schnarcht, und um drei Uhr stehen wir eine Ewigkeit in irgendeinem Bahnhof. Trotzdem gefällt es mir. Im Flugzeug rede ich mit niemandem.", "Wir kommen mit fünfzig Minuten Verspätung an. Dafür gibt es Kaffee und Brötchen ans Bett, und die Bernerin schenkt mir ihren Stadtplan.", "Würde ich es wieder tun? Ja, aber mit Ohrstöpseln. Und mit einem Bett ganz unten."],
    q: [
      { q: "Was ist am Bett des Bloggers unpraktisch?", o: ["Es gibt dort wenig Platz.", "Es ist direkt neben der Tür.", "Es ist zu kurz."], why: "«Meins ist **ganz oben**, und wenn man sich dort umziehen will, sollte man Yoga machen.»" },
      { q: "Warum hat die Musikerin zwei Betten bezahlt?", o: ["Das Cello braucht auch eins.", "Sie möchte allein sein.", "Ihr Mann kommt später dazu."], why: "«**Das Cello hat ein eigenes Bett**, sie hat extra dafür bezahlt.»" },
      { q: "Was findet er am Zug besser als am Flugzeug?", o: ["Man lernt Leute kennen.", "Man schläft besser.", "Man kommt pünktlich an."], why: "«Im Flugzeug **rede ich mit niemandem**.»" },
      { q: "Der Zug kommt gegen neun Uhr in Hamburg an.", o: ["Richtig", "Falsch"], why: "Due at eight, he arrives «**mit fünfzig Minuten Verspätung**»: ten to nine." },
      { q: "Was würde er das nächste Mal anders machen?", o: ["ein anderes Bett nehmen", "ein Hotel buchen", "ohne Frühstück fahren"], why: "«Ja, aber mit Ohrstöpseln. Und **mit einem Bett ganz unten**.»" },
    ],
    gloss: [["das Abteil", "compartment"], ["schnarchen", "to snore"], ["eine Ewigkeit", "an eternity, for ages"], ["die Verspätung", "delay"], ["der Ohrstöpsel", "earplug"]] },

  { id: "rd.homeoffice", k: "read", lv: "B1", sec: "s3.work", kind: "Email to all the staff", title: "Neue Regeln fürs Homeoffice",
    lines: ["Liebe Kolleginnen und Kollegen", "Vor einem halben Jahr haben wir damit begonnen, zwei Tage pro Woche von zu Hause aus zu arbeiten. Vielen Dank, dass so viele von euch den Fragebogen ausgefüllt haben! Die meisten sind zufrieden, aber fast alle vermissen die Gespräche beim Kaffee.", "Ab März gilt deshalb: Am Dienstag sind alle im Büro. An den anderen Tagen entscheidet jedes Team selbst. Mehr als zwei Tage Homeoffice pro Woche sind weiterhin nicht möglich.", "Wenn ihr zu Hause arbeitet, seid ihr zwischen 9 und 11 Uhr und zwischen 14 und 16 Uhr erreichbar. Den Rest der Zeit könnt ihr frei einteilen. Bitte tragt eure Homeoffice-Tage bis zum Donnerstag der Vorwoche in den Kalender ein, damit wir wissen, wer da ist.", "Die Firma bezahlt jetzt auch einen zweiten Bildschirm für zu Hause. Stühle können wir leider nicht bezahlen, aber ihr dürft euch im Lager einen alten aussuchen.", "Bei Fragen hilft euch Samira aus der Personalabteilung gern weiter.", "Philipp Aebi, Geschäftsleiter"],
    q: [
      { q: "Was fehlt den meisten im Homeoffice?", o: ["der Kontakt mit den anderen", "genug freie Zeit", "ein ruhiger Platz"], why: "«… fast alle vermissen **die Gespräche beim Kaffee**.»" },
      { q: "Was ändert sich ab März?", o: ["Am Dienstag ist kein Homeoffice möglich.", "Man darf drei Tage zu Hause arbeiten.", "Der Chef wählt die Tage für alle Teams."], why: "«**Am Dienstag sind alle im Büro**. An den anderen Tagen entscheidet jedes Team selbst.»" },
      { q: "Wann muss man zu Hause sicher ans Telefon gehen?", o: ["um 10 Uhr", "um 12 Uhr", "um 17 Uhr"], why: "«… **zwischen 9 und 11 Uhr** und zwischen 14 und 16 Uhr erreichbar.»" },
      { q: "Was soll man bis zum Donnerstag machen?", o: ["die Tage in den Kalender schreiben", "den Fragebogen ausfüllen", "Samira anrufen"], why: "«Bitte **tragt eure Homeoffice-Tage** … **in den Kalender ein**.»" },
      { q: "Die Firma kauft neue Stühle für zu Hause.", o: ["Falsch", "Richtig"], why: "«**Stühle können wir leider nicht bezahlen**»: only an old one from the storeroom." },
    ],
    gloss: [["der Fragebogen", "questionnaire"], ["erreichbar", "reachable, available"], ["der Bildschirm", "screen"], ["das Lager", "storeroom"], ["die Personalabteilung", "HR department"]] },

  { id: "rd.moving", k: "read", lv: "B1", sec: "s3.office", kind: "Information sheet from the town", title: "Sie ziehen um? Daran sollten Sie denken",
    lines: ["Drei Monate vorher: Kündigen Sie Ihre alte Wohnung schriftlich und mit der Unterschrift aller Personen, die im Mietvertrag stehen. Schauen Sie nach, ob die Frist in Ihrem Vertrag länger ist.", "Einen Monat vorher: Reservieren Sie bei der Polizei einen Parkplatz für den Umzugswagen, wenn Sie an einer engen Straße wohnen. Das kostet 40 Franken. Melden Sie der Post Ihre neue Adresse, dann kommen Ihre Briefe ein Jahr lang am richtigen Ort an.", "Eine Woche vorher: Putzen Sie nicht alles auf einmal. Sperrgut nehmen wir gratis mit, wenn Sie es bei uns anmelden und am Vorabend vor das Haus stellen.", "Nachher: Sie haben vierzehn Tage Zeit, um sich am neuen Wohnort anzumelden. Bringen Sie einen Ausweis, den Mietvertrag und die Karte der Krankenkasse mit. In vielen Gemeinden geht das auch online.", "Und ganz zum Schluss: Schreiben Sie Ihren Namen an den Briefkasten. Sie glauben nicht, wie oft das vergessen wird!"],
    q: [
      { q: "Wie muss man die Wohnung kündigen?", o: ["mit einem Brief", "am Telefon", "bei der Polizei"], why: "«Kündigen Sie Ihre alte Wohnung **schriftlich** und mit der **Unterschrift** …»" },
      { q: "Wer braucht einen Parkplatz von der Polizei?", o: ["Leute, die an einer engen Straße wohnen", "Leute, die kein Auto haben", "alle, die umziehen"], why: "«… einen Parkplatz für den Umzugswagen, **wenn Sie an einer engen Straße wohnen**.»" },
      { q: "Was macht die Stadt gratis?", o: ["Sie holt alte Möbel ab.", "Sie reserviert einen Parkplatz.", "Sie putzt die alte Wohnung."], why: "«**Sperrgut nehmen wir gratis mit**.» The parking space costs forty francs." },
      { q: "Bis wann muss man sich am neuen Ort anmelden?", o: ["bis zwei Wochen nach dem Umzug", "bis eine Woche vor dem Umzug", "bis einen Monat nach dem Umzug"], why: "«**Nachher**: Sie haben **vierzehn Tage** Zeit.»" },
      { q: "Was vergessen viele Leute?", o: ["den Namen am Briefkasten", "die Karte der Krankenkasse", "den Schlüssel"], why: "«**Schreiben Sie Ihren Namen an den Briefkasten**. Sie glauben nicht, wie oft das vergessen wird!»" },
    ],
    gloss: [["kündigen", "to give notice"], ["die Frist", "deadline, notice period"], ["das Sperrgut", "bulky waste"], ["am Vorabend", "the evening before"], ["der Briefkasten", "letterbox"]] },

  { id: "rd.hike", k: "read", lv: "B1", sec: "s2.woda", kind: "Tips in a family magazine", title: "Wandern, ohne dass jemand weint",
    lines: ["Kinder wandern nicht gern, sagen viele Eltern. Das stimmt nicht: Kinder gehen nur nicht gern geradeaus. Woran liegt es also, wenn der Ausflug mit Tränen endet?", "Meistens am Weg. Eine breite Straße durch den Wald ist für Erwachsene bequem und für Kinder langweilig. Wählen Sie lieber einen schmalen Weg mit Steinen, Brücken und einem Bach. Rechnen Sie damit, dass Sie doppelt so lange brauchen, wie auf dem Schild steht.", "Denken Sie auch an Pausen, bevor jemand danach fragt. Wenn alle schon hungrig sind, ist es zu spät. Und versprechen Sie nicht jede halbe Stunde, dass Sie «gleich» da sind. Daran glaubt nach dem dritten Mal niemand mehr.", "Nehmen Sie eine Freundin oder einen Freund Ihres Kindes mit. Das klingt nach mehr Arbeit, ist aber das Gegenteil davon.", "Und wenn es trotzdem nicht klappt? Dann drehen Sie um. Der Berg ist nächstes Jahr auch noch da."],
    q: [
      { q: "Warum haben Kinder beim Wandern oft keine Lust?", o: ["Der Weg ist langweilig.", "Der Weg ist zu steil.", "Ihre Schuhe sind schlecht."], why: "«**Meistens am Weg.** Eine breite Straße … ist … für Kinder **langweilig**.»" },
      { q: "Auf dem Schild steht «1 Stunde». Womit soll man rechnen?", o: ["mit zwei Stunden", "mit einer halben Stunde", "mit einer Stunde"], why: "«… dass Sie **doppelt so lange** brauchen, wie auf dem Schild steht.»" },
      { q: "Wann soll man eine Pause machen?", o: ["bevor die Kinder Hunger haben", "wenn alle hungrig sind", "jede halbe Stunde"], why: "«Wenn alle **schon hungrig** sind, ist es **zu spät**.»" },
      { q: "Mit einem zweiten Kind wird der Ausflug schwieriger.", o: ["Falsch", "Richtig"], why: "«Das klingt nach mehr Arbeit, ist aber **das Gegenteil davon**.»" },
      { q: "Was soll man tun, wenn es nicht klappt?", o: ["nach Hause gehen", "den Kindern etwas schenken", "schneller gehen"], why: "«**Dann drehen Sie um.** Der Berg ist nächstes Jahr auch noch da.»" },
    ],
    gloss: [["die Träne", "tear"], ["es liegt an …", "it's because of …"], ["rechnen mit", "to reckon with, expect"], ["das Gegenteil", "the opposite"], ["umdrehen", "to turn back"]] },

  { id: "rd.postcard", k: "read", lv: "B1", sec: "s2.relprep", kind: "Newspaper article", title: "Die Karte, die 38 Jahre unterwegs war",
    lines: ["«Das Wetter ist herrlich, das Essen nicht. Bis Sonntag!» Das steht auf der Postkarte, die Ruth Bischof letzte Woche aus ihrem Briefkasten genommen hat. Sie kommt aus Rimini, und zwar aus dem Sommer 1988.", "Geschrieben hat sie Peter, der Bruder von Ruth Bischof, mit dem sie damals in derselben Wohnung lebte. «Er war längst wieder zu Hause, als wir uns fragten, wo die Karte bleibt», erzählt sie. «Irgendwann haben wir sie vergessen.»", "Wo die Karte die ganze Zeit war, kann die Post nicht sagen. Eine Sprecherin vermutet, dass sie hinter ein Regal gefallen ist, das man jetzt beim Umbau eines Postzentrums entfernt hat. So etwas kommt offenbar alle paar Jahre vor.", "Dass die Karte überhaupt ankam, ist ein Zufall: Ruth Bischof ist nie umgezogen. Und Peter? Der wohnt seit zwanzig Jahren in Norwegen. Seine Schwester hat ihm ein Foto geschickt. Er hat sofort geantwortet: «Das Essen war wirklich schlecht.»"],
    q: [
      { q: "Was hat Peter 1988 geschrieben?", o: ["Das Essen schmeckt nicht.", "Das Wetter ist schlecht.", "Er bleibt länger in Rimini."], why: "«**Das Wetter ist herrlich, das Essen nicht.** Bis Sonntag!»" },
      { q: "Wo wohnte Peter damals?", o: ["bei seiner Schwester", "in Rimini", "in Norwegen"], why: "«… **mit dem sie damals in derselben Wohnung lebte**.»" },
      { q: "Was denkt die Post?", o: ["Die Karte lag hinter einem Möbel.", "Die Adresse war falsch geschrieben.", "Die Karte war lange in Italien."], why: "«Eine Sprecherin vermutet, dass sie **hinter ein Regal gefallen** ist.»" },
      { q: "Warum hat Ruth die Karte doch noch bekommen?", o: ["Sie hat noch die gleiche Adresse.", "Sie hat die Post angerufen.", "Sie arbeitet bei der Post."], why: "«… ist ein Zufall: Ruth Bischof **ist nie umgezogen**.»" },
      { q: "Peter erinnert sich noch an die Ferien.", o: ["Richtig", "Falsch"], why: "He answered at once: «**Das Essen war wirklich schlecht.**»" },
    ],
    gloss: [["herrlich", "glorious"], ["vermuten", "to suspect, suppose"], ["das Regal", "shelf"], ["der Umbau", "renovation"], ["der Zufall", "coincidence"]] },

  { id: "rd.tips", k: "read", lv: "B1", sec: "s3.opinion", kind: "Internet forum", title: "Trinkgeld: ja, nein, wie viel?",
    lines: ["Zitrone88: In der Schweiz ist der Service seit über fünfzig Jahren im Preis inbegriffen. Trotzdem runde ich immer auf. Wenn das Essen 47 Franken kostet, gebe ich 50. Meiner Meinung nach zeigt man so, dass man zufrieden war. Wenn jemand unfreundlich ist, gebe ich nichts.", "Malik_ZH: Ich arbeite selbst im Service und sehe das anders. Freundlich bin ich zu allen, das gehört zu meinem Beruf. Mir wäre ein besserer Lohn lieber als ein paar Münzen. Außerdem ist es unfair: Der Koch, der das gute Essen gemacht hat, bekommt bei uns nichts davon.", "Oma_Heidi: Seit man überall mit Karte bezahlt, fragt mich sogar beim Bäcker eine Maschine, ob ich zehn oder fünfzehn Prozent geben will. Für ein Gipfeli! Einerseits verstehe ich, dass alles teurer wird. Andererseits möchte ich selbst entscheiden, ohne dass hinter mir fünf Leute zuschauen. Ich drücke jetzt immer auf «Nein» und lege etwas in das Glas neben der Kasse."],
    q: [
      { q: "Wann gibt Zitrone88 kein Trinkgeld?", o: ["wenn der Service nicht nett ist", "wenn das Essen zu teuer ist", "wenn der Service inbegriffen ist"], why: "«Wenn jemand **unfreundlich** ist, gebe ich nichts.»" },
      { q: "Was hätte Malik lieber?", o: ["mehr Lohn", "mehr Trinkgeld", "freundlichere Gäste"], why: "«Mir wäre **ein besserer Lohn** lieber als ein paar Münzen.»" },
      { q: "Was findet Malik ungerecht?", o: ["Der Koch bekommt kein Trinkgeld.", "Nur freundliche Gäste geben etwas.", "Die Kellner müssen immer freundlich sein."], why: "«**Der Koch** … **bekommt bei uns nichts davon**.»" },
      { q: "Was stört Heidi an der Maschine?", o: ["Andere sehen, was sie macht.", "Sie versteht die Maschine nicht.", "Sie kann nicht mehr bar bezahlen."], why: "«… möchte ich selbst entscheiden, **ohne dass hinter mir fünf Leute zuschauen**.»" },
      { q: "Heidi gibt beim Bäcker trotzdem etwas.", o: ["Richtig", "Falsch"], why: "She presses «Nein» and «**lege etwas in das Glas** neben der Kasse»." },
    ],
    gloss: [["das Trinkgeld", "tip"], ["inbegriffen", "included"], ["aufrunden", "to round up"], ["die Münze", "coin"], ["das Gipfeli", "croissant (Swiss)"]] },

  { id: "rd.fridge", k: "read", lv: "B1", sec: "s2.short", kind: "Column in a newspaper", title: "Mein Kühlschrank weiß alles",
    lines: ["Mein neuer Kühlschrank kann sprechen. Nicht laut, zum Glück, aber er schickt mir Nachrichten. «Du hast nur noch ein Ei», schreibt er, während ich in einer Sitzung bin. Was soll ich damit anfangen? Ich kann ja nicht aufstehen und sagen: Entschuldigung, es geht um ein Ei.", "Am Anfang fand ich das lustig. Dann begann er, mir Rezepte zu empfehlen. Alle mit Brokkoli. Ich mag keinen Brokkoli. Meine Tochter lachte: «Der meint es doch nur gut mit dir!»", "Letzte Woche habe ich um elf Uhr nachts noch ein Stück Kuchen geholt. Am nächsten Morgen stand auf seinem Bildschirm: «Die Tür war gestern um 23.04 Uhr offen.» Mein Mann las es laut vor, und ich sagte: «Das war der Hund.» Wir haben keinen Hund.", "Jetzt habe ich die Nachrichten ausgeschaltet. Das war gar nicht einfach: Ich brauchte dafür eine Stunde und die Hilfe meiner Tochter. Seitdem ist der Kühlschrank wieder das, was er sein soll: kalt und still."],
    q: [
      { q: "Was macht der Kühlschrank, wenn etwas fehlt?", o: ["Er schreibt eine Nachricht.", "Er spricht laut.", "Er bestellt neue Eier."], why: "«Nicht laut, zum Glück, aber **er schickt mir Nachrichten**.»" },
      { q: "Was gefällt der Autorin an den Rezepten nicht?", o: ["Die Autorin mag das Gemüse nicht.", "Die Rezepte sind zu kompliziert.", "Die Rezepte brauchen zu viele Eier."], why: "«Alle mit Brokkoli. **Ich mag keinen Brokkoli.**»" },
      { q: "Wer war um 23.04 Uhr am Kühlschrank?", o: ["die Autorin", "ihr Mann", "der Hund"], why: "«… **habe ich um elf Uhr nachts noch ein Stück Kuchen geholt**.» They have no dog." },
      { q: "Das Ausschalten der Nachrichten ging schnell.", o: ["Falsch", "Richtig"], why: "«Das war **gar nicht einfach**: Ich brauchte dafür **eine Stunde** …»" },
      { q: "Wie findet die Autorin den Kühlschrank jetzt?", o: ["Er ist so, wie sie ihn will.", "Er ist zu laut.", "Er ist ihr zu langweilig."], why: "«Seitdem ist der Kühlschrank wieder das, **was er sein soll**.»" },
    ],
    gloss: [["die Sitzung", "meeting"], ["empfehlen", "to recommend"], ["es gut meinen mit", "to mean well by"], ["vorlesen", "to read out"], ["still", "quiet, silent"]] },

  { id: "rd.beer", k: "read", lv: "B1", sec: "s2.pv", kind: "Magazine article", title: "Wie aus altem Brot Bier wird",
    lines: ["Jeden Abend bleibt in den Bäckereien Brot übrig. Ein Teil davon wird am nächsten Tag billiger verkauft, ein Teil an Tiere verfüttert. Der Rest wird verbrannt. «Das hat mich schon als Lehrling gestört», sagt der Bäcker Fabian Lenz aus Aarau.", "Vor vier Jahren hatte er zusammen mit einer Brauerin eine Idee. Das Brot wird bei ihm gesammelt, in Würfel geschnitten und getrocknet. In der Brauerei ersetzt es dann ein Viertel des Malzes, aus dem Bier normalerweise gemacht wird. Der Rest der Arbeit bleibt gleich, nur dauert das Filtern länger, weil das Brot am Boden klebt.", "Schmeckt man das Brot? «Ein wenig, ganz am Schluss. Es erinnert an eine Kruste», meint die Brauerin Lea Ott. Am besten funktioniert es mit hellem Brot. Einmal wurden aus Versehen Olivenbrote verwendet. Dieses Bier wurde nicht verkauft.", "Inzwischen machen elf Bäckereien mit, und pro Jahr werden so vier Tonnen Brot gerettet. Reich werden die beiden damit nicht. «Aber ich schlafe besser», sagt Lenz."],
    q: [
      { q: "Was hat Fabian Lenz schon früh gestört?", o: ["dass so viel Brot weggeworfen wird", "dass Brot so billig ist", "dass Tiere kein Brot bekommen"], why: "«**Der Rest wird verbrannt.**» – «Das hat mich schon als Lehrling gestört.»" },
      { q: "Was passiert in der Bäckerei mit dem Brot?", o: ["Es wird klein geschnitten.", "Es wird mit Wasser gekocht.", "Es wird noch einmal gebacken."], why: "«Das Brot wird bei ihm gesammelt, **in Würfel geschnitten** und getrocknet.»" },
      { q: "Was ist beim Bier mit Brot schwieriger?", o: ["das Filtern", "das Trocknen", "das Verkaufen"], why: "«… nur dauert **das Filtern länger**, weil das Brot am Boden klebt.»" },
      { q: "Was war mit den Olivenbroten?", o: ["Man hat sie nicht mit Absicht benutzt.", "Sie waren besonders beliebt.", "Sie waren zu teuer."], why: "«Einmal wurden **aus Versehen** Olivenbrote verwendet.»" },
      { q: "Der Bäcker und die Brauerin verdienen mit dem Bier viel Geld.", o: ["Falsch", "Richtig"], why: "«**Reich werden die beiden damit nicht.**»" },
    ],
    gloss: [["die Brauerin", "brewer (woman)"], ["der Würfel", "cube"], ["ersetzen", "to replace"], ["das Malz", "malt"], ["die Kruste", "crust"], ["aus Versehen", "by mistake"]] },

  { id: "rd.cinema", k: "read", lv: "B1", sec: "s2.genprep", kind: "Report in the local paper", title: "Kino am See: nass, aber glücklich",
    lines: ["Trotz des schlechten Wetters haben am Wochenende mehr als neunhundert Personen das Kino am See besucht. Während der ersten beiden Abende regnete es fast ununterbrochen. Am Eingang verteilten Helferinnen gelbe Regenmäntel, und bald leuchtete auf der Wiese ein Meer aus Zitronen.", "Am Samstag musste der Film wegen eines Gewitters nach vierzig Minuten unterbrochen werden. Die Gäste durften im Zelt warten, wo es heiße Suppe gab. Statt des erwarteten Ärgers herrschte dort beste Stimmung: Ein Gast setzte sich ans Klavier, und es wurde getanzt. Als der Film weitergehen konnte, wollten viele gar nicht mehr hinaus.", "«So viel Suppe haben wir noch nie verkauft», sagt die Organisatorin Miriam Egli. Beim Getränkestand sah es wegen der Kälte weniger gut aus. Insgesamt ist man aber zufrieden.", "Nächstes Jahr findet das Kino wieder statt, und zwar eine Woche früher als bisher. Dass dann die Sonne scheint, wollte Egli nicht versprechen."],
    q: [
      { q: "Was ist mit dem «Meer aus Zitronen» gemeint?", o: ["viele Leute in gelben Mänteln", "viele gelbe Schirme", "ein Stand mit Zitronen"], why: "The helpers handed out «**gelbe Regenmäntel**»: from afar, lemons on the grass." },
      { q: "Was passierte am Samstag mit dem Film?", o: ["Er ging nach einer Pause weiter.", "Er wurde nicht zu Ende gezeigt.", "Er begann vierzig Minuten später."], why: "«… musste der Film wegen eines Gewitters **nach vierzig Minuten unterbrochen** werden», and later it «**weitergehen konnte**»." },
      { q: "Wie war die Stimmung im Zelt?", o: ["Die Leute hatten Spaß.", "Die Leute waren ärgerlich.", "Die Leute waren müde."], why: "«**Statt des erwarteten Ärgers** herrschte dort **beste Stimmung**.»" },
      { q: "Was hat sich schlecht verkauft?", o: ["die Getränke", "die Suppe", "die Regenmäntel"], why: "«**Beim Getränkestand** sah es wegen der Kälte **weniger gut** aus.»" },
      { q: "Nächstes Jahr findet das Kino früher statt.", o: ["Richtig", "Falsch"], why: "«… und zwar **eine Woche früher** als bisher.»" },
    ],
    gloss: [["ununterbrochen", "non-stop"], ["verteilen", "to hand out"], ["unterbrechen", "to interrupt"], ["die Stimmung", "mood"], ["das Zelt", "tent"]] },

  { id: "rd.things", k: "read", lv: "B1", sec: "s2.recap", kind: "Magazine article", title: "Die Bibliothek der Dinge",
    lines: ["Eine Bohrmaschine wird in ihrem ganzen Leben durchschnittlich eine Viertelstunde lang benutzt. Den Rest der Zeit liegt sie im Keller. Für diese Viertelstunde, dachten sich ein paar Leute in Basel, muss nicht jeder eine eigene haben.", "In ihrem Lokal beim Bahnhof stehen deshalb keine Bücher in den Regalen, sondern Zelte, Nähmaschinen, Waffeleisen und ein aufblasbarer Pool. Wer im Jahr achtzig Franken bezahlt, darf so viel ausleihen, wie er will, allerdings höchstens fünf Dinge auf einmal und nicht länger als zwei Wochen.", "Und wenn etwas kaputtgeht? «Dann reden wir miteinander», sagt der Mitgründer Joël Ammann. «Niemand muss bezahlen, wenn er ehrlich ist. Schlimmer ist es, wenn jemand etwas zurückbringt und nichts sagt, denn dann merkt es erst der Nächste.»", "Am beliebtesten ist übrigens nicht die Bohrmaschine, sondern das Karaokegerät. Es ist bis Februar ausgebucht. «Am Anfang dachten wir, es geht ums Sparen und um die Umwelt», sagt Ammann. «Inzwischen glaube ich, dass viele einfach Lust haben, etwas auszuprobieren, was sie nie kaufen würden.»"],
    q: [
      { q: "Warum beginnt der Text mit einer Bohrmaschine?", o: ["Man braucht sie nur sehr selten.", "Sie geht schnell kaputt.", "Sie wird am meisten ausgeliehen."], why: "Used for «**eine Viertelstunde**» in its whole life; «Den Rest der Zeit **liegt sie im Keller**.»" },
      { q: "Welche Regel gilt beim Ausleihen?", o: ["Man darf fünf Dinge gleichzeitig haben.", "Man bezahlt für jedes Ding extra.", "Man darf alles einen Monat behalten."], why: "«… allerdings **höchstens fünf Dinge auf einmal** und nicht länger als zwei Wochen.»" },
      { q: "Was ist für Ammann das Schlimmste?", o: ["wenn man einen Schaden verschweigt", "wenn man etwas kaputt macht", "wenn man etwas zu spät zurückbringt"], why: "«Schlimmer ist es, wenn jemand etwas zurückbringt und **nichts sagt**.»" },
      { q: "Das Karaokegerät ist im Moment frei.", o: ["Falsch", "Richtig"], why: "«Es ist **bis Februar ausgebucht**.»" },
      { q: "Warum kommen laut Ammann viele Leute?", o: ["Sie wollen etwas Neues testen.", "Sie wollen vor allem sparen.", "Sie wollen andere Leute treffen."], why: "«… dass viele einfach Lust haben, **etwas auszuprobieren**, was sie nie kaufen würden.»" },
    ],
    gloss: [["die Bohrmaschine", "drill"], ["durchschnittlich", "on average"], ["aufblasbar", "inflatable"], ["ausleihen", "to borrow"], ["allerdings", "though, however"], ["verschweigen", "to keep quiet about"]] },
]);
