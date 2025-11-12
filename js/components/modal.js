// Composant modal avec overlay
import { el } from '../lib/dom.js';

/**
 * Create and show a modal dialog
 * @param {string} title
 * @param {HTMLElement|string} content
 * @param {Object} options - {onClose, width, showCloseButton, buttons}
 * @returns {HTMLElement} Modal overlay element
 */
export function showModal(title, content, options = {}) {
  const {
    onClose = null,
    width = '600px',
    showCloseButton = true,
    buttons = []
  } = options;

  // Header avec titre et bouton fermer
  const headerChildren = [
    el('h2', { style: { margin: '0', flex: '1' } }, title)
  ];

  if (showCloseButton) {
    headerChildren.push(
      el('button', {
        class: 'btn btn-ghost',
        style: { padding: '4px 8px', fontSize: '1.2rem' },
        onClick: () => closeModal(overlay, onClose)
      }, '✕')
    );
  }

  // Contenu principal
  const bodyContent = typeof content === 'string'
    ? el('div', {}, content)
    : content;

  // Footer avec boutons personnalisés
  const footerChildren = buttons.map(btn => {
    return el('button', {
      class: btn.class || 'btn',
      onClick: () => {
        if (btn.onClick) btn.onClick();
        if (btn.closeOnClick !== false) {
          closeModal(overlay, onClose);
        }
      }
    }, btn.label);
  });

  // Construction de la modal
  const modalContent = el('div', {
    class: 'modal-content',
    style: { maxWidth: width, width: '100%' }
  },
    el('div', {
      class: 'flex flex-between',
      style: { marginBottom: '1rem', alignItems: 'center' }
    }, headerChildren),
    el('div', { class: 'modal-body', style: { marginBottom: buttons.length > 0 ? '1rem' : '0' } }, bodyContent),
    footerChildren.length > 0 ? el('div', {
      class: 'flex gap-sm',
      style: { justifyContent: 'flex-end' }
    }, footerChildren) : null
  );

  const overlay = el('div', {
    class: 'modal-overlay',
    onClick: (e) => {
      if (e.target === overlay) {
        closeModal(overlay, onClose);
      }
    }
  }, modalContent);

  // Empêcher la fermeture en cliquant sur le contenu
  modalContent.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  document.body.appendChild(overlay);
  return overlay;
}

/**
 * Close modal and trigger callback
 * @param {HTMLElement} overlay
 * @param {Function} onClose
 */
function closeModal(overlay, onClose) {
  if (overlay && overlay.parentNode) {
    overlay.remove();
  }
  if (onClose) onClose();
}

/**
 * Show confirmation dialog
 * @param {string} title
 * @param {string} message
 * @param {Object} options - {onConfirm, onCancel, confirmLabel, cancelLabel}
 * @returns {HTMLElement}
 */
export function showConfirm(title, message, options = {}) {
  const {
    onConfirm = null,
    onCancel = null,
    confirmLabel = 'Confirmer',
    cancelLabel = 'Annuler'
  } = options;

  return showModal(title, message, {
    showCloseButton: false,
    buttons: [
      {
        label: cancelLabel,
        class: 'btn btn-ghost',
        onClick: onCancel,
        closeOnClick: true
      },
      {
        label: confirmLabel,
        class: 'btn btn-primary',
        onClick: onConfirm,
        closeOnClick: true
      }
    ]
  });
}

/**
 * Show alert dialog
 * @param {string} title
 * @param {string} message
 * @param {Object} options - {onClose, variant}
 * @returns {HTMLElement}
 */
export function showAlert(title, message, options = {}) {
  const { onClose = null, variant = 'info' } = options;

  const messageEl = el('div', { class: `alert alert-${variant}` }, message);

  return showModal(title, messageEl, {
    onClose,
    buttons: [
      {
        label: 'OK',
        class: 'btn btn-primary',
        onClick: onClose,
        closeOnClick: true
      }
    ]
  });
}
