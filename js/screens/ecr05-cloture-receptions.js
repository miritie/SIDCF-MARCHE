// ECR05 : Clôture et Réceptions
import { create } from '../lib/dom.js';

export function renderClotureReceptions(container) {
  const content = create('div', {},
    create('h1', {}, 'Clôture et Réceptions'),
    create('p', { style: 'color: var(--color-text-muted);' },
      'Réceptions provisoires/définitives, levées de réserves, décompte final.'
    ),
    create('div', { className: 'card' },
      create('p', {}, 'Module en construction.')
    )
  );

  container.append(content);
}
