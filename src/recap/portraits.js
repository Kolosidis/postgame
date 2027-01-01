import { LEGENDS } from './legends.js';

const photos = import.meta.glob('../assets/legends/*.jpg', { eager: true, query: '?url&no-inline', import: 'default' });
export const photoOf = (id) => photos[`../assets/legends/${id}.jpg`];
export const legendOf = (id) => LEGENDS.find((l) => l.id === id);
// "Mikhail Tal", or "Tal, Karpov and Hou Yifan" for several.
export function namesOf(legends) {
  const names = legends.map(({ id }) => legendOf(id).name);
  if (names.length === 1) return names[0];
  const short = names.map((name) => (name === 'Hou Yifan' ? name : name.split(' ').at(-1)));
  return `${short.slice(0, -1).join(', ')} and ${short.at(-1)}`;
}
