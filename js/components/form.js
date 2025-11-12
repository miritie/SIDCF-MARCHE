// Composant formulaire générique avec validation
import { el } from '../lib/dom.js';

/**
 * Valide un champ selon ses règles
 * @param {HTMLElement} input
 * @param {Object} field - {required, pattern, min, max}
 * @returns {{valid: boolean, message: string}}
 */
function validateField(input, field) {
  const value = input.value.trim();

  if (field.required && !value) {
    return { valid: false, message: 'Ce champ est requis' };
  }

  if (field.pattern && value) {
    const regex = new RegExp(field.pattern);
    if (!regex.test(value)) {
      return { valid: false, message: field.patternMessage || 'Format invalide' };
    }
  }

  if (field.type === 'number' && value) {
    const num = parseFloat(value);
    if (field.min !== undefined && num < field.min) {
      return { valid: false, message: `Minimum : ${field.min}` };
    }
    if (field.max !== undefined && num > field.max) {
      return { valid: false, message: `Maximum : ${field.max}` };
    }
  }

  if (field.validate && typeof field.validate === 'function') {
    const customResult = field.validate(value);
    if (customResult !== true) {
      return { valid: false, message: customResult || 'Valeur invalide' };
    }
  }

  return { valid: true, message: '' };
}

/**
 * Render form avec validation
 * @param {HTMLElement} container
 * @param {Object} options - {fields, initialData, onSubmit, onCancel}
 */
export function render(container, { fields, initialData = {}, onSubmit, onCancel }) {
  const formData = { ...initialData };
  const errors = {};

  const form = el('form', {
    class: 'form',
    onSubmit: (e) => {
      e.preventDefault();

      // Valider tous les champs
      let hasErrors = false;
      fields.forEach(field => {
        const input = form.querySelector(`[name="${field.name}"]`);
        if (input) {
          const result = validateField(input, field);
          if (!result.valid) {
            errors[field.name] = result.message;
            hasErrors = true;
          } else {
            delete errors[field.name];
          }
        }
      });

      // Afficher les erreurs
      renderErrors();

      if (!hasErrors && onSubmit) {
        onSubmit(formData);
      }
    }
  },
    fields.map(field => renderFormGroup(field, formData, errors)),
    el('div', { class: 'flex gap-sm', style: { marginTop: '24px' } },
      el('button', { type: 'submit', class: 'btn btn-primary' }, 'Enregistrer'),
      onCancel ? el('button', {
        type: 'button',
        class: 'btn btn-secondary',
        onClick: onCancel
      }, 'Annuler') : null
    )
  );

  function renderErrors() {
    fields.forEach(field => {
      const errorEl = form.querySelector(`#error-${field.name}`);
      if (errorEl) {
        if (errors[field.name]) {
          errorEl.textContent = errors[field.name];
          errorEl.style.display = 'block';
        } else {
          errorEl.style.display = 'none';
        }
      }
    });
  }

  container.innerHTML = '';
  container.appendChild(form);
}

function renderFormGroup(field, formData, errors) {
  const value = formData[field.name] !== undefined ? formData[field.name] : (field.defaultValue || '');

  return el('div', { class: 'form-group' },
    el('label', { class: 'form-label', for: field.name },
      field.label,
      field.required ? el('span', { style: { color: 'var(--orange-600)' } }, ' *') : null
    ),
    renderInput(field, value, formData),
    el('div', {
      id: `error-${field.name}`,
      style: { display: 'none', color: 'var(--orange-600)', fontSize: 'var(--fs-sm)', marginTop: '4px' }
    })
  );
}

function renderInput(field, value, formData) {
  const commonAttrs = {
    name: field.name,
    id: field.name,
    class: 'form-input',
    disabled: field.disabled,
    placeholder: field.placeholder || '',
    onInput: (e) => {
      formData[field.name] = field.type === 'number' ? parseFloat(e.target.value) : e.target.value;
    }
  };

  switch (field.type) {
    case 'select':
      return el('select', { ...commonAttrs, onChange: commonAttrs.onInput },
        el('option', { value: '' }, field.placeholder || '-- Sélectionner --'),
        ...(field.options || []).map(opt =>
          el('option', {
            value: opt.value,
            selected: opt.value === value
          }, opt.label)
        )
      );

    case 'textarea':
      const textarea = el('textarea', {
        ...commonAttrs,
        rows: field.rows || 4
      });
      textarea.value = value;
      return textarea;

    case 'date':
      const dateInput = el('input', {
        ...commonAttrs,
        type: 'date'
      });
      dateInput.value = value;
      return dateInput;

    case 'number':
      const numInput = el('input', {
        ...commonAttrs,
        type: 'number',
        min: field.min,
        max: field.max,
        step: field.step || 'any'
      });
      numInput.value = value;
      return numInput;

    default: // text, email, etc.
      const input = el('input', {
        ...commonAttrs,
        type: field.type || 'text',
        pattern: field.pattern
      });
      input.value = value;
      return input;
  }
}

// Export pour compatibilité avec ancien code
export function createForm(fields, initialData = {}, onSubmit) {
  const formData = { ...initialData };

  const formEl = el('form', {
    onSubmit: (e) => {
      e.preventDefault();
      if (onSubmit) onSubmit(formData);
    }
  },
    fields.map(field => {
      const value = formData[field.name] || field.defaultValue || '';

      return el('div', { className: 'form-group' },
        el('label', { className: 'form-label', for: field.name }, field.label),
        field.type === 'select'
          ? createSelect(field, value, (val) => { formData[field.name] = val; })
          : field.type === 'textarea'
          ? createTextarea(field, value, (val) => { formData[field.name] = val; })
          : createInput(field, value, (val) => { formData[field.name] = val; })
      );
    }),
    el('div', { className: 'flex gap-sm', style: 'margin-top: 1.5rem;' },
      el('button', { type: 'submit', className: 'btn btn-primary' }, 'Enregistrer'),
      el('button', { type: 'button', className: 'btn', onClick: () => formEl.reset() }, 'Annuler')
    )
  );

  return formEl;
}

function createInput(field, value, onChange) {
  const input = el('input', {
    type: field.type || 'text',
    name: field.name,
    className: 'form-input',
    value,
    required: field.required,
    onInput: (e) => onChange(e.target.value),
  });
  return input;
}

function createTextarea(field, value, onChange) {
  const textarea = el('textarea', {
    name: field.name,
    className: 'form-input',
    rows: field.rows || 4,
    required: field.required,
    onInput: (e) => onChange(e.target.value),
  }, value);
  return textarea;
}

function createSelect(field, value, onChange) {
  const select = el('select', {
    name: field.name,
    className: 'form-input',
    required: field.required,
    onChange: (e) => onChange(e.target.value),
  },
    el('option', { value: '' }, '-- Sélectionner --'),
    ...(field.options || []).map(opt =>
      el('option', { value: opt.value, selected: opt.value === value }, opt.label)
    )
  );
  return select;
}
