# SynaChain BTP Demo

Technische Demo: eine minimale Node.js-App auf SAP BTP (Cloud Foundry), die später aus SAP Cloud ALM aufgerufen wird.

## Struktur

```
app/            Node.js-App (ohne npm-Abhängigkeiten)
  server.js     HTTP-Server: "/" liefert eine Hallo-Seite, "/health" den Status
  package.json  Startskript für den Node.js-Buildpack
manifest.yml    Deployment-Beschreibung für `cf push`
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
```

## Deployen

```bash
cf login -a https://api.cf.eu22.hana.ondemand.com --sso
cf push          # im Projektordner, liest manifest.yml
cf apps          # Status und URL anzeigen
cf logs synachain-hello --recent
```

## Dokumentation

- [BTP-Setup-Protokoll](docs/01-btp-setup.md)
- [Deployment-Protokoll](docs/02-deployment.md)
