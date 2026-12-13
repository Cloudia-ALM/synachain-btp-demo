#!/usr/bin/env bash
# Deployt synachain-hello nach Cloud Foundry und gibt der App Commit-Stand und
# Deploy-Zeitpunkt für die Info-Seite mit (Feature 6-4, Requirement 3-660).
# Aufruf im Projektordner: ./deploy.sh   (weitere Argumente gehen an cf push)
set -euo pipefail
cd "$(dirname "$0")"

commit="$(git rev-parse --short HEAD)"
if [ -n "$(git status --porcelain)" ]; then dirty=true; else dirty=false; fi
deployed_at="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

cat > app/build-info.json <<EOF
{
  "commit": "${commit}",
  "dirty": ${dirty},
  "deployedAt": "${deployed_at}"
}
EOF

echo "Build-Info: Commit ${commit} (lokale Änderungen: ${dirty}), Deploy ${deployed_at}"
if [ "${dirty}" = true ]; then
  echo "Hinweis: Es gibt nicht committete Änderungen. Nach dem Prozess wird nur der gemergte Stand deployt."
fi

cf push "$@"
