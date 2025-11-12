// Composant toolbar pour actions contextuelles
import { el } from '../lib/dom.js';

/**
 * Render toolbar avec boutons d'action
 * @param {HTMLElement} container
 * @param {Object} options - {title, actions, leftContent}
 */
export function render(container, { title = null, actions = [], leftContent = null } = {}) {
  const leftChildren = [];

  if (title) {
    leftChildren.push(el('h2', { style: { margin: '0' } }, title));
  }

  if (leftContent) {
    leftChildren.push(leftContent);
  }

  const rightChildren = actions.map(action => {
    return el('button', {
      class: action.class || 'btn',
      onClick: action.onClick,
      disabled: action.disabled || false,
      title: action.title || ''
    }, action.label);
  });

  const toolbar = el('div', {
    class: 'flex flex-between',
    style: { marginBottom: '16px', alignItems: 'center' }
  },
    leftChildren.length > 0 ? el('div', { class: 'flex gap-md', style: { alignItems: 'center' } }, leftChildren) : el('div'),
    rightChildren.length > 0 ? el('div', { class: 'flex gap-sm' }, rightChildren) : el('div')
  );

  container.innerHTML = '';
  container.appendChild(toolbar);
}

/**
 * Create a simple toolbar element (without rendering)
 * @param {Object} options - {title, actions, leftContent}
 * @returns {HTMLElement}
 */
export function createToolbar({ title = null, actions = [], leftContent = null } = {}) {
  const leftChildren = [];

  if (title) {
    leftChildren.push(el('h2', { style: { margin: '0' } }, title));
  }

  if (leftContent) {
    leftChildren.push(leftContent);
  }

  const rightChildren = actions.map(action => {
    return el('button', {
      class: action.class || 'btn',
      onClick: action.onClick,
      disabled: action.disabled || false,
      title: action.title || ''
    }, action.label);
  });

  return el('div', {
    class: 'flex flex-between',
    style: { marginBottom: '16px', alignItems: 'center' }
  },
    leftChildren.length > 0 ? el('div', { class: 'flex gap-md', style: { alignItems: 'center' } }, leftChildren) : el('div'),
    rightChildren.length > 0 ? el('div', { class: 'flex gap-sm' }, rightChildren) : el('div')
  );
}

/**
 * Create action button group (sans titre)
 * @param {Array<{label, onClick, class?, disabled?}>} actions
 * @returns {HTMLElement}
 */
export function createActionGroup(actions) {
  return el('div', { class: 'flex gap-sm' },
    actions.map(action => {
      return el('button', {
        class: action.class || 'btn',
        onClick: action.onClick,
        disabled: action.disabled || false,
        title: action.title || ''
      }, action.label);
    })
  );
}
