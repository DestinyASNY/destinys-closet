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

## Test auf dem Tablet (Etappe 0)

1. Auf dem Tablet in Chrome die Adresse der GitHub-Pages-Seite öffnen.
2. Prüfen: Titel „Destiny's Closet“ ist zu sehen und der Status zeigt „Verbindung: online“.
3. Chrome-Menü (⋮) → **Zum Startbildschirm hinzufügen** bzw. **App installieren**.
4. Die App über das neue Symbol öffnen. Sie läuft im Vollbild ohne Browserleiste.
5. Tablet drehen: Hoch- und Querformat müssen beide funktionieren.
6. Flugmodus oder WLAN aus, App schließen und erneut öffnen. Sie muss ohne Internet starten und „Verbindung: offline“ anzeigen.
7. Flugmodus wieder aus. Der Status wechselt zurück auf „online“.
