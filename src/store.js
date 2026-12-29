// Finished reviews, kept in this browser so a game opens instantly the second time.
import { storage } from './storage.js';

// Change the prefix when the engine, its depth or the stored shape changes.
const PREFIX = 'review1:';
const MAX = 100;

const saved = () =>
  Object.keys(storage)
    .filter((k) => k.startsWith(PREFIX))
    .map((k) => ({ k, t: +storage.getItem(k).slice(0, 13) }))
    .sort((a, b) => a.t - b.t);

export const hasReview = (id) => storage.getItem(PREFIX + id) !== null;

// Returns the stored evaluations, or null if missing or damaged.
export function loadReview(id, positions) {
  try {
    const evals = JSON.parse(storage.getItem(PREFIX + id).slice(13));
    return evals.length === positions ? evals : null;
  } catch {
    return null;
  }
}

// Stored as a 13-digit timestamp followed by JSON. Oldest reviews go first when space runs out.
export function saveReview(id, evals) {
  const old = saved().filter((x) => x.k !== PREFIX + id);
  while (old.length >= MAX) storage.removeItem(old.shift().k);
  for (;;) {
    try {
      storage.setItem(PREFIX + id, Date.now() + JSON.stringify(evals));
      return;
    } catch {
      if (!old.length) return; // storage is full or blocked: the review just is not saved
      storage.removeItem(old.shift().k);
    }
  }
}
