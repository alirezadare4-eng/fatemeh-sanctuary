const DB_NAME = 'fatemeh_sanctuary_db';
const DB_VERSION = 1;
const STORE_NAME = 'sanctuary_store';
const STATE_KEY = 'silk_state_v12';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadSanctuaryState(fallback) {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
      req.onsuccess = () => resolve(req.result ? mergeDefaults(fallback, req.result) : fallback);
      req.onerror = () => resolve(fallback);
    });
  } catch {
    try {
      const raw = localStorage.getItem('fatemeh_sanctuary_fallback');
      return raw ? mergeDefaults(fallback, JSON.parse(raw)) : fallback;
    } catch {
      return fallback;
    }
  }
}

export async function saveSanctuaryState(state) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem('fatemeh_sanctuary_fallback', JSON.stringify(state));
    } catch {
      // Ignore quota exceeded on fallback
    }
  }
}

function mergeDefaults(defaults, saved) {
  return {
    ...defaults,
    ...saved,
    profile: { ...defaults.profile, ...(saved.profile || {}) },
    telegram: { ...defaults.telegram, ...(saved.telegram || {}) }
  };
}

