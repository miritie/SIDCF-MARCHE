// Règles métier et validation
// TOUTE logique métier DOIT passer par Rules pour éviter les if/else éparpillés

export const Rules = {
  // ============= VALEURS CONFIGURABLES =============
  values: {
    SEUIL_CUMUL_AVENANTS: 30,        // % max d'avenants par rapport au montant initial
    ALERT_CUMUL_AVENANTS: 25,        // % d'alerte avant blocage
    DELAI_MAX_OS_APRES_VISA: 30,     // jours max pour émettre un OS après visa CF
    RECOURS_BLOQUANT_ATTRIBUTION: true, // Si true, recours en cours bloque l'attribution
  },

  // ============= PIÈCES REQUISES PAR PHASE =============
  /**
   * Retourne les pièces obligatoires et manquantes pour une phase donnée
   * @param {string} phase - 'PLANIF'|'CONTRAT'|'ATTRIB'|'EXEC'|'CLOTURE'
   * @param {Object} ctx - Contexte avec operation, pieces (array des pièces fournies)
   * @returns {{obligatoires: string[], manquantes: string[]}}
   */
  requirePieces(phase, ctx) {
    const piecesParPhase = {
      PLANIF: ['PPM', 'FICHE_IDENT', 'DAO_BROUILLON'],
      CONTRAT: ['DAO_FINAL', 'AVIS_PUBLI', 'PV_OUVERTURE', 'PV_ANALYSE'],
      ATTRIB: ['DECISION_ATTRIB', 'VISA_CF', 'NOTIF_ATTRIB'],
      EXEC: ['CONTRAT_SIGNE', 'ODS', 'CAUTION_DEFINITIVE', 'ASSURANCE'],
      CLOTURE: ['PV_RECEP_PROV', 'PV_RECEP_DEF', 'DECOMPTE_FINAL', 'MAINLEVEE_GARANTIE'],
    };

    const obligatoires = piecesParPhase[phase] || [];
    const piecesFournies = (ctx.pieces || []).map(p => p.code);
    const manquantes = obligatoires.filter(code => !piecesFournies.includes(code));

    return { obligatoires, manquantes };
  },

  // ============= VALIDATION ÉMISSION OS =============
  /**
   * Vérifie si on peut émettre un Ordre de Service
   * @param {string} decisionCF - 'EN_ATTENTE'|'VISA'|'REFUS'
   * @returns {{ok: boolean, message: string}}
   */
  canIssueOS(decisionCF) {
    const ok = decisionCF === 'VISA';
    return {
      ok,
      message: ok ? 'Émission OS autorisée' : 'Visa CF requis pour émettre un OS'
    };
  },

  // ============= VALIDATION AVENANTS =============
  /**
   * Valide le cumul des avenants par rapport au montant initial
   * @param {number} montantInitial - Montant initial du marché
   * @param {number} cumulAvenants - Cumul des avenants déjà signés
   * @returns {{level: 'OK'|'WARN'|'BLOCK', message: string, pourcentage: number}}
   */
  validateAvenants(montantInitial, cumulAvenants) {
    if (montantInitial <= 0) {
      return { level: 'BLOCK', message: 'Montant initial invalide', pourcentage: 0 };
    }

    const pourcentage = Math.round((cumulAvenants / montantInitial) * 100);

    if (pourcentage >= this.values.SEUIL_CUMUL_AVENANTS) {
      return {
        level: 'BLOCK',
        message: `Cumul avenants (${pourcentage}%) dépasse le seuil autorisé (${this.values.SEUIL_CUMUL_AVENANTS}%)`,
        pourcentage
      };
    }

    if (pourcentage >= this.values.ALERT_CUMUL_AVENANTS) {
      return {
        level: 'WARN',
        message: `Attention : cumul avenants à ${pourcentage}% (seuil : ${this.values.SEUIL_CUMUL_AVENANTS}%)`,
        pourcentage
      };
    }

    return {
      level: 'OK',
      message: `Cumul avenants : ${pourcentage}%`,
      pourcentage
    };
  },

  // ============= CALCUL STATUT OPÉRATION =============
  /**
   * Calcule l'état détaillé d'une opération par phase
   * @param {Object} op - Opération avec toutes les données liées (procedures, attributions, etc.)
   * @returns {Object} Statut détaillé par phase + firstOpenPhase
   */
  status(op) {
    const result = {
      planif: { done: false, warnings: [] },
      contrat: { done: false, warnings: [] },
      attrib: { done: false, warnings: [] },
      exec: { done: false, warnings: [] },
      cloture: { done: false, warnings: [] },
      firstOpenPhase: 'planif'
    };

    // === PHASE PLANIF ===
    const hasPPM = op.ppm && op.ppm.id;
    const hasLivrables = op.livrables && op.livrables.length > 0;
    result.planif.done = hasPPM && hasLivrables;
    if (!hasPPM) result.planif.warnings.push('PPM manquant');
    if (!hasLivrables) result.planif.warnings.push('Aucun livrable défini');

    if (!result.planif.done) {
      result.firstOpenPhase = 'planif';
      return result;
    }

    // === PHASE CONTRAT ===
    const hasProcedure = op.procedures && op.procedures.length > 0;
    const procedureFinalisee = hasProcedure && op.procedures.some(p => p.statut === 'FINALISEE');
    result.contrat.done = hasProcedure && procedureFinalisee;
    if (!hasProcedure) result.contrat.warnings.push('Aucune procédure lancée');
    if (hasProcedure && !procedureFinalisee) result.contrat.warnings.push('Procédure non finalisée');

    // Vérifier recours bloquants
    if (this.values.RECOURS_BLOQUANT_ATTRIBUTION && op.recours) {
      const recoursEnCours = op.recours.filter(r => r.statut === 'EN_COURS');
      if (recoursEnCours.length > 0) {
        result.contrat.warnings.push(`${recoursEnCours.length} recours en cours`);
      }
    }

    if (!result.contrat.done) {
      result.firstOpenPhase = 'contrat';
      return result;
    }

    // === PHASE ATTRIB ===
    const hasAttribution = op.attributions && op.attributions.length > 0;
    const hasVisa = hasAttribution && op.attributions.some(a => a.decisionCF === 'VISA');
    result.attrib.done = hasAttribution && hasVisa;
    if (!hasAttribution) result.attrib.warnings.push('Aucune attribution');
    if (hasAttribution && !hasVisa) result.attrib.warnings.push('Visa CF manquant');

    // Vérifier échéancier
    const hasEcheances = op.echeances && op.echeances.length > 0;
    if (!hasEcheances) result.attrib.warnings.push('Échéancier non défini');

    if (!result.attrib.done) {
      result.firstOpenPhase = 'attrib';
      return result;
    }

    // === PHASE EXEC ===
    const hasOS = op.executions && op.executions.some(e => e.type === 'OS');
    const hasDecomptes = op.executions && op.executions.some(e => e.type === 'DECOMPTE');
    result.exec.done = hasOS && hasDecomptes;
    if (!hasOS) result.exec.warnings.push('Aucun OS émis');
    if (!hasDecomptes) result.exec.warnings.push('Aucun décompte');

    // Vérifier avenants
    if (op.avenants && op.avenants.length > 0) {
      const cumulAvenants = op.avenants
        .filter(a => a.statut === 'VISA')
        .reduce((sum, a) => sum + a.montantAvenant, 0);
      const validationAvenant = this.validateAvenants(op.montantTotal, cumulAvenants);
      if (validationAvenant.level !== 'OK') {
        result.exec.warnings.push(validationAvenant.message);
      }
    }

    if (!result.exec.done) {
      result.firstOpenPhase = 'exec';
      return result;
    }

    // === PHASE CLOTURE ===
    const hasReceptionProv = op.clotures && op.clotures.some(c => c.type === 'PROVISOIRE' && c.statut === 'FINALISE');
    const hasReceptionDef = op.clotures && op.clotures.some(c => c.type === 'DEFINITIF' && c.statut === 'FINALISE');
    result.cloture.done = hasReceptionProv && hasReceptionDef;
    if (!hasReceptionProv) result.cloture.warnings.push('Réception provisoire manquante');
    if (!hasReceptionDef) result.cloture.warnings.push('Réception définitive manquante');

    // Vérifier garanties libérées
    if (op.garanties && op.garanties.length > 0) {
      const garantiesActives = op.garanties.filter(g => g.statut === 'ACTIVE');
      if (garantiesActives.length > 0) {
        result.cloture.warnings.push(`${garantiesActives.length} garantie(s) non libérée(s)`);
      }
    }

    if (!result.cloture.done) {
      result.firstOpenPhase = 'cloture';
    } else {
      result.firstOpenPhase = null; // Toutes les phases terminées
    }

    return result;
  },

  // ============= VALIDATION MONTANTS =============
  /**
   * Valide la cohérence des montants (livrable vs procédure vs attribution)
   * @param {Object} data - {livrables, procedures, attribution}
   * @returns {{valid: boolean, errors: string[]}}
   */
  validateMontants(data) {
    const errors = [];

    const montantLivrables = (data.livrables || []).reduce((sum, l) => sum + l.montant, 0);
    const montantProcedure = data.procedure?.montantEstime || 0;
    const montantAttribue = data.attribution?.montantAttribue || 0;

    // Vérifier cohérence livrables / procédure
    if (montantProcedure > 0 && Math.abs(montantLivrables - montantProcedure) / montantProcedure > 0.05) {
      errors.push(`Écart significatif entre livrables (${montantLivrables}) et procédure (${montantProcedure})`);
    }

    // Vérifier attribution vs procédure
    if (montantAttribue > 0 && montantProcedure > 0) {
      if (montantAttribue > montantProcedure * 1.1) {
        errors.push('Montant attribué dépasse de plus de 10% le montant estimé');
      }
    }

    return { valid: errors.length === 0, errors };
  },

  // ============= DÉLAIS =============
  /**
   * Calcule le nombre de jours entre deux dates
   * @param {string} date1
   * @param {string} date2
   * @returns {number} Nombre de jours
   */
  diffDays(date1, date2) {
    if (!date1 || !date2) return null;
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diff = Math.abs(d2 - d1);
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  },

  /**
   * Vérifie si l'OS a été émis dans les délais après le visa CF
   * @param {string} dateVisa
   * @param {string} dateOS
   * @returns {{ok: boolean, delai: number, message: string}}
   */
  checkDelaiOS(dateVisa, dateOS) {
    if (!dateVisa) return { ok: false, delai: null, message: 'Pas de visa CF' };
    if (!dateOS) return { ok: false, delai: null, message: 'OS non émis' };

    const delai = this.diffDays(dateVisa, dateOS);
    const ok = delai <= this.values.DELAI_MAX_OS_APRES_VISA;

    return {
      ok,
      delai,
      message: ok
        ? `OS émis en ${delai} jours (délai respecté)`
        : `OS émis en ${delai} jours (max: ${this.values.DELAI_MAX_OS_APRES_VISA})`
    };
  },
};

// Alias pour compatibilité
export const rules = Rules;
