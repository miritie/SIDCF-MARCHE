// ECR03-A : Attribution et Décision
import { create } from '../lib/dom.js';

export function renderAttributionDecision(container) {
  const content = create('div', {},
    create('h1', {}, 'Attribution et Décision'),
    create('p', { style: 'color: var(--color-text-muted);' },
      'Décisions d\'attribution, notifications et publication des avis.'
    ),
    create('div', { className: 'card' },
      create('p', {}, 'Module en construction.')
    )
  );

  container.append(content);
}
