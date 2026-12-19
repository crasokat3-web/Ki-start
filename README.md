# Calvyn

## Aktueller Stand · 20.12.2026
- Markenwechsel: Calvyn mit dem freigegebenen Logo (Petrol/Gold) und dem Slogan „Wissen was dich weiter bringt“. Name, Seitentitel, Navigation, Fußzeilen, Projekttexte und vorbereitete Serveroberfläche sind angepasst; Deutsch und Englisch verwenden dasselbe Markenlogo.
- Prüfung des Markenwechsels: lokale Link-, Inhalts-, Sprach- und Interaktionsprüfungen bestanden; Sprachseiten reproduzierbar erzeugt. Browser- und PHP-Checks laufen in GitHub CI, da lokal die Chromium-Binärdatei und PHP fehlen. GitHub-Pages-Einstellungen am 20.12.2026 geprüft: deaktiviert, Quellbranch `None`.
- Technische Kennungen (`KI_START_*`), bestehende Exportdateinamen und Repository-/Hostingpfade bleiben aus Kompatibilitätsgründen erhalten. Das Logo ist auch vor dem Login im späteren Serverpaket verfügbar. Keine Veröffentlichung: GitHub Pages bleibt deaktiviert.
- Aktuelle Freigabe: Öffentliche Website auf Nutzerauftrag wieder deaktiviert. GitHub Pages: Quellbranch None; öffentlicher Aufruf liefert 404. Erst nach erneutem ausdrücklichem Auftrag wieder veröffentlichen. Das Repository bleibt gemäß bestehender Entscheidung öffentlich.
- Lernpfad, fünf Wissenstests mit 15 Fragen und das vollständige Abschlussprojekt sind auf Deutsch und Englisch verfügbar.
- Neu abgeschlossen: englisches Projektarbeitsblatt, Lösungshinweise, lokale Rückmeldungen, Selbsteinschätzung sowie Kopieren und UTF-8-Download. Der englische Projektlink lädt einen englischen Auftrag in die noch deutschsprachige Spielwiese; dieser Sprachstand wird am Link erklärt.
- Neu: vollständige englische Spielwiese mit 80 übersetzten Vorlagen, 25 Übungsaufträgen samt Kriterien, englischem lokalem Prompt-Check, Ergebnisvergleich und Statusmeldungen. Beide Sprachen verwenden dieselbe Interaktionslogik.
- Nächster offener Schritt: die eigenständigen Bibliotheksseiten übersetzen; danach die noch deutschen übrigen Seiten prüfen. Die Vorlagen selbst sind in der Spielwiese bereits zweisprachig.
- Abgeschlossen: alle fünf Lernbereiche vollständig auf Englisch mit 30 Kapiteln, 25 Übungen und Lösungshinweisen, fünf Erklärgrafiken und englischen Alt-/ARIA-Texten. Lernübersichten, alle Wissenstest-Kapitelverweise und sämtliche Spielwiesen-Rückverweise erhalten Englisch.
- Neu: englische Übungenübersicht mit zehn vertiefenden Aufgabenverweisen, Prompt-Vergleich und dreiteiligem Selbstcheck. Kapitel und Lösungshinweise bleiben als Deutsch gekennzeichnet.
- Neue und geänderte Inhalte weiter gleichzeitig in beiden Sprachen pflegen. Echter Login und echte KI-Antworten bleiben für die spätere Serverbereitstellung vorgesehen.

Mehrseitige Lernplattform für KI-Einsteiger. Frühere Vermerke über die deaktivierte Live-Seite weiter unten dokumentieren den damaligen Stand; maßgeblich ist die aktuelle Veröffentlichungsfreigabe oben.

## Seiten
- index.html: kompakte Hauptseite mit „Jetzt registrieren“
- registrieren.html / registrieren-en.html: Registrierungsformular-Vorschau und Verbindung zum Login
- lernpfad.html: kompakte Übersicht der Lernbereiche
- einstieg.html / einstieg-en.html: ausführlicher Einstieg mit sechs Kapiteln und fünf Übungen auf Deutsch und Englisch
- ki-grundlagen.html: Grundlagen und Grenzen
- ki-tools.html: Werkzeugarten und Auswahlkriterien
- ki-alltag.html: praktische Alltagsbeispiele
- ki-chancen.html: eigene Ideen und kleine Projekttests
- bibliothek.html: Suche, Kategorien und Blättern durch 80 Prompt-Vorlagen
- vorlagen.html: vollständige Vorlagenliste ohne JavaScript
- uebungen.html: Prompt-Vergleich und kurzer Einstiegscheck
- wissenstests.html: fünf thematische Selbsttests mit 15 Fragen und Kapitelverweisen
- abschlussprojekt.html: fiktiver Vereins-Infotag mit Arbeitsblatt und Lösungshinweisen
- spielwiese.html: alle Vorlagen auswählbar, lokaler Check, vorbereitete echte KI
- ueber-uns.html: Projekt, Ausblick und FAQ
- impressum.html / datenschutz.html: rechtliche Entwürfe

## Gemeinsame Dateien
assets/site.css enthält das Design; assets/templates.js den Vorlagenkatalog;
assets/app.js die lokale Interaktion. Jede Inhaltsseite hat die gleiche Hauptnavigation.
Alte Startseiten-Anker wie #spielwiese leiten auf die passende Seite um.

## KI-Anbindung
Noch nicht aktiv: geschützter Server und API-Zugang fehlen.
Siehe [KI-ANBINDUNG.md](KI-ANBINDUNG.md). API-Schlüssel niemals im Repository speichern.

## Prüfung und Veröffentlichung
GitHub Actions prüft JavaScript-Syntax, Seitenlinks, Vorlagen und Kernfunktionen
sowie PHP-Syntax. GitHub Pages ist wieder deaktiviert (Quellbranch None). Keine erneute Veröffentlichung ohne ausdrücklichen Nutzerauftrag; Quellcode und Prüfungen bleiben verfügbar.
Die PHP-Syntaxprüfung ist kein Ersatz für einen Integrationstest auf dem echten Host.

Lokale Prüfung mit Node.js: `node scripts/verify.mjs`

## Lerninhalte
Die fünf Lernbereiche enthalten insgesamt 30 Kapitel und 25 Übungen mit separat
aufklappbaren Lösungshinweisen. Jeder Arbeitsauftrag lässt sich über eine feste
Übungskennung in der Spielwiese öffnen; eigene Eingaben werden dafür nicht in
URLs oder Browser-Speichern abgelegt. Kapitel und Lösungen funktionieren auch
ohne JavaScript. assets/lesson-reader.js öffnet verlinkte Kapitel und
assets/lesson-prompts.js enthält die redaktionellen Arbeitsaufträge.


Die Übungenübersicht verlinkt fünf zusätzliche Praxisaufgaben: Rückfragen,
Textbelege, Werkzeugvergleich, offene Angaben und einen kleinen Projekttest.


## Entwicklungsstand 18.12.2026
- Bestätigt: 25 Kapitel und 20 Übungen auf fünf Lernseiten; 80 Prompt-Vorlagen.
- Ergänzt: aufgabenspezifischer Selbstcheck für alle 25 Lernübungen direkt in der Spielwiese. Die Kriterien entsprechen den vorhandenen Lösungshinweisen. Links führen zurück zur jeweiligen Aufgabe.
- Die Checkliste unterscheidet Selbstbeurteilung von automatischer KI-Bewertung. Offene Kriterien werden einzeln zur Nacharbeit angezeigt. Promptänderung, Vorlagenwechsel und Leeren setzen den Selbstcheck zurück, damit Häkchen nicht für eine andere Fassung gelten.
- Kein dauerhafter Browser-Speicher und keine zusätzliche Datenübertragung.
- Nächste Schritte: weitere aufeinander aufbauende Kapitel und Übungen; später geschützten Login und KI-Anbindung auf dem vorgesehenen Server integrieren und testen. Die Idee zur Auswertung von Nutzerfragen bleibt nur vorgemerkt (PROJEKTIDEEN.md).
- Prüfung: `node scripts/exercise-review-check.mjs` prüft alle Kriterien und Interaktionen. Der bestehende Gesamtcheck bleibt zusätzlich vorgesehen.

- Fortsetzung: fünf neue Kapitel und fünf Folgeübungen zu eigenständigen Folgeaufträgen, unabhängiger Rechenkontrolle, wiederholbarem Werkzeugtest, gezielten Listenänderungen und einem begrenzten Folgetest. Neuer Gesamtstand: 30 Kapitel und 25 Übungen.

## Nächster Entwicklungsschritt: Ergebnisse vergleichen
- In der Spielwiese lassen sich ein erster Entwurf und eine überarbeitete Fassung gegenüberstellen. Wort-/Zeichenzahlen, identische Texte und fehlende Eingaben werden lokal erkannt. Eine eigene Begründung verbindet die Gegenüberstellung mit den Übungskriterien; es gibt keine automatische Qualitätsnote.
- Änderungen an den Fassungen setzen den Übungs-Selbstcheck zurück. „Vergleich leeren“ entfernt beide Texte und die Begründung; „Eingabe und Ergebnis leeren“ leert zusätzlich den gesamten Vergleich.
- Die Texte bleiben ausschließlich bis zum Neuladen auf der Seite, ohne Speicher oder zusätzliche Übertragung. Die echte KI-Anbindung bleibt inaktiv.
- Prüfung: `node scripts/result-comparison-check.mjs`; der responsive Browsercheck prüft den Vergleich zusätzlich bei 320/768/1280 px.
- Anschließend offen: weitere thematische Wissenschecks und ein zusammenhängendes Abschlussprojekt; echter Login und KI-Anbindung auf dem späteren Server.

## Thematische Wissenstests und Abschlussprojekt
- Fünf Wissenstests mit je drei Fragen decken Einstieg, Grundlagen, Werkzeuge, Alltag und Projektideen ab. Die lokale Auswertung erklärt jede Antwort und verlinkt das passende Kapitel. Unvollständige Tests werden nicht gewertet; Änderungen machen alte Auswertungen ungültig. Es gibt keine Zertifizierung und keine dauerhafte Ergebnisspeicherung.
- Das Abschlussprojekt verbindet vollständigen Auftrag, Rückfragen, Aufgabenübersicht, vorläufige Einladung, Budgetrechnung, Überarbeitung und Testplanung. Ein Arbeitsblatt mit sechs Feldern und sechs Kriterien unterstützt die Durchführung auch ohne aktive KI.
- Der feste Projektlink übergibt ausschließlich eine Kennung an die Spielwiese. Eigene Eingaben bleiben auf der aktuellen Seite. Texte und Prüfhäkchen werden nicht gespeichert oder übertragen; Arbeitsstände lassen sich bewusst zusammenstellen und kopieren. Änderungen verwerfen veraltete Zusammenfassungen und setzen Selbsteinschätzungen zurück.
- Ohne JavaScript bleiben Fragen, Lösungshinweise, Projektauftrag und Arbeitsblatt lesbar und nutzbar; automatische Auswertung und Zusammenfassung benötigen JavaScript.
- Inhaltliche Basis bleibt: 30 Lernkapitel, 25 reguläre Übungen, zusätzlich 15 Testfragen und ein Abschlussprojekt. Navigation in Lernpfad, Plattform, Übungen und Lernseiten ergänzt.
- Prüfung: `node scripts/knowledge-project-check.mjs`; GitHub CI führt zusätzlich `node scripts/knowledge-project-browser.mjs` für Smartphone-/Desktopdarstellung und reale Interaktionen aus.
- Offen: spätere serverseitige Nutzerfortschritte und geschützter KI-Zugang; dafür keine Zugangsdaten, Konten oder Infrastruktur eingerichtet. GitHub Pages bleibt deaktiviert.

## Fortsetzung: Projektarbeitsstand sichern
- Nach „Arbeitsstand zusammenstellen“ kann das Abschlussprojekt als UTF-8-Textdatei heruntergeladen werden, einschließlich offener Felder und Selbsteinschätzung. Eigene Inhalte werden als reiner Text exportiert.
- Änderungen verwerfen die alte Zusammenfassung und verhindern einen veralteten Export. Falls Downloads gesperrt sind, bleibt das Kopieren als Alternative. Keine automatische Speicherung oder Übertragung.
- Prüfung: `node scripts/knowledge-project-check.mjs` prüft Dateiinhalt, Dateityp, Downloadfreigabe, Ressourcenfreigabe und Fehlerfall. GitHub Pages bleibt deaktiviert.

## Sprachauswahl Deutsch / Englisch
- Startseite und Plattformübersicht bieten eine verlinkte Sprachauswahl, auch ohne JavaScript. Die englischen Übersichten liegen unter `index-en.html` und `plattform-en.html`; Lernkapitel und weitere Seiten bleiben vorerst deutsch und sind entsprechend angekündigt.
- Englische Seiten mit `python3 scripts/build-language-pages.py` aus deutschen Quellen und `assets/page-translations.json` neu erzeugen. Das Hosting-Paket hält die englische Plattformübersicht weiterhin geschützt; nur die englische Startseite ist öffentlich.
- Prüfung: `node scripts/language-browser.mjs` prüft Umschalten, Sprachbeibehaltung zwischen Übersichtsseiten und Layout bei 320/768/1280 px ohne JavaScript. GitHub Pages bleibt deaktiviert.

## Merkliste und verbindliche Sprachvorgabe · 19.12.2026
- Offen: Alle übrigen Seiten, Lernkapitel, Prompt-Vorlagen, Übungen, Wissenstests, Lösungshinweise, Rückmeldungen und das Abschlussprojekt ins Englische übersetzen. Bestehende deutsche Inhalte beibehalten.
- Ab sofort bei jeder neuen oder geänderten nutzerseitigen Funktion, Seite und jedem Lerninhalt Deutsch und Englisch gleichzeitig erstellen und pflegen. Dies umfasst Navigation, Beschriftungen, Hilfen, Status-/Fehlermeldungen, zugängliche Texte und Downloads. Übersetzungen und Sprachwechsel gemeinsam prüfen, damit keine nachträgliche doppelte Arbeit entsteht.
- Vorhandene Übersetzungsstruktur wiederverwenden und sinnvoll erweitern; keine getrennte fachliche Entwicklung der Sprachfassungen. Der Übersetzungsrückstand ist vorgemerkt und mit dieser Notiz noch nicht umgesetzt.
- GitHub Pages und die Live-Seite bleiben deaktiviert, bis eine ausdrückliche Freigabe zur Veröffentlichung vorliegt.

## Verbindliche Seitenbegriffe des Projekts · 19.12.2026
- **Hauptseite**: `index.html` / `index-en.html`, „Verstehe KI. Entdecke deine Möglichkeiten.“ – die öffentliche Eingangsseite vor dem Login.
- **Startseite**: `plattform.html` / `plattform-en.html`, „Dein Wissen. Deine Lernplattform.“ – die Lernübersicht nach dem Login.
- Diese Begriffe bei künftigen Aufträgen des Nutzers entsprechend verwenden.
- Kopfzeile der Hauptseite: Login direkt links neben der kompakten Sprachauswahl; keine zusätzlichen Links „Startseite“ oder „Rechtliches“. Rechtliches bleibt in der Fußzeile.

## Weltkugel auf Hauptseite und Startseite · 19.12.2026
- Beschriftung, Bedienhinweise und Pause-/Zurücksetzen-Schalter entfernt, in beiden Sprachen. Größe bis 340 px statt 260 px, auf kleinen Bildschirmen an den verfügbaren Platz angepasst.
- Automatische Rotation um X-, Y- und Z-Achse; keine manuelle Bedienung. Die Betriebssystem-Einstellung für reduzierte Bewegung bleibt berücksichtigt. In verdeckten Tabs und außerhalb des sichtbaren Bereichs pausiert die Berechnung zur Ressourcenschonung.

## Weltkarten-Entwurf nur für die Hauptseite · 19.12.2026
- Öffentliche Hauptseite (`index.html` und `index-en.html`) mit eigenständigem Weltkarten-Hintergrund: blau-türkise Kontinente, Verbindungslinien und Lichtpunkte. Ersetzt dort die Weltkugel; Texte liegen auf einem dunklen Verlauf.
- Farben der Hauptseite auf Dunkelblau, Cyan und warmes Licht abgestimmt. Alle neuen Styles sind über `.main-map` begrenzt. Die Startseite nach Login und alle Unterseiten behalten ihren Stand, bis der Nutzer die Übernahme freigibt.
- WebP-Hintergrund (ca. 110 KB), keine externen Bildabrufe; Hosting-Paket berücksichtigt das öffentliche Motiv. Referenzfoto dient nur als Gestaltungsvorbild, die neue Grafik enthält keine Stockfoto-Wasserzeichen oder Bildschirmteile.

## Freigegebene Weltkarten-Gestaltung auf Login und Startseite · 19.12.2026
- Weiche Weltkarte und abgestimmte Blau-/Cyanfarben auch auf der Lernübersicht nach Login und der Login-Seite; Lime bleibt die Farbe der Login-/Anmeldebuttons. Beide Seiten mit Deutsch-/Englisch-Auswahl; englische Login-Seite neu ergänzt.
- Sprachwechsel und Links zwischen Hauptseite, Login und Lernübersicht erhalten die Sprache. Lernkapitel und Rechtstexte sind weiterhin deutsch und entsprechend angekündigt.
- Englische Server-Anmeldung erhält englische Formulartexte, Fehler und Weiterleitungen. Keine Änderung an Zugangsschutz, Berechtigungen oder Zugangsdaten. Die GitHub-Vorschau bleibt ausdrücklich eine Vorschau ohne aktive Anmeldung.

## Fixierte Weltkarte auf allen Seiten · 19.12.2026
- Alle deutschen und englischen Seiten verwenden dieselbe statische Weltkarte als viewport-fixierten Hintergrund. Inhalte scrollen darüber; die Karte bewegt sich nicht mit.
- Gemeinsame Datei `assets/fixed-world-map.css`, als letzte CSS-Datei geladen. Dunkle Verläufe und leicht durchscheinende Leseflächen halten Texte und Formulare lesbar; die Hintergrundebene nimmt keine Klicks entgegen.
- Frühere Weltkarten in einzelnen Kopfbereichen sind ausgeblendet. Das Hosting-Paket enthält die gemeinsame CSS-Datei im öffentlichen Asset-Bereich.
- Browserprüfung kontrolliert bei 320/1280 px auf jeder Seite, dass der Hintergrund beim tatsächlichen Scrollen fixiert bleibt.

- Ergänzung: Die Kopfleiste ist durchscheinend, damit dieselbe fixierte Karte bis zum oberen Bildschirmrand dahinter sichtbar bleibt. Kein separates Bild in der Kopfleiste.

## Neues Design in allen Lernbereichen · 19.12.2026
- Lernpfad, Bibliothek, Übungen und Spielwiese einschließlich Einstieg, vier Themenbereichen, Vorlagenliste, Wissenstests und Abschlussprojekt übernehmen die Blau-/Cyanfarben, Leseflächen und Eingabefelder des freigegebenen Weltkarten-Designs. Login-/Hauptbuttons bleiben Lime.
- `assets/course-map.css` ist sprachunabhängig; keine neuen Texte oder Funktionsänderungen. Die noch ausstehenden vollständigen englischen Lerninhalte bleiben auf der Übersetzungs-Merkliste.
- Öffentliche Vorschau erneut deaktiviert: GitHub Pages hat als Quellbranch „None“. Keine Veröffentlichung ohne neuen ausdrücklichen Auftrag; das Repository bleibt gemäß bestehender Entscheidung öffentlich.

## Zweisprachiger Lernpfad und Wissenstests
- Neue Seiten: `lernpfad-en.html` und `wissenstests-en.html`; Sprachauswahl funktioniert ohne JavaScript. Hauptseite, Login und Lernübersicht verlinken vorhandene englische Lernbereiche sprachrichtig.
- `assets/knowledge-translations.en.json` enthält die redaktionellen Übersetzungen. `python3 scripts/build-language-pages.py` erzeugt daraus die englischen Seiten und `assets/knowledge-data-en.js`. IDs, korrekte Antwortindizes und Kapitelziele werden aus der deutschen Quelle übernommen und auf gleiche Fragen-/Optionszahlen geprüft.
- Englische Auswertung, Hinweise bei unbeantworteten Fragen und Wiederholen/Zurücksetzen ergänzt. Keine Speicherung von Testantworten und keine zusätzliche Übertragung. Die verlinkten Originalkapitel bleiben als deutsch gekennzeichnet.
- Alle neuen englischen Lernseiten und die Fragedaten bleiben im Hosting-Paket zugangsgeschützt. Englische Login-Weiterleitungen bleiben erhalten.
- Prüfungen: `node scripts/knowledge-project-check.mjs` vergleicht alle Fragen/Antworten und statischen Lösungshinweise; `node scripts/language-browser.mjs` prüft DE/EN, Smartphone-Layouts, richtige/falsche/unvollständige Antworten und Zurücksetzen im Browser. `scripts/auth-check.py` prüft den Zugangsschutz der neuen Seiten und Daten.

## Zweisprachiges Abschlussprojekt · 19.12.2026
- `abschlussprojekt-en.html` entsteht aus der deutschen Quelle und dem gemeinsamen Übersetzungskatalog. Sprache bleibt zwischen Lernpfad, Tests, Projekt und Übersichten erhalten; die Sprachauswahl funktioniert ohne JavaScript.
- Beide Fassungen verwenden dieselbe Arbeitsblattlogik. Zusammenfassung, Dateiname und Statusmeldungen folgen der Seitensprache; Eingaben bleiben bis zum Neuladen im Arbeitsspeicher. Änderungen verwerfen Zusammenfassung und Prüfhäkchen.
- Englischsprachiger Projektauftrag wird nur über die feste Projektkennung und `sprache=en` ausgewählt. Eigene Arbeitsblatttexte werden nicht in URLs übernommen. Die Spielwiesenoberfläche und vertiefende Kapitel sind weiterhin deutsch und als solche angekündigt.
- Prüfung: bestehende Inhalts- und Interaktionstests sowie DE/EN-Browserprüfung mit 320/768/1280 px, Textdownload, Sprachwechsel, Zurücksetzen und Nutzung ohne JavaScript. Das spätere Hosting-Paket schützt die neue englische Projektseite weiterhin wie die deutsche.

## Englische Spielwiese · 19.12.2026
- `spielwiese-en.html`: vollständige englische Bedienung, Platzhalterhinweise, sieben thematische Prompt-Profile plus allgemeiner Rückfall, Ergebnisvergleich, Selbstchecks und vorbereitete KI-Status-/Fehlermeldungen.
- `assets/playground-content.en.json` enthält 80 übersetzte Vorlagen in zehn Kategorien und 25 Übungsaufträge mit ihren Kriterien. Der Sprachgenerator prüft die Kennungen und übernimmt die Originalquellen; erzeugte Daten bleiben im späteren Serverpaket geschützt. Ausführliche Kapitel, Bibliotheksseiten und Rechtstexte sind weiterhin deutsch und entsprechend angekündigt.
- Sprachwechsel übernimmt ausschließlich feste Vorlagen-, Übungs- und Projektkennungen. Eigene Eingaben, Vergleiche und Häkchen werden nicht übertragen oder gespeichert; vor einem Seitenwechsel weiterhin bewusst sichern. Der englische Projektlink öffnet direkt die englische Spielwiese.
- Deutsch bleibt erhalten. Statusmeldungen und Vergleichslogik werden gemeinsam gepflegt; englische Formulierungsanalyse nutzt englische Wortmuster. Kein automatischer Qualitätsnachweis und keine Faktenprüfung.
- Prüfungen: `scripts/playground-language-check.mjs` läuft mit dem Gesamtcheck; `scripts/playground-language-browser.mjs` mit dem Sprach-Browsercheck. Abgedeckt: Datenabgleich, alle 25 Übungsübernahmen, Kategorien, Prompt-Feedback, Zurücksetzen, Sprachwechsel, 320/768/1280 px und simulierte KI-Antworten/Fehler ohne echte Anfrage. GitHub Pages bleibt ausdrücklich öffentlich.

## Registrierung und Login vorbereiten · 19.12.2026
- Hauptbutton heißt „Jetzt registrieren“ / „Register now“ und führt zur neuen Registrierungsseite. Name, E-Mail, Passwort und Passwortbestätigung sind vorgesehen; Login und Registrierung sind gegenseitig verknüpft und behalten Deutsch/Englisch bei.
- GitHub Pages bleibt öffentliche Vorschau: Formulare sind deaktiviert und erfassen keine Kontodaten. Der Nutzer hat bestätigt, dass Hosting noch nicht verfügbar ist und Seiten sowie Serverfunktion vorbereitet werden sollen.
- Serverpaket: Registrierung ist standardmäßig deaktiviert. Mit `KI_START_REGISTRATION_ENABLED=1` werden CSRF-geschützte Kontoanlage, validierte Eingaben, Passwort-Hash, Begrenzung der Versuche und anschließender Login nutzbar. Neue Schemafelder erhalten Bestandskonten. Registrierung ersetzt keine Kaufberechtigung und bestätigt noch keinen E-Mail-Besitz.
- Auf dem PHP-Host schützen vorhandene Sitzungsprüfungen sämtliche Lernseiten und Lernassets. GitHub Pages führt diesen Servercode nicht aus. E-Mail-Bestätigung, Passwort-Wiederherstellung und tatsächliche Bereitstellung bleiben offen; Details in SERVER-LOGIN.md.
- Prüfung: bestehende Inhalts-/Browserprüfungen plus Registrierung → Login → geschützte Lernseiten → Logout, Ablehnung ungültiger/duplizierter Daten, Migration, Rate-Limits, CSRF und deaktivierter Standardzustand.

## Englische Übungenübersicht · 19.12.2026
- `uebungen-en.html` wird aus der deutschen Seite und dem gemeinsamen Übersetzungskatalog erzeugt. DE/EN-Umschaltung, Navigation und der Beispielprompt führen zu den passenden vorhandenen Sprachfassungen. Die zehn Aufgaben- und Kapitelverweise kennzeichnen ihre weiterhin deutschen Ziele.
- Der dreiteilige Selbstcheck nutzt dieselbe Logik in beiden Sprachen. Unvollständige Antworten erhalten keine Punktzahl. Änderungen verwerfen die alte Auswertung; Zurücksetzen leert Antworten und Ergebnis. Keine Speicherung und keine Übertragung.
- Ohne JavaScript bleiben Aufgaben und Fragen lesbar; ein Hinweis verweist auf die statischen Lösungen der Wissenstests. Das Hosting-Paket behandelt die neue Seite automatisch als geschützt.
- Lokal bestanden: Gesamtcheck, Übungs-Selbstchecks, Ergebnisvergleich und Wissenstests/Abschlussprojekt. Browserprüfungen für beide Quizsprachen, Sprachwechsel, Promptübergabe und 320/768/1280 px erweitert; hier nicht ausführbar, weil der installierte Chromium-Starter keine Browserdatei hat und der Browserdownload mit HTTP 403 scheitert. Diese Prüfungen laufen weiterhin in GitHub CI.
- GitHub Pages bleibt deaktiviert. Nächster Schritt: vollständige englische Lernkapitel, anschließend Bibliotheksseiten.

## Englische Einstiegskapitel · 19.12.2026
- `einstieg-en.html` enthält alle sechs Kapitel, fünf Übungen, redaktionellen Beispiele, Lösungshinweise, Lernziele, Zusammenfassungen und die vierteilige Erklärgrafik des Einstiegs. Alternativtext des Bildes sowie zugängliche Navigationsbeschriftungen sind englisch. Beide Fassungen zeigen nun korrekt fünf praktische Übungen an.
- `assets/lesson-translations.en.json` ergänzt den gemeinsamen Übersetzungskatalog. Der Sprachgenerator bricht für übersetzte Lernbereiche bei fehlenden Texten ab. Die deutschen Inhalte bleiben die strukturelle Quelle; Kapitel- und Übungskennungen sind identisch.
- Die fünf angezeigten englischen Arbeitsaufträge und Prüfkriterien stimmen exakt mit den entsprechenden Spielwiesendaten überein. Alle fünf Rückverweise aus der Spielwiese und die drei Kapitelverweise des Einstiegs-Wissenstests öffnen englische Kapitel. Noch deutsche Kapitel bleiben ausdrücklich gekennzeichnet. Die Live-Seite bleibt deaktiviert.
- Lokal bestanden: `node scripts/verify.mjs`, `python3 scripts/lesson-language-check.py`, Übungs-Selbstchecks, Ergebnisvergleich sowie Wissenstests/Abschlussprojekt. Der neue Sprachcheck prüft vollständige Textabdeckung, Alt-/ARIA-Texte, Struktur, identische Aufträge/Kriterien, reproduzierbare Generierung und geschützte Ablage im Hosting-Paket.
- Browserprüfungen erweitert: alle Einstiegskapitel und Lösungen ohne JavaScript bei 320/768/1280 px; aufgeklappte Kapitel bei Direktlinks; Übung → englische Spielwiese → englische Lösungshinweise; Wissenstest → englisches Kapitel. Die bestehende lokale Chromium-Einschränkung bleibt bestehen; Ausführung ist in GitHub CI vorgesehen.
- Als Nächstes offen: 24 Kapitel und ihre Übungen/Lösungshinweise in den vier weiteren Lernbereichen übersetzen, danach die Bibliotheksseiten. Insgesamt bleiben 30 Kapitel und 25 reguläre Übungen erhalten.

## Alle Lernkapitel zweisprachig · 19.12.2026
- Die vier weiteren Lernbereiche `ki-grundlagen-en.html`, `ki-tools-en.html`, `ki-alltag-en.html` und `ki-chancen-en.html` ergänzen die übersetzte Einführung. Damit sind alle 30 Kapitel, 25 Übungen mit Lösungshinweisen, Lernziele, Beispiele, fünf Erklärgrafiken und Zusammenfassungen auf Deutsch und Englisch vorhanden. Die vier deutschen Übungsüberschriften nennen nun ebenfalls korrekt fünf Übungen.
- Alle 25 angezeigten englischen Arbeitsaufträge und Prüfkriterien stimmen exakt mit den entsprechenden Spielwiesendaten überein. Sämtliche Rückverweise und alle 15 Wissenstest-Kapitelverweise führen in englische Kapitel. Sprachwechsel und Querverweise verbinden die fünf Lernbereiche ohne JavaScript; verlinkte Kapitel und Übungen klappen mit JavaScript automatisch auf.
- Der Generator verlangt vollständige redaktionelle Textübersetzungen. `scripts/lesson-language-check.py` prüft alle fünf Bereiche auf Textabdeckung, Alt-/ARIA-Texte, Struktur, übereinstimmende Aufgaben und Kriterien, Sprachverknüpfungen, reproduzierbare Erzeugung und geschützte Ablage im Hosting-Paket.
- Lokale Inhalts-, Interaktions- und Paketprüfungen bestanden. Browserprüfungen umfassen jetzt sämtliche deutschen und englischen Lernseiten bei 320/768/1280 px sowie alle 25 Rückwege aus der Spielwiese. Der beim letzten GitHub-Lauf gefundene unzutreffende Erwartungstext im Vorlagen-Browsertest ist korrigiert; exakte Vorlagenübergabe und englische Seitensprache werden geprüft.
- Bibliotheksseiten und Rechtstexte sind weiterhin deutsch und entsprechend gekennzeichnet. Die Lernkapitel-Übersetzung ist abgeschlossen. Keine Freigabe zur Veröffentlichung: GitHub Pages bleibt deaktiviert.
