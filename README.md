# DevPath V3.1

Persönlicher Software-Engineering-Lernplan mit sechs Phasen, 28 Modulen, 314 Lernzielen, 51 Ressourcen und 30 Projekten. Die App besteht aus HTML, CSS und JavaScript; sie benötigt keine npm-Abhängigkeiten.

## Lokal starten
- ZIP entpacken.
- Ordner in VS Code öffnen.
- Im Terminal in diesem Ordner: `python3 -m http.server 8000`
- Im Browser `http://localhost:8000` öffnen.

## GitHub Pages (optional)
1. Ein neues Repository erstellen und die **entpackten Dateien** (einschließlich index.html) in dessen Hauptverzeichnis hochladen.
2. Unter Settings → Pages → Build and deployment "Deploy from a branch", Branch "main", Folder "/ (root)" auswählen und speichern.
3. Die von GitHub angezeigte Website-URL öffnen.

Achtung: Eine reguläre GitHub-Pages-Webseite ist öffentlich erreichbar. Wenn du DevPath nur persönlich nutzen möchtest, ist die bereits privat veröffentlichte ChatGPT-Site die einfachere Option. Ein privates Repository ist für eine reine Code-Sicherung die bessere Wahl. Keine Passwörter, privaten Backups oder persönlichen Daten ins Repository hochladen.

## Auf dem iPhone
In Safari die veröffentlichte Website öffnen. Über Teilen → Zum Home-Bildschirm → ggf. Als Web-App öffnen → Hinzufügen. Das Manifest enthält ein App-Symbol und den Standalone-Modus. Kein garantierter Offline-Modus.

## Speicher & Sicherung
Der Lernfortschritt wird in localStorage pro Website und Browser gespeichert. Ein Export unter Einstellungen → Backup exportieren ist vom Quellcode getrennt. Importiere die JSON-Datei unter Einstellungen → Backup wiederherstellen auf einem neuen Gerät oder einer neuen Domain. Es gibt keine automatische Synchronisierung. Die ZIP-Datei enthält keine privaten Fortschrittsdaten und keine Hosting-Zugangsdaten.

## Tests
Mit installiertem Node.js:
```
node tests/curriculum.test.cjs
node tests/v3.test.cjs
node tests/v31.test.cjs
```

Der Quellcode ist eigenständig, ohne die Sites-spezifische Hosting-Konfiguration.
