// Composant tags/badges
import { el } from '../lib/dom.js';

/**
 * Render tag/badge
 * @param {string} label
 * @param {Object} options - {variant, icon}
 * @returns {HTMLElement}
 */
export function createTag(label, { variant = 'default', icon = null } = {}) {
  const variantClasses = {
    default: 'badge',
    success: 'badge badge-success',
    warning: 'badge badge-warning',
    danger: 'badge badge-danger',
    info: 'badge badge-info',
  };

  const className = variantClasses[variant] || variantClasses.default;
  const content = icon ? `${icon} ${label}` : label;

  return el('span', { class: className }, content);
}

/**
 * Render status badge based on phase status
 * @param {Object} phaseStatus - {done, warnings}
 * @returns {HTMLElement}
 */
export function createStatusBadge(phaseStatus) {
  if (phaseStatus.done) {
    return createTag('Terminé', { variant: 'success', icon: '✓' });
  }

  if (phaseStatus.warnings && phaseStatus.warnings.length > 0) {
    return createTag(`${phaseStatus.warnings.length} alerte(s)`, { variant: 'warning', icon: '!' });
  }

  return createTag('En attente', { variant: 'default', icon: '•' });
}

/**
 * Render marché status badge
 * @param {string} statut - 'PLANIF'|'CONTRAT'|'ATTRIB'|'EXEC'|'CLOTURE'
 * @returns {HTMLElement}
 */
export function createMarcheStatusBadge(statut) {
  const statusMap = {
    PLANIF: { label: 'Planification', variant: 'info' },
    CONTRAT: { label: 'Contractualisation', variant: 'warning' },
    ATTRIB: { label: 'Attribution', variant: 'warning' },
    EXEC: { label: 'Exécution', variant: 'success' },
    CLOTURE: { label: 'Clôture', variant: 'default' },
  };

  const config = statusMap[statut] || { label: statut, variant: 'default' };
  return createTag(config.label, { variant: config.variant });
}

/**
 * Render decision CF badge
 * @param {string} decision - 'EN_ATTENTE'|'VISA'|'REFUS'|'RESERVE'
 * @returns {HTMLElement}
 */
export function createDecisionBadge(decision) {
  const decisionMap = {
    EN_ATTENTE: { label: 'En attente', variant: 'default', icon: '•' },
    VISA: { label: 'Visa', variant: 'success', icon: '✓' },
    REFUS: { label: 'Refus', variant: 'danger', icon: '✗' },
    RESERVE: { label: 'Réserve', variant: 'warning', icon: '!' },
  };

  const config = decisionMap[decision] || { label: decision, variant: 'default' };
  return createTag(config.label, { variant: config.variant, icon: config.icon });
}

/**
 * Render multiple tags in a container
 * @param {HTMLElement} container
 * @param {Array<{label: string, variant?: string, icon?: string}>} tags
 */
export function renderTags(container, tags) {
  container.innerHTML = '';
  const tagElements = tags.map(t => createTag(t.label, { variant: t.variant, icon: t.icon }));
  tagElements.forEach(tag => container.appendChild(tag));
}
