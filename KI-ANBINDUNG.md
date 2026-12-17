# KI-Spielwiese: Server-Anbindung vorbereiten und aktivieren

Status: Oberfläche und PHP-Proxy vorhanden, echte KI derzeit deaktiviert.
GitHub Pages führt PHP nicht aus. `api/ai.php` muss auf einem separaten PHP-Host
bereitgestellt werden. Haendel-IT ist der vorgeschlagene, noch zu bestätigende Host.
Kein API-Schlüssel gehört in GitHub, den Browser oder einen Chat.

## Voraussetzungen
- PHP 8.1 oder neuer mit cURL, HTTPS und ausgehender Verbindung zu api.openai.com.
- OpenAI-API-Projekt mit Abrechnung und Zugriff auf ein Responses-kompatibles Textmodell.
  Ein ChatGPT-Abonnement ersetzt keinen API-Zugang.
- Ein dediziertes Zustandsverzeichnis außerhalb des Webroots, nur für den PHP-Prozess
  les- und schreibbar. Ein einzelner Server oder gemeinsames Dateisystem ist erforderlich.
- Ein API-Schlüssel ausschließlich in der Server-Konfiguration.
- Vor öffentlicher Aktivierung: tatsächliche Datenverarbeitung und Verträge prüfen,
  Datenschutzhinweise vervollständigen und Modellkosten kontrollieren.

## Server-Konfiguration
Diese Variablen in PHP-FPM/Apache bereitstellen; nicht als öffentliche Datei hochladen:
- OPENAI_API_KEY: geheimer Projektschlüssel
- OPENAI_MODEL: gewähltes, im Projekt verfügbares Responses-Textmodell
- AI_ALLOWED_ORIGINS: erlaubte HTTPS-Origins, kommagetrennt und ohne Pfad.
  Für die aktuelle Seite: https://crasokat3-web.github.io
- AI_STATE_DIR: absoluter Pfad zum vorbereiteten privaten Zustandsverzeichnis
- AI_ENABLED: zuerst 0, nach Fertigstellung 1

PHP-FPM reicht Shell-Variablen nicht automatisch weiter; der Hoster muss sie dem
PHP-Prozess explizit übergeben. PHP-Quelltext darf nicht statisch ausgeliefert werden.
Der Reverse-Proxy muss seine Verbindungskapazität und Request-Größe begrenzen.
Bei vorgeschalteten Proxys zählt REMOTE_ADDR zunächst den Proxy, bis der Hoster
eine sichere Real-IP-Konfiguration eingerichtet hat.

## Frontend aktivieren
In assets/ai-config.js `endpoint: null` durch die echte HTTPS-Adresse ersetzen,
beispielsweise https://EIGENER-HOST/api/ai.php. Diese Adresse ist öffentlich,
der Schlüssel nicht. Keine erfundene Adresse live eintragen.
Im selben Schritt die Statusbeschreibung in ueber-uns.html und die tatsächlichen
Verarbeitungshinweise in datenschutz.html anpassen.
Auf GitHub Pages darf der Endpoint nicht auf die dort statisch ausgelieferte PHP-Datei zeigen.

## Verhalten
- Nur einzelne Textanfragen; kein gespeicherter Gesprächsverlauf.
- Maximal 6000 Eingabezeichen und 1200 Ausgabetokens.
- Keine Bilderzeugung, Werkzeuge, Websuche oder Codeausführung.
- Laden, Abbrechen, Zeitüberschreitung und Fehler werden angezeigt.
- Antworten erscheinen über textContent; KI-HTML wird nicht ausgeführt.
- store:false; dies ist keine Zusicherung vollständiger Nicht-Aufbewahrung beim Anbieter.
- Kein Schlüssel, Prompt oder Antworttext in Anwendungsmeldungen oder Limit-Dateien.
- In der Pilotfassung 100 Provider-Aufrufe pro UTC-Tag insgesamt,
  10 pro IP/Stunde und 5 Starts pro Minute insgesamt.
  Auch fehlgeschlagene Provider-Aufrufe verbrauchen einen Platz.
- Rate-Limit-Datei wird beim nächsten Aufruf bereinigt; der Hoster soll bei Nichtbenutzung
  einen täglichen Aufräumjob einrichten. HMAC-Kennungen sind keine anonymen Daten.
- CORS ist keine Authentifizierung. Direkte Clients können Origin nachbilden.
  Globale Limits begrenzen den Pilotbetrieb, ersetzen aber keinen Schutz für größere
  Nutzerzahlen. Vor Ausbau: Nutzerkonten, Quoten und verlässliche Budgetabschaltung.
- API-Projektbudget und Warnungen zusätzlich einrichten. Warnungen sind nicht
  automatisch eine harte Kostensperre. Kosten hängen vom konfigurierten Modell ab.

## Vor der Freischaltung testen
1. PHP-Lint und statische Website-Checks aus dem GitHub-Workflow bestehen lassen.
2. Ohne Konfiguration: 503; unerlaubter Origin: 403; OPTIONS: 204 ohne Provider-Aufruf.
3. Leere/ungültige JSON-Eingaben: 400; überlange Eingabe: 413; Limits: 429.
4. Eine gültige Anfrage mit Testbudget: 200 und lesbarer individueller Antworttext.
5. API-Fehler, Limit, Abbruch und Timeout im Browser prüfen.
6. Zwei verschiedene Prompts ausführen und ihre Antworten prüfen.
7. Keine API-Schlüssel in Browser-Netzwerkantworten, Quelltext oder Git-Historie.
8. Erst danach die öffentliche Konfiguration freigeben.

Diese Tests gegen den tatsächlichen Server sind noch offen, weil Serverzugang,
Endpoint und API-Zugang in dieser Sitzung nicht vorliegen.

## Offizielle technische Quellen
- https://developers.openai.com/api/docs/guides/migrate-to-responses
- https://developers.openai.com/api/docs/guides/your-data
