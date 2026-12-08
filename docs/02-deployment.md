# Deployment – Protokoll

Erstes Deployment der Hello-World-App `synachain-hello` in Cloud Foundry, am 2026-12-08.

## Ablauf im Überblick

```
Windows-Rechner (lokal)            GitHub                         SAP BTP
docs/, app/, manifest.yml  --push-->  Cloudia-ALM/              <--clone--  BAS Dev Space
                                      synachain-btp-demo                   synachain_demo
                                                                               |
                                                                            cf push
                                                                               v
                                                                   CF Space dev: synachain-hello
```

- **GitHub** ist der zentrale Ablageort für Code und Doku (Codehistorie).
- **Lokal** (Windows, Git for Windows) wird vor allem die Doku gepflegt.
- **BAS** dient zum Entwickeln und Deployen; der Stand wird per Pull/Push mit GitHub abgeglichen.

## 1. Lokales Repo nach GitHub pushen

Einmalig: Git installieren und Autor setzen.

```powershell
winget install Git.Git
git config --global user.name "…"
git config --global user.email "…"
```

Leeres privates Repo `synachain-btp-demo` auf GitHub anlegen (ohne README, .gitignore oder Lizenz), dann im Projektordner:

```powershell
git remote add origin https://github.com/Cloudia-ALM/synachain-btp-demo.git
git push -u origin main
```

Beim ersten Push öffnet der Git Credential Manager die Anmeldung im Browser; danach ist sie im Windows-Anmeldeinformationsspeicher hinterlegt.

> **Stolperfalle:** Im Terminal-Panel der Claude-Desktop-App öffnet jeder „Run“-Klick einen neuen Tab im Startordner. Ein vorheriges `cd` gilt dort also nicht mehr. Ergebnis: `fatal: not a git repository`. Lösung: `cd` und `git push` im selben Tab ausführen.

## 2. Repo in BAS klonen

Im Dev Space `synachain_demo`: `F1` → *Git: Clone* → `https://github.com/Cloudia-ALM/synachain-btp-demo.git` → *Clone from URL*.

Für private Repos verlangt BAS als Passwort ein GitHub **Personal Access Token** (fine-grained, nur dieses Repo, *Contents: Read and write*).

![Git Clone in BAS](images/11-bas-git-clone.png)

## 3. Deployen mit `cf push`

Im BAS-Terminal im Projektordner (Login siehe [BTP-Setup, Schritt 5](01-btp-setup.md)):

```bash
cf push
```

`cf push` liest `manifest.yml`, lädt den Ordner `app/` hoch, baut daraus mit dem `nodejs_buildpack` ein sogenanntes Droplet (lauffähiges Abbild) und startet es.

Ergebnis:

| | |
|---|---|
| App | `synachain-hello` |
| Route | `https://synachain-hello-dev.cfapps.eu22.hana.ondemand.com` |
| Buildpack | `nodejs_buildpack` 1.9.7 |
| Stack | `cflinuxfs4` |
| Speicher | 35 MB von 128 MB genutzt |
| Status | `running`, `ready: true` |

![cf push im BAS-Terminal](images/12-cf-push.png)

> **Hinweis Stack:** `cf push` warnt, dass der Stack `cflinuxfs4` veraltet ist. Ab 15.02.2027 wird `cflinuxfs5` Standard. Die laufende App ist nicht gefährdet; vor dem Stichtag sollte die App auf `cflinuxfs5` umgestellt und getestet werden (Eintrag `stack:` in `manifest.yml`).

## 4. Ergebnis im Browser

![App im Browser](images/13-app-im-browser.png)

## Nützliche Befehle

```bash
cf apps                              # alle Apps im Space mit Status und URL
cf app synachain-hello               # Details zu einer App
cf logs synachain-hello --recent     # letzte Logzeilen
cf restart synachain-hello           # neu starten
cf stop synachain-hello              # stoppen (spart Kontingent)
cf delete synachain-hello -r         # löschen inkl. Route
```
