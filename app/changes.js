// Änderungen je Version (Feature 6-6, Requirement 3-668).
// Quelle ist app/changelog.json im Repository. Jeder Feature-PR, der die Version erhöht,
// ergänzt dort einen Eintrag. Zur Laufzeit gibt es keine Aufrufe von GitHub oder Cloud ALM.
const fs = require("fs");
const path = require("path");

const DEFAULT_CHANGELOG = path.join(__dirname, "changelog.json");

// Liest changelog.json. Fehlt die Datei oder ist sie beschädigt, ist das Ergebnis null
// und der Fehler wird geloggt; die Seite zeigt dann einen Hinweis.
function readChangelog(file = DEFAULT_CHANGELOG) {
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!Array.isArray(data)) throw new Error("keine Liste");
    return data.filter((entry) => entry && typeof entry.version === "string");
  } catch (err) {
    console.error(`changelog.json nicht lesbar: ${err.message}`);
    return null;
  }
}

// Vergleicht Versionen wie "0.10.0" und "0.9.1" numerisch, Teil für Teil.
function compareVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

// Neueste Version zuerst, unabhängig von der Reihenfolge in der Datei.
function sortNewestFirst(entries) {
  return [...entries].sort((a, b) => compareVersions(b.version, a.version));
}

// "2026-12-14" -> "14.12.2026"; alles andere bleibt, wie es ist.
function formatDate(value) {
  const m = typeof value === "string" && value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : value || null;
}

module.exports = { readChangelog, compareVersions, sortNewestFirst, formatDate, DEFAULT_CHANGELOG };
