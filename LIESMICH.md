# Ruhige Lernwelt

Ruhige, reizarme Lern-App für das iPad (Querformat). Funktioniert offline, ohne Werbung und ohne Tracking.

## Spiele
- **Formen & Farben:** Formen einsetzen · Nach Farben sortieren
- **Zahlen & Mengen:** Zählen · Wo sind mehr?
- **Buchstaben & Laute:** Anlaute erkennen · Buchstaben nachfahren
- **Spiel & Spaß:** Schatzsuche (Sand wegwischen, in der Kiste wartet ein Tier mit einer lustigen Aktion) · Tierpuzzle · Ballons (Stufe 1 alle, dann nach Farbe, Form, Zahl, Buchstabe) · Malbuch (Farbe links wählen, Flächen im Bild antippen) · Malen (frei mit dem Finger malen und kritzeln, 3 Stiftdicken, auf Wunsch ein Ausmalbild als Vorlage)
- **Gedächtnis & Logik:** Memory · Muster fortsetzen · Einkaufen (Einkaufsliste mit 3–6 Dingen merken, dann die richtigen Dinge aus einem vollen Regal in den Wagen ziehen; der Zettel unten rechts zeigt die Liste nochmal)

Jedes Spiel hat 5 Stufen und passt sich automatisch an: Nach 3 fehlerfreien Runden in Folge geht es eine Stufe höher, bei Mühe wieder eine tiefer.

## Online stellen (GitHub Pages, kostenlos)
1. Auf github.com ein Konto anlegen und ein neues, öffentliches Repository erstellen, z. B. `lernwelt`.
2. „Add file" → „Upload files" wählen und den **Inhalt** dieses Ordners hochladen
   (index.html, style.css, sw.js, manifest.webmanifest und die Ordner js und icons). Dann „Commit changes".
3. Settings → Pages: Bei „Source" **Deploy from a branch** wählen, dann Branch `main` und Ordner `/ (root)`, und speichern.
4. Nach 1–2 Minuten ist die App erreichbar unter `https://<benutzername>.github.io/lernwelt/`.

## Auf dem iPad installieren
1. Die Adresse in **Safari** öffnen und einmal kurz warten (die App wird für offline gespeichert).
2. Auf das Teilen-Symbol (Quadrat mit Pfeil) tippen und **„Zum Home-Bildschirm"** wählen.
3. Die App über das neue Symbol starten: Sie läuft im Vollbild ohne Browserleiste und auch offline.
4. Tipp: Mit „Geführter Zugriff" (Einstellungen → Bedienungshilfen) bleibt Ihr Kind in der App.

## Stimme
Am natürlichsten klingen die „Premium“- oder „Erweitert“-Stimmen. Auf dem iPad laden:
Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch → z. B. „Anna (Premium)“.
Die App wählt danach automatisch die beste deutsche Stimme; im Elternbereich lässt sie sich auch selbst auswählen.

## Elternbereich
Das unauffällige Symbol unten rechts **3 Sekunden gedrückt halten** und die Rechenaufgabe lösen.
Den Elternbereich gibt es auf dem Startbildschirm und auf dem Pausenbildschirm.

## Updates
Nach Änderungen an den Dateien in `sw.js` die Versionsnummer erhöhen (`lernwelt-v1` → `lernwelt-v2`).
Dann die App auf dem iPad zweimal öffnen und schließen, damit sie die neue Version lädt.
