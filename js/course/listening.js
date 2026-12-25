// 🎧 Texts to listen to (course-read.js): voicemails, announcements, a talk, a
// radio piece — the text stays hidden until the questions are answered.
cxTexts([
  { id: "ls.doctor", k: "listen", lv: "A1", sec: "s0.recap", kind: "Voicemail", title: "Ihr Termin beim Zahnarzt",
    lines: ["Guten Tag, hier ist die Zahnarztpraxis Vogt.", "Sie haben morgen um zehn Uhr einen Termin bei uns.", "Leider ist Frau Doktor Vogt morgen krank.", "Können Sie am Freitag um halb drei kommen?", "Bitte rufen Sie uns heute an. Unsere Nummer ist null drei eins, vier vier zwei, sechzehn, siebzig.", "Vielen Dank und auf Wiederhören."],
    q: [
      { q: "Was ist das Problem?", o: ["Die Ärztin ist krank.", "Der Termin war heute.", "Die Praxis hat keine Nummer."], why: "«Leider ist Frau Doktor Vogt morgen **krank**.»" },
      { q: "Wann ist der neue Termin?", o: ["am Freitag um 14.30 Uhr", "am Freitag um 15.30 Uhr", "morgen um 10 Uhr"], why: "**Halb drei** = 14.30: half of the third hour." },
      { q: "Was soll man heute machen?", o: ["anrufen", "vorbeikommen", "eine E-Mail schreiben"], why: "«Bitte **rufen** Sie uns heute **an**.»" },
      { q: "Wie endet die Telefonnummer?", o: ["16 70", "60 17", "16 17"], why: "«**sechzehn, siebzig**»: -zehn is a teen, -zig a ten." },
    ],
    gloss: [["die Praxis", "surgery, practice"], ["auf Wiederhören", "goodbye (on the phone)"]] },

  { id: "ls.shop", k: "listen", lv: "A1", sec: "s1.resp", kind: "Announcement in a shop", title: "Im Supermarkt",
    lines: ["Liebe Kundinnen und Kunden, willkommen bei uns im Markt.", "Heute kosten die Äpfel aus der Region nur zwei Franken achtzig pro Kilo.", "Am Käsestand im Erdgeschoss können Sie unseren neuen Bergkäse probieren.", "Und noch eine Information: Heute schließen wir schon um siebzehn Uhr.", "Morgen sind wir wieder ab acht Uhr für Sie da. Wir wünschen Ihnen einen schönen Tag."],
    q: [
      { q: "Was ist heute günstig?", o: ["die Äpfel", "der Käse", "das Brot"], why: "«Heute kosten **die Äpfel** … nur zwei Franken achtzig.»" },
      { q: "Was kann man probieren?", o: ["Käse", "Äpfel", "Wein"], why: "«… können Sie unseren neuen **Bergkäse** probieren.»" },
      { q: "Wann schließt der Markt heute?", o: ["um 17 Uhr", "um 18 Uhr", "um 8 Uhr"], why: "«Heute schließen wir schon um **siebzehn** Uhr.» At eight they open tomorrow." },
      { q: "Morgen öffnet der Markt um acht Uhr.", o: ["Richtig", "Falsch"], why: "«Morgen sind wir **wieder ab acht Uhr** für Sie da.»" },
    ],
    gloss: [["der Stand", "stall"], ["das Erdgeschoss", "ground floor"], ["probieren", "to try, taste"]] },

  { id: "ls.lost", k: "listen", lv: "A2", sec: "s1.dat", kind: "Conversation at a counter", title: "Im Fundbüro",
    lines: [["Herr Sutter", "Guten Tag, was kann ich für Sie tun?"], ["Lena", "Guten Tag. Ich habe gestern im Bus meinen Rucksack vergessen."], ["Herr Sutter", "Das tut mir leid. Mit welcher Linie sind Sie gefahren?"], ["Lena", "Mit der Neun, so gegen sechs Uhr am Abend. Er ist blau und ziemlich klein."], ["Herr Sutter", "Und was war drin?"], ["Lena", "Eine Jacke, ein Buch und leider auch mein Hausschlüssel. Das Portemonnaie hatte ich zum Glück in der Hosentasche."], ["Herr Sutter", "Einen Moment. Hier ist ein blauer Rucksack, aber der ist aus der Linie zwölf und fast leer. Ihrer ist noch nicht da."], ["Lena", "Schade. Soll ich morgen noch einmal kommen?"], ["Herr Sutter", "Das müssen Sie nicht. Geben Sie mir Ihre Nummer, dann rufe ich Sie an."]],
    q: [
      { q: "Wo hat Lena ihren Rucksack vergessen?", o: ["im Bus", "im Zug", "im Fundbüro"], why: "«Ich habe gestern **im Bus** meinen Rucksack vergessen.»" },
      { q: "Was war nicht im Rucksack?", o: ["das Portemonnaie", "der Schlüssel", "die Jacke"], why: "«**Das Portemonnaie** hatte ich zum Glück **in der Hosentasche**.»" },
      { q: "Herr Sutter hat Lenas Rucksack gefunden.", o: ["Falsch", "Richtig"], why: "The blue one there is from line twelve: «**Ihrer ist noch nicht da**.»" },
      { q: "Was macht Herr Sutter?", o: ["Er ruft Lena an.", "Er schickt den Rucksack.", "Er fragt den Busfahrer."], why: "«Geben Sie mir Ihre Nummer, dann **rufe ich Sie an**.»" },
    ],
    gloss: [["das Fundbüro", "lost property office"], ["die Hosentasche", "trouser pocket"], ["zum Glück", "luckily"]] },

  { id: "ls.weather", k: "listen", lv: "A2", sec: "s1.twoway", kind: "Weather report", title: "Das Wetter für morgen",
    lines: ["Und nun das Wetter für morgen, Mittwoch.", "Am Morgen liegt in den Tälern noch Nebel, und es ist mit vier Grad recht kühl.", "Gegen Mittag kommt überall die Sonne, und die Temperaturen steigen auf vierzehn Grad.", "In den Bergen weht am Nachmittag ein starker Wind. Nehmen Sie für eine Wanderung also eine warme Jacke mit.", "In der Nacht auf Donnerstag beginnt es im Westen zu regnen, und oberhalb von tausend Metern fällt Schnee.", "Am Wochenende wird es dann wieder trocken, aber es bleibt kalt."],
    q: [
      { q: "Wie ist das Wetter am Mittwochmorgen?", o: ["neblig und kühl", "sonnig und warm", "nass und windig"], why: "«Am Morgen liegt in den Tälern noch **Nebel**, und es ist … recht **kühl**.»" },
      { q: "Wie warm wird es am Mittwoch?", o: ["14 Grad", "4 Grad", "40 Grad"], why: "«…steigen auf **vierzehn** Grad.» Four is the morning." },
      { q: "Was soll man in die Berge mitnehmen?", o: ["eine Jacke", "einen Regenschirm", "Schneeschuhe"], why: "Strong wind: «Nehmen Sie … **eine warme Jacke** mit.»" },
      { q: "Wann beginnt der Regen?", o: ["in der Nacht", "am Mittag", "am Wochenende"], why: "«**In der Nacht** auf Donnerstag beginnt es im Westen zu regnen.»" },
      { q: "Am Wochenende ist es trocken und kalt.", o: ["Richtig", "Falsch"], why: "«Am Wochenende wird es dann wieder **trocken**, aber es bleibt **kalt**.»" },
    ],
    gloss: [["der Nebel", "fog"], ["das Tal", "valley"], ["wehen", "to blow"], ["oberhalb von", "above"]] },

  { id: "ls.museum", k: "listen", lv: "A2", sec: "s3.way", kind: "Recorded information line", title: "Das Museum am Telefon",
    lines: ["Guten Tag. Sie haben das Museum für Kommunikation gewählt.", "Unsere Öffnungszeiten: Dienstag bis Sonntag von zehn bis siebzehn Uhr. Montags bleibt das Museum geschlossen.", "Der Eintritt kostet achtzehn Franken, für Studierende zwölf. Kinder unter sechs Jahren gehen gratis hinein.", "Vom Bahnhof kommen Sie mit dem Tram Nummer sechs zu uns. Steigen Sie an der Haltestelle Helvetiaplatz aus und gehen Sie über die Straße.", "Parkplätze haben wir leider keine.", "Möchten Sie eine Führung für eine Gruppe reservieren? Dann drücken Sie jetzt die Eins."],
    q: [
      { q: "Wann kann man das Museum nicht besuchen?", o: ["am Montag", "am Dienstag", "am Sonntag"], why: "«**Montags** bleibt das Museum geschlossen.»" },
      { q: "Was zahlt eine Studentin?", o: ["12 Franken", "18 Franken", "nichts"], why: "«… achtzehn Franken, **für Studierende zwölf**.»" },
      { q: "Wie kommt man am besten hin?", o: ["mit dem Tram", "mit dem Auto", "mit dem Zug"], why: "«… **mit dem Tram** Nummer sechs.» There are no parking spaces." },
      { q: "Warum soll man die Eins drücken?", o: ["um eine Führung zu reservieren", "um ein Billett zu kaufen", "um mit jemandem Englisch zu sprechen"], why: "«Möchten Sie **eine Führung** … reservieren? Dann drücken Sie jetzt die Eins.»" },
    ],
    gloss: [["der Eintritt", "admission"], ["die Haltestelle", "stop"], ["die Führung", "guided tour"], ["drücken", "to press"]] },

  { id: "ls.job", k: "listen", lv: "A2", sec: "s1.modal", kind: "Voicemail from a colleague", title: "Kannst du für mich arbeiten?",
    lines: ["Hoi Marco, hier ist Beat.", "Du, ich habe ein Problem. Meine Tochter hat Fieber und darf morgen nicht in die Schule.", "Meine Frau ist diese Woche in Genf, darum muss ich zu Hause bleiben.", "Könntest du morgen meine Schicht übernehmen? Sie fängt um sechs Uhr an und dauert bis zwei.", "Dafür arbeite ich am Samstag für dich. Dann hast du das ganze Wochenende frei.", "Der Chef weiß schon Bescheid, er ist einverstanden.", "Schreib mir bitte noch heute Abend, ob es geht. Danke dir!"],
    q: [
      { q: "Warum kann Beat morgen nicht arbeiten?", o: ["Seine Tochter ist krank.", "Er ist selbst krank.", "Er fährt nach Genf."], why: "«Meine **Tochter hat Fieber**.» His wife is in Geneva." },
      { q: "Wann beginnt die Schicht?", o: ["um sechs Uhr", "um zwei Uhr", "um acht Uhr"], why: "«Sie fängt **um sechs Uhr** an und dauert bis zwei.»" },
      { q: "Was bietet Beat an?", o: ["am Samstag zu arbeiten", "Marco Geld zu geben", "mit dem Chef zu sprechen"], why: "«Dafür **arbeite ich am Samstag für dich**.» He has already told the boss." },
      { q: "Was soll Marco heute noch machen?", o: ["Beat antworten", "den Chef anrufen", "früh ins Bett gehen"], why: "«**Schreib mir** bitte noch heute Abend, ob es geht.»" },
    ],
    gloss: [["die Schicht", "shift"], ["übernehmen", "to take over"], ["Bescheid wissen", "to know about it"], ["einverstanden", "in agreement"]] },

  { id: "ls.neigh", k: "listen", lv: "A2", sec: "s1.recap", kind: "Conversation on the stairs", title: "Die neue Nachbarin",
    lines: [["Paul", "Guten Abend! Sind Sie die neue Nachbarin aus dem zweiten Stock?"], ["Ines", "Ja, genau. Ich heiße Ines Costa. Wir sind letzte Woche eingezogen, mein Mann, ich und unser Hund."], ["Paul", "Freut mich, ich bin Paul. Ich wohne schon seit zwanzig Jahren hier. Gefällt es Ihnen?"], ["Ines", "Sehr! Die Wohnung ist heller als unsere alte. Nur eine Sache verstehe ich nicht: Wohin kommt das Altpapier?"], ["Paul", "Das stellt man am ersten Montag im Monat vor das Haus. Aber bitte erst am Morgen, sonst gibt es Ärger mit Frau Wyss."], ["Ines", "Gut, dass Sie das sagen. Übrigens, am Samstag machen wir ein kleines Fest. Haben Sie Lust zu kommen?"], ["Paul", "Am Samstag bin ich leider bei meiner Schwester. Aber kommen Sie doch am Sonntag zum Kaffee zu mir!"], ["Ines", "Sehr gern. Ich bringe einen Kuchen mit."]],
    q: [
      { q: "Was gefällt Ines an der Wohnung?", o: ["Sie hat mehr Licht.", "Sie ist größer.", "Sie ist billiger."], why: "«Die Wohnung ist **heller** als unsere alte.»" },
      { q: "Wann stellt man das Altpapier hinaus?", o: ["am Montagmorgen", "am Sonntagabend", "jeden Samstag"], why: "«am ersten **Montag** im Monat … Aber bitte **erst am Morgen**»" },
      { q: "Paul kommt am Samstag zum Fest.", o: ["Falsch", "Richtig"], why: "«Am Samstag bin ich leider **bei meiner Schwester**.»" },
      { q: "Was machen sie am Sonntag?", o: ["Sie trinken zusammen Kaffee.", "Sie gehen mit dem Hund spazieren.", "Sie backen einen Kuchen."], why: "«Kommen Sie doch am Sonntag **zum Kaffee** zu mir!» The cake comes ready-made with Ines." },
    ],
    gloss: [["einziehen", "to move in"], ["das Altpapier", "waste paper"], ["der Ärger", "trouble"]] },

  { id: "ls.radio", k: "listen", lv: "B1", sec: "s2.cond", kind: "Radio interview", title: "Ein Jahr ohne Auto",
    lines: [["Moderatorin", "Heute zu Gast ist Familie Roth, das heißt: Andrea Roth. Frau Roth, Sie haben vor einem Jahr Ihr Auto verkauft. Warum?"], ["Andrea", "Ehrlich gesagt, nicht wegen der Umwelt. Das Auto war kaputt, und die Reparatur hätte viertausend Franken gekostet. Da haben wir gesagt: Wir probieren es einmal ohne."], ["Moderatorin", "Und mit zwei kleinen Kindern, wie geht das?"], ["Andrea", "Im Alltag ist es einfacher, als ich dachte. Wir haben ein großes Velo gekauft, mit dem wir einkaufen und die Kinder in die Kita bringen. Schwierig wird es, wenn wir meine Eltern besuchen. Sie wohnen in einem Dorf, wo nur alle zwei Stunden ein Bus fährt."], ["Moderatorin", "Was machen Sie dann?"], ["Andrea", "Manchmal mieten wir ein Auto. Das kommt uns immer noch viel billiger, als eines zu besitzen."], ["Moderatorin", "Werden Sie also nie wieder eines kaufen?"], ["Andrea", "Nie sage ich nicht. Wenn wir aufs Land ziehen würden, bräuchten wir wohl eines. Aber im Moment fehlt mir nichts, außer vielleicht das Singen im Auto."]],
    q: [
      { q: "Warum hat die Familie das Auto verkauft?", o: ["Die Reparatur war zu teuer.", "Sie wollte die Umwelt schützen.", "Sie ist in die Stadt gezogen."], why: "«**Nicht wegen der Umwelt** … die Reparatur hätte **viertausend Franken** gekostet.»" },
      { q: "Wie bringt Andrea die Kinder in die Kita?", o: ["mit dem Velo", "mit dem Bus", "zu Fuß"], why: "«ein **großes Velo** …, mit dem wir einkaufen und die Kinder in die Kita bringen»" },
      { q: "Wann ist es ohne Auto schwierig?", o: ["wenn sie zu den Großeltern fahren", "wenn sie einkaufen müssen", "wenn es regnet"], why: "«Schwierig wird es, wenn wir **meine Eltern** besuchen»: a bus only every two hours." },
      { q: "Ein Auto zu mieten ist teurer als ein eigenes.", o: ["Falsch", "Richtig"], why: "«Das kommt uns immer noch **viel billiger**, als eines zu besitzen.»" },
      { q: "Was sagt sie über die Zukunft?", o: ["Auf dem Land würde sie wieder ein Auto kaufen.", "Sie kauft bestimmt nie wieder ein Auto.", "Sie möchte bald aufs Land ziehen."], why: "«**Wenn wir aufs Land ziehen würden, bräuchten wir** wohl eines.» It's only an if." },
    ],
    gloss: [["die Umwelt", "environment"], ["die Kita", "nursery"], ["mieten", "to rent"], ["außer", "except"]] },

  { id: "ls.podcast", k: "listen", lv: "B1", sec: "s3.opinion", kind: "Podcast", title: "Warum wir Dinge aufschieben",
    lines: ["Kennen Sie das? Sie sollten die Steuererklärung ausfüllen, und plötzlich finden Sie es ganz wichtig, die Fenster zu putzen.", "Viele denken, das sei Faulheit. Aber wer faul ist, tut gar nichts. Wer etwas aufschiebt, ist oft sehr fleißig, nur eben am falschen Ort.", "Fachleute sagen: Es geht nicht um die Zeit, sondern um das Gefühl. Wir schieben auf, was uns Angst macht oder was uns langweilt.", "Was hilft? Erstens: klein anfangen. Nehmen Sie sich nicht die ganze Arbeit vor, sondern nur zehn Minuten. Meistens macht man dann weiter.", "Zweitens: Sagen Sie jemandem, was Sie vorhaben. Es ist nämlich viel schwieriger, eine Freundin zu enttäuschen als sich selbst.", "Und drittens: Seien Sie nicht zu streng mit sich. Wer sich ständig Vorwürfe macht, schiebt nur noch mehr auf.", "So, und jetzt schalten Sie mich aus. Sie wissen schon, warum."],
    q: [
      { q: "Was ist der Unterschied zwischen Faulheit und Aufschieben?", o: ["Wer aufschiebt, macht oft etwas anderes.", "Wer faul ist, arbeitet langsamer.", "Es gibt keinen Unterschied."], why: "«Wer etwas aufschiebt, ist oft sehr **fleißig**, nur eben **am falschen Ort**.»" },
      { q: "Was ist laut Fachleuten der Grund?", o: ["ein unangenehmes Gefühl", "zu wenig Zeit", "zu viel Arbeit"], why: "«Es geht **nicht um die Zeit, sondern um das Gefühl**»: fear or boredom." },
      { q: "Was soll man zuerst tun?", o: ["nur kurz mit der Arbeit beginnen", "die ganze Arbeit planen", "zehn Minuten Pause machen"], why: "«**klein anfangen** … nur zehn Minuten»" },
      { q: "Warum soll man mit jemandem darüber sprechen?", o: ["Man will andere nicht enttäuschen.", "Freunde helfen bei der Arbeit.", "Andere geben gute Ratschläge."], why: "«viel schwieriger, **eine Freundin zu enttäuschen** als sich selbst»" },
      { q: "Man sollte streng mit sich sein.", o: ["Falsch", "Richtig"], why: "«Seien Sie **nicht zu streng** mit sich.»" },
    ],
    gloss: [["aufschieben", "to put off"], ["die Steuererklärung", "tax return"], ["fleißig", "hard-working"], ["enttäuschen", "to disappoint"], ["der Vorwurf", "reproach"]] },
]);
