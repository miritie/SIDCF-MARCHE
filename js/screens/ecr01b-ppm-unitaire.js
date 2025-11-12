// ECR01-B : Création manuelle d'opération (PPM Unitaire)
// Chaîne budgétaire + montant + devise + durée + exercice + unité + justification obligatoire
import { el } from '../lib/dom.js';
import { dataService } from '../datastore/dataService.js';
import { navigate } from '../lib/navigation.js';
import * as Form from '../components/form.js';
import * as Toolbar from '../components/toolbar.js';
import { showAlert } from '../components/modal.js';

/**
 * Render écran création manuelle opération
 * @param {HTMLElement} container
 * @param {Object} options - {query}
 */
export async function render(container, { query }) {
  const refs = await dataService.referentiels.getAll();

  container.innerHTML = '';

  // Toolbar
  const toolbarContainer = el('div');
  Toolbar.render(toolbarContainer, {
    title: 'ECR-01B : Création manuelle d\'opération',
    actions: [
      {
        label: '← Retour',
        class: 'btn btn-ghost',
        onClick: () => navigate('#/dashboard')
      }
    ]
  });

  // Instructions
  const instructions = el('div', { class: 'alert alert-info', style: { marginBottom: '16px' } },
    'Créez une opération manuellement en renseignant la chaîne budgétaire et les informations de base. ',
    'La justification est obligatoire pour l\'audit.'
  );

  // Formulaire
  const formContainer = el('div', { class: 'card' });

  const fields = [
    {
      name: 'code',
      label: 'Code de l\'opération',
      type: 'text',
      required: true,
      placeholder: 'OP-XXX-YYYY',
      help: 'Code unique pour identifier l\'opération'
    },
    {
      name: 'libelle',
      label: 'Libellé / Objet',
      type: 'textarea',
      required: true,
      placeholder: 'Description détaillée de l\'opération...',
      rows: 3
    },
    {
      name: 'uniteOpId',
      label: 'Unité opérationnelle',
      type: 'select',
      required: true,
      options: refs.unites.map(u => ({ value: u.id, label: u.nom }))
    },
    {
      name: 'exerciceId',
      label: 'Exercice',
      type: 'select',
      required: true,
      options: refs.exercices.map(e => ({ value: e.id, label: e.annee }))
    },
    {
      name: 'typeMarche',
      label: 'Type de marché',
      type: 'select',
      required: true,
      options: refs.typesMarche.map(t => ({ value: t.code, label: t.libelle }))
    },
    {
      name: 'montantHT',
      label: 'Montant HT',
      type: 'number',
      required: true,
      min: 0,
      placeholder: '0',
      help: 'Montant hors taxes'
    },
    {
      name: 'montantTTC',
      label: 'Montant TTC',
      type: 'number',
      required: true,
      min: 0,
      placeholder: '0',
      help: 'Montant toutes taxes comprises'
    },
    {
      name: 'devise',
      label: 'Devise',
      type: 'select',
      required: true,
      options: [
        { value: 'XOF', label: 'FCFA (XOF)' },
        { value: 'EUR', label: 'Euro (EUR)' },
        { value: 'USD', label: 'Dollar (USD)' }
      ]
    },
    {
      name: 'dureeContrat',
      label: 'Durée du contrat (mois)',
      type: 'number',
      required: true,
      min: 1,
      placeholder: '12'
    },
    {
      name: 'ligneBudgetaire',
      label: 'Ligne budgétaire',
      type: 'text',
      required: true,
      placeholder: 'Ex: 6-2-1-01-001',
      help: 'Référence de la chaîne budgétaire'
    },
    {
      name: 'bailleurId',
      label: 'Bailleur de fonds',
      type: 'select',
      required: false,
      options: refs.bailleurs.map(b => ({ value: b.id, label: b.nom }))
    },
    {
      name: 'natureEcoId',
      label: 'Nature économique',
      type: 'select',
      required: false,
      options: refs.naturesEco.map(n => ({ value: n.id, label: n.libelle }))
    },
    {
      name: 'justification',
      label: 'Justification (obligatoire pour audit)',
      type: 'textarea',
      required: true,
      placeholder: 'Justifiez la création de cette opération : besoin, contexte, bénéficiaires attendus...',
      rows: 4,
      validate: (value) => {
        if (!value || value.length < 50) {
          return { valid: false, message: 'La justification doit contenir au moins 50 caractères' };
        }
        return { valid: true };
      }
    }
  ];

  Form.render(formContainer, {
    fields,
    submitLabel: 'Créer l\'opération',
    onSubmit: async (data) => {
      try {
        // Créer l'opération manuellement
        const op = await dataService.operations.createManual({
          code: data.code,
          libelle: data.libelle,
          uniteOpId: data.uniteOpId,
          exerciceId: data.exerciceId,
          typeMarche: data.typeMarche,
          montantTotal: parseFloat(data.montantTTC),
          montantHT: parseFloat(data.montantHT),
          devise: data.devise,
          dureeContrat: parseInt(data.dureeContrat),
          ligneBudgetaire: data.ligneBudgetaire,
          bailleurId: data.bailleurId || null,
          natureEcoId: data.natureEcoId || null,
          justification: data.justification,
          statut: 'PLANIF'
        });

        showAlert('Opération créée', `L'opération ${op.code} a été créée avec succès.`, {
          variant: 'success',
          onClose: () => {
            navigate(`#/ecr01c?operationId=${op.id}`);
          }
        });
      } catch (error) {
        showAlert('Erreur', `Impossible de créer l'opération : ${error.message}`, {
          variant: 'danger'
        });
      }
    }
  });

  container.appendChild(toolbarContainer);
  container.appendChild(instructions);
  container.appendChild(formContainer);
}
