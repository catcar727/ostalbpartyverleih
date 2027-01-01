# OstalbPartyverleih.de (Verwaltungsapp): Arbeitsregeln für Claude

## Android-App: Updates nur noch über Google Play (seit 30.12.2026)

OstalbPartyverleih.de (`de.hitzler.verleihwerk`) ist zu Google Play umgezogen. Neue Versionen gehen in den **internen Test** und nicht mehr über GitHub.
Stand beim Umzug: 1.9 (101009).

**Nicht mehr machen**
- Keine neue Version über `latest.json`, `apk/` oder GitHub-Releases verteilen. Die alte Fassung ist bei 1.8 (9) eingefroren. Kein eigener Play-Workflow in diesem Repo: Der Zugang zu Google Play besteht nur im Repo Play-Upload.
- Keinen eigenen Updater und keine Berechtigungen `REQUEST_INSTALL_PACKAGES`, `SYSTEM_ALERT_WINDOW`, `USE_FULL_SCREEN_INTENT` oder `POST_NOTIFICATIONS` einbauen. Das gilt auch, wenn in einem älteren Chat noch ein Quellcode mit Updater liegt.
- Nie in einen anderen Track als „Interner Test“ veröffentlichen. Die App soll nie öffentlich werden.
- Nur die eigene Testerliste „Partyverleih“ verwenden, nie „Private Tester“: Die App enthält Kundendaten.

**Neue Version herausbringen**
1. Die App liegt als zerlegtes Projekt (apktool) in `handy/projekt/`, die Oberfläche in `assets/app.js`, `app.css` und `index.html`. Neuigkeiten oben in `NEWS` ergänzen. Der Versionscode muss über 101009 und über dem letzten im internen Test liegen (`2.0` ergibt 102000).
2. AAB bauen: `handy/werkzeuge.sh` holt die Werkzeuge, dann `handy/build.sh <kopie von handy/projekt> <version> <versionscode> <ausgabe> aab`. Benötigte Variablen stehen oben in den Skripten. Das AAB ist absichtlich **unsigniert**, ein Schlüssel oder das Laufwerk Z: wird nicht gebraucht.
3. Nicht mehr nachfragen: Chris hat am 30.12.2026 festgelegt, dass jede fertige Änderung ohne Rückfrage in den internen Test hochgeladen wird. Voraussetzung: Tests laufen durch. Danach Chris sagen, was hochgeladen wurde.
4. Im privaten Repo `catcar727/Play-Upload`: AAB nach `aab/` legen (altes AAB dieser App löschen), `freigaben/partyverleih.json` anpassen (`versionCode`, `name`, `notes`, `datei`, `sha256` und `"signieren": "partyverleih"`) und auf `main` bringen. Der Workflow `hochladen.yml` signiert das AAB und lädt es dann in den internen Test hoch.
5. Ergebnis des Workflows prüfen, erst dann als veröffentlicht melden.

Kein Schreibzugriff auf Play-Upload? Dann Chris das AAB mit Versionshinweisen geben und bitten, es im Claude-Projekt „Umzug Apps in PlayStore“ abzugeben. Dort wird es hochgeladen. Nicht auf GitHub-Updates ausweichen.

**Verwaltung im Browser** (`ostalbpartyverleih.de/verwaltung`): nicht umgezogen. Sie nutzt dieselbe Oberfläche und dieselbe Datenbank (Supabase), Änderungen am Datenformat also immer für beide bedenken.

**Workflow `supabase-wachhalten.yml` behalten:** Ohne ihn pausiert die Datenbank nach sieben Tagen.

**Repo öffentlich lassen**, solange noch jemand die alte Fassung hat: Sie fragt `latest.json` hier ab.

Schlüssel und Passwörter nie in ein Repo legen und nie in Texte schreiben. Den Signaturschlüssel nicht ersetzen: Er ist bei Google Play als App-Signaturschlüssel hinterlegt.
