# Destiny's Closet

Digitaler Kleiderschrank als installierbare Web-App (PWA). Die Daten bleiben lokal auf dem Gerät.

Projektplan: siehe [PLAN.md](PLAN.md).

## Entwicklung am PC

Voraussetzung: Node.js (LTS).

```powershell
npm install
npm run dev
```

Build für die Veröffentlichung:

```powershell
npm run build
```

## Veröffentlichung auf GitHub Pages

1. Im GitHub-Repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Jeder Push auf `main` startet den Workflow `.github/workflows/deploy.yml`.
3. Die Seite ist danach unter `https://<benutzername>.github.io/<repository>/` erreichbar.

## Test auf dem Tablet (Etappe 1)

Die installierte App aktualisiert sich selbst: mit WLAN öffnen, kurz warten, schließen und erneut öffnen.

1. **Sicherung → Modell jetzt laden** antippen (einmalig, im WLAN).
2. **Fotografieren**: beim ersten Mal den Kamerazugriff erlauben, ein Kleidungsstück vor ruhigem, hellem Hintergrund aufnehmen und **Auslösen**. Es wird freigestellt. Kategorie wählen und speichern.
3. **Foto importieren** mit einem Bild aus der Galerie ausprobieren.
4. Ein Teil antippen, ändern, speichern. Ein Teil löschen.
5. Filter und Suche ausprobieren. Die Android-Zurück-Taste führt zum Schrank.
6. Insgesamt 15 Teile erfassen, Tablet neu starten, App öffnen: alle sind noch da.
7. Flugmodus an: App startet, Teile sind sichtbar, Freistellen funktioniert.
8. **Sicherung → Exportieren**, die ZIP-Datei aus „Downloads“ nach OneDrive legen.
9. **Alle Teile löschen**, dann **Importieren** und die Datei auswählen: alles ist wieder da.

Schritt 9 erst ausführen, wenn die ZIP-Datei in OneDrive zu sehen ist.

## Lizenz

AGPL-3.0, siehe [LICENSE](LICENSE). Das Freistellen nutzt [@imgly/background-removal](https://github.com/imgly/background-removal-js) (AGPL-3.0).

## Test auf dem Tablet (Etappe 0)

1. Auf dem Tablet in Chrome die Adresse der GitHub-Pages-Seite öffnen.
2. Prüfen: Titel „Destiny's Closet“ ist zu sehen und der Status zeigt „Verbindung: online“.
3. Chrome-Menü (⋮) → **Zum Startbildschirm hinzufügen** bzw. **App installieren**.
4. Die App über das neue Symbol öffnen. Sie läuft im Vollbild ohne Browserleiste.
5. Tablet drehen: Hoch- und Querformat müssen beide funktionieren.
6. Flugmodus oder WLAN aus, App schließen und erneut öffnen. Sie muss ohne Internet starten und „Verbindung: offline“ anzeigen.
7. Flugmodus wieder aus. Der Status wechselt zurück auf „online“.
