// ECR04-C : Garanties et Résiliation
import { create } from '../lib/dom.js';

export function renderGarantiesResiliation(container) {
  const content = create('div', {},
    create('h1', {}, 'Garanties et Résiliation'),
    create('p', { style: 'color: var(--color-text-muted);' },
      'Suivi des garanties financières, cautions et résiliations.'
    ),
    create('div', { className: 'card' },
      create('p', {}, 'Module en construction.')
    )
  );

  container.append(content);
}
