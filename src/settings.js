import { useSyncExternalStore } from 'react';
import { storage } from './storage.js';
import { save } from './store.js';

export const DEFAULTS = { theme: 'auto', board: 'slate', pieces: 'classic', sound: true, simple: false, deep: false };

export const BOARDS = { slate: 'Slate', wood: 'Wood', green: 'Green', contrast: 'High contrast' };
export const PIECES = { classic: 'Classic', merida: 'Merida', chessnut: 'Chessnut' }; // files in src/pieces

export function settings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(storage.getItem('settings')) };
  } catch {
    return DEFAULTS;
  }
}

// The colours themselves live in styles/_theme.scss, keyed by these two attributes.
export function applySettings(s = settings()) {
  document.documentElement.dataset.theme = s.theme;
  document.documentElement.dataset.board = s.board;
}

export function saveSettings(s) {
  save('settings', JSON.stringify(s));
  applySettings(s);
  current = s;
  listeners.forEach((l) => l());
}

let current = settings();
const listeners = new Set();
const listen = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useSettings = () => useSyncExternalStore(listen, () => current);
