// ECR03-B : Échéancier et Clés de répartition
import { create } from '../lib/dom.js';

export function renderEcheancierCle(container) {
  const content = create('div', {},
    create('h1', {}, 'Échéancier et Clés de répartition'),
    create('p', { style: 'color: var(--color-text-muted);' },
      'Planification financière et répartition budgétaire.'
    ),
    create('div', { className: 'card' },
      create('p', {}, 'Module en construction.')
    )
  );

  container.append(content);
}
