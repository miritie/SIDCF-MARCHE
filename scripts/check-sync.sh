#!/usr/bin/env bash
# Script de vérification de la synchronisation Git/GitHub
# Usage: ./scripts/check-sync.sh

set -e

echo "════════════════════════════════════════════════════════"
echo "VÉRIFICATION SYNC GIT → GITHUB"
echo "════════════════════════════════════════════════════════"
echo ""

# 1. Repo info
echo "📂 Repo: $(git rev-parse --show-toplevel)"
echo "🌿 Branche: $(git branch --show-current)"
echo ""

# 2. Remote
echo "🔗 Remote:"
git remote -v | grep push
echo ""

# 3. Fichiers suivis
TRACKED=$(git ls-files | wc -l | xargs)
echo "📊 Fichiers suivis: $TRACKED"
echo ""

# 4. Modifications non commitées
MODIFIED=$(git status --porcelain | wc -l | xargs)
if [ "$MODIFIED" -eq 0 ]; then
    echo "✅ Working tree propre (aucune modification)"
else
    echo "⚠️  $MODIFIED fichier(s) modifié(s) non commité(s)"
    git status -s
fi
echo ""

# 5. Commits locaux non poussés
echo "🚀 Statut push:"
CURRENT_BRANCH=$(git branch --show-current)
UPSTREAM="origin/$CURRENT_BRANCH"

if git rev-parse --verify "$UPSTREAM" >/dev/null 2>&1; then
    UNPUSHED=$(git log "$UPSTREAM"..HEAD --oneline | wc -l | xargs)
    if [ "$UNPUSHED" -eq 0 ]; then
        echo "✅ Tous les commits sont poussés"
    else
        echo "⚠️  $UNPUSHED commit(s) en attente de push:"
        git log "$UPSTREAM"..HEAD --oneline
    fi
else
    LOCAL_COMMITS=$(git log --oneline | wc -l | xargs)
    echo "❌ Branche jamais poussée ($LOCAL_COMMITS commit(s) locaux)"
    echo "   → Exécutez: git push -u origin $CURRENT_BRANCH"
fi
echo ""

# 6. Dernier commit
echo "📝 Dernier commit:"
git log --oneline -n 1
echo ""

# 7. Lien GitHub
REPO_URL=$(git config --get remote.origin.url | sed 's/\.git$//')
if [[ "$REPO_URL" == git@* ]]; then
    REPO_URL=$(echo "$REPO_URL" | sed 's/git@github.com:/https:\/\/github.com\//')
fi
echo "🌐 GitHub: $REPO_URL"
echo ""

echo "════════════════════════════════════════════════════════"
