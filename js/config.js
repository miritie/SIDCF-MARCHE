// Configuration globale de l'application
// Remarque (Maxence): la clé en clair n'est tolérée qu'en PROTO, interdite en prod.

export const config = {
  adapter: 'local', // 'local' ou 'airtable'

  // Configuration Airtable (pour PROTO uniquement - JAMAIS en production)
  airtable: {
    apiKey: 'A_INSERER', // ⚠️ PROTO uniquement
    baseId: 'A_INSERER', // ⚠️ PROTO uniquement
    tables: {
      // Mapping nom logique → nom table Airtable
      OPERATION: 'Operation',
      LIVRABLE: 'Livrable',
      PROCEDURE: 'Procedure',
      RECOURS: 'Recours',
      ATTRIBUTION: 'Attribution',
      ECHEANCIER: 'Echeance',
      CLE_REPARTITION: 'CleRepartition',
      AVENANT: 'Avenant',
      GARANTIE: 'Garantie',
      EXECUTION: 'Execution',
      CLOTURE: 'Cloture',
      PPM: 'PPM',
      UNITE_OP: 'UniteOp',
      EXERCICE: 'Exercice',
      TYPE_MARCHE: 'TypeMarche',
      MODE_PASSATION: 'ModePassation',
      CATEGORIE_PROCEDURE: 'CategorieProcedure',
      TYPE_LIVRABLE: 'TypeLivrable',
      LOCALITE: 'Localite',
      BAILLEUR: 'Bailleur',
      NATURE_ECO: 'NatureEco',
      TYPE_PIECE: 'TypePiece',
      ETAT_MARCHE: 'EtatMarche',
      MOTIF_RESERVE: 'MotifReserve',
      MOTIF_REFUS: 'MotifRefus',
      MOTIF_AVENANT: 'MotifAvenant',
      MOTIF_RESILIATION: 'MotifResiliation',
      ENTREPRISE: 'Entreprise',
      GROUPEMENT: 'Groupement',
      JOURNAL_IMPORT: 'JournalImport'
    }
  }
};
