// Composant KPI (indicateurs)
import { el } from '../lib/dom.js';
import { fmtMoney, formatNumber } from '../lib/format.js';

/**
 * Render KPI card
 * @param {HTMLElement} container
 * @param {Object} options - {label, value, format, variant, subtitle}
 */
export function render(container, { label, value, format = 'number', variant = 'default', subtitle }) {
  let displayValue = value;

  if (format === 'money') {
    displayValue = fmtMoney(value);
  } else if (format === 'number') {
    displayValue = formatNumber(value);
  } else if (format === 'percent') {
    displayValue = `${formatNumber(value)}%`;
  }

  const colors = {
    default: 'var(--green-600)',
    success: 'var(--green-600)',
    warning: 'var(--orange-500)',
    danger: 'var(--orange-600)',
  };

  const kpi = el('div', { class: 'card', style: { textAlign: 'center' } },
    el('div', {
      style: { color: 'var(--gray-500)', fontSize: 'var(--fs-sm)', marginBottom: '8px', fontWeight: '500' }
    }, label),
    el('div', {
      style: { fontSize: '2rem', fontWeight: 'bold', color: colors[variant], marginBottom: '4px' }
    }, displayValue),
    subtitle ? el('div', {
      style: { color: 'var(--gray-500)', fontSize: 'var(--fs-sm)' }
    }, subtitle) : null
  );

  container.innerHTML = '';
  container.appendChild(kpi);
}

// Export pour compatibilité
export function createKPI(label, value, options = {}) {
  const { format = 'number', variant = 'default', subtitle } = options;

  let displayValue = value;
  if (format === 'currency' || format === 'money') displayValue = fmtMoney(value);
  else if (format === 'number') displayValue = formatNumber(value);
  else if (format === 'percent') displayValue = `${formatNumber(value)}%`;

  const colors = {
    default: 'var(--green-600)',
    success: 'var(--green-600)',
    warning: 'var(--orange-500)',
    danger: 'var(--orange-600)',
  };

  return el('div', { class: 'card', style: { textAlign: 'center' } },
    el('div', { style: { color: 'var(--gray-500)', fontSize: 'var(--fs-sm)', marginBottom: '8px', fontWeight: '500' } }, label),
    el('div', { style: { fontSize: '2rem', fontWeight: 'bold', color: colors[variant], marginBottom: '4px' } }, displayValue),
    subtitle ? el('div', { style: { color: 'var(--gray-500)', fontSize: 'var(--fs-sm)' } }, subtitle) : null
  );
}

export function createKPIGrid(kpis) {
  return el('div', { class: `grid grid-${Math.min(kpis.length, 4)}`, style: { marginBottom: '24px', gap: '16px' } },
    kpis.map(kpi => createKPI(kpi.label, kpi.value, kpi.options || {}))
  );
}
