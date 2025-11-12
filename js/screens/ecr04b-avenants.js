// ECR04-B : Avenants
import { create } from '../lib/dom.js';

export function renderAvenants(container) {
  const content = create('div', {},
    create('h1', {}, 'Avenants'),
    create('p', { style: 'color: var(--color-text-muted);' },
      'Gestion des avenants de délai, montant et modification.'
    ),
    create('div', { className: 'card' },
      create('p', {}, 'Module en construction.')
    )
  );

  container.append(content);
}
