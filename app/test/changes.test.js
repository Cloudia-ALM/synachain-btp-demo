// Tests für Feature 6-6 (Requirement 3-668): Seite "Änderungen je Version".
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createServer, changesPage, homePage } = require("../server");
const { readChangelog, compareVersions, sortNewestFirst, formatDate } = require("../changes");
const pkg = require("../package.json");

const sample = [
  { version: "0.2.0", date: "2026-12-13", feature: "6-4", requirement: "3-660", title: "Info-Seite", pullRequest: 3 },
  { version: "0.10.0", date: "2027-01-10", feature: "6-9", requirement: "3-700", title: "Später", pullRequest: 9 },
  { version: "0.1.0", date: "2026-12-08", feature: null, requirement: null, title: "Erste Version", pullRequest: null },
];

function versionsInOrder(html) {
  return [...html.matchAll(/<tr[^>]*>\s*<td>(\d+\.\d+\.\d+)/g)].map((m) => m[1]);
}

test("T4: Seite sortiert nach Version absteigend, auch über 0.9 hinaus", () => {
  assert.deepEqual(versionsInOrder(changesPage(sample, "0.2.0")), ["0.10.0", "0.2.0", "0.1.0"]);
  assert.ok(compareVersions("0.10.0", "0.9.1") > 0);
  assert.deepEqual(sortNewestFirst(sample).map((e) => e.version), ["0.10.0", "0.2.0", "0.1.0"]);
});

test("T4: laufende Version ist hervorgehoben und als 'läuft' markiert", () => {
  const html = changesPage(sample, "0.2.0");
  assert.match(html, /<tr class="current">\s*<td>0\.2\.0 \(läuft\)<\/td>/);
  assert.equal((html.match(/class="current"/g) || []).length, 1);
  assert.doesNotMatch(html, /fehlt ein Eintrag/);
});

test("T4: Zeile zeigt Datum, Feature, Requirement, Änderung und PR-Link", () => {
  const html = changesPage(sample, "0.2.0");
  assert.match(html, /<td>13\.12\.2026<\/td>\s*<td>6-4<\/td>\s*<td>3-660<\/td>\s*<td>Info-Seite<\/td>/);
  assert.match(html, /<a href="https:\/\/github\.com\/Cloudia-ALM\/synachain-btp-demo\/pull\/3">#3<\/a>/);
});

test("Eintrag ohne Feature, Requirement oder PR zeigt '–'", () => {
  const html = changesPage(sample, "0.2.0");
  assert.match(html, /<td>0\.1\.0<\/td>\s*<td>08\.12\.2026<\/td>\s*<td>–<\/td>\s*<td>–<\/td>\s*<td>Erste Version<\/td>\s*<td>–<\/td>/);
});

test("Laufende Version ohne Eintrag: Hinweis, nichts hervorgehoben", () => {
  const html = changesPage(sample, "0.3.0");
  assert.match(html, /Für die laufende Version 0\.3\.0 fehlt ein Eintrag/);
  assert.doesNotMatch(html, /class="current"/);
});

test("Texte aus changelog.json werden maskiert", () => {
  const html = changesPage([{ version: "1.0.0", title: "<script>x</script>" }], "1.0.0");
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&#60;script&#62;/);
});

test("T5: changelog.json enthält einen Eintrag für die Version aus package.json", () => {
  const entries = readChangelog();
  assert.ok(Array.isArray(entries), "changelog.json fehlt oder ist beschädigt");
  const entry = entries.find((e) => e.version === pkg.version);
  assert.ok(entry, `Kein Eintrag für Version ${pkg.version} in app/changelog.json`);
  assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(entry.title, "Eintrag braucht einen Titel");
});

test("T5: changelog.json hat keine doppelten Versionen", () => {
  const versions = readChangelog().map((e) => e.version);
  assert.equal(new Set(versions).size, versions.length);
});

test("T6: fehlende oder beschädigte changelog.json ergibt null und einen Hinweis", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "changes-"));
  const broken = path.join(dir, "changelog.json");
  fs.writeFileSync(broken, "{kein json");
  const log = console.error;
  console.error = () => {};
  try {
    assert.equal(readChangelog(path.join(dir, "fehlt.json")), null);
    assert.equal(readChangelog(broken), null);
  } finally {
    console.error = log;
    fs.rmSync(dir, { recursive: true, force: true });
  }
  assert.match(changesPage(null, "0.4.0"), /Keine Änderungsliste vorhanden/);
});

test("T6: /changes liefert 200 mit der Tabelle", async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  try {
    const res = await fetch(`http://localhost:${server.address().port}/changes`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<h1>Änderungen je Version<\/h1>/);
    assert.equal(versionsInOrder(html)[0], pkg.version);
  } finally {
    server.close();
  }
});

test("Startseite verlinkt auf /changes", () => {
  assert.match(homePage({ version: "0.4.0" }), /<a href="\/changes">Änderungen je Version<\/a>/);
});

test("formatDate wandelt ISO-Datum ins deutsche Format", () => {
  assert.equal(formatDate("2026-12-21"), "21.12.2026");
  assert.equal(formatDate(null), null);
});
