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
