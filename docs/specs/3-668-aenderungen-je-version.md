# Funktionale Spezifikation: Seite „Änderungen je Version“

**Requirement:** 3-668 – Seite „Änderungen je Version“
**Anwendung:** synachain-hello (Bibliothekselement 15-1)
**Version:** 1.0 · **Status:** Freigegeben
**Freigabe durch:** Thomas Frömmel, 21.12.2026

## 1. Ziel

Eine neue Seite `/changes` zeigt, was in welcher Version ausgeliefert wurde, und verbindet jede
Version mit ihrem Feature, ihrem Requirement und ihrem Pull Request. Wer keinen Zugriff auf GitHub
oder Cloud ALM hat, sieht so trotzdem, was in der laufenden App steckt.

## 2. Funktionsbeschreibung

1. Der Nutzer öffnet die Startseite und klickt auf den neuen Link „Änderungen je Version“.
2. Die Seite `/changes` listet alle Versionen in einer Tabelle, die neueste oben.
3. Die Zeile der laufenden Version ist hervorgehoben und mit „läuft“ gekennzeichnet.
4. Über die Nummer des Pull Requests gelangt der Nutzer zu GitHub (sofern er Zugriff hat).
5. Mit jedem neuen Feature kommt eine Zeile hinzu. Das Feature, das diese Seite liefert,
   ist seine eigene erste neue Zeile (Version 0.4.0).

## 3. Oberfläche und Interaktion

### Startseite `/`

Neuer Link „Änderungen je Version“ neben dem bestehenden Link „Info zur Version“. Sonst unverändert.

### Neue Seite `/changes`

Überschrift „Änderungen je Version“, darunter eine Tabelle:

| Version | Datum | Feature | Requirement | Änderung | Pull Request |
| --- | --- | --- | --- | --- | --- |
| **0.4.0 (läuft)** | Tag des Deployments | 6-6 | 3-668 | Seite „Änderungen je Version“ | #5 |
| 0.3.0 | 14.12.2026 | 6-5 | 3-667 | Versionszeile auf der Startseite | #4 |
| 0.2.0 | 13.12.2026 | 6-4 | 3-660 | Info-Seite mit Version, Commit-Stand und Deploy-Zeit | #3 |
| 0.1.0 | 08.12.2026 | – | – | Erste Version: Hello-World-App | – |

- Feature-ID 6-6 und Pull Request #5 sind bei der Umsetzung eingetragen worden.
- Die laufende Version wird fett und farbig hinterlegt dargestellt.
- Der Pull Request ist ein Link auf GitHub. Feature- und Requirement-ID sind reiner Text.
- Unter der Tabelle ein Link „Zur Startseite“, wie auf `/info`.
- Gleiches Seitenlayout wie `/info`.

## 4. Daten und Schnittstellen

- **Neue Datei `app/changelog.json`** im Repository, eine Liste von Einträgen mit den Feldern
  `version`, `date` (JSON-Datum), `feature`, `requirement`, `title` und `pullRequest` (Nummer).
  Fehlende Bezüge (Version 0.1.0) sind `null`.
- Die Datei liegt in `app/`, damit `cf push` sie mit ausliefert.
- **Prozessregel:** Jeder Feature-PR, der die Version in `app/package.json` erhöht, ergänzt einen
  Eintrag in `app/changelog.json`. Das wird in `CLAUDE.md` des Projekts festgehalten.
- Die laufende Version kommt aus derselben Quelle wie `/info` (`getInfo()`, also `package.json`).
- Der Link zum Pull Request wird aus der Repository-Adresse in `app/info.js` gebildet.
- Die Version in `app/package.json` wird auf `0.4.0` gesetzt.
- Keine Aufrufe von GitHub oder Cloud ALM zur Laufzeit. Keine Änderung an `deploy.sh`.

## 5. Fehlerfälle und Sonderfälle

| Situation | Erwartetes Verhalten |
| --- | --- |
| `changelog.json` fehlt oder ist beschädigt | Seite lädt (Status `200`) mit dem Hinweis „Keine Änderungsliste vorhanden“; Fehler wird geloggt |
| Laufende Version hat keinen Eintrag | Keine Zeile hervorgehoben, Hinweis „Für die laufende Version x.y.z fehlt ein Eintrag“. Ein Unit-Test verhindert das schon vor dem Merge |
| Eintrag ohne Feature, Requirement oder PR | Anzeige „–“ |
| Einträge nicht sortiert in der Datei | Seite sortiert selbst nach Version, neueste oben |

## 6. Abdeckung der Akzeptanzkriterien

| Akzeptanzkriterium (aus Requirement) | Abgedeckt in Abschnitt |
| --- | --- |
| AK1: `/changes` listet alle Versionen, neueste zuerst, mit Feature, Requirement, Beschreibung, PR | 2, 3, 4 |
| AK2: laufende Version hervorgehoben, gleich wie auf `/info` | 3, 4 (gleiche Quelle `getInfo()`) |
| AK3: Link von der Startseite | 3 |
| AK4: eigene Version mit Feature- und Requirement-ID oben | 2 (Schritt 5), 3 |

## 7. Testansatz

| Test | Prüft | Art |
| --- | --- | --- |
| T1: Nach Deployment `/changes` öffnen: vier Versionen, 0.4.0 oben, alle Spalten gefüllt wie in Abschnitt 3 | AK1, AK4 | manuell, Testfall in Cloud ALM |
| T2: Hervorgehobene Version mit `/info` vergleichen | AK2 | manuell, Testfall in Cloud ALM |
| T3: Startseite öffnen, Link „Änderungen je Version“ anklicken | AK3 | manuell, Testfall in Cloud ALM |
| T4: Seite sortiert nach Version absteigend und hebt die laufende Version hervor | AK1, AK2 | automatisiert (Unit-Test) |
| T5: `changelog.json` enthält einen Eintrag für die Version aus `package.json` | AK2, AK4 | automatisiert (Unit-Test) |
| T6: Fehlende oder beschädigte Datei: Status `200` mit Hinweis | Abschnitt 5 | automatisiert (Unit-Test) |

## 8. Nicht im Umfang

- Live-Abfrage von Cloud ALM oder GitHub
- Links nach Cloud ALM
- Anmeldung sowie Bearbeiten von Einträgen in der App
- Automatisches Erzeugen der Einträge aus der Git-Historie
- Eine JSON-Ausgabe der Liste (etwa `/changes.json`)
