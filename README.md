# KI START

Mehrseitige Lernplattform für KI-Einsteiger. GitHub Pages ist seit 18.12.2026 deaktiviert (Quellbranch: None).

## Seiten
- index.html: kompakte Startseite
- lernpfad.html: kompakte Übersicht der Lernbereiche
- einstieg.html: ausführlicher Einstieg mit sechs Kapiteln und fünf Übungen
- ki-grundlagen.html: Grundlagen und Grenzen
- ki-tools.html: Werkzeugarten und Auswahlkriterien
- ki-alltag.html: praktische Alltagsbeispiele
- ki-chancen.html: eigene Ideen und kleine Projekttests
- bibliothek.html: Suche, Kategorien und Blättern durch 80 Prompt-Vorlagen
- vorlagen.html: vollständige Vorlagenliste ohne JavaScript
- uebungen.html: Prompt-Vergleich und Wissenstest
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
sowie PHP-Syntax. Automatische Neuveröffentlichung ist deaktiviert; GitHub Pages nicht ohne ausdrücklichen Auftrag wieder aktivieren.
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
