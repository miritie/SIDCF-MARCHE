// ECR01-A : Import PPM depuis CSV avec mapping colonnes
import { el } from '../lib/dom.js';
import { parseCsv } from '../lib/csv.js';
import { dataService } from '../datastore/dataService.js';
import { uid } from '../lib/uid.js';
import { navigate } from '../lib/navigation.js';
import { showAlert } from '../components/modal.js';
import * as Toolbar from '../components/toolbar.js';

let state = {
  csvHeaders: [],
  csvRows: [],
  mapping: {
    annee: '',
    ligne: '',
    objet: '',
    montant: '',
    type: '',
    date: ''
  },
  selectedUnite: '',
  selectedExercice: '',
  selectedRows: new Set()
};

/**
 * Render écran import PPM
 * @param {HTMLElement} container
 * @param {Object} options - {query}
 */
export async function render(container, { query }) {
  const refs = await dataService.referentiels.getAll();

  container.innerHTML = '';

  // Toolbar
  const toolbarContainer = el('div');
  Toolbar.render(toolbarContainer, {
    title: 'ECR-01A : Import PPM',
    actions: []
  });

  // Instructions
  const instructions = el('div', { class: 'alert alert-info', style: { marginBottom: '16px' } },
    'Importez le Plan Prévisionnel des Marchés au format CSV (séparateur point-virgule). ',
    'Mappez les colonnes vers les champs internes, sélectionnez l\'unité et l\'exercice, puis créez les projets de marchés.'
  );

  // Zone d'upload
  const uploadCard = el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('h3', { style: { marginTop: '0' } }, 'Étape 1 : Charger le fichier CSV'),
    el('input', {
      type: 'file',
      accept: '.csv',
      class: 'form-input',
      onChange: async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const text = await file.text();
        const parsed = parseCsv(text, { delimiter: ';', header: true });

        state.csvHeaders = parsed.headers;
        state.csvRows = parsed.rows;
        state.selectedRows.clear();

        renderPreview(container, refs);
      }
    })
  );

  container.appendChild(toolbarContainer);
  container.appendChild(instructions);
  container.appendChild(uploadCard);

  // Zone de prévisualisation (vide au départ)
  const previewContainer = el('div', { id: 'preview-container' });
  container.appendChild(previewContainer);
}

function renderPreview(container, refs) {
  const previewContainer = container.querySelector('#preview-container');
  if (!previewContainer) return;

  previewContainer.innerHTML = '';

  if (state.csvRows.length === 0) {
    return;
  }

  // Mapping des colonnes
  const mappingCard = el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('h3', { style: { marginTop: '0' } }, 'Étape 2 : Mapper les colonnes'),
    el('div', { class: 'grid grid-2', style: { gap: '12px' } },
      Object.keys(state.mapping).map(field => {
        const labels = {
          annee: 'Année',
          ligne: 'Ligne budgétaire',
          objet: 'Objet',
          montant: 'Montant estimé',
          type: 'Type de marché',
          date: 'Date prévue'
        };

        return el('div', {},
          el('label', { class: 'form-label' }, labels[field]),
          el('select', {
            class: 'form-input',
            value: state.mapping[field],
            onChange: (e) => {
              state.mapping[field] = e.target.value;
            }
          },
            el('option', { value: '' }, '-- Sélectionner --'),
            state.csvHeaders.map(h => el('option', { value: h }, h))
          )
        );
      })
    )
  );

  // Sélection Unité + Exercice
  const contextCard = el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('h3', { style: { marginTop: '0' } }, 'Étape 3 : Contexte de l\'import'),
    el('div', { class: 'grid grid-2', style: { gap: '12px' } },
      el('div', {},
        el('label', { class: 'form-label' }, 'Unité opérationnelle'),
        el('select', {
          class: 'form-input',
          value: state.selectedUnite,
          onChange: (e) => { state.selectedUnite = e.target.value; }
        },
          el('option', { value: '' }, '-- Sélectionner --'),
          refs.unites.map(u => el('option', { value: u.id }, u.nom))
        )
      ),
      el('div', {},
        el('label', { class: 'form-label' }, 'Exercice'),
        el('select', {
          class: 'form-input',
          value: state.selectedExercice,
          onChange: (e) => { state.selectedExercice = e.target.value; }
        },
          el('option', { value: '' }, '-- Sélectionner --'),
          refs.exercices.map(ex => el('option', { value: ex.id }, ex.annee))
        )
      )
    )
  );

  // Aperçu des lignes avec checkbox
  const rowsCard = el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('div', { class: 'flex flex-between', style: { marginBottom: '12px' } },
      el('h3', { style: { margin: '0' } }, `Étape 4 : Sélectionner les lignes (${state.csvRows.length} détectées)`),
      el('div', { class: 'flex gap-sm' },
        el('button', {
          class: 'btn btn-ghost',
          onClick: () => {
            state.csvRows.forEach((_, idx) => state.selectedRows.add(idx));
            renderPreview(container, refs);
          }
        }, 'Tout sélectionner'),
        el('button', {
          class: 'btn btn-ghost',
          onClick: () => {
            state.selectedRows.clear();
            renderPreview(container, refs);
          }
        }, 'Tout désélectionner')
      )
    ),
    el('div', { style: { maxHeight: '400px', overflowY: 'auto' } },
      el('table', { class: 'table table-zebra' },
        el('thead',
          el('tr', {},
            el('th', { style: { width: '40px' } }, ''),
            el('th', {}, 'Objet'),
            el('th', {}, 'Montant'),
            el('th', {}, 'Type')
          )
        ),
        el('tbody', {},
          state.csvRows.map((row, idx) => {
            const objet = state.mapping.objet ? row[state.mapping.objet] : '';
            const montant = state.mapping.montant ? row[state.mapping.montant] : '';
            const type = state.mapping.type ? row[state.mapping.type] : '';

            return el('tr', {},
              el('td', {},
                el('input', {
                  type: 'checkbox',
                  checked: state.selectedRows.has(idx),
                  onChange: (e) => {
                    if (e.target.checked) {
                      state.selectedRows.add(idx);
                    } else {
                      state.selectedRows.delete(idx);
                    }
                  }
                })
              ),
              el('td', {}, objet || '-'),
              el('td', {}, montant || '-'),
              el('td', {}, type || '-')
            );
          })
        )
      )
    )
  );

  // Bouton d'import
  const importButton = el('button', {
    class: 'btn btn-primary',
    disabled: state.selectedRows.size === 0 || !state.selectedUnite || !state.selectedExercice,
    onClick: async () => {
      await handleImport(refs);
    }
  }, `Créer ${state.selectedRows.size} projet(s) de marché`);

  previewContainer.appendChild(mappingCard);
  previewContainer.appendChild(contextCard);
  previewContainer.appendChild(rowsCard);
  previewContainer.appendChild(importButton);
}

async function handleImport(refs) {
  const rowsToImport = Array.from(state.selectedRows).map(idx => state.csvRows[idx]);

  // Mapper les données
  const mappedRows = rowsToImport.map(row => ({
    annee: state.mapping.annee ? row[state.mapping.annee] : new Date().getFullYear().toString(),
    ligne: state.mapping.ligne ? row[state.mapping.ligne] : '',
    objet: state.mapping.objet ? row[state.mapping.objet] : '',
    montant: state.mapping.montant ? row[state.mapping.montant] : '0',
    type: state.mapping.type ? row[state.mapping.type] : 'FRN',
    date: state.mapping.date ? row[state.mapping.date] : null
  }));

  // Import PPM
  const importedPPM = await dataService.ppm.importCsvMock(mappedRows);

  // Créer les opérations depuis les PPM
  const operations = [];
  for (const ppmItem of importedPPM) {
    const op = await dataService.operations.createFromPPM(ppmItem.id);

    // Mettre à jour avec unité et exercice sélectionnés
    await dataService.operations.update(op.id, {
      uniteOpId: state.selectedUnite,
      exerciceId: state.selectedExercice
    });

    operations.push(op);
  }

  // Journaliser l'import
  await dataService.adapter.create('JOURNAL_IMPORT', {
    id: uid('JIMP'),
    dateImport: new Date().toISOString(),
    typeImport: 'PPM_CSV',
    nbLignes: importedPPM.length,
    uniteOpId: state.selectedUnite,
    exerciceId: state.selectedExercice,
    fichier: 'import.csv'
  });

  showAlert('Import réussi', `${operations.length} projet(s) de marché créé(s) avec succès.`, {
    variant: 'success',
    onClose: () => {
      navigate('#/dashboard');
    }
  });

  // Reset state
  state = {
    csvHeaders: [],
    csvRows: [],
    mapping: {
      annee: '',
      ligne: '',
      objet: '',
      montant: '',
      type: '',
      date: ''
    },
    selectedUnite: '',
    selectedExercice: '',
    selectedRows: new Set()
  };
}
