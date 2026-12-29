import { CLASSES } from './analysis.js';

export const COLORS = {
  brilliant: '#1fb8a6', great: '#5b9bd5', best: '#7fb04f', excellent: '#8fbc5f', good: '#93a68a', book: '#b08d6a',
  forced: '#8b93a3', inaccuracy: '#f0c04a', mistake: '#ee9443', miss: '#ee7b6b', blunder: '#e0483e',
};
export const Badge = ({ cls, ...rest }) => <span className={`badge ${cls}`} title={CLASSES[cls].label} {...rest} style={{ background: COLORS[cls], ...rest.style }}>{CLASSES[cls].icon}</span>;
