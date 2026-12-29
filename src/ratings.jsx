import { CLASSES } from './analysis.js';

export const COLORS = {
  brilliant: '#1fb8a6', great: '#5b9bd5', best: '#7fb04f', excellent: '#8fbc5f', good: '#93a68a', book: '#b08d6a',
  forced: '#8b93a3', inaccuracy: '#f0c04a', mistake: '#ee9443', miss: '#ee7b6b', blunder: '#e0483e',
};
// An open book, drawn because the emoji looks different on every device.
const BOOK = (
  <svg viewBox="0 0 24 24" width="1.15em" height="1.15em" fill="currentColor" aria-hidden="true">
    <path d="M11 6.2C8.8 4.6 5.6 4 2 4.2v14.2c3.6-.2 6.8.4 9 2zM13 6.2c2.2-1.6 5.4-2.2 9-2v14.2c-3.6-.2-6.8.4-9 2z" />
  </svg>
);
export const Badge = ({ cls, ...rest }) => <span className={`badge ${cls}`} title={CLASSES[cls].label} {...rest} style={{ background: COLORS[cls], ...rest.style }}>{cls === 'book' ? BOOK : CLASSES[cls].icon}</span>;
