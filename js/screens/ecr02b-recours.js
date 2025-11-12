// ECR02-B : Recours
import { create } from '../lib/dom.js';

export function renderRecours(container) {
  const content = create('div', {},
    create('h1', {}, 'Recours'),
    create('p', { style: 'color: var(--color-text-muted);' },
      'Suivi des recours gracieux et contentieux.'
    ),
    create('div', { className: 'card' },
      create('p', {}, 'Module en construction.')
    )
  );

  container.append(content);
}
