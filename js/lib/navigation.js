// Utilitaires de navigation
export function parseHash() {
  const hash = window.location.hash || '#/dashboard';
  const hashWithoutPrefix = hash.startsWith('#') ? hash.slice(1) : hash;
  const [route, queryString] = hashWithoutPrefix.split('?');

  const query = new Map();
  if (queryString) {
    queryString.split('&').forEach(param => {
      const [key, value] = param.split('=');
      if (key) {
        query.set(key, value ? decodeURIComponent(value) : '');
      }
    });
  }

  return { route, query };
}

export function linkTo(route, params = {}) {
  const entries = Object.entries(params);
  if (entries.length === 0) {
    return `#${route}`;
  }

  const queryString = entries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

  return `#${route}?${queryString}`;
}

export function navigate(route, params = {}) {
  window.location.hash = linkTo(route, params);
}

// Fonctions de compatibilité
export function navigateTo(route) {
  window.location.hash = route.startsWith('#') ? route : `#${route}`;
}

export function getCurrentRoute() {
  return window.location.hash || '#/dashboard';
}

export function getRouteParams() {
  const hash = window.location.hash;
  const [path, query] = hash.split('?');
  const params = {};

  if (query) {
    query.split('&').forEach(param => {
      const [key, value] = param.split('=');
      if (key) {
        params[key] = value ? decodeURIComponent(value) : '';
      }
    });
  }

  return { path, params };
}

export function buildRoute(path, params = {}) {
  const query = Object.entries(params)
    .filter(([k, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return query ? `${path}?${query}` : path;
}
