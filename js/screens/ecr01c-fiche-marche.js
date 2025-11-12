// ECR01-C : Fiche identification marché avec livrables
// Identification + Budget (lecture seule si PPM) + Livrables (add/dup/delete) + Uploads
import { el } from '../lib/dom.js';
import { dataService } from '../datastore/dataService.js';
import { uid } from '../lib/uid.js';
import { navigate } from '../lib/navigation.js';
import { fmtMoney } from '../lib/format.js';
import * as Toolbar from '../components/toolbar.js';
import { showAlert, showConfirm } from '../components/modal.js';
import * as Stepper from '../components/stepper.js';

let state = {
  operation: null,
  livrables: [],
  fromPPM: false
};

/**
 * Render écran fiche marché avec livrables
 * @param {HTMLElement} container
 * @param {Object} options - {query}
 */
export async function render(container, { query }) {
  const operationId = query.get('operationId');

  if (!operationId) {
    container.innerHTML = '';
    container.appendChild(
      el('div', { class: 'alert alert-warning' },
        'Opération non spécifiée. Retournez au tableau de bord.'
      )
    );
    return;
  }

  const op = await dataService.operations.getById(operationId);
  if (!op) {
    container.innerHTML = '';
    container.appendChild(
      el('div', { class: 'alert alert-danger' },
        `Opération ${operationId} introuvable.`
      )
    );
    return;
  }

  const refs = await dataService.referentiels.getAll();
  const st = await dataService.operations.status(operationId);

  state.operation = op;
  state.livrables = op.livrables || [];
  state.fromPPM = !!op.ppmId;

  container.innerHTML = '';

  // Stepper
  const stepperContainer = el('div', { style: { marginBottom: '16px' } });
  Stepper.render(stepperContainer, { st, operationId, currentPhase: 'planif' });

  // Toolbar
  const toolbarContainer = el('div');
  Toolbar.render(toolbarContainer, {
    title: `ECR-01C : Fiche d'identification - ${op.code}`,
    actions: [
      {
        label: 'Enregistrer',
        class: 'btn btn-primary',
        onClick: () => handleSave(refs)
      },
      {
        label: 'Annuler',
        class: 'btn btn-ghost',
        onClick: () => navigate('#/dashboard')
      }
    ]
  });

  // Section identification
  const identificationCard = createIdentificationSection(op, refs);

  // Section budget (lecture seule si PPM)
  const budgetCard = createBudgetSection(op, state.fromPPM);

  // Section livrables
  const livrablesCard = createLivrablesSection(refs);

  // Section uploads (basique pour prototype)
  const uploadsCard = createUploadsSection();

  container.appendChild(stepperContainer);
  container.appendChild(toolbarContainer);
  container.appendChild(identificationCard);
  container.appendChild(budgetCard);
  container.appendChild(livrablesCard);
  container.appendChild(uploadsCard);
}

function createIdentificationSection(op, refs) {
  return el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('h3', { style: { marginTop: '0' } }, 'Identification'),
    el('div', { class: 'grid grid-2', style: { gap: '12px' } },
      // Numéro provisoire
      el('div', {},
        el('label', { class: 'form-label' }, 'Numéro provisoire'),
        el('input', {
          id: 'input-code',
          type: 'text',
          class: 'form-input',
          value: op.code,
          placeholder: 'OP-XXX-YYYY'
        })
      ),

      // Type de marché
      el('div', {},
        el('label', { class: 'form-label' }, 'Type de marché *'),
        el('select', {
          id: 'input-typeMarche',
          class: 'form-input',
          required: true
        },
          el('option', { value: '' }, '-- Sélectionner --'),
          refs.typesMarche.map(t =>
            el('option', { value: t.code, selected: op.typeMarche === t.code }, t.libelle)
          )
        )
      ),

      // Mode de passation
      el('div', {},
        el('label', { class: 'form-label' }, 'Mode de passation *'),
        el('select', {
          id: 'input-modePassation',
          class: 'form-input',
          required: true
        },
          el('option', { value: '' }, '-- Sélectionner --'),
          refs.modesPassation.map(m =>
            el('option', { value: m.code, selected: op.modePassation === m.code }, m.libelle)
          )
        )
      ),

      // Catégorie de procédure
      el('div', {},
        el('label', { class: 'form-label' }, 'Catégorie de procédure *'),
        el('select', {
          id: 'input-categorieProcedure',
          class: 'form-input',
          required: true
        },
          el('option', { value: '' }, '-- Sélectionner --'),
          refs.categoriesProcedure.map(c =>
            el('option', { value: c.code, selected: op.categorieProcedure === c.code }, c.libelle)
          )
        )
      )
    )
  );
}

function createBudgetSection(op, readonly) {
  const readonlyAttr = readonly ? { disabled: true, readonly: true } : {};

  return el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('h3', { style: { marginTop: '0' } }, 'Budget'),
    readonly ? el('div', { class: 'alert alert-info', style: { marginBottom: '12px', fontSize: 'var(--fs-sm)' } },
      'Les montants sont issus du PPM et ne peuvent pas être modifiés ici.'
    ) : null,
    el('div', { class: 'grid grid-3', style: { gap: '12px' } },
      el('div', {},
        el('label', { class: 'form-label' }, 'Montant HT'),
        el('input', {
          id: 'input-montantHT',
          type: 'number',
          class: 'form-input',
          value: op.montantHT || 0,
          ...readonlyAttr
        })
      ),
      el('div', {},
        el('label', { class: 'form-label' }, 'Montant TTC'),
        el('input', {
          id: 'input-montantTTC',
          type: 'number',
          class: 'form-input',
          value: op.montantTotal || 0,
          ...readonlyAttr
        })
      ),
      el('div', {},
        el('label', { class: 'form-label' }, 'Devise'),
        el('select', {
          id: 'input-devise',
          class: 'form-input',
          value: op.devise || 'XOF',
          ...readonlyAttr
        },
          el('option', { value: 'XOF' }, 'FCFA (XOF)'),
          el('option', { value: 'EUR' }, 'Euro (EUR)'),
          el('option', { value: 'USD' }, 'Dollar (USD)')
        )
      )
    )
  );
}

function createLivrablesSection(refs) {
  const livrablesTable = el('div', { id: 'livrables-table' });
  renderLivrablesTable(livrablesTable, refs);

  return el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('div', { class: 'flex flex-between', style: { marginBottom: '12px' } },
      el('h3', { style: { margin: '0' } }, `Livrables (${state.livrables.length})`),
      el('button', {
        class: 'btn btn-primary',
        onClick: () => handleAddLivrable(refs)
      }, '+ Ajouter livrable')
    ),
    livrablesTable,
    state.livrables.length === 0
      ? el('div', { class: 'alert alert-warning', style: { marginTop: '12px' } },
          'Aucun livrable défini. Ajoutez au moins un livrable pour valider la fiche.'
        )
      : null
  );
}

function renderLivrablesTable(container, refs) {
  container.innerHTML = '';

  if (state.livrables.length === 0) {
    return;
  }

  const table = el('table', { class: 'table table-zebra' },
    el('thead',
      el('tr', {},
        el('th', {}, 'Type'),
        el('th', {}, 'Objet'),
        el('th', {}, 'Localité'),
        el('th', {}, 'Bénéficiaire'),
        el('th', {}, 'Volume'),
        el('th', { style: { width: '140px' } }, 'Actions')
      )
    ),
    el('tbody', {},
      state.livrables.map((livr, idx) => {
        const typeLivr = refs.typesLivrable.find(t => t.id === livr.typeLivrableId);
        const localite = refs.localites.find(l => l.id === livr.localiteId);

        return el('tr', {},
          el('td', {}, typeLivr ? typeLivr.libelle : '-'),
          el('td', {}, livr.objet || '-'),
          el('td', {}, localite ? localite.nom : '-'),
          el('td', {}, livr.beneficiaire || '-'),
          el('td', {}, livr.volume ? `${livr.volume} ${livr.unite || ''}` : '-'),
          el('td', {},
            el('div', { class: 'flex gap-sm' },
              el('button', {
                class: 'btn btn-ghost',
                style: { padding: '4px 8px', fontSize: 'var(--fs-sm)' },
                title: 'Dupliquer',
                onClick: () => handleDuplicateLivrable(idx, refs)
              }, '⎘'),
              el('button', {
                class: 'btn btn-ghost',
                style: { padding: '4px 8px', fontSize: 'var(--fs-sm)', color: 'var(--orange-600)' },
                title: 'Supprimer',
                onClick: () => handleDeleteLivrable(idx, refs)
              }, '✗')
            )
          )
        );
      })
    )
  );

  container.appendChild(table);
}

function handleAddLivrable(refs) {
  const livrable = {
    id: null,
    typeLivrableId: '',
    objet: '',
    localiteId: '',
    latitude: '',
    longitude: '',
    beneficiaire: '',
    volume: 0,
    unite: '',
    montant: 0
  };

  showLivrableForm(livrable, refs, (data) => {
    state.livrables.push({ ...data, id: uid('LIV') });
    const livrablesTable = document.getElementById('livrables-table');
    if (livrablesTable) {
      renderLivrablesTable(livrablesTable, refs);
    }
  });
}

function handleDuplicateLivrable(idx, refs) {
  const original = state.livrables[idx];
  const duplicate = { ...original, id: uid('LIV'), objet: `${original.objet} (copie)` };
  state.livrables.push(duplicate);

  const livrablesTable = document.getElementById('livrables-table');
  if (livrablesTable) {
    renderLivrablesTable(livrablesTable, refs);
  }
}

function handleDeleteLivrable(idx, refs) {
  showConfirm('Supprimer le livrable', 'Êtes-vous sûr de vouloir supprimer ce livrable ?', {
    onConfirm: () => {
      state.livrables.splice(idx, 1);
      const livrablesTable = document.getElementById('livrables-table');
      if (livrablesTable) {
        renderLivrablesTable(livrablesTable, refs);
      }
    }
  });
}

function showLivrableForm(livrable, refs, onSave) {
  const formContent = el('div', { class: 'grid grid-2', style: { gap: '12px' } },
    el('div', {},
      el('label', { class: 'form-label' }, 'Type de livrable *'),
      el('select', { id: 'modal-typeLivrable', class: 'form-input', value: livrable.typeLivrableId },
        el('option', { value: '' }, '-- Sélectionner --'),
        refs.typesLivrable.map(t => el('option', { value: t.id }, t.libelle))
      )
    ),
    el('div', {},
      el('label', { class: 'form-label' }, 'Objet *'),
      el('input', { id: 'modal-objet', type: 'text', class: 'form-input', value: livrable.objet, placeholder: 'Description du livrable' })
    ),
    el('div', {},
      el('label', { class: 'form-label' }, 'Localité *'),
      el('select', { id: 'modal-localite', class: 'form-input', value: livrable.localiteId },
        el('option', { value: '' }, '-- Sélectionner --'),
        refs.localites.map(l => el('option', { value: l.id }, l.nom))
      )
    ),
    el('div', {},
      el('label', { class: 'form-label' }, 'Latitude'),
      el('input', { id: 'modal-latitude', type: 'text', class: 'form-input', value: livrable.latitude, placeholder: 'Ex: 12.3456' })
    ),
    el('div', {},
      el('label', { class: 'form-label' }, 'Longitude'),
      el('input', { id: 'modal-longitude', type: 'text', class: 'form-input', value: livrable.longitude, placeholder: 'Ex: -1.2345' })
    ),
    el('div', {},
      el('label', { class: 'form-label' }, 'Bénéficiaire'),
      el('input', { id: 'modal-beneficiaire', type: 'text', class: 'form-input', value: livrable.beneficiaire, placeholder: 'Nom du bénéficiaire' })
    ),
    el('div', {},
      el('label', { class: 'form-label' }, 'Volume'),
      el('input', { id: 'modal-volume', type: 'number', class: 'form-input', value: livrable.volume, placeholder: '0' })
    ),
    el('div', {},
      el('label', { class: 'form-label' }, 'Unité'),
      el('input', { id: 'modal-unite', type: 'text', class: 'form-input', value: livrable.unite, placeholder: 'Ex: kg, m³, unités' })
    )
  );

  const modal = el('div', { class: 'modal-overlay' });
  const content = el('div', { class: 'modal-content' },
    el('h3', {}, 'Livrable'),
    formContent,
    el('div', { class: 'flex gap-sm', style: { justifyContent: 'flex-end', marginTop: '16px' } },
      el('button', {
        class: 'btn btn-ghost',
        onClick: () => modal.remove()
      }, 'Annuler'),
      el('button', {
        class: 'btn btn-primary',
        onClick: () => {
          const data = {
            ...livrable,
            typeLivrableId: document.getElementById('modal-typeLivrable').value,
            objet: document.getElementById('modal-objet').value,
            localiteId: document.getElementById('modal-localite').value,
            latitude: document.getElementById('modal-latitude').value,
            longitude: document.getElementById('modal-longitude').value,
            beneficiaire: document.getElementById('modal-beneficiaire').value,
            volume: parseFloat(document.getElementById('modal-volume').value) || 0,
            unite: document.getElementById('modal-unite').value
          };

          if (!data.typeLivrableId || !data.objet || !data.localiteId) {
            alert('Veuillez remplir tous les champs obligatoires (*)');
            return;
          }

          onSave(data);
          modal.remove();
        }
      }, 'Enregistrer')
    )
  );

  modal.appendChild(content);
  document.body.appendChild(modal);
}

function createUploadsSection() {
  return el('div', { class: 'card' },
    el('h3', { style: { marginTop: '0' } }, 'Documents de base'),
    el('div', { class: 'alert alert-info', style: { marginBottom: '12px', fontSize: 'var(--fs-sm)' } },
      'Upload de documents (PPM, fiche identification, DAO brouillon) - Fonctionnalité à compléter dans version production.'
    ),
    el('input', {
      type: 'file',
      class: 'form-input',
      multiple: true,
      accept: '.pdf,.doc,.docx,.xls,.xlsx'
    })
  );
}

async function handleSave(refs) {
  // Validation : au moins 1 livrable
  if (state.livrables.length === 0) {
    showAlert('Validation', 'Vous devez ajouter au moins un livrable pour valider la fiche.', {
      variant: 'warning'
    });
    return;
  }

  try {
    // Mettre à jour l'opération
    const code = document.getElementById('input-code').value;
    const typeMarche = document.getElementById('input-typeMarche').value;
    const modePassation = document.getElementById('input-modePassation').value;
    const categorieProcedure = document.getElementById('input-categorieProcedure').value;

    await dataService.operations.update(state.operation.id, {
      code,
      typeMarche,
      modePassation,
      categorieProcedure
    });

    // Sauvegarder les livrables
    await dataService.planif.saveLivrables(state.operation.id, state.livrables);

    // Sauvegarder le choix de procédure
    await dataService.planif.saveProcedureChoice(state.operation.id, {
      categorie: categorieProcedure,
      mode: modePassation
    });

    showAlert('Enregistré', 'La fiche d\'identification a été enregistrée avec succès.', {
      variant: 'success',
      onClose: () => {
        navigate(`#/operation-fiche-vie?operationId=${state.operation.id}`);
      }
    });
  } catch (error) {
    showAlert('Erreur', `Impossible d'enregistrer : ${error.message}`, {
      variant: 'danger'
    });
  }
}
