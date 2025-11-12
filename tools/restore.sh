#!/bin/bash

BACKUPS_DIR="$(dirname "$0")/../backups"
ROOT="$(dirname "$0")/.."

if [ ! -d "$BACKUPS_DIR" ]; then
  echo "❌ Aucun dossier backups trouvé"
  exit 1
fi

LATEST=$(ls -t "$BACKUPS_DIR"/*.zip 2>/dev/null | head -1)

if [ -z "$LATEST" ]; then
  echo "❌ Aucune archive trouvée dans backups/"
  exit 1
fi

echo "📦 Restauration de: $(basename "$LATEST")"
echo "⚠️  Cela écrasera les fichiers existants. Continuer ? (y/N)"
read -r CONFIRM

if [ "$CONFIRM" != "y" ] && [ "$CONFIRM" != "Y" ]; then
  echo "❌ Annulé"
  exit 0
fi

cd "$ROOT" || exit 1
unzip -o "$LATEST"

echo "✓ Restauration terminée depuis $(basename "$LATEST")"
