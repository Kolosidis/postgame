import { useSyncExternalStore } from 'react';
import { readObject, save } from './store.js';

export const DEFAULTS = { theme: 'auto', board: 'green', pieces: 'classic', sound: true, simple: false, deep: false };

// 'slate' was the default once and may be stored for people who never chose it: they get the new one, Green.
export const BOARDS = { green: 'Green', grey: 'Slate', wood: 'Wood', contrast: 'High contrast' };
export const PIECES = { classic: 'Classic', merida: 'Merida', chessnut: 'Chessnut' }; // files in src/assets/pieces

export const settings = () => ({ ...DEFAULTS, ...readObject('settings') });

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
