// HTTP-Tests für Feature 6-4 (Requirement 3-660): Startseite, /info, /info.json, /health.
const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer, infoPage } = require("../server");

let server;
let base;

test.before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

test.after(() => server.close());

test("T7: Startseite verlinkt auf /info", async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /<a href="\/info">Info zur Version<\/a>/);
});

test("T5: /info liefert 200, auch ohne build-info.json", async () => {
  const res = await fetch(`${base}/info`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Info zur Version/);
  assert.match(html, /<a href="\/">Zur Startseite<\/a>/);
});

test("T6: /info.json liefert gültiges JSON mit allen Feldern", async () => {
  const res = await fetch(`${base}/info.json`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /application\/json/);
  const body = await res.json();
  for (const key of ["name", "version", "commit", "commitUrl", "commitDirty", "deployedAt"]) {
    assert.ok(key in body, `Feld ${key} fehlt`);
  }
});

test("/health bleibt unverändert", async () => {
  const res = await fetch(`${base}/health`);
  assert.deepEqual(await res.json(), { status: "UP" });
});

test("Info-Seite zeigt Commit-Link, Hinweis auf lokale Änderungen und beide Zeitzonen", () => {
  const html = infoPage({
    name: "synachain-hello",
    version: "0.2.0",
    commit: "a1b2c3d",
    commitUrl: "https://github.com/Cloudia-ALM/synachain-btp-demo/commit/a1b2c3d",
    commitDirty: true,
    deployedAt: "2026-12-13T20:45:00Z",
  });
  assert.match(html, /<a href="https:\/\/github.com\/Cloudia-ALM\/synachain-btp-demo\/commit\/a1b2c3d">a1b2c3d<\/a> \(mit lokalen Änderungen\)/);
  assert.match(html, /13\.12\.2026, 21:45 MEZ \(2026-12-13T20:45:00Z\)/);
});

test("Info-Seite zeigt 'unbekannt' ohne Link", () => {
  const html = infoPage({ name: "synachain-hello", version: "0.2.0", commit: null, commitUrl: null, commitDirty: null, deployedAt: null });
  assert.equal((html.match(/unbekannt/g) || []).length, 2);
  assert.doesNotMatch(html, /github\.com/);
});
