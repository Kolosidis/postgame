// What the app remembers, kept in the browser's IndexedDB. Everything is read once at startup, so pages
// can read it at once; every change goes to the database and to other open tabs.
// ponytail: all of it sits in memory, fine for 300 reviews (about 10 MB). Read reviews on demand to keep thousands.
const OLD = /^(username|settings|cards|log|lessons|trained|review1:.*)$/; // was in localStorage until 2026

export const done = (tx) =>
  new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
export const connect = (name, store) =>
  new Promise((resolve, reject) => {
    const ask = indexedDB.open(name, 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore(store);
    ask.onsuccess = () => resolve(ask.result);
    ask.onerror = () => reject(ask.error);
  });

// Moves what an earlier version kept in localStorage. The old copy goes only once the new one is safe.
async function moveOld(db) {
  let old;
  try {
    old = Object.entries(localStorage).filter(([k]) => OLD.test(k));
  } catch {
    return;
  } // blocked
  if (!old.length) return;
  const tx = db.transaction('kept', 'readwrite');
  const kept = tx.objectStore('kept');
  const keys = kept.getAllKeys();
  keys.onsuccess = () =>
    old.forEach(([k, v]) => {
      if (!keys.result.includes(k)) kept.put(v, k);
    });
  await done(tx);
  old.forEach(([k]) => localStorage.removeItem(k));
}

async function open() {
  let db = await connect('postgame', 'kept');
  await moveOld(db);
  const data = {};
  const tabs = new BroadcastChannel('postgame');
  tabs.onmessage = ({ data: [k, v] }) => {
    if (v === null) delete data[k];
    else data[k] = v;
  };

  const tx = db.transaction('kept');
  const [keys, values] = [tx.objectStore('kept').getAllKeys(), tx.objectStore('kept').getAll()];
  await done(tx);
  keys.result.forEach((k, i) => {
    data[k] ??= values.result[i];
  });

  const write = async (k, v) => {
    const tx = db.transaction('kept', 'readwrite');
    if (v === null) tx.objectStore('kept').delete(k);
    else tx.objectStore('kept').put(v, k);
    await done(tx);
  };
  // Resolves once stored, or to false if it can't be. Throws only when space has run out.
  async function change(k, v) {
    tabs.postMessage([k, v]);
    try {
      await write(k, v);
    } catch (e) {
      if (e?.name === 'QuotaExceededError') throw e;
      // Phones can drop the connection while the app is in the background.
      try {
        db = await connect('postgame', 'kept');
        await write(k, v);
      } catch {
        return false;
      }
    }
    return true;
  }
  return Object.defineProperties(data, {
    getItem: { value: (k) => data[k] ?? null },
    setItem: {
      value: (k, v) => {
        data[k] = v;
        return change(k, v);
      },
    },
    removeItem: {
      value: (k) => {
        delete data[k];
        return change(k, null).catch(() => false);
      },
    },
  });
}

// Without IndexedDB: localStorage, or a stand-in for this visit when the browser blocks that too.
function pick() {
  try {
    globalThis.localStorage.getItem('test');
    return globalThis.localStorage;
  } catch {
    return Object.defineProperties(
      {},
      {
        getItem: {
          value(k) {
            return this[k] ?? null;
          },
        },
        setItem: {
          value(k, v) {
            this[k] = v;
          },
        },
        removeItem: {
          value(k) {
            delete this[k];
          },
        },
      },
    );
  }
}

export const storage = await (globalThis.indexedDB ? open().catch(pick) : pick());
