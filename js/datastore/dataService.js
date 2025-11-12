// Service de données unifié - API normative
import { config } from '../config.js';
import { LocalAdapter } from './localAdapter.js';
import { AirtableAdapter } from './airtableAdapter.js';
import { uid } from '../lib/uid.js';
import { Rules } from '../rules.js';

// Sélection de l'adaptateur
const adapter = config.adapter === 'airtable'
  ? new AirtableAdapter()
  : new LocalAdapter();

// ============= RÉFÉRENTIELS =============
const referentiels = {
  async getAll() {
    const [
      unites, exercices, typesMarche, modesPassation, categoriesProcedure,
      typesLivrable, localites, bailleurs, naturesEco, typesPiece,
      etatsMarche, motifsReserve, motifsRefus, motifsAvenant, motifsResiliation
    ] = await Promise.all([
      adapter.list('UNITE_OP'),
      adapter.list('EXERCICE'),
      adapter.list('TYPE_MARCHE'),
      adapter.list('MODE_PASSATION'),
      adapter.list('CATEGORIE_PROCEDURE'),
      adapter.list('TYPE_LIVRABLE'),
      adapter.list('LOCALITE'),
      adapter.list('BAILLEUR'),
      adapter.list('NATURE_ECO'),
      adapter.list('TYPE_PIECE'),
      adapter.list('ETAT_MARCHE'),
      adapter.list('MOTIF_RESERVE'),
      adapter.list('MOTIF_REFUS'),
      adapter.list('MOTIF_AVENANT'),
      adapter.list('MOTIF_RESILIATION'),
    ]);

    return {
      unites, exercices, typesMarche, modesPassation, categoriesProcedure,
      typesLivrable, localites, bailleurs, naturesEco, typesPiece,
      etatsMarche, motifsReserve, motifsRefus, motifsAvenant, motifsResiliation
    };
  },

  async reload() {
    // Rechargement des référentiels (utile pour Airtable)
    return this.getAll();
  }
};

// ============= PPM =============
const ppm = {
  async importCsvMock(rows) {
    const imported = [];
    for (const row of rows) {
      const item = await adapter.create('PPM', {
        id: uid('PPM'),
        annee: parseInt(row.annee) || new Date().getFullYear(),
        ligne: row.ligne || '',
        objet: row.objet || '',
        montantEstime: parseFloat(row.montant) || 0,
        typeMarche: row.type || 'FRN',
        datePrevue: row.date || null,
        imported: true,
        operationId: null,
      });
      imported.push(item);
    }
    return imported;
  }
};

// ============= OPÉRATIONS =============
const operations = {
  async list() {
    return adapter.list('OPERATION');
  },

  async getById(id) {
    const op = await adapter.get('OPERATION', id);
    if (!op) return null;

    // Charger toutes les données liées
    const [livrables, procedures, recours, attributions, echeances, cles, executions, avenants, garanties, clotures] = await Promise.all([
      adapter.query('LIVRABLE', l => l.operationId === id),
      adapter.query('PROCEDURE', p => p.operationId === id),
      adapter.query('RECOURS', r => r.operationId === id),
      adapter.query('ATTRIBUTION', a => a.operationId === id),
      adapter.query('ECHEANCIER', e => e.operationId === id),
      adapter.query('CLE_REPARTITION', c => c.operationId === id),
      adapter.query('EXECUTION', e => e.operationId === id),
      adapter.query('AVENANT', a => a.operationId === id),
      adapter.query('GARANTIE', g => g.operationId === id),
      adapter.query('CLOTURE', c => c.operationId === id),
    ]);

    return {
      ...op,
      livrables,
      procedures,
      recours,
      attributions,
      echeances,
      cles,
      executions,
      avenants,
      garanties,
      clotures,
    };
  },

  async createFromPPM(ppmId) {
    const ppmItem = await adapter.get('PPM', ppmId);
    if (!ppmItem) throw new Error('PPM introuvable');

    const now = new Date().toISOString();
    const op = await adapter.create('OPERATION', {
      id: uid('OP'),
      code: `OP-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
      libelle: ppmItem.objet,
      uniteOpId: '',
      exerciceId: ppmItem.annee.toString(),
      natureEcoId: null,
      bailleurId: null,
      montantTotal: ppmItem.montantEstime,
      statut: 'PLANIF',
      createdAt: now,
      updatedAt: now,
    });

    // Lier le PPM à l'opération
    await adapter.update('PPM', ppmId, { operationId: op.id });

    return op;
  },

  async createManual(data) {
    const now = new Date().toISOString();
    return adapter.create('OPERATION', {
      ...data,
      id: data.id || uid('OP'),
      statut: data.statut || 'PLANIF',
      createdAt: now,
      updatedAt: now,
    });
  },

  async update(id, patch) {
    return adapter.update('OPERATION', id, {
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  },

  async status(id) {
    const op = await this.getById(id);
    if (!op) return null;
    return Rules.status(op);
  }
};

// ============= PLANIFICATION =============
const planif = {
  async saveProcedureChoice(operationId, data) {
    // Sauvegarder le choix de procédure (catégorie + mode)
    return adapter.update('OPERATION', operationId, {
      categorieProcedure: data.categorie,
      modePassation: data.mode,
    });
  },

  async saveLivrables(operationId, livrables) {
    const saved = [];
    for (const livr of livrables) {
      if (livr.id) {
        saved.push(await adapter.update('LIVRABLE', livr.id, livr));
      } else {
        saved.push(await adapter.create('LIVRABLE', { ...livr, operationId, id: uid('LIV') }));
      }
    }
    return saved;
  }
};

// ============= PROCÉDURES =============
const procedures = {
  async getByOperation(operationId) {
    return adapter.query('PROCEDURE', p => p.operationId === operationId);
  },

  async saveForOperation(operationId, data) {
    if (data.id) {
      return adapter.update('PROCEDURE', data.id, data);
    }
    return adapter.create('PROCEDURE', { ...data, operationId, id: uid('PROC') });
  }
};

// ============= RECOURS =============
const recours = {
  async getByOperation(operationId) {
    return adapter.query('RECOURS', r => r.operationId === operationId);
  },

  async saveForOperation(operationId, data) {
    if (data.id) {
      return adapter.update('RECOURS', data.id, data);
    }
    return adapter.create('RECOURS', { ...data, operationId, id: uid('REC') });
  }
};

// ============= ATTRIBUTION =============
const attribution = {
  async getByOperation(operationId) {
    const list = await adapter.query('ATTRIBUTION', a => a.operationId === operationId);
    return list[0] || null;
  },

  async saveForOperation(operationId, data) {
    if (data.id) {
      return adapter.update('ATTRIBUTION', data.id, data);
    }
    return adapter.create('ATTRIBUTION', { ...data, operationId, id: uid('ATT') });
  },

  async logDecision(attributionId, decision, motif = null) {
    return adapter.update('ATTRIBUTION', attributionId, {
      decisionCF: decision,
      motifRefusId: decision === 'REFUS' ? motif : null,
      dateDecision: new Date().toISOString(),
    });
  }
};

// ============= ÉCHÉANCIER =============
const echeancier = {
  async getByOperation(operationId) {
    return adapter.query('ECHEANCIER', e => e.operationId === operationId);
  },

  async saveForOperation(operationId, echeances) {
    const saved = [];
    for (const ech of echeances) {
      if (ech.id) {
        saved.push(await adapter.update('ECHEANCIER', ech.id, ech));
      } else {
        saved.push(await adapter.create('ECHEANCIER', { ...ech, operationId, id: uid('ECH') }));
      }
    }
    return saved;
  }
};

// ============= CLÉ DE RÉPARTITION =============
const cle = {
  async getByOperation(operationId) {
    return adapter.query('CLE_REPARTITION', c => c.operationId === operationId);
  },

  async saveForOperation(operationId, cles) {
    const saved = [];
    for (const c of cles) {
      if (c.id) {
        saved.push(await adapter.update('CLE_REPARTITION', c.id, c));
      } else {
        saved.push(await adapter.create('CLE_REPARTITION', { ...c, operationId, id: uid('CLE') }));
      }
    }
    return saved;
  }
};

// ============= AVENANTS =============
const avenants = {
  async listByOperation(operationId) {
    return adapter.query('AVENANT', a => a.operationId === operationId);
  },

  async create(operationId, data) {
    return adapter.create('AVENANT', { ...data, operationId, id: uid('AVE') });
  },

  async update(id, patch) {
    return adapter.update('AVENANT', id, patch);
  }
};

// ============= GARANTIES =============
const garanties = {
  async listByOperation(operationId) {
    return adapter.query('GARANTIE', g => g.operationId === operationId);
  },

  async save(operationId, data) {
    if (data.id) {
      return adapter.update('GARANTIE', data.id, data);
    }
    return adapter.create('GARANTIE', { ...data, operationId, id: uid('GAR') });
  }
};

// ============= EXÉCUTION =============
const execution = {
  async getByOperation(operationId) {
    return adapter.query('EXECUTION', e => e.operationId === operationId);
  },

  async saveOS(operationId, data) {
    return adapter.create('EXECUTION', {
      ...data,
      operationId,
      type: 'OS',
      id: uid('EXEC'),
      dateEmission: data.dateEmission || new Date().toISOString(),
      statut: 'EMIS',
    });
  },

  async saveDecompte(operationId, data) {
    const executions = await this.getByOperation(operationId);
    const decomptes = executions.filter(e => e.type === 'DECOMPTE');
    const cumulMontant = decomptes.reduce((sum, d) => sum + d.montant, 0) + data.montant;

    return adapter.create('EXECUTION', {
      ...data,
      operationId,
      type: 'DECOMPTE',
      id: uid('EXEC'),
      cumulMontant,
      dateEmission: data.dateEmission || new Date().toISOString(),
      statut: 'EMIS',
    });
  }
};

// ============= CLÔTURE =============
const cloture = {
  async getByOperation(operationId) {
    return adapter.query('CLOTURE', c => c.operationId === operationId);
  },

  async close(operationId, data) {
    if (data.id) {
      return adapter.update('CLOTURE', data.id, data);
    }
    return adapter.create('CLOTURE', { ...data, operationId, id: uid('CLO') });
  }
};

// ============= EXPORT API NORMATIVE =============
export const dataService = {
  referentiels,
  ppm,
  operations,
  planif,
  procedures,
  recours,
  attribution,
  echeancier,
  cle,
  avenants,
  garanties,
  execution,
  cloture,

  // Accès direct à l'adaptateur (pour cas spéciaux)
  adapter,
};
