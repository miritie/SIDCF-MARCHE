// js/datastore/localAdapter.js
import { defaultSeed, asCollections } from './seed.js';

const STORAGE_KEY = 'sidcf:db:v1';

function loadDB() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = defaultSeed();
    const db = asCollections(seeded);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    // Remarque (Maxence): premier démarrage, base semée automatiquement.
    return db;
  }
  return JSON.parse(raw);
}

function saveDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

let DB = loadDB();

export const localAdapter = {
  async list(collection) {
    const c = DB[collection];
    if (!c) return [];
    return c.all ?? Object.values(c.byId ?? {});
  },
  async get(collection, id) {
    const c = DB[collection];
    return c?.byId?.[id] ?? null;
  },
  async create(collection, obj) {
    if (!DB[collection]) DB[collection] = { byId:{}, all:[] };
    const id = obj.id || `${collection}-${Math.random().toString(36).slice(2,9)}`;
    const rec = { ...obj, id };
    DB[collection].byId[id] = rec;
    DB[collection].all.push(rec);
    saveDB(DB);
    return rec;
  },
  async update(collection, id, patch) {
    const c = DB[collection];
    if (!c?.byId?.[id]) return null;
    const updated = { ...c.byId[id], ...patch };
    c.byId[id] = updated;
    const idx = c.all.findIndex(r => r.id === id);
    if (idx >= 0) c.all[idx] = updated;
    saveDB(DB);
    return updated;
  },
  async remove(collection, id) {
    const c = DB[collection];
    if (!c?.byId?.[id]) return false;
    delete c.byId[id];
    c.all = c.all.filter(r => r.id !== id);
    saveDB(DB);
    return true;
  },
  async query(collection, predicateFn) {
    const rows = await this.list(collection);
    return rows.filter(predicateFn || (()=>true));
  },
  async resetToSeed() {
    const db = asCollections(defaultSeed());
    DB = db;
    saveDB(DB);
    return true;
  }
};

// Export class for backward compatibility
export class LocalAdapter {
  constructor() {
    return localAdapter;
  }
}
