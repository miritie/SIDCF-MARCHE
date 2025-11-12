# Instructions pour pousser vers GitHub

## Problème actuel

✅ Tous vos fichiers sont déjà suivis et commités localement (50 fichiers)
❌ Le push vers GitHub nécessite une authentification

## Solution : Configurer un Personal Access Token (PAT)

### Étape 1 : Créer un PAT sur GitHub

1. Allez sur https://github.com/settings/tokens
2. Cliquez sur **"Generate new token"** → **"Generate new token (classic)"**
3. Donnez un nom au token : `SIDCF-MARCHE-dev`
4. Sélectionnez les permissions :
   - ✅ **repo** (Full control of private repositories)
5. Définissez une expiration (ex: 90 jours ou No expiration)
6. Cliquez sur **"Generate token"**
7. **COPIEZ LE TOKEN** (vous ne le reverrez plus !)

### Étape 2 : Utiliser le token pour le push

Dans le terminal, exécutez :

```bash
cd /Volumes/DATA/DEVS/SIDCF-MARCHE/sidcf-marche
git push -u origin main
```

Quand demandé :

- **Username:** `miritie`
- **Password:** `<collez_votre_token_PAT_ici>`

Le token sera automatiquement sauvegardé dans votre trousseau macOS (osxkeychain).

### Étape 3 : Créer la branche dev et pousser

```bash
git checkout -b dev
git push -u origin dev
```

## Alternative : Configurer SSH (plus sécurisé)

Si vous préférez SSH :

```bash
# Générer une clé SSH (si vous n'en avez pas)
ssh-keygen -t ed25519 -C "miritie@yahoo.fr"

# Ajouter la clé à ssh-agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Copier la clé publique
cat ~/.ssh/id_ed25519.pub | pbcopy

# Ajouter la clé sur GitHub :
# https://github.com/settings/ssh/new

# Changer le remote en SSH
git remote set-url origin git@github.com:miritie/SIDCF-MARCHE.git

# Accepter la clé d'hôte GitHub
ssh-keyscan github.com >> ~/.ssh/known_hosts

# Pousser
git push -u origin main
```

## Vérifier que tout est poussé

Après le push, vérifiez :

```bash
git log --oneline --graph --all -n 5
git branch -vv
```

Visitez : https://github.com/miritie/SIDCF-MARCHE

## Fichiers actuellement prêts à être poussés

- [index.html](index.html)
- [README.md](README.md)
- Tous les CSS (css/)
- Tous les JS (js/)
- Assets (assets/)
- Tools et scripts (tools/, scripts/)
- Configuration (.gitignore, .gitattributes, package.json)

**Total : 50 fichiers déjà commités localement**
