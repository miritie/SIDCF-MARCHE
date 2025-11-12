// ECR02-A : Procédure et PV avec validation cohérence
// Dates, type commission, offres reçues/classées, uploads, checklist pièces
import { el } from '../lib/dom.js';
import { dataService } from '../datastore/dataService.js';
import { uid } from '../lib/uid.js';
import { navigate } from '../lib/navigation.js';
import { fmtDate } from '../lib/format.js';
import { Rules } from '../rules.js';
import * as Toolbar from '../components/toolbar.js';
import * as Stepper from '../components/stepper.js';
import { showAlert } from '../components/modal.js';

let state = {
  operation: null,
  procedure: null
};

/**
 * Render écran procédure et PV
 * @param {HTMLElement} container
 * @param {Object} options - {query}
 */
export async function render(container, { query }) {
  const operationId = query.get('operationId');

  if (!operationId) {
    container.innerHTML = '';
    container.appendChild(
      el('div', { class: 'alert alert-warning' },
        'Opération non spécifiée.'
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

  // Charger la procédure existante
  const procedures = await dataService.procedures.getByOperation(operationId);
  const procedure = procedures.length > 0 ? procedures[0] : null;

  state.operation = op;
  state.procedure = procedure;

  container.innerHTML = '';

  // Stepper
  const stepperContainer = el('div', { style: { marginBottom: '16px' } });
  Stepper.render(stepperContainer, { st, operationId, currentPhase: 'contrat' });

  // Toolbar
  const toolbarContainer = el('div');
  Toolbar.render(toolbarContainer, {
    title: `ECR-02A : Procédure et PV - ${op.code}`,
    actions: [
      {
        label: 'Enregistrer',
        class: 'btn btn-primary',
        onClick: () => handleSave(refs)
      },
      {
        label: 'Retour',
        class: 'btn btn-ghost',
        onClick: () => navigate(`#/operation-fiche-vie?operationId=${operationId}`)
      }
    ]
  });

  // Section dates et commission
  const datesCard = createDatesSection(procedure);

  // Section offres
  const offresCard = createOffresSection(procedure);

  // Section uploads
  const uploadsCard = createUploadsSection();

  // Checklist pièces requises
  const checklistCard = createChecklistSection(op);

  container.appendChild(stepperContainer);
  container.appendChild(toolbarContainer);
  container.appendChild(datesCard);
  container.appendChild(offresCard);
  container.appendChild(uploadsCard);
  container.appendChild(checklistCard);
}

function createDatesSection(procedure) {
  return el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('h3', { style: { marginTop: '0' } }, 'Dates de la procédure'),
    el('div', { class: 'grid grid-3', style: { gap: '12px' } },
      el('div', {},
        el('label', { class: 'form-label' }, 'Date d\'ouverture *'),
        el('input', {
          id: 'input-dateOuverture',
          type: 'date',
          class: 'form-input',
          value: procedure?.dateOuverture || '',
          required: true
        })
      ),
      el('div', {},
        el('label', { class: 'form-label' }, 'Date d\'analyse *'),
        el('input', {
          id: 'input-dateAnalyse',
          type: 'date',
          class: 'form-input',
          value: procedure?.dateAnalyse || '',
          required: true
        })
      ),
      el('div', {},
        el('label', { class: 'form-label' }, 'Date de jugement *'),
        el('input', {
          id: 'input-dateJugement',
          type: 'date',
          class: 'form-input',
          value: procedure?.dateJugement || '',
          required: true
        })
      )
    ),
    el('div', { class: 'grid grid-2', style: { gap: '12px', marginTop: '12px' } },
      el('div', {},
        el('label', { class: 'form-label' }, 'Type de commission'),
        el('select', {
          id: 'input-typeCommission',
          class: 'form-input',
          value: procedure?.typeCommission || ''
        },
          el('option', { value: '' }, '-- Sélectionner --'),
          el('option', { value: 'ATTRIBUTION' }, 'Commission d\'attribution'),
          el('option', { value: 'RECEPTION' }, 'Commission de réception'),
          el('option', { value: 'MIXTE' }, 'Commission mixte')
        )
      ),
      el('div', {},
        el('label', { class: 'form-label' }, 'Statut de la procédure'),
        el('select', {
          id: 'input-statut',
          class: 'form-input',
          value: procedure?.statut || 'EN_COURS'
        },
          el('option', { value: 'EN_COURS' }, 'En cours'),
          el('option', { value: 'FINALISEE' }, 'Finalisée')
        )
      )
    )
  );
}

function createOffresSection(procedure) {
  return el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('h3', { style: { marginTop: '0' } }, 'Offres reçues et classées'),
    el('div', { class: 'grid grid-2', style: { gap: '12px' } },
      el('div', {},
        el('label', { class: 'form-label' }, 'Nombre d\'offres reçues *'),
        el('input', {
          id: 'input-nbOffresRecues',
          type: 'number',
          class: 'form-input',
          value: procedure?.nbOffresRecues || 0,
          min: 0,
          required: true
        })
      ),
      el('div', {},
        el('label', { class: 'form-label' }, 'Nombre d\'offres classées *'),
        el('input', {
          id: 'input-nbOffresClassees',
          type: 'number',
          class: 'form-input',
          value: procedure?.nbOffresClassees || 0,
          min: 0,
          required: true
        })
      )
    ),
    el('div', { id: 'offres-validation', style: { marginTop: '12px' } })
  );
}

function createUploadsSection() {
  return el('div', { class: 'card', style: { marginBottom: '16px' } },
    el('h3', { style: { marginTop: '0' } }, 'Documents de la procédure'),
    el('div', { class: 'alert alert-info', style: { marginBottom: '12px', fontSize: 'var(--fs-sm)' } },
      'Téléversez les PV d\'ouverture, d\'analyse, de jugement, rapport d\'évaluation et décision. ',
      'Fonctionnalité à compléter en production.'
    ),
    el('div', { class: 'grid grid-2', style: { gap: '12px' } },
      ['PV Ouverture', 'PV Analyse', 'PV Jugement', 'Rapport d\'évaluation'].map(label =>
        el('div', {},
          el('label', { class: 'form-label' }, label),
          el('input', {
            type: 'file',
            class: 'form-input',
            accept: '.pdf,.doc,.docx'
          })
        )
      )
    )
  );
}

function createChecklistSection(op) {
  // Utiliser Rules pour obtenir les pièces requises
  const pieceCheck = Rules.requirePieces('CONTRAT', { operation: op, pieces: [] });

  return el('div', { class: 'card' },
    el('h3', { style: { marginTop: '0' } }, 'Checklist des pièces requises'),
    el('div', { class: 'alert alert-info', style: { marginBottom: '12px', fontSize: 'var(--fs-sm)' } },
      `${pieceCheck.obligatoires.length} pièce(s) obligatoire(s) pour la phase Contractualisation.`
    ),
    el('ul', {},
      pieceCheck.obligatoires.map(code => {
        const isMissing = pieceCheck.manquantes.includes(code);
        const labels = {
          DAO_FINAL: 'Dossier d\'Appel d\'Offres final',
          AVIS_PUBLI: 'Avis de publicité',
          PV_OUVERTURE: 'PV d\'ouverture des offres',
          PV_ANALYSE: 'PV d\'analyse des offres'
        };

        return el('li', {
          style: {
            color: isMissing ? 'var(--orange-600)' : 'var(--green-600)',
            marginBottom: '8px'
          }
        },
          isMissing ? `⚠ ${labels[code] || code} (manquant)` : `✓ ${labels[code] || code}`
        );
      })
    ),
    pieceCheck.manquantes.length > 0
      ? el('div', { class: 'alert alert-warning', style: { marginTop: '12px' } },
          `${pieceCheck.manquantes.length} pièce(s) manquante(s). Complétez les uploads ci-dessus.`
        )
      : el('div', { class: 'alert alert-success', style: { marginTop: '12px' } },
          'Toutes les pièces requises sont présentes.'
        )
  );
}

async function handleSave(refs) {
  const dateOuverture = document.getElementById('input-dateOuverture').value;
  const dateAnalyse = document.getElementById('input-dateAnalyse').value;
  const dateJugement = document.getElementById('input-dateJugement').value;
  const typeCommission = document.getElementById('input-typeCommission').value;
  const statut = document.getElementById('input-statut').value;
  const nbOffresRecues = parseInt(document.getElementById('input-nbOffresRecues').value) || 0;
  const nbOffresClassees = parseInt(document.getElementById('input-nbOffresClassees').value) || 0;

  // Validation des cohérences
  const errors = [];

  // 1. Dates : jugement ≥ analyse ≥ ouverture
  if (dateOuverture && dateAnalyse && dateOuverture > dateAnalyse) {
    errors.push('La date d\'analyse doit être postérieure ou égale à la date d\'ouverture.');
  }

  if (dateAnalyse && dateJugement && dateAnalyse > dateJugement) {
    errors.push('La date de jugement doit être postérieure ou égale à la date d\'analyse.');
  }

  // 2. Offres : classées ≤ reçues
  if (nbOffresClassees > nbOffresRecues) {
    errors.push('Le nombre d\'offres classées ne peut pas dépasser le nombre d\'offres reçues.');
  }

  // Afficher les erreurs
  const validationDiv = document.getElementById('offres-validation');
  if (errors.length > 0) {
    validationDiv.innerHTML = '';
    validationDiv.appendChild(
      el('div', { class: 'alert alert-danger' },
        el('strong', {}, 'Erreurs de cohérence :'),
        el('ul', {},
          errors.map(err => el('li', {}, err))
        )
      )
    );
    return;
  } else {
    validationDiv.innerHTML = '';
  }

  try {
    // Sauvegarder la procédure
    const data = {
      dateOuverture,
      dateAnalyse,
      dateJugement,
      typeCommission,
      statut,
      nbOffresRecues,
      nbOffresClassees
    };

    await dataService.procedures.saveForOperation(state.operation.id, {
      ...state.procedure,
      ...data
    });

    showAlert('Enregistré', 'Les informations de la procédure ont été enregistrées avec succès.', {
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
