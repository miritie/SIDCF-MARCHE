// Générateur d'identifiants uniques
export function uid(prefix = 'ID') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

// Alias pour compatibilité
export const generateUID = uid;

export function generateMarcheNumber(year) {
  const y = year || new Date().getFullYear();
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `${y}-${random}`;
}
