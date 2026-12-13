# SynaChain BTP Demo

Technische Demo: eine minimale Node.js-App auf SAP BTP (Cloud Foundry), die später aus SAP Cloud ALM aufgerufen wird.

## Struktur

```
app/            Node.js-App (ohne npm-Abhängigkeiten)
  server.js     HTTP-Server: "/" Hallo-Seite, "/info" und "/info.json" Version und Deploy-Stand, "/health" Status
  info.js       Version, Commit-Stand und Deploy-Zeitpunkt (aus package.json und build-info.json)
  package.json  Start- und Testskript für den Node.js-Buildpack
  test/         Unit-Tests (node --test)
manifest.yml    Deployment-Beschreibung für `cf push`
deploy.sh       Deployment: erzeugt app/build-info.json und ruft `cf push` auf
docs/           Projektdokumentation und Screenshots
```

## Umgebung

| | |
|---|---|
| Subaccount | `synachain-dev` |
| CF API Endpoint | `https://api.cf.eu22.hana.ondemand.com` |
| Org / Space | `Synaworks GmbH_synachain-dev` / `dev` |
| Entwicklungsumgebung | SAP Business Application Studio, Dev Space `synachain_demo` |
| App-URL | `https://synachain-hello-dev.cfapps.eu22.hana.ondemand.com` |

## Lokal starten

```bash
cd app
npm start        # http://localhost:8080
npm test         # Unit-Tests
```

## Deployen

```bash
cf login -a https://api.cf.eu22.hana.ondemand.com --sso
./deploy.sh      # im Projektordner: schreibt Commit und Zeitpunkt nach app/build-info.json, dann cf push
cf apps          # Status und URL anzeigen
cf logs synachain-hello --recent
```

## Dokumentation

- [BTP-Setup-Protokoll](docs/01-btp-setup.md)
- [Deployment-Protokoll](docs/02-deployment.md)
