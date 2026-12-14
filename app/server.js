// Minimal-App für die SynaChain-BTP-Demo.
// Nutzt nur eingebaute Node.js-Module, braucht also keine npm-Pakete.
const http = require("http");
const { getInfo, formatGermanTime } = require("./info");

// Cloud Foundry gibt den Port über die Umgebungsvariable PORT vor.
const port = process.env.PORT || 8080;

// VCAP_APPLICATION enthält Infos zur laufenden App (Name, Space, Org …), lokal nicht vorhanden.
const vcap = process.env.VCAP_APPLICATION ? JSON.parse(process.env.VCAP_APPLICATION) : null;

const UNKNOWN = "unbekannt";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: "72", Arial, sans-serif; margin: 3rem; color: #1d2d3e; }
    h1 { color: #0a6ed1; }
    p.meta { color: #556b82; font-size: 0.9rem; }
    a { color: #0a6ed1; }
    table { border-collapse: collapse; margin: 1rem 0; }
    th, td { text-align: left; padding: 0.4rem 1.5rem 0.4rem 0; border-bottom: 1px solid #d9d9d9; }
    th { color: #556b82; font-weight: normal; }
  </style>
</head>
<body>
${body}
</body>
</html>`;
}

// Versionszeile der Startseite (Feature 6-5, Requirement 3-667), gleiche Quelle wie /info.
function versionLine(info) {
  let commit = UNKNOWN;
  if (info.commit) {
    commit = escapeHtml(info.commit);
    if (info.commitDirty) commit += " (mit lokalen Änderungen)";
  }
  return `Version ${escapeHtml(info.version || UNKNOWN)} · Commit ${commit}`;
}

function homePage(info) {
  const runtime = vcap
    ? `App: ${escapeHtml(vcap.application_name)} · Space: ${escapeHtml(vcap.space_name)} · Org: ${escapeHtml(vcap.organization_name)}`
    : "Lokal gestartet (nicht auf Cloud Foundry)";
  return page(
    "SynaChain BTP Demo",
    `  <h1>Hallo aus der SAP BTP!</h1>
  <p>Diese Seite läuft als Node.js-App in Cloud Foundry.</p>
  <p class="meta">${runtime}<br>Serverzeit: ${new Date().toISOString()}</p>
  <p><a href="/info">Info zur Version</a></p>
  <p class="meta">${versionLine(info)}</p>`
  );
}

function infoPage(info) {
  let commit = UNKNOWN;
  if (info.commit) {
    commit = `<a href="${escapeHtml(info.commitUrl)}">${escapeHtml(info.commit)}</a>`;
    if (info.commitDirty) commit += " (mit lokalen Änderungen)";
  }
  const deployed = info.deployedAt
    ? `${escapeHtml(formatGermanTime(info.deployedAt))} (${escapeHtml(info.deployedAt)})`
    : UNKNOWN;
  return page(
    "Info zur Version – SynaChain BTP Demo",
    `  <h1>Info zur Version</h1>
  <table>
    <tr><th>Anwendung</th><td>${escapeHtml(info.name)}</td></tr>
    <tr><th>Version</th><td>${escapeHtml(info.version || UNKNOWN)}</td></tr>
    <tr><th>Commit-Stand</th><td>${commit}</td></tr>
    <tr><th>Deploy-Zeitpunkt</th><td>${deployed}</td></tr>
  </table>
  <p><a href="/">Zur Startseite</a></p>`
  );
}

function send(res, contentType, body) {
  res.writeHead(200, { "Content-Type": contentType });
  res.end(body);
}

function handler(req, res) {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/health") return send(res, "application/json", JSON.stringify({ status: "UP" }));
  if (path === "/info.json") return send(res, "application/json; charset=utf-8", JSON.stringify(getInfo(), null, 2));
  if (path === "/info") return send(res, "text/html; charset=utf-8", infoPage(getInfo()));
  return send(res, "text/html; charset=utf-8", homePage(getInfo()));
}

function createServer() {
  return http.createServer(handler);
}

if (require.main === module) {
  createServer().listen(port, () => console.log(`SynaChain-Demo läuft auf Port ${port}`));
}

module.exports = { createServer, infoPage, homePage };
