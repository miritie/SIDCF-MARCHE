// ECR04-A : Exécution OS et Décomptes
import { create } from '../lib/dom.js';

export function renderExecutionOS(container) {
  const content = create('div', {},
    create('h1', {}, 'Ordres de Service et Décomptes'),
    create('p', { style: 'color: var(--color-text-muted);' },
      'Suivi des OS, attachements, décomptes et paiements.'
    ),
    create('div', { className: 'card' },
      create('p', {}, 'Module en construction.')
    )
  );

  container.append(content);
}
