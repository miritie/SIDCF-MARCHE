// ECR06 : Dashboard CF
import { create } from '../lib/dom.js';
import { createKPIGrid } from '../components/kpi.js';
import { dataService } from '../datastore/dataService.js';

export async function renderDashboard(container) {
  const marches = await dataService.getAll('marches');
  const ppm = await dataService.getAll('ppm');

  const totalMarches = marches.length;
  const totalMontant = marches.reduce((acc, m) => acc + (m.montantActuel || 0), 0);
  const enExecution = marches.filter(m => m.statut === 'execution').length;
  const clotures = marches.filter(m => m.statut === 'cloture').length;

  const kpis = [
    { label: 'Total Marchés', value: totalMarches, options: { format: 'number' } },
    { label: 'Montant Total', value: totalMontant, options: { format: 'currency', variant: 'success' } },
    { label: 'En Exécution', value: enExecution, options: { format: 'number', variant: 'warning' } },
    { label: 'Clôturés', value: clotures, options: { format: 'number' } },
  ];

  const content = create('div', {},
    create('h1', {}, 'Tableau de Bord CF'),
    create('p', { style: 'color: var(--color-text-muted); margin-bottom: 2rem;' },
      'Vue d\'ensemble des marchés et indicateurs clés.'
    ),
    createKPIGrid(kpis),
    create('div', { className: 'grid grid-2 gap-md' },
      create('div', { className: 'card' },
        create('div', { className: 'card-header' }, 'Marchés récents'),
        create('p', {}, marches.length > 0
          ? `${marches.length} marché(s) enregistré(s)`
          : 'Aucun marché pour le moment'
        )
      ),
      create('div', { className: 'card' },
        create('div', { className: 'card-header' }, 'Lignes PPM'),
        create('p', {}, ppm.length > 0
          ? `${ppm.length} ligne(s) importée(s)`
          : 'Aucune ligne PPM importée'
        )
      )
    )
  );

  container.append(content);
}
