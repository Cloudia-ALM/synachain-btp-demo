# BTP-Setup – Protokoll

Technische Demo: kleine App auf SAP BTP (Cloud Foundry), aufrufbar aus SAP Cloud ALM.

## Stand

| Schritt | Status | Datum |
|---|---|---|
| Subaccount `synachain-dev` angelegt | ✅ erledigt | 2026-12-08 |
| Cloud Foundry Environment im Subaccount aktiviert | ✅ erledigt | 2026-12-08 |
| Space `dev` angelegt | ✅ erledigt | 2026-12-08 |
| Entitlement *Cloud Foundry Runtime* (Memory-Quota): war vorhanden (200 Units), auf 1 Unit = 1 GB reduziert | ✅ erledigt | 2026-12-08 |
| Entscheidung: Entwicklung im **SAP Business Application Studio** (statt lokal) | ✅ entschieden | 2026-12-08 |
| Anrecht *SAP Business Application Studio*, Plan `free` hinzufügen | ✅ erledigt | 2026-12-08 |
| BAS abonnieren (*Instanzen und Abonnements*), Plan `free` | ✅ erledigt | 2026-12-08 |
| Rollensammlung `Business_Application_Studio_Developer` zuweisen | ✅ erledigt | 2026-12-08 |
| Dev Space `synachain_demo` (*Full Stack Cloud Application*) anlegen | ✅ erledigt | 2026-12-08 |
| Im Dev Space bei Cloud Foundry anmelden (Org/Space `dev`) | ✅ erledigt | 2026-12-08 |

## Schritt 3: Space anlegen

Im Subaccount → *Cloud Foundry Environment* → *Space anlegen*.

- Name: `dev`
- Rollen für den anlegenden Benutzer: **Space-Entwickler** (darf deployen) und **Space-Manager** (darf Mitglieder/Rollen verwalten)
- *Space-Supportmitarbeiter* und *Space-Prüfer* (nur lesend) werden nicht benötigt

![Space anlegen](images/01-space-anlegen.png)

## Cloud-Foundry-Umgebung: Eckdaten

Subaccount → *Übersicht* → Reiter *Cloud-Foundry-Umgebung*:

| Feld | Wert |
|---|---|
| API Endpoint | `https://api.cf.eu22.hana.ondemand.com` (für `cf login -a …`) |
| Org Name | `Synaworks GmbH_synachain-dev` |
| Org Memory Limit | 204.800 MB (Obergrenze der Org; zugeteilt wird über Anrechte/Spacekontingente) |

![Subaccount-Übersicht mit Cloud-Foundry-Umgebung](images/02-subaccount-cf-uebersicht.png)

## Hinweis zur deutschen Oberfläche

Im deutschsprachigen BTP-Cockpit heißen **Entitlements** „**Anrechte**“ (linkes Menü bzw. Reiter in der Subaccount-Übersicht).

## Anrechte (Entitlements) des Subaccounts

Linkes Menü → *Anrechte* → *Bearbeiten*.

- **Cloud Foundry Runtime** (`APPLICATION_RUNTIME`, Plan `MEMORY`) war bereits mit 200 Units zugeordnet. Für die Demo auf **1 Unit (= 1 GB)** begrenzt.
- Für spätere Schritte bereits vorhanden: **Authorization and Trust Management Service** (`xsuaa`, Plan `application`) für Login/SSO, **Cloud Identity Services** (`identity`), **Application Logging** (`application-logs`, Plan `lite`).
- Änderungen erst nach **Sichern** wirksam.

![Anrechte mit Cloud Foundry Runtime](images/03-anrechte-cf-runtime.webp)

## SAP Business Application Studio (BAS) einrichten

### 1. Anrecht hinzufügen

*Anrechte* → *Bearbeiten* → *Servicepläne hinzufügen* → „SAP Business Application Studio“ → Plan **free** (Kostenlose Stufe).

Einschränkungen des Free-Plans: max. 2 Dev Spaces pro Benutzer, nur 1 gleichzeitig im Status RUNNING, max. 4 GB pro Dev Space, nur Community-Support.

![Anrecht BAS free](images/04-anrecht-bas-free.png)

### 2. Abonnieren

*Services → Instanzen und Abonnements* → *Erstellen* → Service *SAP Business Application Studio*, Plan `free`.

![BAS abonnieren](images/05-bas-abonnieren.png)

### 3. Rollensammlung zuweisen

*Sicherheit → Benutzer* → eigenen Benutzer wählen → Reiter *Rollensammlungen* → *Rollensammlung zuordnen* → `Business_Application_Studio_Developer`.

![Rollensammlung zuweisen](images/06-rolle-bas-developer.webp)

### 4. Dev Space anlegen

BAS über den Link beim Abonnement öffnen → *Create Dev Space* → Name `synachain_demo`, Typ **Full Stack Cloud Application** (enthält Node.js, cf CLI, MTA Build Tool).

![BAS Willkommen](images/07-bas-willkommen.png)
![Dev Space anlegen](images/08-devspace-anlegen.png)
![Dev Space läuft](images/09-devspace-running.webp)

Hinweis Free-Plan: Es kann nur ein Dev Space gleichzeitig laufen; bei Inaktivität wird er automatisch gestoppt und lässt sich in der Dev-Space-Liste wieder starten.

### 5. Im Dev Space bei Cloud Foundry anmelden

Dev Space öffnen (Klick auf den Namen) → *Terminal → New Terminal*:

```bash
cf login -a https://api.cf.eu22.hana.ondemand.com --sso
```

Den angezeigten Link (`https://login.cf.eu22.hana.ondemand.com/passcode`) im Browser öffnen, den temporären Code kopieren und einfügen. Ein Code gilt nur einmal und kurz; bei „Invalid passcode“ einfach einen neuen holen. Org und Space werden automatisch gewählt, wenn es nur je einen gibt.

Kontrolle:

```bash
cf target
```

![CF-Login im Terminal](images/10-cf-login-terminal.png)

Alternativ geht es über die Oberfläche: `F1` → *CF: Login to Cloud Foundry*.

## Begriffe

- **Global Account**: Vertrags-/Abrechnungsebene bei SAP
- **Subaccount**: Bereich mit Region, Services und Berechtigungen; hier `synachain-dev`
- **Cloud Foundry Org**: wird beim Aktivieren der CF-Umgebung pro Subaccount erzeugt
- **Space**: Bereich innerhalb der Org, in den Apps deployt werden; hier `dev`
- **Entitlement**: Kontingent eines Services, das dem Subaccount zugewiesen wird; ohne Quota kein Deployment
