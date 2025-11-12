// Fiche de vie d'une opération - Vue détaillée du cycle complet
// Remarque (Maxence): ce composant résout l'incohérence "1 marché affiché ≠ compteurs multi-marchés"
// Toutes les infos proviennent uniquement de l'opération id passée en paramètre
import { el } from '../lib/dom.js';
import { dataService } from '../datastore/dataService.js';
import { fmtMoney, fmtDate } from '../lib/format.js';
import { navigate } from '../lib/navigation.js';
import * as Stepper from '../components/stepper.js';
import { createKPIGrid } from '../components/kpi.js';
import { createMarcheStatusBadge, createDecisionBadge } from '../components/tags.js';

/**
 * Render fiche de vie pour une opération spécifique
 * @param {HTMLElement} container
 * @param {Object} options - {query}
 */
export async function render(container, { query }) {
  const operationId = query.get('operationId') || '';

  if (!operationId) {
    container.innerHTML = '';
    container.appendChild(
      el('div', { class: 'card' },
        el('p', { style: { textAlign: 'center', color: 'var(--gray-500)' } },
          'Sélectionnez une opération depuis le tableau de bord.'
        )
      )
    );
    return;
  }

  // Charger l'opération complète avec toutes les données liées
  const op = await dataService.operations.getById(operationId);
  if (!op) {
    container.innerHTML = '';
    container.appendChild(
      el('div', { class: 'card' },
        el('p', { style: { color: 'var(--orange-600)' } },
          `Opération ${operationId} introuvable.`
        )
      )
    );
    return;
  }

  // Calculer le statut via Rules
  const st = await dataService.operations.status(operationId);

  // Charger les référentiels pour affichage
  const refs = await dataService.referentiels.getAll();
  const unite = refs.unites.find(u => u.id === op.uniteOpId);
  const exercice = refs.exercices.find(e => e.id === op.exerciceId);
  const bailleur = op.bailleurId ? refs.bailleurs.find(b => b.id === op.bailleurId) : null;

  // Récupérer la décision CF si attribution existe
  const attribution = op.attributions && op.attributions.length > 0 ? op.attributions[0] : null;
  const decisionCF = attribution ? attribution.decisionCF : null;

  // Calculer montants exécution
  const montantOS = op.executions
    ? op.executions.filter(e => e.type === 'OS').reduce((sum, e) => sum + (e.montant || 0), 0)
    : 0;
  const montantDecomptes = op.executions
    ? op.executions.filter(e => e.type === 'DECOMPTE').reduce((sum, e) => sum + (e.montant || 0), 0)
    : 0;

  // Calculer cumul avenants
  const cumulAvenants = op.avenants
    ? op.avenants.filter(a => a.statut === 'VISA').reduce((sum, a) => sum + a.montantAvenant, 0)
    : 0;

  container.innerHTML = '';

  // En-tête avec retour
  const header = el('div', { class: 'flex flex-between', style: { marginBottom: '24px', alignItems: 'center' } },
    el('div', {},
      el('h1', { style: { margin: '0 0 8px 0' } }, op.libelle),
      el('div', { class: 'flex gap-sm', style: { alignItems: 'center' } },
        el('span', { style: { color: 'var(--gray-500)', fontSize: 'var(--fs-sm)' } }, `Code: ${op.code}`),
        createMarcheStatusBadge(op.statut)
      )
    ),
    el('button', {
      class: 'btn btn-ghost',
      onClick: () => navigate('#/dashboard')
    }, '← Retour au tableau de bord')
  );

  // Stepper SANS CHIFFRES (symboles uniquement)
  const stepperContainer = el('div', { style: { marginBottom: '24px' } });
  Stepper.render(stepperContainer, {
    st,
    operationId,
    currentPhase: st.firstOpenPhase || 'cloture'
  });

  // Mini résumé - KPI
  const kpis = [
    { label: 'Montant total', value: op.montantTotal, options: { format: 'money', variant: 'default' } },
    { label: 'Unité opérationnelle', value: unite ? unite.nom : '-', options: { format: 'text', variant: 'info' } },
    { label: 'Exercice', value: exercice ? exercice.annee : '-', options: { format: 'text', variant: 'info' } },
  ];

  if (bailleur) {
    kpis.push({ label: 'Bailleur', value: bailleur.nom, options: { format: 'text', variant: 'success' } });
  }

  if (montantDecomptes > 0) {
    const tauxExec = op.montantTotal > 0 ? Math.round((montantDecomptes / op.montantTotal) * 100) : 0;
    kpis.push({
      label: 'Taux d\'exécution',
      value: tauxExec,
      options: { format: 'percent', variant: tauxExec >= 80 ? 'success' : 'warning' }
    });
  }

  if (cumulAvenants > 0) {
    const pourcentAvenants = op.montantTotal > 0 ? Math.round((cumulAvenants / op.montantTotal) * 100) : 0;
    kpis.push({
      label: 'Avenants cumulés',
      value: pourcentAvenants,
      options: { format: 'percent', variant: pourcentAvenants >= 25 ? 'warning' : 'success' }
    });
  }

  const kpiGrid = createKPIGrid(kpis);

  // Liens directs vers les écrans par phase
  const phaseLinks = [
    { key: 'planif', label: 'Planification', route: '#/ecr01b', icon: '📋' },
    { key: 'contrat', label: 'Contractualisation', route: '#/ecr02a', icon: '📝' },
    { key: 'attrib', label: 'Attribution', route: '#/ecr03a', icon: '✓' },
    { key: 'exec', label: 'Exécution', route: '#/ecr04a', icon: '⚙️' },
    { key: 'cloture', label: 'Clôture', route: '#/ecr05', icon: '✓' },
  ];

  const linksContainer = el('div', { class: 'card' },
    el('h2', { style: { marginTop: '0' } }, 'Accès rapide par phase'),
    el('div', { class: 'grid grid-2', style: { gap: '12px' } },
      phaseLinks.map(phase => {
        const phaseStatus = st[phase.key];
        const isDone = phaseStatus.done;
        const isFirstOpen = st.firstOpenPhase === phase.key;
        const hasWarnings = phaseStatus.warnings && phaseStatus.warnings.length > 0;

        let variant = 'btn-ghost';
        let statusText = '';

        if (isDone) {
          variant = 'btn-ghost';
          statusText = ' ✓';
        } else if (isFirstOpen) {
          variant = 'btn-primary';
          statusText = hasWarnings ? ` ! (${phaseStatus.warnings.length})` : ' •';
        } else if (hasWarnings) {
          variant = 'btn-ghost';
          statusText = ` ! (${phaseStatus.warnings.length})`;
        }

        return el('button', {
          class: `btn ${variant}`,
          style: { textAlign: 'left', justifyContent: 'flex-start' },
          onClick: () => navigate(`${phase.route}?operationId=${operationId}`)
        }, `${phase.icon} ${phase.label}${statusText}`);
      })
    )
  );

  // Informations détaillées
  const detailsContainer = el('div', { class: 'grid grid-2', style: { gap: '16px', marginTop: '24px' } },
    // Colonne gauche - Informations générales
    el('div', { class: 'card' },
      el('h3', { style: { marginTop: '0' } }, 'Informations générales'),
      el('table', { class: 'table' },
        el('tbody', {},
          [
            { label: 'Code opération', value: op.code },
            { label: 'Libellé', value: op.libelle },
            { label: 'Montant total', value: fmtMoney(op.montantTotal) },
            { label: 'Unité opérationnelle', value: unite ? unite.nom : '-' },
            { label: 'Exercice', value: exercice ? exercice.annee : '-' },
            { label: 'Bailleur', value: bailleur ? bailleur.nom : '-' },
            { label: 'Statut', value: op.statut },
          ].map(row =>
            el('tr', {},
              el('td', { style: { fontWeight: '500', width: '40%' } }, row.label),
              el('td', {}, row.value)
            )
          )
        )
      )
    ),

    // Colonne droite - État d'avancement
    el('div', { class: 'card' },
      el('h3', { style: { marginTop: '0' } }, 'État d\'avancement'),
      el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
        // Phase Planification
        el('div', {},
          el('strong', {}, 'Planification'),
          el('div', { style: { fontSize: 'var(--fs-sm)', color: st.planif.done ? 'var(--green-600)' : 'var(--gray-500)' } },
            st.planif.done
              ? '✓ Terminée'
              : `• ${st.planif.warnings.join(', ')}`
          )
        ),

        // Phase Contractualisation
        el('div', {},
          el('strong', {}, 'Contractualisation'),
          el('div', { style: { fontSize: 'var(--fs-sm)', color: st.contrat.done ? 'var(--green-600)' : 'var(--gray-500)' } },
            st.contrat.done
              ? '✓ Terminée'
              : `• ${st.contrat.warnings.join(', ')}`
          )
        ),

        // Phase Attribution
        el('div', {},
          el('strong', {}, 'Attribution'),
          el('div', { class: 'flex gap-sm', style: { alignItems: 'center', fontSize: 'var(--fs-sm)' } },
            el('span', { style: { color: st.attrib.done ? 'var(--green-600)' : 'var(--gray-500)' } },
              st.attrib.done ? '✓ Terminée' : `• ${st.attrib.warnings.join(', ')}`
            ),
            decisionCF ? createDecisionBadge(decisionCF) : null
          )
        ),

        // Phase Exécution
        el('div', {},
          el('strong', {}, 'Exécution'),
          el('div', { style: { fontSize: 'var(--fs-sm)', color: st.exec.done ? 'var(--green-600)' : 'var(--gray-500)' } },
            st.exec.done
              ? `✓ Terminée - ${fmtMoney(montantDecomptes)} décaissés`
              : `• ${st.exec.warnings.join(', ')}`
          )
        ),

        // Phase Clôture
        el('div', {},
          el('strong', {}, 'Clôture'),
          el('div', { style: { fontSize: 'var(--fs-sm)', color: st.cloture.done ? 'var(--green-600)' : 'var(--gray-500)' } },
            st.cloture.done
              ? '✓ Terminée'
              : `• ${st.cloture.warnings.join(', ')}`
          )
        )
      )
    )
  );

  // Assemblage final
  container.appendChild(header);
  container.appendChild(stepperContainer);
  container.appendChild(kpiGrid);
  container.appendChild(linksContainer);
  container.appendChild(detailsContainer);
}
