// Point d'entrée principal de l'application
import { runRoute } from './router.js';
import { AppBus } from './appbus.js';
import { $, $$ } from './lib/dom.js';

async function updateSidebarActive() {
  const currentHash = window.location.hash || '#/dashboard';
  const links = $$('a[data-nav]');

  links.forEach(link => {
    if (link.getAttribute('href') === currentHash) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

async function reloadData() {
  try {
    const { dataService } = await import('./datastore/dataService.js');

    // Si dataService a une méthode reload sur les référentiels
    if (dataService.referentiels?.reload) {
      await dataService.referentiels.reload();
      console.log('Référentiels rechargés');
    }

    // Recharger la route actuelle
    const appEl = $('#app');
    if (appEl) {
      await runRoute(appEl, window.location.hash);
    }

    // Dispatch event pour notifier les composants
    AppBus.dispatchEvent(new CustomEvent('data-reloaded'));
  } catch (error) {
    console.error('Erreur lors du rechargement des données:', error);
    alert('Erreur lors du rechargement des données');
  }
}

async function init() {
  // Vérifier et initialiser le hash
  if (!window.location.hash) {
    window.location.hash = '#/dashboard';
  }

  const appEl = $('#app');
  if (!appEl) {
    console.error('Élément #app introuvable');
    return;
  }

  // Exposer AppBus pour debug
  window.AppBus = AppBus;

  // Configurer les boutons de la topbar
  const btnRefresh = $('#btnRefresh');
  if (btnRefresh) {
    btnRefresh.addEventListener('click', async (e) => {
      e.preventDefault();
      btnRefresh.disabled = true;
      btnRefresh.textContent = '⌛';
      await reloadData();
      btnRefresh.textContent = '⭮';
      btnRefresh.disabled = false;
    });
  }

  const btnPower = $('#btnPower');
  if (btnPower) {
    btnPower.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Quitter l\'application ?')) {
        // Nettoyer et rediriger
        window.location.href = 'about:blank';
      }
    });
  }

  // Charger la route initiale
  await runRoute(appEl, window.location.hash);
  updateSidebarActive();

  // Écouter les changements de hash
  window.addEventListener('hashchange', async () => {
    await runRoute(appEl, window.location.hash);
    updateSidebarActive();
  });

  // Écouter les événements de navigation via AppBus
  AppBus.addEventListener('navigate', (event) => {
    const route = event.detail?.route || event.detail;
    if (route && typeof route === 'string') {
      window.location.hash = route;
    }
  });

  console.log('✓ SID-CF Marchés initialisé');
  console.log('→ AppBus disponible via window.AppBus');
}

// Démarrer l'application
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
