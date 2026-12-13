# Funktionale Spezifikation: Info-Seite mit Version, Commit-Stand und Deploy-Zeit

**Requirement:** 3-660 – Info-Seite mit Version, Commit-Stand und Deploy-Zeit
**Anwendung:** synachain-hello (Bibliothekselement 15-1)
**Version:** 1.0 · **Status:** Freigegeben
**Freigabe durch:** Thomas Frömmel, 13.12.2026

## 1. Ziel

Nach der Umsetzung zeigt die Anwendung auf einer Info-Seite, welche Version aus welchem Commit
wann deployt wurde. Damit lässt sich in Schritt 8 des SynaChain-Prozesses ohne BAS, cf CLI oder
GitHub nachweisen, dass der gemergte Stand live ist.

## 2. Funktionsbeschreibung

1. Der Nutzer öffnet die Startseite der Anwendung.
2. Er klickt auf den Link „Info zur Version“ und gelangt zur Info-Seite `/info`.
3. Die Info-Seite zeigt Version, Commit-Stand und Deploy-Zeitpunkt.
4. Ein Klick auf den Commit-Stand öffnet den Commit im GitHub-Repository.
5. Über den Link „Zur Startseite“ kommt der Nutzer zurück.

Für automatische Prüfungen liefert `/info.json` dieselben Angaben maschinenlesbar.

## 3. Oberfläche und Interaktion

### Startseite `/`

Unverändert, ergänzt um einen Link „Info zur Version“ auf `/info` unterhalb der
Laufzeitinformationen.

### Info-Seite `/info`

Gleiche Gestaltung wie die Startseite. Überschrift „Info zur Version“, darunter eine Tabelle:

| Angabe | Beispiel | Hinweis |
| --- | --- | --- |
| Anwendung | `synachain-hello` | Name aus `package.json` |
| Version | `0.2.0` | Versionsnummer aus `package.json` |
| Commit-Stand | `a1b2c3d` | Kurz-Hash, verlinkt auf den Commit in GitHub |
| Deploy-Zeitpunkt | `13.12.2026, 21:45 MEZ (2026-12-13T20:45:00Z)` | deutsche Zeit mit MEZ/MESZ, dahinter UTC im ISO-Format |

Unten der Link „Zur Startseite“.

### Maschinenlesbar `/info.json`

```json
{
  "name": "synachain-hello",
  "version": "0.2.0",
  "commit": "a1b2c3d",
  "commitUrl": "https://github.com/Cloudia-ALM/synachain-btp-demo/commit/a1b2c3d",
  "commitDirty": false,
  "deployedAt": "2026-12-13T20:45:00Z"
}
```

Antwort mit Status `200` und `Content-Type: application/json`.

## 4. Daten und Schnittstellen

| Angabe | Quelle |
| --- | --- |
| Name, Version | `app/package.json` (zur Laufzeit gelesen) |
| Commit-Stand, Deploy-Zeitpunkt | Datei `app/build-info.json`, die vor dem Deployment erzeugt wird |

**Warum eine Datei:** `cf push` lädt das Git-Verzeichnis nicht mit hoch, die App kann den
Commit also nicht selbst ermitteln. Auch Cloud Foundry kennt keinen Deploy-Zeitpunkt, den die App
abfragen könnte (die Startzeit ändert sich bei jedem Neustart).

**Deploy-Skript `deploy.sh`** im Projektordner ersetzt den bisherigen Aufruf `cf push`:

1. Kurz-Hash des aktuellen Commits ermitteln und prüfen, ob es nicht committete Änderungen gibt.
2. Aktuellen Zeitpunkt in UTC ermitteln.
3. Beides in `app/build-info.json` schreiben.
4. `cf push` ausführen.

`app/build-info.json` wird nicht ins Repository eingecheckt (Eintrag in `.gitignore`).
Ein direktes `cf push` ohne Skript funktioniert weiterhin; die Info-Seite zeigt dann „unbekannt“.

Keine Aufrufe anderer Systeme, keine neuen npm-Abhängigkeiten. Die Umrechnung in deutsche Zeit
nutzt die in Node.js eingebaute Zeitzonen-Unterstützung (`Europe/Berlin`).

## 5. Fehlerfälle und Sonderfälle

| Situation | Erwartetes Verhalten |
| --- | --- |
| Lokaler Start ohne `build-info.json` | Commit-Stand und Deploy-Zeitpunkt zeigen „unbekannt“, in JSON `null`; Seite lädt normal |
| Deployment mit `cf push` statt `deploy.sh` | wie oben: „unbekannt“ |
| `build-info.json` ist beschädigt oder unvollständig | fehlende Angaben „unbekannt“; Fehler wird ins Log geschrieben, die Seite lädt trotzdem |
| Deployment mit nicht committeten Änderungen | Commit-Stand mit Zusatz „(mit lokalen Änderungen)“, in JSON `commitDirty: true` |
| Commit-Stand unbekannt | kein Link, nur der Text „unbekannt“ |
| Commit noch nicht nach GitHub gepusht | Link führt auf GitHub ins Leere; akzeptiert, da nach Prozess nur gemergte Stände deployt werden |

## 6. Abdeckung der Akzeptanzkriterien

| Akzeptanzkriterium (aus Requirement) | Abgedeckt in Abschnitt |
| --- | --- |
| AK1: Versionsnummer sichtbar | 3 (Info-Seite, Zeile Version), 4 |
| AK2: Commit-Stand sichtbar und GitHub zuordenbar | 3 (Kurz-Hash mit Link), 4 (deploy.sh) |
| AK3: Deploy-Zeitpunkt mit Zeitzone | 3 (MEZ/MESZ und UTC), 4 |
| AK4: Neues Deployment zeigt neuen Stand | 4 (Datei wird bei jedem Deployment neu erzeugt) |
| AK5: „unbekannt“, Seite funktioniert trotzdem | 5 |

## 7. Testansatz

| Test | Prüft | Art |
| --- | --- | --- |
| T1: Nach Deployment mit `deploy.sh` `/info` aufrufen: Version entspricht `package.json` | AK1 | manuell, Testfall in Cloud ALM |
| T2: Commit-Stand entspricht `git log -1`, Link öffnet den Commit in GitHub | AK2 | manuell, Testfall in Cloud ALM |
| T3: Deploy-Zeitpunkt passt zum Zeitpunkt des Deployments, mit MEZ/MESZ und UTC | AK3 | manuell, Testfall in Cloud ALM |
| T4: Zweites Deployment mit neuem Commit: Commit-Stand und Zeitpunkt ändern sich | AK4 | manuell, Testfall in Cloud ALM |
| T5: Lokal ohne `build-info.json` starten: „unbekannt“, Status `200` | AK5 | automatisiert (Unit-Test) und manuell |
| T6: `/info.json` liefert gültiges JSON mit allen Feldern | AK1–AK3 | automatisiert (Unit-Test) |
| T7: Link „Info zur Version“ auf der Startseite führt zu `/info` | Abschnitt 3 | manuell |

Unit-Tests mit dem eingebauten Test-Runner von Node.js (`node --test`), ohne zusätzliche Pakete.

## 8. Nicht im Umfang

- Anmeldung oder Zugriffsschutz für `/info` und `/info.json`
- Historie früherer Deployments
- Automatisches Deployment (GitHub Actions) oder Deployment über den Cloud Transport Management Service
- Automatisches Hochzählen der Versionsnummer; sie wird im Feature von Hand in `package.json` gesetzt
- Anzeige der Branch-Namen oder Commit-Nachrichten

## Entscheidungen zu den offenen Fragen des Requirements

| Frage | Entscheidung (13.12.2026, Thomas Frömmel) |
| --- | --- |
| Erreichbarkeit | eigene Seite `/info` und Link von der Startseite |
| Format | HTML-Seite und zusätzlich `/info.json` |
| Zeitzone | deutsche Zeit (MEZ/MESZ) und zusätzlich UTC |
