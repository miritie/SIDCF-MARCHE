// Adaptateur Airtable REST API v0
// Remarque (Maxence): Cette implémentation est un prototype fonctionnel mais présente des limites :
// - Quotas Airtable : 5 req/sec par base (rate limiting non géré ici)
// - Latence réseau : beaucoup plus lent que localStorage
// - Pagination : non gérée (max 100 records par défaut)
// - Authentification : API Key en clair (à sécuriser en production)
// Pour production : implémenter retry logic, cache, et backend proxy sécurisé
import { uid } from '../lib/uid.js';
import { config } from '../config.js';

export class AirtableAdapter {
  constructor() {
    this.apiKey = config.airtable.apiKey;
    this.baseId = config.airtable.baseId;
    this.tables = config.airtable.tables;
    this.baseUrl = `https://api.airtable.com/v0/${this.baseId}`;
  }

  /**
   * Helper pour construire les headers d'authentification
   * @returns {Object} Headers pour fetch
   */
  getHeaders() {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Helper pour mapper nom logique → nom table Airtable
   * @param {string} name - Nom logique (ex: 'OPERATION')
   * @returns {string} Nom de la table Airtable
   */
  getTableName(name) {
    return this.tables[name] || name;
  }

  /**
   * Helper pour transformer un record Airtable en objet plat
   * Remarque (Maxence): Airtable retourne {id, fields:{...}, createdTime}
   * On normalise en {id, ...fields} pour compatibilité avec localAdapter
   * @param {Object} record - Record Airtable brut
   * @returns {Object} Objet normalisé
   */
  normalizeRecord(record) {
    return {
      id: record.id,
      ...record.fields
    };
  }

  /**
   * Helper pour préparer un objet pour création/update Airtable
   * @param {Object} obj - Objet à envoyer
   * @returns {Object} Format Airtable {fields: {...}}
   */
  prepareFields(obj) {
    const { id, ...fields } = obj;
    return { fields };
  }

  /**
   * Liste tous les records d'une table
   * Remarque (Maxence): Pas de gestion de pagination ici (prototype)
   * En production : boucle avec offset jusqu'à records.length === 0
   * @param {string} name - Nom logique de la table
   * @returns {Promise<Array>} Liste des objets
   */
  async list(name) {
    const tableName = this.getTableName(name);
    try {
      const response = await fetch(`${this.baseUrl}/${encodeURIComponent(tableName)}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error(`Airtable list error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.records.map(rec => this.normalizeRecord(rec));
    } catch (error) {
      console.error(`[AirtableAdapter] list(${name}) failed:`, error);
      return [];
    }
  }

  /**
   * Récupère un record par ID
   * @param {string} name - Nom logique de la table
   * @param {string} id - ID du record
   * @returns {Promise<Object|null>} Objet ou null
   */
  async get(name, id) {
    const tableName = this.getTableName(name);
    try {
      const response = await fetch(`${this.baseUrl}/${encodeURIComponent(tableName)}/${id}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Airtable get error: ${response.status} ${response.statusText}`);
      }

      const record = await response.json();
      return this.normalizeRecord(record);
    } catch (error) {
      console.error(`[AirtableAdapter] get(${name}, ${id}) failed:`, error);
      return null;
    }
  }

  /**
   * Crée un nouveau record
   * Remarque (Maxence): Airtable génère automatiquement l'ID (recXXXXXXXXXXXXXX)
   * On ignore l'ID fourni dans obj et on utilise celui retourné par Airtable
   * @param {string} name - Nom logique de la table
   * @param {Object} obj - Objet à créer
   * @returns {Promise<Object>} Objet créé avec ID Airtable
   */
  async create(name, obj) {
    const tableName = this.getTableName(name);
    try {
      const response = await fetch(`${this.baseUrl}/${encodeURIComponent(tableName)}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(this.prepareFields(obj))
      });

      if (!response.ok) {
        throw new Error(`Airtable create error: ${response.status} ${response.statusText}`);
      }

      const record = await response.json();
      return this.normalizeRecord(record);
    } catch (error) {
      console.error(`[AirtableAdapter] create(${name}) failed:`, error);
      throw error;
    }
  }

  /**
   * Met à jour un record existant
   * @param {string} name - Nom logique de la table
   * @param {string} id - ID du record à mettre à jour
   * @param {Object} patch - Modifications à appliquer
   * @returns {Promise<Object|null>} Objet mis à jour ou null
   */
  async update(name, id, patch) {
    const tableName = this.getTableName(name);
    try {
      const response = await fetch(`${this.baseUrl}/${encodeURIComponent(tableName)}/${id}`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify(this.prepareFields(patch))
      });

      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Airtable update error: ${response.status} ${response.statusText}`);
      }

      const record = await response.json();
      return this.normalizeRecord(record);
    } catch (error) {
      console.error(`[AirtableAdapter] update(${name}, ${id}) failed:`, error);
      return null;
    }
  }

  /**
   * Supprime un record
   * @param {string} name - Nom logique de la table
   * @param {string} id - ID du record à supprimer
   * @returns {Promise<boolean>} true si supprimé, false sinon
   */
  async remove(name, id) {
    const tableName = this.getTableName(name);
    try {
      const response = await fetch(`${this.baseUrl}/${encodeURIComponent(tableName)}/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders()
      });

      if (!response.ok) {
        if (response.status === 404) return false;
        throw new Error(`Airtable remove error: ${response.status} ${response.statusText}`);
      }

      return true;
    } catch (error) {
      console.error(`[AirtableAdapter] remove(${name}, ${id}) failed:`, error);
      return false;
    }
  }

  /**
   * Requête avec filtre
   * Remarque (Maxence): Implémentation simplifiée avec filtre côté client
   * En production : utiliser filterByFormula d'Airtable pour filtrer côté serveur
   * Exemple: filterByFormula={operationId}='OP-001'
   * @param {string} name - Nom logique de la table
   * @param {Function} fn - Fonction de filtre (record) => boolean
   * @returns {Promise<Array>} Liste filtrée
   */
  async query(name, fn) {
    const items = await this.list(name);
    return items.filter(fn);
  }

  // Compatibilité ancienne API
  async getAll(table) {
    return this.list(table);
  }

  async getById(table, id) {
    return this.get(table, id);
  }

  async delete(table, id) {
    return this.remove(table, id);
  }
}
