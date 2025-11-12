#!/usr/bin/env bash
set -euo pipefail
NAME="${1:-}"
if [ -z "${NAME}" ]; then
  echo "Usage: scripts/new-feature.sh <slug-court>"
  exit 1
fi
git checkout dev
git pull --ff-only
BR="feat/${NAME}"
git checkout -b "${BR}"
echo "✔ Branche créée : ${BR} (depuis dev)"
