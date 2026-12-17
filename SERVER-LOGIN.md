# KI START – Hauptseite und vorbereiteter echter Login

## Was jetzt vorhanden ist
- index.html: öffentliche Hauptseite mit kurzer Angebotsbeschreibung
- login.html: klar gekennzeichnete, deaktivierte GitHub-Vorschau
- plattform.html: bisherige Homepage als Einstieg in die Lernplattform
- server/: echter PHP-Login mit Datenbank, Sitzungen und geschützter Auslieferung
- scripts/build-server.py: erzeugt ein neues Serverpaket
- scripts/auth-check.py: prüft den tatsächlichen HTTP-Anmeldeablauf

GitHub Pages kann PHP nicht ausführen. Die GitHub-Vorschau ist daher noch öffentlich,
und ihre Login-Felder sind deaktiviert. Ein Passwort im Frontend wäre kein Schutz.

## Serverpaket erstellen
Voraussetzungen: Python 3 für den Bau, auf dem Host ein aktuell gepflegtes PHP ab 8.1
mit PDO SQLite und aktivierten PHP-Sitzungen. HTTPS ist im regulären Betrieb Pflicht.

Im Repository ausführen:
```
python3 scripts/build-server.py --output /neuer/pfad/ki-start-server
```

Der Ausgabepfad darf noch nicht existieren. Bestehende Ordner werden nicht gelöscht.
Das GitHub-Prüfverfahren erstellt außerdem ein sauberes Bereitstellungspaket als
Workflow-Artefakt, ohne Testkonten oder Datenbanken.

## Verzeichnisaufteilung
- public/: einzig erlaubtes Webverzeichnis, enthält index.php und öffentliche Assets
- private/pages/: öffentliche und geschützte HTML-Vorlagen außerhalb des Webroots
- private/assets/: geschützte Lernbilder, Prompt-Daten und Lernskripte
- private/auth.php und private/create-user.php: Anmeldung und administrative Kontoanlage
- var/ oder KI_START_DATA_DIR: private Datenbank und Sitzungen, niemals öffentlich

Alle Lernseiten und Lerninhalte, einschließlich assets/templates.js, werden auf dem
Server vor dem Ausliefern auf eine gültige Sitzung geprüft. Nur Startseite, Über uns,
Login, Rechtliches, Impressum und Datenschutz sind öffentlich.

## Hosting einrichten
Die Anwendung ist für eine eigene Domain oder Subdomain an deren Wurzel vorbereitet.
Der Hoster muss ausschließlich public/ als DocumentRoot einstellen.
Apache: mod_rewrite und die mitgelieferte .htaccess aktivieren.
Nginx: bestehende öffentliche Dateien ausliefern; alle anderen Pfade an index.php routen.
private/ und var/ dürfen weder per Alias noch durch einen zweiten Webroot erreichbar sein.

Folgende Umgebungsvariablen im PHP-Prozess setzen:
- KI_START_AUTH_SECRET: zufälliger geheimer Wert, mindestens 32 Zeichen
- KI_START_DATA_DIR: privates, für PHP schreibbares Verzeichnis außerhalb des Webroots
- KI_START_DEV_HTTP: im echten Betrieb NICHT setzen

Hinter einem HTTPS-Proxy muss der Hoster HTTPS korrekt in der PHP-Serverumgebung
abbilden. Die Anwendung vertraut nicht blind auf vom Client gesetzte Forwarded-Header.
Fehlende Konfiguration führt zu 503; die Anwendung schaltet keinen unsicheren Login frei.

## Ein Konto administrativ anlegen
Es gibt bewusst noch keine öffentliche Registrierung oder Kauf-Freischaltung.
Konten werden zunächst durch den Betreiber angelegt.

E-Mail-Adresse als erstes Argument, Passwort über Standardeingabe an
`php private/create-user.php E-MAIL` übergeben. Das Passwort nicht als
Kommandozeilenargument, im Repository oder im Chat hinterlegen.
Erlaubt: mindestens 12 Zeichen und höchstens 72 UTF-8-Bytes.

Beispiel für eine lokale Bash-Sitzung des Betreibers:
```bash
read -r -p "E-Mail: " ki_account_email
read -r -s -p "Passwort: " ki_account_password
printf '\n'
printf '%s' "$ki_account_password" | php private/create-user.php "$ki_account_email"
unset ki_account_password ki_account_email
```
Passwörter werden gehasht, nicht im Klartext gespeichert. Eine Selbstbedienungsfunktion
für vergessene Passwörter ist noch nicht enthalten; diese ist für einen größeren
Kundenbetrieb vor dem Start zu ergänzen.

## Anmeldeablauf
GET /login.html liefert auf dem Server das aktive Formular mit CSRF-Token.
POST /login prüft Zugangsdaten und führt bei Erfolg nach /plattform.html.
Geschützte direkte Seitenaufrufe ohne Sitzung führen zur Anmeldung;
geschützte Assets antworten ohne Sitzung mit 401.
POST /logout erfordert ein CSRF-Token und beendet die Sitzung.
Sitzungen werden beim Anmelden erneuert, maximal 30 Minuten ohne Aktivität
und maximal 12 Stunden insgesamt akzeptiert. PHP darf sie früher aufräumen.
Cookies: HttpOnly, SameSite=Lax und im regulären Betrieb Secure.
Begrenzung: 20 Versuche pro IP-Kennung und 8 pro E-Mail-Kennung innerhalb 15 Minuten.
Die Kennungen sind mit dem geheimen Serverwert abgeleitet. Sie werden bei folgenden
Anmeldeversuchen nach Ablauf bereinigt; ein regelmäßiger Aufräumjob ist einzuplanen.

## Vor dem echten Betrieb
1. Auf dem tatsächlichen Host HTTPS, Session-Cookie und Login/Logout prüfen.
2. Keine Testkonten oder Testdaten aus Prüfungen übernehmen; eigene Konten anlegen.
3. Datenschutzhinweise an die tatsächlichen Kontodaten, Sitzungen, begrenzten
   Anmeldeprotokolle, Aufbewahrung und Hosting-Verträge anpassen.
4. GitHub Pages für die Lerninhalte abschalten und das Repository mit den
   Lerninhalten vor einem geschützten Verkauf privat stellen oder entsprechend trennen.
   Bereits zuvor öffentlich veröffentlichte Inhalte werden dadurch nicht rückwirkend geheim.
5. Verkauf, Registrierung, Passwort-Wiederherstellung und echte KI separat fertigstellen.
   Dieses Paket aktiviert weder Käufe noch die OpenAI-API.

## Prüfung
`python3 scripts/auth-check.py` baut ein Wegwerf-Paket, legt ausschließlich darin
ein zufälliges Testkonto an und testet den echten PHP-Server. Das freigegebene
Bereitstellungspaket wird anschließend neu und ohne dieses Testkonto gebaut.
Offizielle PHP-Dokumentation:
https://www.php.net/manual/en/session.security.ini.php
https://www.php.net/manual/en/function.session-set-cookie-params.php
