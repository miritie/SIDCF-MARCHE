#!/usr/bin/env bash
set -euo pipefail

# ====== À AJUSTER (une seule fois) ======
GITHUB_OWNER="miritie"     # ex: MaxenceIritie
REPO_NAME="SIDCF-MARCHE"

# Choisir UNE option :
USE_HTTPS=true         # true = HTTPS, false = SSH
GIT_EMAIL="miritie@yahoo.fr"
GIT_NAME="miritie"
# =======================================

if [ "${USE_HTTPS}" = true ]; then
  REMOTE_URL="https://github.com/${GITHUB_OWNER}/${REPO_NAME}.git"
else
  REMOTE_URL="git@github.com:${GITHUB_OWNER}/${REPO_NAME}.git"
fi

echo "[i] Configuration git locale…"
git config user.email "${GIT_EMAIL}"
git config user.name  "${GIT_NAME}"
git config init.defaultBranch main

echo "[i] Initialisation du repo si nécessaire…"
if [ ! -d .git ]; then
  git init
fi

echo "[i] Ajout fichiers & premier commit…"
git add -A
git commit -m "chore(init): scaffold prototype SIDCF-MARCHE (HTML/CSS/JS + seeds + outils)"

echo "[i] Définition de la branche principale → main"
git branch -M main

echo "[i] Ajout du remote origin…"
if git remote | grep -q '^origin$'; then
  git remote set-url origin "${REMOTE_URL}"
else
  git remote add origin "${REMOTE_URL}"
fi

echo "[i] Premier push → origin main"
git push -u origin main

echo "[i] Création branche de développement → dev"
# Crée dev depuis main
git checkout -b dev
git push -u origin dev

TAG="v0.1.0-initial"
echo "[i] Tagging ${TAG} + push tags"
git checkout main
git tag -a "${TAG}" -m "initial checkpoint (après prompts 1–6)"
git push origin --tags

echo "✔ Done.
- Remote   : ${REMOTE_URL}
- Branches : main (par défaut), dev
- Tag      : ${TAG}
Prochaines actions :
1) Protéger la branche main sur GitHub (Settings → Branches → Branch protection rules).
2) Travailler au quotidien sur dev, merger vers main par PR."
