// Router simple pour navigation SPA
import { parseHash } from './lib/navigation.js';
import { el } from './lib/dom.js';

const ROUTES = {
  '#/dashboard': ['screens/ecr06-dashboard-cf.js', 'render'],
  '#/ecr01a': ['screens/ecr01a-import-ppm.js', 'render'],
  '#/ecr01b': ['screens/ecr01b-ppm-unitaire.js', 'render'],
  '#/ecr01c': ['screens/ecr01c-fiche-marche.js', 'render'],
  '#/ecr02a': ['screens/ecr02a-procedure-pv.js', 'render'],
  '#/ecr02b': ['screens/ecr02b-recours.js', 'render'],
  '#/ecr03a': ['screens/ecr03a-attribution-decision.js', 'render'],
  '#/ecr03b': ['screens/ecr03b-echeancier-cle.js', 'render'],
  '#/ecr04a': ['screens/ecr04a-execution-os-decomptes.js', 'render'],
  '#/ecr04b': ['screens/ecr04b-avenants.js', 'render'],
  '#/ecr04c': ['screens/ecr04c-garanties-resiliation.js', 'render'],
  '#/ecr05': ['screens/ecr05-cloture-receptions.js', 'render'],
  '#/fiche': ['screens/operation-fiche-vie.js', 'render'],
};

function notFound(appEl) {
  appEl.innerHTML = '';
  const card = el('div', { class: 'card', style: { textAlign: 'center', padding: '60px 20px' } }, [
    el('h1', { style: { fontSize: '72px', margin: '0 0 20px 0', color: 'var(--gray-300)' } }, '404'),
    el('h2', { style: { marginBottom: '12px' } }, 'Page introuvable'),
    el('p', { style: { color: 'var(--gray-500)', marginBottom: '24px' } },
      'La route demandée n\'existe pas dans l\'application.'
    ),
    el('button', {
      class: 'btn btn-primary',
      onClick: () => { window.location.hash = '#/dashboard'; }
    }, 'Retour au tableau de bord')
  ]);
  appEl.appendChild(card);
}

async function checkGuard04A(query) {
  // Guard ECR-04A : vérification du visa CF
  const hash = window.location.hash;
  if (!hash.includes('#/ecr04a')) return null;

  try {
    const operationId = query.get('id');
    if (!operationId) return null;

    // Import dynamique du dataService si nécessaire
    const { dataService } = await import('./datastore/dataService.js');

    // Vérifier si l'attribution a le visa CF
    const attributions = await dataService.getAll('attributions');
    const attribution = attributions.find(a => a.operationId === operationId);

    if (attribution && attribution.decisionCF !== 'VISA') {
      return {
        type: 'info',
        message: 'Aucun visa CF pour cette opération. Écran en lecture seule.',
        readOnly: true
      };
    }
  } catch (error) {
    console.warn('Guard 04A: erreur de vérification', error);
  }

  return null;
}

export async function runRoute(appEl, hash) {
  if (!appEl) {
    console.error('runRoute: appEl manquant');
    return;
  }

  const { route, query } = parseHash();
  const routeKey = `#${route}`;

  // Vérifier si la route existe
  if (!ROUTES[routeKey]) {
    console.warn(`Route introuvable: ${routeKey}`);
    notFound(appEl);
    return;
  }

  const [modulePath, fnName] = ROUTES[routeKey];

  try {
    // Vérifier le guard pour ECR-04A
    const guardResult = await checkGuard04A(query);

    // Charger dynamiquement le module
    const module = await import(`./${modulePath}`);
    const renderFn = module[fnName];

    if (typeof renderFn !== 'function') {
      throw new Error(`Fonction '${fnName}' introuvable dans ${modulePath}`);
    }

    // Vider le conteneur
    appEl.innerHTML = '';

    // Afficher bandeau d'info si guard actif
    if (guardResult) {
      const banner = el('div', { class: `alert alert-${guardResult.type}` }, guardResult.message);
      appEl.appendChild(banner);
    }

    // Appeler la fonction de rendu avec le contexte
    await renderFn(appEl, {
      query,
      readOnly: guardResult?.readOnly || false
    });

  } catch (error) {
    console.error(`Erreur lors du chargement de la route ${routeKey}:`, error);
    appEl.innerHTML = '';
    const errorCard = el('div', { class: 'card' }, [
      el('h2', {}, 'Erreur de chargement'),
      el('p', { style: { color: 'var(--orange-600)' } }, error.message),
      el('pre', { style: { fontSize: '12px', color: 'var(--gray-500)' } }, error.stack || ''),
      el('button', {
        class: 'btn btn-primary',
        onClick: () => { window.location.hash = '#/dashboard'; }
      }, 'Retour au tableau de bord')
    ]);
    appEl.appendChild(errorCard);
  }
}

// Export pour compatibilité
export const router = { runRoute };
