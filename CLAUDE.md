# synachain-btp-demo – Projektregeln

Demo-Anwendung für den SynaChain-Prozess. Der Prozessstandard (Freigabepunkte, ID-Kette,
Vorlagen) steht in `../CLAUDE.md` und gilt hier vollständig. Vorlagen: `../templates/`.

## Projekt

|                   |                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------- |
| Repository        | `https://github.com/Cloudia-ALM/synachain-btp-demo`                                          |
| Anwendung         | `synachain-hello` (Node.js, ohne npm-Abhängigkeiten, Code in `app/`)                         |
| App-URL           | `https://synachain-hello-dev.cfapps.eu22.hana.ondemand.com`                                  |
| Health-Check      | `/health`                                                                                    |
| Cloud Foundry     | API `https://api.cf.eu22.hana.ondemand.com`, Org `Synaworks GmbH_synachain-dev`, Space `dev` |
| Cloud-ALM-Projekt | S/4 Einführung Synaworks (Sandbox)                                                           |

## Ablage der Prozessartefakte

- Funktionale Spezifikationen: `docs/specs/<ID>-<kurzname>.md`
- Technische Dokumentation: `docs/tech/<ID>-<kurzname>.md`
- Testfälle: `docs/tests/<REQ-ID>-testfall-<kurzname>.json` als Quelle, daraus die Upload-Datei
  `.xlsx` mit `..\tools\new-testcases-xlsx.ps1` (siehe `../CLAUDE.md`, „Testfälle per Excel“)
- Lösungsdokumentation (Ist-Zustand): `docs/solution/synachain-hello.md`,
  abgeglichen mit dem Bibliothekselement „synachain-hello“ in Cloud ALM
  (Bibliothekstyp Anwendung, Elementtyp „Benutzerdefinierte Erweiterung“, ID 15-1)
- Technische Details (Repository, Laufzeit, Deployment) gehören zum Bibliothekselement
  „synachain-hello - Node.js“ (Bibliothekstyp Entwicklung, ID 15-2), das der Anwendung zugeordnet ist
- Die bestehenden Protokolle `docs/01-btp-setup.md` und `docs/02-deployment.md` bleiben unverändert.

## Versionen und Änderungsliste

- Jedes Feature, das deployt wird, erhöht die Version in `app/package.json` (Minor-Stelle, z. B. 0.4.0 → 0.5.0).
- Im selben Pull Request kommt ein Eintrag in `app/changelog.json` hinzu: `version`, `date`
  (geplanter Deploy-Tag, `JJJJ-MM-TT`), `feature`, `requirement`, `title` (Kurztitel des Requirements),
  `pullRequest` (Nummer). Die App zeigt die Liste auf `/changes` (Feature 6-6, Requirement 3-668).
- Die PR-Nummer vor dem Öffnen per `gh api repos/Cloudia-ALM/synachain-btp-demo/issues?state=all`
  ermitteln (nächste freie Nummer) und nach dem Öffnen prüfen.
- Ein Unit-Test schlägt fehl, wenn zur Version in `package.json` kein Eintrag existiert.

## Lokal testen

```bash
cd app
npm start        # http://localhost:8080
npm test         # Unit-Tests mit node --test
```

## Deployment

Bisher wird aus dem BAS Dev Space `synachain_demo` deployt (Repo dort per Pull aktualisieren):

```bash
cf login -a https://api.cf.eu22.hana.ondemand.com --sso
./deploy.sh      # im Projektordner: erzeugt app/build-info.json, dann cf push
cf app synachain-hello
```

Offener Punkt: Deployment auch lokal mit der cf-CLI oder später per GitHub Actions.
Bis das geklärt ist, nach dem Merge den Nutzer bitten, in BAS zu pullen und `./deploy.sh` auszuführen,
und anschließend `/info.json` prüfen: `commit` muss dem gemergten Stand auf `main` entsprechen.

## Hinweis Stack

Der Stack `cflinuxfs4` ist veraltet, ab 15.02.2027 ist `cflinuxfs5` Standard.
Vor dem Stichtag `stack:` in `manifest.yml` umstellen und testen.
