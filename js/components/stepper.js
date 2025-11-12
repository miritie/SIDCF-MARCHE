// Composant stepper (étapes)
// AUCUN chiffre dans les puces (interdit) - Symboles uniquement : ✓ / ! / •
import { el } from '../lib/dom.js';
import { navigate } from '../lib/navigation.js';

/**
 * Render stepper basé sur Rules.status(op)
 * @param {HTMLElement} container
 * @param {Object} options - {st: Rules.status(op), operationId, currentPhase}
 */
export function render(container, { st, operationId, currentPhase }) {
  if (!st) {
    container.innerHTML = '<p>Statut non disponible</p>';
    return;
  }

  const phases = [
    { key: 'planif', label: 'Planification', route: '#/ecr01c' },
    { key: 'contrat', label: 'Contractualisation', route: '#/ecr02a' },
    { key: 'attrib', label: 'Attribution', route: '#/ecr03a' },
    { key: 'exec', label: 'Exécution', route: '#/ecr04a' },
    { key: 'cloture', label: 'Clôture', route: '#/ecr05' },
  ];

  const stepper = el('div', { class: 'stepper' },
    phases.map((phase, idx) => {
      const phaseStatus = st[phase.key];
      const isDone = phaseStatus.done;
      const hasWarnings = phaseStatus.warnings.length > 0;
      const isFirst = idx === 0;
      const prevPhase = idx > 0 ? phases[idx - 1] : null;
      const prevDone = prevPhase ? st[prevPhase.key].done : true;

      // Cliquable si : done OU (première phase non faite ET phase précédente done)
      const isClickable = isDone || (st.firstOpenPhase === phase.key && prevDone);
      const isActive = currentPhase === phase.key;

      return renderStepItem(phase, {
        isDone,
        hasWarnings,
        isClickable,
        isActive,
        operationId,
        isCompleted: isDone,
      });
    })
  );

  container.innerHTML = '';
  container.appendChild(stepper);
}

function renderStepItem(phase, { isDone, hasWarnings, isClickable, isActive, operationId, isCompleted }) {
  // Déterminer le symbole : ✓ si done, ! si warnings, • sinon
  let symbol = '•';
  let className = 'stepper-item pending';

  if (isDone) {
    symbol = '✓';
    className = 'stepper-item completed';
  } else if (hasWarnings) {
    symbol = '!';
    className = 'stepper-item active';
  }

  if (isActive) {
    className += ' current';
  }

  const stepEl = el('div', { class: className },
    el('div', { class: 'stepper-icon' }, symbol),
    el('span', { class: 'stepper-label' }, phase.label)
  );

  if (isClickable) {
    stepEl.style.cursor = 'pointer';
    stepEl.addEventListener('click', () => {
      navigate(phase.route, { id: operationId });
    });
  } else {
    stepEl.style.opacity = '0.5';
    stepEl.style.cursor = 'not-allowed';
    stepEl.title = 'Impossible de sauter les phases';
  }

  return stepEl;
}

// Export pour compatibilité avec ancien code
export function createStepper(steps, currentStep = 0) {
  // Ancienne API simple sans Rules.status
  const stepper = el('div', { class: 'stepper' },
    steps.map((step, idx) => {
      const isCompleted = idx < currentStep;
      const isActive = idx === currentStep;
      const symbol = isCompleted ? '✓' : (isActive ? '!' : '•');

      return el('div', {
        class: `stepper-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : 'pending'}`
      },
        el('div', { class: 'stepper-icon' }, symbol),
        el('span', { class: 'stepper-label' }, step)
      );
    })
  );

  return stepper;
}
