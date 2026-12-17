# Farbvarianten von KI START

## Warme Variante (Standard)
Inspiriert von der vom Nutzer gewünschten Velasca-Stimmung. Eigene Farbwerte,
keine Behauptung einer offiziellen Markenpalette:
- Creme: #f5eee4
- Papier: #fffaf3
- Sand: #e8dbca
- Dunkles Braun: #332a23
- Terrakotta: #8b4935
- Tiefes Oliv: #46513e
- Burgunder: #613b43

Alle Lesetexte, Überschriften und Bedienelemente verwenden die lokal eingebundene
Josefin Sans (separate typography.css). Das gilt in beiden Farbvarianten. Formulare, Lerninhalte,
Erklärgrafiken und die rechtlichen Seiten sind einbezogen.
Illustrationen erhalten ausschließlich in der warmen Anzeige einen CSS-Farbfilter;
ihre Originaldateien und kompakten Abmessungen bleiben erhalten.

## Bisherige Farben
Der vorherige Stand ist gesichert:
- Branch: archive/original-cobalt-lime
- Commit: bacf09e66470d965e2eb230e8963b23ea246637b

assets/site.css wurde für diese Umstellung nicht verändert.
Die warme Variante liegt getrennt in assets/theme.css.
Oben auf jeder Seite gibt es „Warm“ und „Bisherige Farben“.

## Auswahl und Rückkehr
- Standard: index.html
- Warm explizit: index.html?design=warm
- Bisherige Farben: index.html?design=original

Die Auswahl wird in der URL weitergegeben, ohne Cookies oder Browser-Speicher.
Auch dynamisch erzeugte Vorlagenlinks übernehmen sie.
Ein Wechsel aktualisiert nur die Darstellung; vorhandene Formulareingaben bleiben erhalten.
Soll die bisherige Variante wieder Standard werden, lassen sich der Standard in
theme-init.js und die data-theme-Attribute gemeinsam auf original umstellen.
Ein Zurücksetzen der Lerninhalte ist dafür nicht nötig.
