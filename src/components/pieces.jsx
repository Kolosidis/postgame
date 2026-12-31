import { defaultPieces } from 'react-chessboard';
import { useSettings } from '../lib/settings.js';

// The extra sets are files, so a browser only loads the one in use. Licences: src/assets/pieces/README.md.
const files = import.meta.glob('../assets/pieces/*/*.svg', { eager: true, query: '?url&no-inline', import: 'default' });
const SETS = { classic: defaultPieces };
for (const [path, url] of Object.entries(files)) {
  const [set, file] = path.split('/').slice(-2);
  (SETS[set] ??= {})[file.slice(0, 2)] = () => <img src={url} alt="" draggable="false" className="piece" />;
}
export const usePieces = () => SETS[useSettings().pieces] ?? defaultPieces;
