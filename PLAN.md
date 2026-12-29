# Digitaler Kleiderschrank: Projektplan

## Ziel
App für eine Person auf einem Android-Tablet, das neben dem Kleiderschrank steht. Kleidungsstücke erfassen, Outfits zusammenstellen, Vorschläge und Stilberatung bekommen, Outfits anprobieren.

## Rahmen
- Laufende Kosten: 0 €
- Oberfläche auf Deutsch, für Touch und Tablet (Hoch- und Querformat)
- Daten bleiben lokal auf dem Tablet. Kein Konto, kein Server
- Entwicklung am PC mit Claude Code; Vorkenntnisse: etwas
- Handy, Synchronisierung und Raspberry Pi sind vorerst nicht Teil des Projekts

## Technik (Vorschlag)
- Installierbare Web-App (PWA), offline nutzbar
- Vite + TypeScript; Framework nach Wahl, möglichst einfach
- Speicher: IndexedDB (z. B. mit Dexie), Fotos als verkleinerte Bilder; `navigator.storage.persist()` anfragen
- Zugriff auf die Daten über eine eigene Schicht, damit später eine Online-Datenbank angeschlossen werden kann
- Freistellen im Browser, z. B. `@imgly/background-removal` (Lizenz prüfen)
- Veröffentlichung als statische Seite (z. B. GitHub Pages). Online liegt nur der Code, keine Fotos

## Datenmodell
**Teil:** Foto (Original und freigestellt), Name, Kategorie (Oberteil, Hose, Kleid/Rock, Jacke, Schuhe, Schmuck, Accessoire), Farbe, Saison, Anlass (Alltag, Arbeit, Ausgehen, Sport), freie Tags

**Outfit:** Name, enthaltene Teile, Anlass, Saison, Tags, Favorit, Anprobe-Bild (optional)

## Etappen
Jede Etappe erst auf dem Tablet testen, dann weitermachen.

0. **Grundgerüst:** leere App, auf dem Tablet installierbar
1. **Schrank:** Teil fotografieren oder importieren, freistellen, beschriften, bearbeiten, löschen, filtern. **Sicherung:** Export und Import als eine Datei (inklusive Fotos), die man in OneDrive ablegen kann
2. **Outfits:** aus Teilen zusammenstellen, taggen, favorisieren, filtern
3. **Vorschläge:** nach Anlass und Saison, nach festen Regeln; später Wetter
4. **Style-Berater:** Auswertung nach Regeln (Anzahl je Kategorie und Farbe, Lücken, ungenutzte Teile)
5. **KI-Bilder von Hand:** Die App stellt Fotos und Prompt bereit (Teilen oder Kopieren), das Bild entsteht in der Gemini-App und wird wieder importiert. Zum Glätten einzelner Teile und zur Anprobe

## Fertig, wenn (Etappe 1)
- 15 Teile sind erfasst und bleiben nach einem Neustart erhalten
- Die App startet ohne Internet
- Export, Daten löschen, Import stellt alles wieder her

## Arbeitsweise für Claude Code
- Immer nur eine Etappe umsetzen
- Vor dem Programmieren kurz den Ansatz erklären
- Nach jeder Etappe beschreiben, wie ich sie auf dem Tablet teste
- Änderungen mit Git sichern
