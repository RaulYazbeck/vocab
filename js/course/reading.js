// 📖 Texts to read (course-read.js): the kinds the fide test uses — a note, a
// message, a sign, a letter from the office, a short article. sec: the lesson
// that must be done first. mock: true — kept for the mocks (🎓).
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
    gloss: [["das Becken", "pool"], ["die Garderobe", "changing room"], ["die Wiese", "lawn"], ["die Wertsachen", "valuables"]] },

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

  // ── kept for the mocks ──
  { id: "rd.m.train", k: "read", lv: "A2", mock: true, sec: "s1.pf", kind: "Information for travellers", title: "Bauarbeiten am Wochenende",
    lines: ["Liebe Reisende,", "am Wochenende vom 14. und 15. Mai fahren zwischen Olten und Aarau keine Züge. Wir bauen neue Gleise.", "Nehmen Sie bitte die Busse. Sie fahren alle fünfzehn Minuten vor dem Bahnhof ab, nicht am Gleis. Die Reise dauert etwa dreißig Minuten länger als sonst. Ihr Billett ist auch im Bus gültig.", "Leider können wir in den Bussen keine Velos transportieren. Für Reisende im Rollstuhl gibt es ein Taxi; bitte rufen Sie uns einen Tag vorher an.", "Ab Montag, 5 Uhr, fahren die Züge wieder normal."],
    q: [
      { q: "Was ist am 14. Mai anders?", o: ["Statt Zügen fahren Busse.", "Die Züge fahren alle fünfzehn Minuten.", "Der Bahnhof ist geschlossen."], why: "«… fahren zwischen Olten und Aarau **keine Züge** … Nehmen Sie bitte **die Busse**.»" },
      { q: "Braucht man für den Bus ein neues Billett?", o: ["Nein, das Zugbillett reicht.", "Ja, man kauft es im Bus.", "Nein, der Bus ist gratis für alle."], why: "«**Ihr Billett ist auch im Bus gültig**.»" },
      { q: "Man darf das Velo mitnehmen.", o: ["Falsch", "Richtig"], why: "«Leider können wir in den Bussen **keine Velos** transportieren.»" },
      { q: "Wer muss vorher anrufen?", o: ["Reisende im Rollstuhl", "Reisende mit Kindern", "alle, die am Montag fahren"], why: "«Für Reisende **im Rollstuhl** gibt es ein Taxi; bitte rufen Sie uns einen Tag vorher an.»" },
      { q: "Wo fahren die Busse ab?", o: ["vor dem Bahnhof", "am Gleis 5", "in der Mitte von Olten"], why: "«Sie fahren … **vor dem Bahnhof** ab, nicht am Gleis.»" },
    ],
    gloss: [["das Gleis", "track, platform"], ["gültig", "valid"], ["der Rollstuhl", "wheelchair"]] },

  { id: "rd.m.school", k: "read", lv: "A2", mock: true, sec: "s1.datprep", kind: "Letter to parents", title: "Schulausflug der Klasse 3b",
    lines: ["Liebe Eltern,", "am Dienstag, 8. Juni, machen wir mit der Klasse einen Ausflug in den Tierpark. Wir treffen uns um 8.15 Uhr auf dem Schulhof und sind gegen 16 Uhr wieder zurück.", "Bitte geben Sie Ihrem Kind ein Mittagessen und genug Wasser mit. Süßigkeiten und Geld braucht es nicht. Gute Schuhe sind wichtig, denn wir gehen ungefähr eine Stunde zu Fuß durch den Wald.", "Bei Regen fahren wir am Donnerstag. In diesem Fall bekommen Sie am Morgen vor sieben Uhr eine Nachricht.", "Wir suchen noch zwei Eltern, die mitkommen. Wer Zeit hat, meldet sich bitte bis Freitag bei mir.", "Freundliche Grüße, Petra Zaugg"],
    q: [
      { q: "Wer schreibt den Brief?", o: ["die Lehrerin", "eine Mutter", "der Tierpark"], why: "She writes to the parents: «machen **wir mit der Klasse** einen Ausflug»." },
      { q: "Was sollen die Kinder mitnehmen?", o: ["Essen und Wasser", "Geld für das Mittagessen", "etwas Süßes"], why: "«Bitte geben Sie Ihrem Kind **ein Mittagessen und genug Wasser** mit.»" },
      { q: "Warum brauchen sie gute Schuhe?", o: ["Sie gehen lange zu Fuß.", "Es regnet am Dienstag.", "Sie spielen auf dem Schulhof."], why: "«…, **denn wir gehen ungefähr eine Stunde zu Fuß** durch den Wald.»" },
      { q: "Was passiert, wenn es am Dienstag regnet?", o: ["Der Ausflug ist zwei Tage später.", "Der Ausflug findet nicht statt.", "Die Kinder gehen ins Museum."], why: "«Bei Regen fahren wir **am Donnerstag**.»" },
      { q: "Was möchte Frau Zaugg bis Freitag wissen?", o: ["welche Eltern mitkommen können", "welche Kinder krank sind", "wer schon bezahlt hat"], why: "«Wir suchen noch **zwei Eltern, die mitkommen** … bis Freitag.»" },
    ],
    gloss: [["der Ausflug", "outing"], ["der Schulhof", "schoolyard"], ["sich melden", "to get in touch"]] },

  { id: "rd.m.parcel", k: "read", lv: "A2", mock: true, sec: "s1.modal", kind: "Note at your door", title: "Wir haben Sie nicht angetroffen",
    lines: ["Guten Tag, Frau Pereira", "Heute um 10.40 Uhr wollten wir Ihnen ein Paket bringen, aber Sie waren nicht zu Hause. Das Paket ist zu groß für Ihren Briefkasten.", "Sie können es ab morgen, 14 Uhr, bei der Post am Marktplatz abholen. Bringen Sie bitte diesen Zettel und einen Ausweis mit. Wir behalten das Paket sieben Tage, danach schicken wir es zurück.", "Sie können nicht selbst kommen? Dann unterschreiben Sie auf der Rückseite, und eine andere Person darf das Paket für Sie holen.", "Oder möchten Sie, dass wir noch einmal kommen? Das kostet nichts. Wählen Sie den Tag auf unserer Webseite."],
    q: [
      { q: "Warum hat Frau Pereira kein Paket bekommen?", o: ["Es war niemand da.", "Sie hat keinen Briefkasten.", "Sie hatte keinen Ausweis."], why: "«…, aber **Sie waren nicht zu Hause**.»" },
      { q: "Wann kann sie das Paket holen?", o: ["ab morgen Nachmittag", "heute um 14 Uhr", "erst in sieben Tagen"], why: "«Sie können es **ab morgen, 14 Uhr**, … abholen.»" },
      { q: "Was braucht sie bei der Post?", o: ["den Zettel und einen Ausweis", "nur ihren Namen", "Geld für das Paket"], why: "«Bringen Sie bitte **diesen Zettel und einen Ausweis** mit.»" },
      { q: "Ihr Mann darf das Paket holen, wenn sie unterschreibt.", o: ["Richtig", "Falsch"], why: "«Dann **unterschreiben Sie** …, und **eine andere Person darf** das Paket für Sie holen.»" },
      { q: "Was kostet es, wenn die Post noch einmal kommt?", o: ["nichts", "zehn Franken vierzig", "Das steht nur auf der Webseite."], why: "«**Das kostet nichts**.» On the website you only choose the day." },
    ],
    gloss: [["der Zettel", "slip of paper"], ["der Ausweis", "ID"], ["die Rückseite", "back"]] },

  { id: "rd.m.course", k: "read", lv: "A2", mock: true, sec: "s1.comp", kind: "Course programme", title: "Kurse im Quartier",
    lines: ["**Kochen aus aller Welt.** Jede Woche zeigt uns jemand aus dem Quartier ein Gericht aus seiner Heimat. Dienstags, 18.30 bis 21 Uhr, sechs Abende, 180 Franken. Die Lebensmittel sind inbegriffen.", "**Computer für Anfänger.** Sie möchten E-Mails schreiben und Fotos speichern? Wir üben langsam und in kleinen Gruppen. Mittwochs, 9.30 bis 11 Uhr. Bringen Sie wenn möglich Ihren eigenen Laptop mit.", "**Yoga am Mittag.** Eine Dreiviertelstunde Pause für den Kopf. Montags und donnerstags um 12.15 Uhr. Man muss sich nicht anmelden: einfach kommen und zwölf Franken mitbringen.", "Mit dem Quartierausweis sind alle Kurse zwanzig Prozent günstiger."],
    q: [
      { q: "Wer unterrichtet im Kochkurs?", o: ["Leute aus dem Quartier", "ein bekannter Koch", "eine Lehrerin für Anfänger"], why: "«Jede Woche zeigt uns **jemand aus dem Quartier** ein Gericht.»" },
      { q: "Was ist im Preis des Kochkurses dabei?", o: ["das Essen", "die Getränke am Mittag", "der Quartierausweis"], why: "«Die **Lebensmittel sind inbegriffen**.»" },
      { q: "Sie arbeiten bis 17 Uhr. Welcher Kurs passt?", o: ["Kochen", "Computer", "keiner"], why: "**Kochen** starts at 18.30; the computer course is in the morning, yoga at midday." },
      { q: "Für Yoga muss man sich anmelden.", o: ["Falsch", "Richtig"], why: "«**Man muss sich nicht anmelden**: einfach kommen.»" },
      { q: "Wer zahlt weniger?", o: ["wer einen Quartierausweis hat", "wer zwei Kurse macht", "wer den eigenen Laptop mitbringt"], why: "«**Mit dem Quartierausweis** sind alle Kurse zwanzig Prozent **günstiger**.»" },
    ],
    gloss: [["das Gericht", "dish"], ["inbegriffen", "included"], ["günstiger", "cheaper"]] },

  { id: "rd.m.bike", k: "read", lv: "B1", mock: true, sec: "s2.alswenn", kind: "Newspaper article", title: "Das Velo, das zurückkam",
    lines: ["Als Lukas Frei an einem Morgen im Oktober aus dem Haus trat, war sein Velo verschwunden. Er meldete den Diebstahl der Polizei, doch große Hoffnung machte man ihm dort nicht: Nur eines von zehn gestohlenen Velos taucht wieder auf.", "Vier Monate später klingelte es an seiner Tür. Draußen stand ein älterer Mann, den er nicht kannte, und neben ihm das Velo, frisch geputzt. Der Mann hatte es am Flohmarkt für achtzig Franken gekauft. Beim Putzen fand er unter dem Sattel einen Zettel mit Lukas' Namen und Adresse.", "«Er wollte nicht einmal das Geld zurück», erzählt Lukas. Er hat den Mann dann zum Essen eingeladen, und seither fahren die beiden manchmal am Sonntag zusammen aus. Den Zettel hat Lukas nicht entfernt. Er hat nur seine Telefonnummer dazugeschrieben."],
    q: [
      { q: "Was sagte die Polizei?", o: ["dass man das Velo wahrscheinlich nicht findet", "dass man den Dieb schon kennt", "dass Lukas vier Monate warten muss"], why: "«**Große Hoffnung machte man ihm dort nicht**»: only one in ten turns up again." },
      { q: "Wie kam der ältere Mann zu dem Velo?", o: ["Er hatte es gekauft.", "Er hatte es gestohlen.", "Er hatte es vor dem Haus gefunden."], why: "«Der Mann hatte es **am Flohmarkt … gekauft**.»" },
      { q: "Warum wusste er, wem es gehört?", o: ["Er fand eine Adresse am Velo.", "Er kannte Lukas schon.", "Er las es in der Zeitung."], why: "«unter dem Sattel **einen Zettel mit Lukas' Namen und Adresse**»" },
      { q: "Lukas musste achtzig Franken bezahlen.", o: ["Falsch", "Richtig"], why: "«Er wollte **nicht einmal das Geld zurück**.» Lukas invited him to a meal." },
      { q: "Was machen die beiden heute?", o: ["Sie fahren manchmal zusammen Velo.", "Sie verkaufen Velos am Flohmarkt.", "Sie haben keinen Kontakt mehr."], why: "«Seither **fahren die beiden manchmal am Sonntag zusammen aus**.»" },
    ],
    gloss: [["der Diebstahl", "theft"], ["auftauchen", "to turn up"], ["der Sattel", "saddle"], ["seither", "since then"]] },

  { id: "rd.m.office", k: "read", lv: "B1", mock: true, sec: "s2.cond", kind: "Letter from the Gemeinde", title: "Ihre Anmeldung in der Gemeinde",
    lines: ["Sehr geehrter Herr Navarro", "Willkommen in Wabern! Sie haben sich am 3. September bei uns angemeldet. Damit wir Ihr Dossier abschließen können, fehlen uns noch zwei Unterlagen: eine Kopie Ihres Mietvertrags und die Bestätigung Ihrer Krankenkasse.", "Bitte senden Sie uns diese bis zum 30. September per Post oder bringen Sie sie persönlich vorbei. Per E-Mail können wir sie aus Gründen des Datenschutzes leider nicht annehmen.", "Falls Sie noch keine Krankenkasse gewählt haben: In der Schweiz haben Sie dafür nach Ihrer Ankunft drei Monate Zeit. In diesem Fall genügt es, wenn Sie uns kurz informieren. Sie müssen dann nicht noch einmal kommen.", "Am 12. Oktober um 19 Uhr laden wir alle, die neu in der Gemeinde wohnen, zu einem Rundgang mit Apéro ein. Wir würden uns freuen, Sie dort kennenzulernen.", "Freundliche Grüße, Einwohnerdienste Wabern"],
    q: [
      { q: "Warum schreibt die Gemeinde?", o: ["Es fehlen noch Dokumente.", "Herr Navarro hat sich zu spät angemeldet.", "Der Mietvertrag ist falsch."], why: "«**fehlen uns noch zwei Unterlagen**»" },
      { q: "Wie darf er die Unterlagen schicken?", o: ["mit der Post", "per E-Mail", "auf beide Arten"], why: "By post or in person; «**per E-Mail** können wir sie … leider **nicht** annehmen»." },
      { q: "Er hat noch keine Krankenkasse. Was soll er tun?", o: ["es der Gemeinde kurz sagen", "sofort eine Kasse wählen", "sich noch einmal anmelden"], why: "He has three months: «In diesem Fall genügt es, **wenn Sie uns kurz informieren**.»" },
      { q: "Der Abend am 12. Oktober ist für alle Einwohner.", o: ["Falsch", "Richtig"], why: "For «alle, die **neu** in der Gemeinde wohnen»." },
      { q: "Was gibt es an diesem Abend?", o: ["einen Spaziergang und etwas zu trinken", "Informationen über Krankenkassen", "einen Termin im Büro"], why: "«zu **einem Rundgang mit Apéro**»" },
    ],
    gloss: [["die Unterlagen", "documents"], ["die Bestätigung", "confirmation"], ["der Datenschutz", "data protection"], ["der Rundgang", "tour on foot"]] },

  { id: "rd.m.garden", k: "read", lv: "B1", mock: true, sec: "s2.rel", kind: "Article in the local paper", title: "Ein Garten auf dem Parkhaus",
    lines: ["Wo früher auf dem obersten Deck Autos standen, wachsen heute Tomaten, Bohnen und Kräuter. Vor zwei Jahren hat eine Gruppe von Nachbarn die Stadt gefragt, ob sie das Dach des Parkhauses benutzen dürfte, das fast immer leer war. Nach langem Hin und Her bekam sie die Erlaubnis, zuerst nur für einen Sommer.", "Inzwischen gärtnern dort über sechzig Personen. Manche haben noch nie eine Pflanze gehabt, andere kommen vom Land und vermissen die Arbeit mit der Erde. «Am Anfang ging es uns ums Gemüse», sagt die Gründerin Selma Yildiz. «Jetzt sind die Gespräche wichtiger.»", "Nicht alle sind begeistert: Ein paar Geschäfte befürchten, dass bald Parkplätze fehlen. Die Stadt will deshalb im Herbst entscheiden, wie es weitergeht. Selma Yildiz bleibt ruhig. Sie hat schon Apfelbäume bestellt, die erst in drei Jahren Früchte tragen."],
    q: [
      { q: "Warum wählten die Nachbarn dieses Dach?", o: ["Es wurde kaum gebraucht.", "Die Stadt hatte es angeboten.", "Dort wuchsen schon Pflanzen."], why: "The roof «das **fast immer leer** war»; they had to ask the city for it." },
      { q: "Wie war es, die Erlaubnis zu bekommen?", o: ["Es dauerte lange.", "Es ging sofort.", "Es war sehr teuer."], why: "«**Nach langem Hin und Her** bekam sie die Erlaubnis.»" },
      { q: "Was ist für Selma heute am wichtigsten?", o: ["dass man miteinander redet", "dass es genug Gemüse gibt", "dass viele vom Land kommen"], why: "«Jetzt sind **die Gespräche** wichtiger.»" },
      { q: "Wovor haben einige Geschäfte Angst?", o: ["dass es zu wenig Parkplätze gibt", "dass der Garten zu laut ist", "dass niemand mehr Gemüse kauft"], why: "«Ein paar Geschäfte befürchten, dass bald **Parkplätze fehlen**.»" },
      { q: "Selma glaubt, dass der Garten bleibt.", o: ["Richtig", "Falsch"], why: "She has ordered apple trees «die **erst in drei Jahren** Früchte tragen»." },
    ],
    gloss: [["das Parkhaus", "multi-storey car park"], ["die Erlaubnis", "permission"], ["befürchten", "to fear"], ["begeistert", "enthusiastic"]] },
]);
