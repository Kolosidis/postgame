import { LEGENDS } from './legends.js';

const photos = import.meta.glob('../assets/legends/*.jpg', { eager: true, query: '?url&no-inline', import: 'default' });
export const photoOf = (id) => photos[`../assets/legends/${id}.jpg`];
export const legendOf = (id) => LEGENDS.find((l) => l.id === id);
