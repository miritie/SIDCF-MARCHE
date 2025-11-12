// Utilitaires de formatage
export const fmtMoney = (n) => new Intl.NumberFormat('fr-FR').format(Number(n || 0));

export const fmtDate = (s) => s ? new Date(s).toLocaleDateString('fr-FR') : '';

export const parseBool = (v) => String(v).toLowerCase() === 'true';

// Fonctions supplémentaires
export function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

export function formatDate(date, format = 'short') {
  if (!date) return '-';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  if (format === 'short') {
    return d.toLocaleDateString('fr-FR');
  }
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatNumber(num, decimals = 0) {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function truncate(str, length = 50) {
  if (!str || str.length <= length) return str;
  return str.slice(0, length) + '...';
}
