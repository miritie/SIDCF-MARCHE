#!/usr/bin/env bash
set -euo pipefail
BRANCH=$(git rev-parse --abbrev-ref HEAD)
STAMP=$(date +"%Y%m%d-%H%M")
TAG="checkpoint-${STAMP}"

echo "[i] Sauvegarde rapide → commit + tag"
git add -A
git commit -m "chore(checkpoint): ${BRANCH} @ ${STAMP}"
git tag -a "${TAG}" -m "checkpoint ${BRANCH} ${STAMP}"
git push
git push origin --tags
echo "✔ Checkpoint créé et poussé : ${TAG}"
