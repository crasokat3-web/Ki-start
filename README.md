# KI START

Mehrseitige Lernplattform für KI-Einsteiger, veröffentlicht über GitHub Pages.

## Seiten
- index.html: kompakte Startseite
- lernpfad.html: kompakte Übersicht der Lernbereiche
- einstieg.html: ausführlicher Einstieg mit fünf Kapiteln und vier Übungen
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
sowie PHP-Syntax. Bei einem Push auf main wird GitHub Pages neu veröffentlicht.
Die PHP-Syntaxprüfung ist kein Ersatz für einen Integrationstest auf dem echten Host.

Lokale Prüfung mit Node.js: `node scripts/verify.mjs`

## Lerninhalte
Die fünf Lernbereiche enthalten insgesamt 25 Kapitel und 20 Übungen mit separat
aufklappbaren Lösungshinweisen. Jeder Arbeitsauftrag lässt sich über eine feste
Übungskennung in der Spielwiese öffnen; eigene Eingaben werden dafür nicht in
URLs oder Browser-Speichern abgelegt. Kapitel und Lösungen funktionieren auch
ohne JavaScript. assets/lesson-reader.js öffnet verlinkte Kapitel und
assets/lesson-prompts.js enthält die redaktionellen Arbeitsaufträge.


Die Übungenübersicht verlinkt fünf zusätzliche Praxisaufgaben: Rückfragen,
Textbelege, Werkzeugvergleich, offene Angaben und einen kleinen Projekttest.
