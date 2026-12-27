# Character Tavern

Homepage für Namensgeneratoren und Zufallscharaktere. Reine HTML/CSS/JS-Seite ohne Build-Schritt, läuft auf GitHub Pages und offline.

## Einrichten (einmalig)

1. Neues GitHub-Repository anlegen (z. B. `character-tavern`) und den Inhalt dieses Ordners hochladen.
2. **Settings → Pages → Source: „Deploy from a branch“, Branch `main`, Ordner `/ (root)`** speichern.
3. Nach ca. 1 Minute ist die Seite unter `https://DEIN-NAME.github.io/character-tavern/` erreichbar.

## Admin-Zugang (Verwaltung)

Die Verwaltung liegt unter `admin.html` (Link „Verwaltung“ im Fuß der Seite). Dein **Zugang ist ein GitHub-Token** – nur damit kann veröffentlicht werden:

1. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens → Generate**.
2. *Repository access*: nur dein `character-tavern`-Repo. *Permissions → Contents: Read and write*.
3. Token in der Verwaltung eintragen (zusammen mit Benutzername und Repo-Name). „Merken“ speichert ihn nur in deinem Browser.

Behandle den Token wie ein Passwort und gib ihn nicht weiter.

## Was die Verwaltung kann

- **Reiter, Gruppen & Seiten**: beliebig tief verschachtelt (z. B. Pen & Paper → D&D → Tool). Anlegen, umbenennen, löschen, per Ziehen am ⠿ sortieren – auch in andere Gruppen. „+ Untergruppe“ legt eine neue Ebene an. Emoji und Logo pro Eintrag.
- **Fertige HTML-Datei auf einen Reiter oder eine Gruppe ziehen** → wird Seite darin (Name aus `<title>`). Auf die große Fläche ziehen → neuer Reiter.
- **Downloads**: Kategorien anlegen, Dateien hineinziehen → Download-Button entsteht automatisch. Alle Seiten stehen zusätzlich automatisch im Download-Bereich.
- **Startseite**: Überschrift, Einleitung, Textblöcke.
- **Suchbegriffe**: Bei jedem Reiter/jeder Seite gibt es ein Feld „Suchbegriffe“. Die 🔍-Suche im Menü (Taste `/` oder `Strg+K`) findet Seiten über Titel, Kurzbeschreibung, Pfad und diese Begriffe – Groß-/Kleinschreibung, Umlaute und „ae/oe/ue“ sind egal. Neue Seiten sind sofort auffindbar; mit Begriffen wie „würfeln, Kneipe, Karte“ werden sie besser gefunden.
- **Neuigkeiten** (Bereich 5): Einträge mit Datum, Art (Neu/Update), Text und optional verknüpfter Seite. Sie erscheinen auf der Seite „✨ Neu“ und als „Zuletzt neu“ (die drei neuesten) auf der Startseite. Am Menüpunkt „Neu“ zeigt ein Punkt Besuchern, dass es etwas Neues gibt, bis sie die Seite geöffnet haben. Bei einem neuen Tool: „+ Neuigkeit“, Titel und Text eintragen, Seite verknüpfen, veröffentlichen.
- **Veröffentlichen** schreibt alles in einem Commit ins Repo; nicht mehr benutzte Dateien werden entfernt. **Als ZIP sichern** ist die Alternative ohne Token.

## Eigene Generator-Seiten

Jede Seite ist eine **eigenständige HTML-Datei** (eigenes Design erlaubt), die ohne externe Abhängigkeiten läuft. Sie wird im Tavern-Rahmen per iframe angezeigt. Wichtig für Offline: keine Links auf externe Schriften, Skripte oder Bilder.

## Helden-Übergabe (Schicksalsfeder → Heldenausweis)

Die Schicksalsfedern (DSA und D&D) haben den Knopf „🪪 An Heldenausweis senden“. Er legt den Helden im Browser-Speicher ab und öffnet `dsa-heldenausweis.html` **im selben Ordner** wie die Schicksalsfeder. Darum gilt:

- Die Heldenausweis-Werkstatt muss als **`pages/dsa-heldenausweis.html`** liegen – Dateiname und Ordner nicht ändern. Eine neue Version einfach unter genau diesem Namen ersetzen (der Download-Bereich zeigt auf dieselbe Datei, es gibt keine zweite Kopie).
- Die Verwaltung benennt hochgeladene Dateien nach dem Dateinamen (Kleinbuchstaben, Bindestriche) und hängt `-2` an, wenn der Name schon belegt ist. Eine neue Ausweis-Version darum **nicht** als neue Seite hochladen, sondern im Repo unter `pages/dsa-heldenausweis.html` ersetzen (z. B. über den Tavern-Chat), sonst findet die Schicksalsfeder den Ausweis nicht mehr.
- Offline geht es ebenfalls (der Service Worker beantwortet die „Gibt es die Datei?“-Abfrage aus dem Speicher). Lokal per Doppelklick öffnet sich nichts automatisch – dort den Ausweis im selben Browser öffnen, er übernimmt den Helden.
- Alle Tools, die Helden senden (Schicksalsfedern, Puppenmacher, Tavernen-Generator, Beute- & Händler-Generator, Heldenbuch, Quest-Generator, PnP Weltenchronik), müssen in **`pages/`** liegen – direkt neben dem Ausweis.
- Feste Dateinamen (ohne Versionsnummer, neue Versionen im Repo unter diesem Namen ersetzen): `pages/dsa-heldenausweis.html`, `pages/pnp-kartograph.html`, `pages/heldenbuch.html`, `pages/quest-generator.html`, `pages/weltenbaum.html`, `pages/pnp-raetselmaschine.html`, `pages/kreationsraum.html`, `pages/spielabend-mappe.html` (die Knöpfe „In die Spielabend-Mappe“ der Tools erscheinen nur, wenn diese Seite im Ordner liegt), `pages/pnp-weltenchronik.html` (der Kartograph öffnet sie per „📜 Chronik“, sie liegt dafür neben `pnp-kartograph.html`). Auch `pages/puppenmacher.html` hat einen festen Namen: Die Weltenchronik übergibt ihre Figuren dorthin. Der „Kalender & Wetter“ (früher „Aventurischer Kalender & Wetter“) liegt weiter unter `pages/aventurischer-kalender.html`, weil der Weltenbaum diesen Namen verlinkt – nur die Anzeige im Menü wurde umbenannt.
- `js/tavern-baustein-v1.0.js` ist der gemeinsame Baustein („Meine Helden“, „Weiter mit …“, Einfach | Profi). Die Website lädt die Datei nicht; sie liegt hier als Quelle für die Tool-Chats und steckt unverändert in den Tool-Dateien. Er liest `data/site.json`, um zu wissen, welche Tools es gibt – `site.json` muss deshalb alle `pages/…`-Pfade führen.
- `js/tavern-baustein-v1.1.js` ist die neue Fassung (zusätzlich „Meine Gruppe“, neue Übergabe-Ziele). v1.0 bleibt liegen; beide laufen nebeneinander. Auch sie liegt nur als Quelle hier.
- **Hilfe:** Jede Seite im Menü kann in `data/site.json` das Feld `hilfe` haben (`wofuer`, `start` als Liste, `weiter`). Dann erscheint über dem Tool der Knopf „❔ Hilfe“. Die Hilfe gibt es nur auf der Website, nicht in der heruntergeladenen Einzeldatei.
- Der Weltenbaum (`pages/weltenbaum.html`) verlinkt alle Tools über ihre festen Dateinamen in `pages/`; in der Tavern führen diese Links dank einer kleinen Weiche in `js/app.js` zur jeweiligen Tavern-Seite (`#/p/<id>`) statt zur nackten Datei. Wird ein Tool umbenannt oder verschoben, muss der Weltenbaum mit angepasst werden.
- Die Tools tauschen die Heldendatei `.held.json` aus (Format siehe Fahrplan im Projekt „8-bit Horizon“).

## Offline

Ein Service Worker speichert beim ersten Besuch alle Seiten. Im Download-Bereich gibt es außerdem „Für Offline-Nutzung speichern“ und „Alle Seiten als ZIP“. Offline-Speicherung funktioniert nur über https (GitHub Pages) oder `localhost`, nicht per Doppelklick auf `index.html`.

## Lokal testen

```
python3 -m http.server 8000   # dann http://localhost:8000
```

## Struktur

```
index.html, admin.html     Hauptseite / Verwaltung
data/site.json             Reiter, Unterpunkte, Suchbegriffe, Downloads, Startseitentexte, Neuigkeiten
pages/                     Generator-Seiten
downloads/                 Dateien des Download-Bereichs
assets/                    Logos, Icons
css/ js/ sw.js             Design, Logik, Offline-Modus
```
- **Alias (zusammengelegte Tools):** Ein Menüknoten kann `alias` haben: `[{"file": "pages/alt.html", "anchor": "dnd"}, {"id": "alte-id", "anchor": "dnd"}]`. Alte Seiten-Adressen und alte `#/p/<id>`-Links öffnen dann die neue Seite mit dieser Sprungmarke (z. B. den Reiter D&D). Mit `"real": true` gibt es die alte Datei wirklich (Kopie), und sie wird mit zwischengespeichert. Genutzt für Namensschmiede und Schicksalsfeder (Reiter DSA | D&D).
