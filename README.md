# SID-CF Marchés - Prototype

## Objet du prototype

Application de gestion du cycle de vie des marchés publics pour le SID-CF. Prototype en pur HTML/CSS/JS (ES modules) sans framework ni tooling. Périmètre : import PPM, fiches marchés, procédures, exécution, clôture et tableau de bord CF.

## Lancement

Ouvrir `index.html` dans un navigateur récent (Chrome, Firefox, Safari, Edge). Aucune installation nécessaire.

## Reset des données

### Réinitialiser avec le seed complet
Pour effacer toutes les données et recharger le jeu de données par défaut (7 opérations avec différents cas : visa, recours, réserves, avenants, résiliation) :

**Méthode 1 - Console du navigateur :**
```javascript
localStorage.removeItem('sidcf:db:v1');
location.reload();
```

**Méthode 2 - Fonction dédiée (si exposée) :**
```javascript
import { localAdapter } from './js/datastore/localAdapter.js';
localAdapter.resetToSeed();
location.reload();
```

Le seed contient :
- **OP-PSC-001** : PSC en EXECUTION avec VISA (fournitures bureautiques, 1 décompte payé)
- **OP-AOO-001** : AOO en phase CONTRACTUALISATION (réhabilitation voirie, PV présents)
- **OP-PSC-002** : PSC avec RECOURS BLOQUANT (lot informatique, recours gracieux en cours)
- **OP-PI-001** : Prestations intellectuelles avec RESERVE CF (étude sanitaire, pièce manquante)
- **OP-TRAV-AVEN-001** : Travaux avec avenants à 26% → ALERTE (réfection bâtiment)
- **OP-TRAV-AVEN-002** : Travaux avec avenants à 31% → BLOCAGE (extension parking)
- **OP-RESIL-001** : Marché RESILIE pour défaillance titulaire (nettoyage site pilote)

## Basculer vers Airtable

Pour utiliser Airtable au lieu du localStorage, éditer `js/config.js` et configurer :
- `dataSource: 'airtable'`
- `airtableApiKey: 'votre-clé'`
- `airtableBaseId: 'votre-base'`

⚠️ Les clés API ne doivent être utilisées que pour le PROTOTYPE (jamais en production).

## Bonnes pratiques

Avant tout refactor majeur, lancer :
```bash
npm run snapshot
```
Cela créera une archive complète dans `./backups/`.

## Checklist Qualité

Cette checklist permet de valider le bon fonctionnement du prototype après installation ou modification :

### 1. Démarrage et navigation de base
- [ ] Ouvrir `index.html` dans le navigateur
- [ ] **Aucune erreur dans la console** (F12 → Console)
- [ ] Topbar et sidebar s'affichent correctement avec les couleurs institutionnelles
- [ ] Tous les liens de la sidebar sont cliquables et fonctionnent
- [ ] Navigation vers une route inexistante (ex: `#/inexistant`) → affiche page 404

### 2. Fiche de vie opération
- [ ] Naviguer vers `#/operation-fiche-vie?operationId=OP-PSC-001`
- [ ] La fiche affiche les informations de l'opération PSC-001
- [ ] **Stepper SANS NUMÉROS** : vérifier que seuls les symboles ✓/!/• sont affichés
- [ ] Les phases terminées affichent ✓ en vert
- [ ] La première phase ouverte (non terminée) affiche • ou ! selon les warnings
- [ ] **Clics stepper** : seules les phases terminées ET la première phase ouverte sont cliquables
- [ ] Les phases futures (après la première ouverte) ne sont PAS cliquables
- [ ] Les KPIs (montant, unité, exercice, taux d'exécution) s'affichent correctement
- [ ] Les liens "Accès rapide par phase" redirigent vers les écrans correspondants

### 3. Planification (ECR-01A/B/C)
- [ ] ECR-01A : Import PPM depuis CSV avec mapping colonnes fonctionne
- [ ] ECR-01B : Création manuelle d'opération avec validation de justification (≥50 caractères)
- [ ] ECR-01C : Fiche marché avec ajout/duplication/suppression de livrables
- [ ] ECR-01C : Validation bloque si aucun livrable n'est renseigné

### 4. Contractualisation (ECR-02A)
- [ ] ECR-02A : Dates de procédure avec validation cohérence
  - [ ] Date d'ouverture > Date d'analyse → erreur affichée
  - [ ] Date d'analyse > Date de jugement → erreur affichée
- [ ] ECR-02A : Offres reçues/classées
  - [ ] Nombre d'offres classées > reçues → erreur affichée
- [ ] ECR-02A : Checklist des pièces requises affiche les manquantes en orange avec ⚠

### 5. Attribution et contrôle financier (ECR-03A)
- [ ] ECR-03A : Attribution avec décision CF
- [ ] Tester avec décision CF = "REFUS" :
  - [ ] Naviguer vers ECR-04A (Exécution)
  - [ ] Un bandeau d'alerte "VISA CF requis pour émettre des OS" s'affiche
  - [ ] Le formulaire d'OS est désactivé ou bloqué

### 6. Avenants et validation seuils (ECR-04B)
- [ ] Créer un avenant avec montant portant le cumul à **31%** du montant initial
  - [ ] L'enregistrement est **BLOQUÉ** avec message d'erreur (seuil 30%)
- [ ] Créer un avenant avec montant portant le cumul à **26%** du montant initial
  - [ ] L'enregistrement est **AUTORISÉ** mais une **alerte orange** s'affiche
- [ ] Vérifier que le cumul des avenants s'affiche correctement dans la fiche de vie

### 7. Dashboard CF (ECR-06)
- [ ] Dashboard affiche les opérations avec filtres (statut, exercice, unité)
- [ ] Les KPIs globaux (montant total, nb opérations, etc.) sont corrects
- [ ] Modifier une opération (ex: changer le montant) puis revenir au dashboard
  - [ ] Les KPIs se mettent à jour automatiquement après modification

### 8. Basculement Airtable
- [ ] Éditer `js/config.js` : passer `adapter: 'airtable'`
- [ ] Configurer `apiKey` et `baseId` avec des valeurs valides
- [ ] Recharger la page
- [ ] Tester un appel `dataService.operations.list()` depuis la console :
  ```javascript
  import { dataService } from './js/datastore/dataService.js';
  dataService.operations.list().then(console.log);
  ```
- [ ] La requête utilise l'API Airtable (vérifier dans Network/Réseau)
- [ ] Les données s'affichent correctement avec la même interface qu'en localStorage

### 9. Validation business rules centralisées
- [ ] Toutes les validations (dates, seuils, cohérences) passent par `Rules` (pas de if/else dispersés)
- [ ] Vérifier dans le code source : aucune validation métier en dehors de `js/rules.js`

### 10. Intégrité des données seed
- [ ] Opération OP-PSC-001 existe avec statut EXEC
- [ ] Opération OP-AOO-001 existe avec statut CONTRAT
- [ ] Les livrables, procédures, attributions correspondantes sont présentes
- [ ] Naviguer entre les deux opérations → toutes les données s'affichent correctement

---

**Validation finale** : Si tous les points sont cochés ✓, le prototype est fonctionnel et respecte les spécifications.

## 🔗 Git & GitHub

### Démarrage (premier push)
1. Ouvre `scripts/first-push.sh` et remplace `__GITHUB_OWNER__` par ton compte GitHub.
2. Choisis `USE_HTTPS=true` (ou false si SSH déjà configuré).
3. Lance dans le terminal :
   ```bash
   chmod +x scripts/*.sh
   ./scripts/first-push.sh
   ```
   Ce script :
   - Initialise le repo local (si pas déjà fait)
   - Configure user.email / user.name
   - Crée le commit initial avec tous les fichiers
   - Push vers `origin/main`
   - Crée et push la branche `dev`
   - Tag `v0.1.0-initial`

### Workflow quotidien

**Créer une nouvelle fonctionnalité :**
```bash
./scripts/new-feature.sh ecr04a-execution
# → crée feat/ecr04a-execution depuis dev
```

**Sauvegarder rapidement (checkpoint) :**
```bash
./scripts/new-checkpoint.sh
# → commit + tag checkpoint-YYYYMMDD-HHMM + push
```

**Conventions de branches :**
- `main` : branche stable, protégée (merge uniquement via PR)
- `dev` : branche de développement principale
- `feat/<nom>` : nouvelles fonctionnalités (depuis dev)
- `fix/<nom>` : corrections de bugs
- `chore/<nom>` : tâches techniques (refactoring, doc, etc.)

**Conventions de commits :**
```
feat(ecr04a): ajoute écran exécution OS/décomptes
fix(stepper): corrige affichage symboles sur mobile
chore(seed): enrichit données entreprises
docs(readme): complète section Airtable
```

**Merger vers main :**
1. Sur GitHub : créer une Pull Request depuis `feat/xxx` → `dev`
2. Après review et tests : merger dans `dev`
3. Périodiquement : créer PR `dev` → `main` pour release stable

### Protection de main (recommandé)
Sur GitHub → Settings → Branches → Branch protection rules :
- ✅ Require pull request before merging
- ✅ Require status checks to pass (si CI configuré)
- ✅ Include administrators (optionnel)
