// js/datastore/seed.js
// Jeu de données réaliste pour le prototype SIDCF-MARCHE
// Remarque (Maxence): ce seed couvre des scénarios variés (recours, réserves, visa, exécution, avenants, résiliation)

export function defaultSeed() {
  const now = new Date().toISOString().slice(0,10);
  const byId = (arr) => Object.fromEntries(arr.map(o => [o.id, o]));

  // =========================
  // PARAMÈTRES D'INSTITUTION
  // =========================
  const PARAM_INST = [
    { id:'INST-001', name:'Direction du Contrôle Financier', subtitle:'Module Marchés — Prototype', logoUrl:'assets/logo-sidcf.svg', colorPrimary:'#0E5A3A', createdAt:now }
  ];

  // ============
  // RÉFÉRENTIELS
  // ============
  const UNITE_OP = [
    { id:'UOP-DCF',   code:'DCF',   libelle:'Direction du Contrôle Financier', actif:true },
    { id:'UOP-DGBF',  code:'DGBF',  libelle:'Direction Générale du Budget et des Finances', actif:true },
    { id:'UOP-MINS',  code:'MIN-SANTE', libelle:'Ministère de la Santé', actif:true }
  ];

  const EXERCICE = [
    { id:'EX-2023', annee:2023, date_debut:'2023-01-01', date_fin:'2023-12-31', etat:'CLOS' },
    { id:'EX-2024', annee:2024, date_debut:'2024-01-01', date_fin:'2024-12-31', etat:'OUVERT' },
    { id:'EX-2025', annee:2025, date_debut:'2025-01-01', date_fin:'2025-12-31', etat:'OUVERT' }
  ];

  const TYPE_MARCHE = [
    { id:'TM-TRAVAUX', code:'TRAVAUX', libelle:'Travaux', actif:true },
    { id:'TM-FOURN',   code:'FOURN',   libelle:'Fournitures', actif:true },
    { id:'TM-SERV',    code:'SERV',    libelle:'Services', actif:true },
    { id:'TM-PI',      code:'PI',      libelle:'Prestations intellectuelles', actif:true }
  ];

  const CATEGORIE_PROCEDURE = [
    { id:'CP-PSCPSD', code:'PSCPSD', libelle:'PSC/PSD' },
    { id:'CP-AO',     code:'AOO/PSO', libelle:'Appels d\'offres' },
    { id:'CP-DEROG',  code:'DEROG', libelle:'Dérogatoire' }
  ];

  const MODE_PASSATION = [
    { id:'MP-PSC',   code:'PSC', libelle:'Passation simplifiée de commande', categorie:'PSCPSD', actif:true },
    { id:'MP-PSD',   code:'PSD', libelle:'Passation simplifiée de dépenses',  categorie:'PSCPSD', actif:true },
    { id:'MP-AOO',   code:'AOO', libelle:'Appel d\'offres ouvert',            categorie:'AOO/PSO', actif:true },
    { id:'MP-PSO',   code:'PSO', libelle:'Procédure sélective ouverte',      categorie:'AOO/PSO', actif:true },
    { id:'MP-PI',    code:'PI',  libelle:'Prestations intellectuelles',      categorie:'AOO/PSO', actif:true },
    { id:'MP-GAG',   code:'GAG', libelle:'Gré à gré',                        categorie:'DEROG',   actif:true }
  ];

  const TYPE_LIVRABLE = [
    { id:'TL-TRAVAUX', code:'TRAVAUX', libelle:'Ouvrage / Travaux' },
    { id:'TL-FOURN',   code:'FOURN',   libelle:'Fourniture' },
    { id:'TL-SERVICE', code:'SERVICE', libelle:'Service' },
    { id:'TL-ETUDE',   code:'ETUDE',   libelle:'Étude / Rapport' },
    { id:'TL-EQPT',    code:'EQUIPEMENT', libelle:'Équipement' }
  ];

  // Localités (hiérarchie simple)
  const LOCALITE = [
    { id:'LOC-RG-01', code:'RG-01', libelle:'District d\'Abidjan', type:'REGION', id_parent:null },
    { id:'LOC-DEP-01', code:'DEP-01', libelle:'Abidjan Sud', type:'DEPARTEMENT', id_parent:'LOC-RG-01' },
    { id:'LOC-COM-01', code:'COM-01', libelle:'Marcory', type:'COMMUNE', id_parent:'LOC-DEP-01' },
    { id:'LOC-VIL-01', code:'LOC-01', libelle:'Biétry', type:'LOCALITE', id_parent:'LOC-COM-01' },

    { id:'LOC-RG-02', code:'RG-02', libelle:'District de Yamoussoukro', type:'REGION', id_parent:null },
    { id:'LOC-DEP-02', code:'DEP-02', libelle:'Yamoussoukro Centre', type:'DEPARTEMENT', id_parent:'LOC-RG-02' },
    { id:'LOC-COM-02', code:'COM-02', libelle:'Attiégouakro', type:'COMMUNE', id_parent:'LOC-DEP-02' },
    { id:'LOC-VIL-02', code:'LOC-02', libelle:'Kossou', type:'LOCALITE', id_parent:'LOC-COM-02' }
  ];

  const BAILLEUR = [
    { id:'BA-ETAT', code:'ETAT', libelle:'État de Côte d\'Ivoire', actif:true },
    { id:'BA-BID',  code:'BID',  libelle:'Banque Islamique de Développement', actif:true }
  ];

  const NATURE_ECO = [
    { id:'NE-2311', code:'2311', libelle:'Infrastructures' },
    { id:'NE-2121', code:'2121', libelle:'Études' },
    { id:'NE-2211', code:'2211', libelle:'Fournitures' }
  ];

  const TYPE_ECHEANCE = [
    { id:'TE-ACOMPTE', code:'ACOMPTE', libelle:'Acompte' },
    { id:'TE-SITU',    code:'SITUATION', libelle:'Situation' },
    { id:'TE-SOLDE',   code:'SOLDE', libelle:'Solde' }
  ];

  const TYPE_AVENANT = [
    { id:'TAV-FIN', code:'FINAN', libelle:'Financier' },
    { id:'TAV-DEL', code:'DELAI', libelle:'Délai' },
    { id:'TAV-TECH', code:'TECH', libelle:'Technique' }
  ];

  const TYPE_GARANTIE = [
    { id:'TG-AVANCE', code:'AVANCE', libelle:'Avance' },
    { id:'TG-BEX',    code:'BONNE_EXEC', libelle:'Bonne exécution' },
    { id:'TG-RET',    code:'RETENUE', libelle:'Retenue de garantie' }
  ];

  const TYPE_RECOURS = [
    { id:'TR-GRAC', code:'GRACIEUX', libelle:'Recours gracieux' },
    { id:'TR-HIER', code:'HIERARCHIQUE', libelle:'Recours hiérarchique' },
    { id:'TR-CONT', code:'CONTENTIEUX', libelle:'Contentieux' }
  ];

  const ETAT_MARCHE = [
    { id:'ET-PLAN', code:'PLANIFIE', libelle:'Planifié' },
    { id:'ET-PROC', code:'EN_PROC', libelle:'En passation' },
    { id:'ET-ATTR', code:'ATTRIBUE', libelle:'Attribué' },
    { id:'ET-VISE', code:'VISE', libelle:'Visé' },
    { id:'ET-EXEC', code:'EXECUTION', libelle:'Exécution' },
    { id:'ET-RESI', code:'RESILIE', libelle:'Résilié' },
    { id:'ET-CLOS', code:'CLOS', libelle:'Clos' }
  ];

  const TYPE_PIECE = [
    { id:'TP-DAO', code:'DAO', libelle:'Dossier d\'Appel d\'Offres' },
    { id:'TP-PVOUV', code:'PV_OUVERTURE', libelle:'PV d\'ouverture' },
    { id:'TP-PVJUG', code:'PV_JUGEMENT', libelle:'PV de jugement' },
    { id:'TP-RAPANA', code:'RAPPORT_ANALYSE', libelle:'Rapport d\'analyse' },
    { id:'TP-CONTR', code:'CONTRAT_SIGNE', libelle:'Contrat signé' },
    { id:'TP-AVSIG', code:'AVENANT_SIGNE', libelle:'Avenant signé' },
    { id:'TP-PVPROV', code:'PV_RECPROV', libelle:'PV de réception provisoire' },
    { id:'TP-PVDEF', code:'PV_RECDEF', libelle:'PV de réception définitive' },
    { id:'TP-REC', code:'LETTRE_RECOURS', libelle:'Lettre de recours' }
  ];

  const MOTIF_RESERVE = [
    { id:'MR-PROC_IRREG', code:'PROC_IRREG', libelle:'Procédure irrégulière' },
    { id:'MR-PIECES_INCOMP', code:'PIECES_INCOMP', libelle:'Dossier incomplet' },
    { id:'MR-PB_BUDGET', code:'PB_BUDGET', libelle:'Problème budgétaire' }
  ];
  const MOTIF_REFUS = [
    { id:'MREF-IRR', code:'PROC_GRAVE', libelle:'Irrégularité grave' },
    { id:'MREF-BUD', code:'BUDGET_INSUFF', libelle:'Insuffisance de crédits' },
    { id:'MREF-NCC', code:'NON_CONFORME_CODE', libelle:'Non conforme au Code' }
  ];
  const MOTIF_AVENANT = [
    { id:'MAV-IMPR', code:'IMPREVUS_TECH', libelle:'Imprévus techniques' },
    { id:'MAV-AJUST', code:'AJUST_QTE', libelle:'Ajustement de quantités' },
    { id:'MAV-REV', code:'REVISION_PRIX', libelle:'Révision de prix' },
    { id:'MAV-DEL', code:'MODIF_DELAI', libelle:'Modification de délai' }
  ];
  const MOTIF_RESILIATION = [
    { id:'MRS-DEF', code:'DEFAILLANCE_TIT', libelle:'Défaillance du titulaire' },
    { id:'MRS-INT', code:'INTERET_GENE', libelle:'Intérêt général' },
    { id:'MRS-FM',  code:'FORCE_MAJEURE', libelle:'Force majeure' }
  ];

  const PROFIL_UTILISATEUR_CF = [
    { id:'PR-CE', code:'CHARGE_ETUDES', libelle:'Chargé d\'études', niveau:1 },
    { id:'PR-CSM', code:'CHEF_SERVICE_MARCHE', libelle:'Chef de service Marchés', niveau:2 },
    { id:'PR-CFD', code:'CF_DIRECTEUR', libelle:'Contrôleur Financier', niveau:3 }
  ];

  // =========================
  // MATRICE PIÈCES OBLIGATOIRES
  // =========================
  // Règles simples: AOO → PV ouverture/jugement + Rapport; PSC → décision formalisée minimale
  const MATRICE_PIECES = [
    { id:'MX-1', phase:'Contractualisation', type_marche:null, mode_passation:'AOO', categorie:'AOO/PSO', type_piece:'PV_OUVERTURE', obligatoire:true },
    { id:'MX-2', phase:'Contractualisation', type_marche:null, mode_passation:'AOO', categorie:'AOO/PSO', type_piece:'PV_JUGEMENT', obligatoire:true },
    { id:'MX-3', phase:'Contractualisation', type_marche:null, mode_passation:'AOO', categorie:'AOO/PSO', type_piece:'RAPPORT_ANALYSE', obligatoire:true },
    { id:'MX-4', phase:'Attribution', type_marche:null, mode_passation:'AOO', categorie:'AOO/PSO', type_piece:'CONTRAT_SIGNE', obligatoire:true },
    { id:'MX-5', phase:'Attribution', type_marche:null, mode_passation:'PSC', categorie:'PSC/PSD', type_piece:'CONTRAT_SIGNE', obligatoire:true }
  ];

  // ================
  // RÈGLES PARAMÉTRÉES
  // ================
  const REGLE_GESTION_MARCHE = [
    { id:'RG-AV-ALERT', code:'ALERT_CUMUL_AVENANTS', description:'Seuil alerte avenants (%)', valeur_num:25, valeur_texte:null, phase:null, niveau:'AVERT' },
    { id:'RG-AV-SEUIL', code:'SEUIL_CUMUL_AVENANTS', description:'Seuil blocant avenants (%)', valeur_num:30, valeur_texte:null, phase:null, niveau:'BLOCANT' },
    { id:'RG-OS-DELAI', code:'DELAI_MAX_OS_APRES_VISA', description:'Jours max avant 1er OS', valeur_num:30, valeur_texte:null, phase:'EXECUTION', niveau:'AVERT' },
    { id:'RG-RECOURS', code:'RECOURS_BLOQUANT_ATTRIBUTION', description:'Recours bloque VISA ?', valeur_num:null, valeur_texte:'true', phase:'ATTRIBUTION', niveau:'BLOCANT' },
    { id:'RG-ECHE-0', code:'SEUIL_ECART_ECHEANCIER', description:'Tolérance écart échéancier', valeur_num:0, valeur_texte:null, phase:'ATTRIBUTION', niveau:'BLOCANT' },
    { id:'RG-CLE-0', code:'SEUIL_ECART_CLE_REPARTITION', description:'Tolérance écart clé', valeur_num:0, valeur_texte:null, phase:'ATTRIBUTION', niveau:'BLOCANT' }
  ];

  // =========
  // ENTREPRISES
  // =========
  const ENTREPRISE = [
    { id:'ENT-ALPHA',  rs:'ALPHA CONSTRUCTION', rccm:'CI-ABJ-2020-A1', ifu:'IFU-ALPHA',  adresse:'Abidjan', tel:'+2250102030405', email:'contact@alpha.ci', banque:'SGCI', compte:'CI123' },
    { id:'ENT-BETA',   rs:'BETA SERVICES',      rccm:'CI-ABJ-2019-B2', ifu:'IFU-BETA',   adresse:'Abidjan', tel:'+2250506070809', email:'hello@beta.ci',  banque:'NSIA', compte:'CI456' },
    { id:'ENT-GAMMA',  rs:'GAMMA INGENIERIE',   rccm:'CI-YAK-2018-C3', ifu:'IFU-GAMMA',  adresse:'Yamoussoukro', tel:'+2250708091011', email:'info@gamma.ci', banque:'BACI', compte:'CI789' }
  ];
  const GROUPEMENT = [
    { id:'GRP-1', type:'co-traitance', leader:'ENT-ALPHA', membres:['ENT-ALPHA','ENT-GAMMA'], regles:'Paiement proportionnel' }
  ];

  // ========
  // PPM mock
  // ========
  const PPM = [
    { id:'PPM-2025-DCF-01', unite:'UOP-DCF', exercice:2025, lignes:[
      { id:'LPPM-001', intitule:'Achat fournitures bureautiques', montantPrev:50000, nature:'2211', programme:'PROG-DCF-01' },
      { id:'LPPM-002', intitule:'Réhabilitation voirie interne', montantPrev:380000, nature:'2311', programme:'PROG-DCF-02' }
    ]},
    { id:'PPM-2025-MINS-01', unite:'UOP-MINS', exercice:2025, lignes:[
      { id:'LPPM-003', intitule:'Étude plan directeur sanitaire', montantPrev:120000, nature:'2121', programme:'PROG-SANTE-01' }
    ]}
  ];

  // ===========
  // OPÉRATIONS
  // ===========
  // 7 cas : PSC (visa+exec), AOO en contractualisation, PSC avec recours bloquant,
  // PI avec "Réserve", Travaux (avenants 26% → Avert), Travaux (avenants 31% → Bloc), Résiliation.
  const OPERATION = [
    {
      id:'OP-PSC-001',
      source:'PPM', sourceLine:'LPPM-001',
      unite:'UOP-DCF', exercice:2025,
      typeMarche:'FOURN', modePassation:'PSC', categorie:'PSCPSD',
      intitule:'Achat fournitures bureautiques',
      montantPrevHT:45000, montantPrevTTC:50000, devise:'XOF',
      etat:'EXECUTION',
      // Planif validée (livrables + procédure)
      planif:{ procedure:'PSC', derogatoire:false, livrables:[{ id:'LIV-001', type:'FOURN', objet:'Papiers & Consommables', localite:'LOC-01', lat:null, lon:null, beneficiaire:'DCF', volume:'Lot unique' }] },
      // Attribution : VISA
      attribution:{ attributaire:'ENT-BETA', groupement:null, montantHT:44000, montantTTC:48000, decisionCF:'VISA', dateDecision:now },
      // Echéancier & Clé (Σ=48000 TTC)
      echeancier:[
        { id:'ECH-PSC-1', no:1, type:'ACOMPTE', date:'2025-03-10', montant:19200 },
        { id:'ECH-PSC-2', no:2, type:'SOLDE',   date:'2025-06-10', montant:28800 }
      ],
      cleRepartition:[
        { id:'CLE-PSC-1', bailleur:'ETAT', nature:'2211', annee:2025, montant:33600, pourcentage:70 },
        { id:'CLE-PSC-2', bailleur:'BID',  nature:'2211', annee:2025, montant:14400, pourcentage:30 }
      ],
      // Exécution
      execution:{
        os:{ numero:'OS-PSC-001', dateOS:'2025-03-15', dateDebut:'2025-03-20', dureeJours:60, doc:null },
        decomptes:[
          { id:'DEC-1', no:1, date:'2025-04-30', montant:19200, retenue:0, cumulPaye:19200, statut:'PAYE' }
        ]
      },
      avenants:[], garanties:[
        { id:'GAR-1', type:'RETENUE', montant:2400, taux:5, emission:'2025-03-20', echeance:'2025-09-20', etat:'ACTIVE' }
      ],
      recours:{ enCours:false, type:null, bloque:false }
    },
    {
      id:'OP-AOO-001',
      source:'PPM', sourceLine:'LPPM-002',
      unite:'UOP-DCF', exercice:2025,
      typeMarche:'TRAVAUX', modePassation:'AOO', categorie:'AOO/PSO',
      intitule:'Réhabilitation voirie interne',
      montantPrevHT:345000, montantPrevTTC:380000, devise:'XOF',
      etat:'EN_PROC',
      planif:{ procedure:'AOO', derogatoire:false, livrables:[{ id:'LIV-002', type:'TRAVAUX', objet:'Voirie 1,5 km', localite:'LOC-02', lat:null, lon:null, beneficiaire:'DCF', volume:'1.5 km' }] },
      // Contractualisation : PV présents
      procedure:{
        typeCommission:'COJO', dates:{ ouverture:'2025-02-05', analyse:'2025-02-12', jugement:'2025-02-20' },
        nbOffresRecues:6, nbOffresClassees:4,
        pieces:['PV_OUVERTURE','PV_JUGEMENT','RAPPORT_ANALYSE']
      },
      attribution:null,
      echeancier:[], cleRepartition:[],
      avenants:[], garanties:[],
      recours:{ enCours:false, type:null, bloque:false }
    },
    {
      id:'OP-PSC-002',
      source:'MANUEL',
      unite:'UOP-DGBF', exercice:2025,
      typeMarche:'FOURN', modePassation:'PSC', categorie:'PSCPSD',
      intitule:'Lot informatique de renfort',
      montantPrevHT:90000, montantPrevTTC:100000, devise:'XOF',
      etat:'EN_PROC',
      planif:{ procedure:'PSC', derogatoire:false, livrables:[{ id:'LIV-003', type:'FOURN', objet:'Ordinateurs & Imprimantes', localite:'LOC-01', beneficiaire:'DGBF' }] },
      procedure:{ typeCommission:'Commission technique', dates:{ ouverture:'2025-02-01', analyse:'2025-02-03', jugement:'2025-02-04' }, nbOffresRecues:3, nbOffresClassees:2, pieces:['CONTRAT_SIGNE'] },
      attribution:null,
      recours:{ enCours:true, type:'GRACIEUX', bloque:true },
      echeancier:[], cleRepartition:[], avenants:[], garanties:[]
    },
    {
      id:'OP-PI-001',
      source:'PPM', sourceLine:'LPPM-003',
      unite:'UOP-MINS', exercice:2025,
      typeMarche:'PI', modePassation:'PI', categorie:'AOO/PSO',
      intitule:'Étude plan directeur sanitaire',
      montantPrevHT:110000, montantPrevTTC:120000, devise:'XOF',
      etat:'ATTRIBUE',
      planif:{ procedure:'PI', derogatoire:false, livrables:[{ id:'LIV-004', type:'ETUDE', objet:'Rapport d\'étude', localite:'LOC-02', beneficiaire:'MIN-SANTE' }] },
      procedure:{ typeCommission:'COJO', dates:{ ouverture:'2025-02-14', analyse:'2025-02-20', jugement:'2025-02-25' }, nbOffresRecues:5, nbOffresClassees:3, pieces:['PV_OUVERTURE','PV_JUGEMENT','RAPPORT_ANALYSE'] },
      attribution:{ attributaire:'ENT-GAMMA', groupement:null, montantHT:115000, montantTTC:120000, decisionCF:'RESERVE', motif:'PIECES_INCOMP', commentaire:'Manque une attestation', dateDecision:now },
      echeancier:[], cleRepartition:[], avenants:[], garanties:[],
      recours:{ enCours:false, type:null, bloque:false }
    },
    {
      id:'OP-TRAV-AVEN-001',
      source:'MANUEL',
      unite:'UOP-DCF', exercice:2024,
      typeMarche:'TRAVAUX', modePassation:'AOO', categorie:'AOO/PSO',
      intitule:'Réfection bâtiment annexe',
      montantPrevHT:200000, montantPrevTTC:220000, devise:'XOF',
      etat:'EXECUTION',
      planif:{ procedure:'AOO', derogatoire:false, livrables:[{ id:'LIV-005', type:'TRAVAUX', objet:'Réfection', localite:'LOC-01', beneficiaire:'DCF' }] },
      attribution:{ attributaire:'ENT-ALPHA', groupement:null, montantHT:210000, montantTTC:220000, decisionCF:'VISA', dateDecision:'2024-03-01' },
      echeancier:[
        { id:'ECH-T1', no:1, type:'ACOMPTE',   date:'2024-03-15', montant:44000 },
        { id:'ECH-T2', no:2, type:'SITUATION', date:'2024-05-15', montant:110000 },
        { id:'ECH-T3', no:3, type:'SOLDE',     date:'2024-08-15', montant:66000 }
      ],
      cleRepartition:[
        { id:'CLE-T1', bailleur:'ETAT', nature:'2311', annee:2024, montant:154000, pourcentage:70 },
        { id:'CLE-T2', bailleur:'BID',  nature:'2311', annee:2024, montant:66000,  pourcentage:30 }
      ],
      avenants:[
        { id:'AV-1', type:'FINAN', variationPourcent:10,   variationMontant:22000,  date:'2024-06-01', motif:'REVISION_PRIX' },
        { id:'AV-2', type:'FINAN', variationPourcent:16,   variationMontant:35200,  date:'2024-07-01', motif:'AJUST_QTE' }
      ], // cumul 26% → Alerte, pas de blocage
      garanties:[
        { id:'GAR-T1', type:'BONNE_EXEC', montant:11000, taux:5, emission:'2024-03-10', echeance:'2025-03-10', etat:'ACTIVE' }
      ],
      execution:{
        os:{ numero:'OS-T-001', dateOS:'2024-03-05', dateDebut:'2024-03-10', dureeJours:180, doc:null },
        decomptes:[
          { id:'DT-1', no:1, date:'2024-05-30', montant:154000, retenue:0, cumulPaye:154000, statut:'PAYE' }
        ]
      },
      recours:{ enCours:false, type:null, bloque:false }
    },
    {
      id:'OP-TRAV-AVEN-002',
      source:'MANUEL',
      unite:'UOP-DCF', exercice:2024,
      typeMarche:'TRAVAUX', modePassation:'AOO', categorie:'AOO/PSO',
      intitule:'Extension parking administratif',
      montantPrevHT:150000, montantPrevTTC:165000, devise:'XOF',
      etat:'ATTRIBUE',
      planif:{ procedure:'AOO', derogatoire:false, livrables:[{ id:'LIV-006', type:'TRAVAUX', objet:'Extension 80 places', localite:'LOC-01', beneficiaire:'DCF' }] },
      attribution:{ attributaire:'ENT-ALPHA', groupement:'GRP-1', montantHT:155000, montantTTC:165000, decisionCF:'VISA', dateDecision:'2024-04-01' },
      echeancier:[
        { id:'ECH-T21', no:1, type:'ACOMPTE',   date:'2024-04-15', montant:33000 },
        { id:'ECH-T22', no:2, type:'SITUATION', date:'2024-06-15', montant:82500 },
        { id:'ECH-T23', no:3, type:'SOLDE',     date:'2024-09-15', montant:49500 }
      ],
      cleRepartition:[
        { id:'CLE-T21', bailleur:'ETAT', nature:'2311', annee:2024, montant:115500, pourcentage:70 },
        { id:'CLE-T22', bailleur:'BID',  nature:'2311', annee:2024, montant:49500,  pourcentage:30 }
      ],
      avenants:[
        { id:'AV-21', type:'FINAN', variationPourcent:20, variationMontant:33000, date:'2024-06-20', motif:'REVISION_PRIX' },
        { id:'AV-22', type:'FINAN', variationPourcent:11, variationMontant:18150, date:'2024-07-10', motif:'AJUST_QTE' }
      ], // cumul 31% → Blocage sans autorisation
      garanties:[],
      execution:{ os:null, decomptes:[] },
      recours:{ enCours:false, type:null, bloque:false }
    },
    {
      id:'OP-RESIL-001',
      source:'MANUEL',
      unite:'UOP-MINS', exercice:2024,
      typeMarche:'SERV', modePassation:'PSD', categorie:'PSCPSD',
      intitule:'Nettoyage site pilote',
      montantPrevHT:30000, montantPrevTTC:33000, devise:'XOF',
      etat:'RESILIE',
      planif:{ procedure:'PSD', derogatoire:false, livrables:[{ id:'LIV-007', type:'SERVICE', objet:'Nettoyage mensuel', localite:'LOC-02', beneficiaire:'MIN-SANTE' }] },
      attribution:{ attributaire:'ENT-BETA', groupement:null, montantHT:30000, montantTTC:33000, decisionCF:'VISA', dateDecision:'2024-02-10' },
      echeancier:[
        { id:'ECH-R1', no:1, type:'ACOMPTE', date:'2024-02-20', montant:16500 },
        { id:'ECH-R2', no:2, type:'SOLDE',   date:'2024-04-20', montant:16500 }
      ],
      cleRepartition:[
        { id:'CLE-R1', bailleur:'ETAT', nature:'2211', annee:2024, montant:33000, pourcentage:100 }
      ],
      avenants:[],
      garanties:[],
      execution:{ os:{ numero:'OS-R-001', dateOS:'2024-02-15', dateDebut:'2024-02-18', dureeJours:60, doc:null }, decomptes:[{ id:'DR-1', no:1, date:'2024-03-15', montant:16500, retenue:0, cumulPaye:16500, statut:'PAYE' }] },
      recours:{ enCours:false, type:null, bloque:false },
      resiliation:{ oui:true, date:'2024-04-01', motif:'DEFAILLANCE_TIT', doc:null }
    }
  ];

  // ============
  // TABLEAUX Liés
  // ============
  // Pour simplifier, nous "dénormalisons" légèrement en dupliquant ce qui est nécessaire.
  const LIVRABLE   = OPERATION.flatMap(op => (op.planif?.livrables||[]).map(l => ({ ...l, idOperation:op.id })));
  const PROCEDURE  = OPERATION.filter(op => !!op.procedure).map(op => ({ id:`PROC-${op.id}`, idOperation:op.id, ...op.procedure }));
  const RECOURS    = OPERATION.map(op => ({ id:`REC-${op.id}`, idOperation:op.id, enCours:op.recours?.enCours||false, type:op.recours?.type||null, bloque:op.recours?.bloque||false }));
  const ATTRIBUTION= OPERATION.filter(op => !!op.attribution).map(op => ({ id:`ATTR-${op.id}`, idOperation:op.id, ...op.attribution }));
  const ECHEANCIER = OPERATION.flatMap(op => (op.echeancier||[]).map(e => ({ ...e, idOperation:op.id })));
  const CLE_REPARTITION = OPERATION.flatMap(op => (op.cleRepartition||[]).map(c => ({ ...c, idOperation:op.id })));
  const EXECUTION  = OPERATION.filter(op => !!op.execution).map(op => ({ id:`EXEC-${op.id}`, idOperation:op.id, ...op.execution }));
  const AVENANT    = OPERATION.flatMap(op => (op.avenants||[]).map(a => ({ ...a, idOperation:op.id })));
  const GARANTIE   = OPERATION.flatMap(op => (op.garanties||[]).map(g => ({ ...g, idOperation:op.id })));
  const CLOTURE    = []; // vide au seed
  const DECISIONS_CF = ATTRIBUTION.map(a => ({ id:`DEC-${a.idOperation}`, idOperation:a.idOperation, type:a.decisionCF, motifCode:a.motif||null, commentaire:a.commentaire||null, auteur:'CF_DIRECTEUR', date:a.dateDecision||now }));

  const JOURNAL_IMPORT = [
    { id:'IMP-1', source:'PPM-2025-DCF-01', unite:'UOP-DCF', exercice:2025, nbLignesImportees:2, date:now, auteur:'CHARGE_ETUDES' }
  ];

  return {
    PARAM_INST,
    UNITE_OP, EXERCICE, TYPE_MARCHE, MODE_PASSATION, CATEGORIE_PROCEDURE, TYPE_LIVRABLE, LOCALITE,
    BAILLEUR, NATURE_ECO, TYPE_ECHEANCE, TYPE_AVENANT, TYPE_GARANTIE, TYPE_RECOURS,
    ETAT_MARCHE, TYPE_PIECE, MOTIF_RESERVE, MOTIF_REFUS, MOTIF_AVENANT, MOTIF_RESILIATION, PROFIL_UTILISATEUR_CF,
    MATRICE_PIECES, REGLE_GESTION_MARCHE,
    ENTREPRISE, GROUPEMENT,
    PPM,
    OPERATION, LIVRABLE, PROCEDURE, RECOURS, ATTRIBUTION, ECHEANCIER, CLE_REPARTITION, EXECUTION, AVENANT, GARANTIE, CLOTURE,
    DECISIONS_CF,
    JOURNAL_IMPORT
  };
}

export function asCollections(seeded) {
  // Transforme les tableaux en dictionnaire {collectionName: { byId, all }}
  const out = {};
  for (const [name, arr] of Object.entries(seeded)) {
    if (Array.isArray(arr)) {
      out[name] = { byId:Object.fromEntries(arr.map(o => [o.id, o])), all:[...arr] };
    } else {
      out[name] = arr;
    }
  }
  return out;
}
