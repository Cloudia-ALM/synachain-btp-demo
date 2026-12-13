// Unit-Tests für Feature 6-4 (Requirement 3-660). Aufruf: cd app && npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { readBuildInfo, getInfo, formatGermanTime, REPO_URL } = require("../info");
const pkg = require("../package.json");

function tempFile(content) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "synachain-"));
  const file = path.join(dir, "build-info.json");
  if (content !== undefined) fs.writeFileSync(file, content);
  return file;
}

test("AK1: Name und Version kommen aus package.json", () => {
  const info = getInfo({});
  assert.equal(info.name, pkg.name);
  assert.equal(info.version, pkg.version);
});

test("AK2: Commit-Stand mit Link auf GitHub", () => {
  const info = getInfo({ commit: "a1b2c3d", dirty: false, deployedAt: "2026-12-13T20:45:00Z" });
  assert.equal(info.commit, "a1b2c3d");
  assert.equal(info.commitUrl, `${REPO_URL}/commit/a1b2c3d`);
  assert.equal(info.commitDirty, false);
});

test("Sonderfall: Deployment mit lokalen Änderungen", () => {
  assert.equal(getInfo({ commit: "a1b2c3d", dirty: true }).commitDirty, true);
});

test("AK3: Deploy-Zeitpunkt in MEZ bzw. MESZ", () => {
  assert.equal(formatGermanTime("2026-12-13T20:45:00Z"), "13.12.2026, 21:45 MEZ");
  assert.equal(formatGermanTime("2026-07-01T10:00:00Z"), "01.07.2026, 12:00 MESZ");
});

test("AK5: ohne build-info.json sind Commit und Zeitpunkt null", () => {
  const info = getInfo(readBuildInfo(tempFile()));
  assert.equal(info.commit, null);
  assert.equal(info.commitUrl, null);
  assert.equal(info.commitDirty, null);
  assert.equal(info.deployedAt, null);
});

test("AK5: beschädigte build-info.json führt nicht zum Fehler", () => {
  const original = console.error;
  console.error = () => {};
  try {
    assert.deepEqual(readBuildInfo(tempFile("{kein json")), {});
  } finally {
    console.error = original;
  }
});

test("AK5: ungültige Einzelwerte werden zu null", () => {
  const info = getInfo({ commit: "<script>", deployedAt: "gestern" });
  assert.equal(info.commit, null);
  assert.equal(info.deployedAt, null);
});

test("AK4: neue build-info.json ergibt neuen Stand", () => {
  const file = tempFile(JSON.stringify({ commit: "1111111", deployedAt: "2026-12-13T10:00:00Z" }));
  assert.equal(getInfo(readBuildInfo(file)).commit, "1111111");
  fs.writeFileSync(file, JSON.stringify({ commit: "2222222", deployedAt: "2026-12-14T10:00:00Z" }));
  const info = getInfo(readBuildInfo(file));
  assert.equal(info.commit, "2222222");
  assert.equal(info.deployedAt, "2026-12-14T10:00:00Z");
});
