// Modèles de données avec JSDoc pour autocomplete

// ============= ENTITÉS =============

/**
 * @typedef {Object} PPM
 * @property {string} id
 * @property {number} annee
 * @property {string} ligne
 * @property {string} objet
 * @property {number} montantEstime
 * @property {string} typeMarche
 * @property {string|null} datePrevue
 * @property {boolean} imported
 * @property {string|null} operationId
 */

/**
 * @typedef {Object} Operation
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} uniteOpId
 * @property {string} exerciceId
 * @property {string|null} natureEcoId
 * @property {string|null} bailleurId
 * @property {number} montantTotal
 * @property {string} statut - 'PLANIF'|'CONTRAT'|'ATTRIB'|'EXEC'|'CLOTURE'
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Livrable
 * @property {string} id
 * @property {string} operationId
 * @property {string} typeLivrableId
 * @property {string} code
 * @property {string} libelle
 * @property {number} montant
 * @property {string} localiteId
 * @property {string|null} datePrevisionnelle
 * @property {string|null} dateReelle
 * @property {boolean} valide
 */

/**
 * @typedef {Object} Procedure
 * @property {string} id
 * @property {string} operationId
 * @property {string} categorieProcedureId
 * @property {string} modePassationId
 * @property {string} numero
 * @property {string} objet
 * @property {number} montantEstime
 * @property {string|null} datePublication
 * @property {string|null} dateLimiteDepot
 * @property {string|null} dateOuverture
 * @property {number} nbSoumissionnaires
 * @property {string} statut - 'BROUILLON'|'PUBLIEE'|'OUVERTE'|'ANALYSEE'|'FINALISEE'
 */

/**
 * @typedef {Object} Recours
 * @property {string} id
 * @property {string} procedureId
 * @property {string} entrepriseId
 * @property {string} type - 'GRACIEUX'|'CONTENTIEUX'
 * @property {string} dateDepot
 * @property {string} motif
 * @property {string} statut - 'EN_COURS'|'REJETE'|'ACCEPTE'
 * @property {string|null} dateDecision
 * @property {string|null} commentaire
 */

/**
 * @typedef {Object} Attribution
 * @property {string} id
 * @property {string} procedureId
 * @property {string} operationId
 * @property {string} attributaireId - ID Entreprise ou GroupementEntreprise
 * @property {string} typeAttributaire - 'ENTREPRISE'|'GROUPEMENT'
 * @property {number} montantAttribue
 * @property {string|null} dateDecision
 * @property {string|null} dateNotification
 * @property {string} decisionCF - 'EN_ATTENTE'|'VISA'|'REFUS'
 * @property {string|null} motifRefusId
 * @property {string|null} commentaire
 */

/**
 * @typedef {Object} Echeance
 * @property {string} id
 * @property {string} operationId
 * @property {string} exerciceId
 * @property {string} libelle
 * @property {number} montant
 * @property {string} trimestre - 'T1'|'T2'|'T3'|'T4'
 * @property {string|null} datePrevisionnelle
 * @property {string|null} dateReelle
 * @property {boolean} realisee
 */

/**
 * @typedef {Object} CleRepartition
 * @property {string} id
 * @property {string} operationId
 * @property {string} natureEcoId
 * @property {number} pourcentage
 * @property {number} montant
 * @property {string|null} commentaire
 */

/**
 * @typedef {Object} Avenant
 * @property {string} id
 * @property {string} operationId
 * @property {string} numero
 * @property {string} motifAvenantId
 * @property {string} type - 'MONTANT'|'DELAI'|'MIXTE'
 * @property {number} montantInitial
 * @property {number} montantAvenant
 * @property {number} nouveauMontant
 * @property {string|null} dateSignature
 * @property {string|null} dateVisa
 * @property {string} statut - 'BROUILLON'|'SOUMIS'|'VISA'|'REFUSE'
 * @property {string|null} commentaire
 */

/**
 * @typedef {Object} Garantie
 * @property {string} id
 * @property {string} operationId
 * @property {string} type - 'CAUTION'|'RETENUE_GARANTIE'|'ASSURANCE'
 * @property {string} numero
 * @property {number} montant
 * @property {string|null} dateDebut
 * @property {string|null} dateFin
 * @property {string} statut - 'ACTIVE'|'LIBEREE'|'EXECUTEE'
 * @property {string|null} commentaire
 */

/**
 * @typedef {Object} Execution
 * @property {string} id
 * @property {string} operationId
 * @property {string} type - 'OS'|'DECOMPTE'|'ATTACHEMENT'
 * @property {string} numero
 * @property {string|null} dateEmission
 * @property {number} montant
 * @property {number} cumulMontant
 * @property {string|null} datePaiement
 * @property {string} statut - 'EMIS'|'VALIDE'|'PAYE'
 * @property {string|null} commentaire
 */

/**
 * @typedef {Object} Cloture
 * @property {string} id
 * @property {string} operationId
 * @property {string} type - 'PROVISOIRE'|'DEFINITIF'
 * @property {string|null} dateReception
 * @property {string|null} datePV
 * @property {boolean} avecReserves
 * @property {string[]} reserves
 * @property {string|null} dateLeveeReserves
 * @property {string} statut - 'EN_COURS'|'FINALISE'
 * @property {string|null} commentaire
 */

/**
 * @typedef {Object} Entreprise
 * @property {string} id
 * @property {string} raisonSociale
 * @property {string} sigle
 * @property {string|null} ifu
 * @property {string|null} rccm
 * @property {string|null} adresse
 * @property {string|null} telephone
 * @property {string|null} email
 * @property {boolean} active
 */

/**
 * @typedef {Object} GroupementEntreprise
 * @property {string} id
 * @property {string} libelle
 * @property {string} mandataireId
 * @property {string[]} membreIds
 * @property {Object.<string, number>} repartition - {entrepriseId: pourcentage}
 * @property {string} createdAt
 */

// ============= RÉFÉRENTIELS =============

/**
 * @typedef {Object} UniteOp
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string|null} responsable
 * @property {boolean} active
 */

/**
 * @typedef {Object} Exercice
 * @property {string} id
 * @property {number} annee
 * @property {string|null} dateDebut
 * @property {string|null} dateFin
 * @property {boolean} actif
 * @property {boolean} cloture
 */

/**
 * @typedef {Object} TypeMarche
 * @property {string} id
 * @property {string} code
 * @property {string} libelle - 'TRAVAUX'|'FOURNITURES'|'SERVICES'
 * @property {number} seuilNational
 * @property {number} seuilInternational
 */

/**
 * @typedef {Object} ModePassation
 * @property {string} id
 * @property {string} code
 * @property {string} libelle - 'AO'|'AON'|'AOI'|'DC'|'DM'|'RE'|'EC'
 * @property {string} description
 */

/**
 * @typedef {Object} CategorieProcedure
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {number} ordre
 */

/**
 * @typedef {Object} TypeLivrable
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} typeMarcheId
 */

/**
 * @typedef {Object} Localite
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} type - 'REGION'|'PROVINCE'|'COMMUNE'
 * @property {string|null} parentId
 */

/**
 * @typedef {Object} Bailleur
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} sigle
 * @property {boolean} actif
 */

/**
 * @typedef {Object} NatureEco
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} categorie - 'FONCTIONNEMENT'|'INVESTISSEMENT'
 */

/**
 * @typedef {Object} TypePiece
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} phase - 'PLANIF'|'CONTRAT'|'ATTRIB'|'EXEC'|'CLOTURE'
 * @property {boolean} obligatoire
 */

/**
 * @typedef {Object} EtatMarche
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} couleur
 */

/**
 * @typedef {Object} MotifReserve
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 */

/**
 * @typedef {Object} MotifRefus
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} type - 'CF'|'PROCEDURE'
 */

/**
 * @typedef {Object} MotifAvenant
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} type - 'MONTANT'|'DELAI'|'MIXTE'
 */

/**
 * @typedef {Object} MotifResiliation
 * @property {string} id
 * @property {string} code
 * @property {string} libelle
 * @property {string} type - 'ENTREPRISE'|'ADMINISTRATION'
 */

// Export des modèles vides pour initialisation
export const Models = {
  PPM: { id: '', annee: 0, ligne: '', objet: '', montantEstime: 0, typeMarche: '', datePrevue: null, imported: false, operationId: null },
  Operation: { id: '', code: '', libelle: '', uniteOpId: '', exerciceId: '', natureEcoId: null, bailleurId: null, montantTotal: 0, statut: 'PLANIF', createdAt: '', updatedAt: '' },
  Livrable: { id: '', operationId: '', typeLivrableId: '', code: '', libelle: '', montant: 0, localiteId: '', datePrevisionnelle: null, dateReelle: null, valide: false },
  Procedure: { id: '', operationId: '', categorieProcedureId: '', modePassationId: '', numero: '', objet: '', montantEstime: 0, datePublication: null, dateLimiteDepot: null, dateOuverture: null, nbSoumissionnaires: 0, statut: 'BROUILLON' },
  Recours: { id: '', procedureId: '', entrepriseId: '', type: 'GRACIEUX', dateDepot: '', motif: '', statut: 'EN_COURS', dateDecision: null, commentaire: null },
  Attribution: { id: '', procedureId: '', operationId: '', attributaireId: '', typeAttributaire: 'ENTREPRISE', montantAttribue: 0, dateDecision: null, dateNotification: null, decisionCF: 'EN_ATTENTE', motifRefusId: null, commentaire: null },
  Echeance: { id: '', operationId: '', exerciceId: '', libelle: '', montant: 0, trimestre: 'T1', datePrevisionnelle: null, dateReelle: null, realisee: false },
  CleRepartition: { id: '', operationId: '', natureEcoId: '', pourcentage: 0, montant: 0, commentaire: null },
  Avenant: { id: '', operationId: '', numero: '', motifAvenantId: '', type: 'MONTANT', montantInitial: 0, montantAvenant: 0, nouveauMontant: 0, dateSignature: null, dateVisa: null, statut: 'BROUILLON', commentaire: null },
  Garantie: { id: '', operationId: '', type: 'CAUTION', numero: '', montant: 0, dateDebut: null, dateFin: null, statut: 'ACTIVE', commentaire: null },
  Execution: { id: '', operationId: '', type: 'OS', numero: '', dateEmission: null, montant: 0, cumulMontant: 0, datePaiement: null, statut: 'EMIS', commentaire: null },
  Cloture: { id: '', operationId: '', type: 'PROVISOIRE', dateReception: null, datePV: null, avecReserves: false, reserves: [], dateLeveeReserves: null, statut: 'EN_COURS', commentaire: null },
  Entreprise: { id: '', raisonSociale: '', sigle: '', ifu: null, rccm: null, adresse: null, telephone: null, email: null, active: true },
  GroupementEntreprise: { id: '', libelle: '', mandataireId: '', membreIds: [], repartition: {}, createdAt: '' },
};

// Compatibilité avec l'ancien code
export const MarcheModel = Models.Operation;
export const PPMModel = Models.PPM;
export const OperationModel = Models.Operation;
