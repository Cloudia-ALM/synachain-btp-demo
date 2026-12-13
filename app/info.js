// Versions- und Deploy-Informationen für die Info-Seite (Feature 6-4, Requirement 3-660).
// Name und Version stammen aus package.json, Commit und Deploy-Zeitpunkt aus build-info.json,
// die deploy.sh vor dem cf push erzeugt. Fehlt etwas, ist der Wert null ("unbekannt").
const fs = require("fs");
const path = require("path");

const REPO_URL = "https://github.com/Cloudia-ALM/synachain-btp-demo";
const DEFAULT_BUILD_INFO = path.join(__dirname, "build-info.json");
const pkg = require("./package.json");

// Liest build-info.json. Fehlt die Datei, ist das normal (lokal, direktes cf push).
// Ist sie beschädigt, wird der Fehler geloggt und mit leeren Angaben weitergemacht.
function readBuildInfo(file = DEFAULT_BUILD_INFO) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (err) {
    if (err.code !== "ENOENT") console.error(`build-info.json nicht lesbar: ${err.message}`);
    return {};
  }
  try {
    const data = JSON.parse(raw);
    return data && typeof data === "object" ? data : {};
  } catch (err) {
    console.error(`build-info.json ist kein gültiges JSON: ${err.message}`);
    return {};
  }
}

function validCommit(value) {
  return typeof value === "string" && /^[0-9a-f]{7,40}$/i.test(value) ? value : null;
}

function validTimestamp(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;
}

// Liefert die Angaben für /info und /info.json.
function getInfo(buildInfo = readBuildInfo()) {
  const commit = validCommit(buildInfo.commit);
  return {
    name: pkg.name,
    version: pkg.version,
    commit,
    commitUrl: commit ? `${REPO_URL}/commit/${commit}` : null,
    commitDirty: commit ? buildInfo.dirty === true : null,
    deployedAt: validTimestamp(buildInfo.deployedAt),
  };
}

// "13.12.2026, 21:45 MEZ" bzw. "MESZ" im Sommer.
function formatGermanTime(iso) {
  const date = new Date(iso);
  const text = new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  const offset = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Berlin",
    timeZoneName: "shortOffset",
  })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName").value;
  return `${text} ${offset === "GMT+2" ? "MESZ" : "MEZ"}`;
}

module.exports = { readBuildInfo, getInfo, formatGermanTime, REPO_URL };
