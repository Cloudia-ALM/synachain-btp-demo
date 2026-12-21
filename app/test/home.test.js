// Tests für Feature 6-5 (Requirement 3-667): Versionszeile auf der Startseite.
const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer, homePage } = require("../server");
const { getInfo } = require("../info");
const pkg = require("../package.json");
const V = pkg.version.replace(/\./g, "\\.");

test("T3: Startseite ohne Build-Info zeigt 'Commit unbekannt'", () => {
  // getInfo({}) entspricht einer fehlenden build-info.json, unabhängig von einer lokalen Datei.
  const html = homePage(getInfo({}));
  assert.match(html, new RegExp(`<p class="meta">Version ${V} · Commit unbekannt</p>`));
});

test("T3: Startseite liefert 200 mit Versionszeile", async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  try {
    const res = await fetch(`http://localhost:${server.address().port}/`);
    assert.equal(res.status, 200);
    assert.match(await res.text(), new RegExp(`<p class="meta">Version ${V} · Commit [^<]+</p>`));
  } finally {
    server.close();
  }
});

test("T4: Startseite mit Build-Info zeigt Version und Kurz-Hash ohne Link", () => {
  const html = homePage({ version: "0.3.0", commit: "a1b2c3d", commitUrl: "https://example.invalid", commitDirty: false });
  assert.match(html, /Version 0\.3\.0 · Commit a1b2c3d<\/p>/);
  assert.doesNotMatch(html, /example\.invalid/);
});

test("Versionszeile nennt lokale Änderungen", () => {
  const html = homePage({ version: "0.3.0", commit: "a1b2c3d", commitDirty: true });
  assert.match(html, /Commit a1b2c3d \(mit lokalen Änderungen\)/);
});

test("Versionszeile ohne Version zeigt 'Version unbekannt'", () => {
  const html = homePage({ version: null, commit: null });
  assert.match(html, /Version unbekannt · Commit unbekannt/);
});
