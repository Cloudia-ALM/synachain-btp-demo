// Minimal-App für die SynaChain-BTP-Demo.
// Nutzt nur das in Node.js eingebaute http-Modul, braucht also keine npm-Pakete.
const http = require("http");

// Cloud Foundry gibt den Port über die Umgebungsvariable PORT vor.
const port = process.env.PORT || 8080;

// VCAP_APPLICATION enthält Infos zur laufenden App (Name, Space, Org …), lokal nicht vorhanden.
const vcap = process.env.VCAP_APPLICATION ? JSON.parse(process.env.VCAP_APPLICATION) : null;

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "UP" }));
    return;
  }

  const info = vcap
    ? `App: ${vcap.application_name} · Space: ${vcap.space_name} · Org: ${vcap.organization_name}`
    : "Lokal gestartet (nicht auf Cloud Foundry)";

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(`<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <title>SynaChain BTP Demo</title>
  <style>
    body { font-family: "72", Arial, sans-serif; margin: 3rem; color: #1d2d3e; }
    h1 { color: #0a6ed1; }
    p.meta { color: #556b82; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>Hallo aus der SAP BTP!</h1>
  <p>Diese Seite läuft als Node.js-App in Cloud Foundry.</p>
  <p class="meta">${info}<br>Serverzeit: ${new Date().toISOString()}</p>
</body>
</html>`);
});

server.listen(port, () => console.log(`SynaChain-Demo läuft auf Port ${port}`));
