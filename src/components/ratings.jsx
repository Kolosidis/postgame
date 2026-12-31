import { ArrowRight, BookOpen, Check, CheckCheck, Star, X } from 'lucide-react';
import { CLASSES } from '../chess/analysis.js';

export const COLORS = {
  brilliant: '#1fb8a6',
  great: '#5b9bd5',
  best: '#7fb04f',
  excellent: '#8fbc5f',
  good: '#93a68a',
  book: '#b08d6a',
  forced: '#8b93a3',
  inaccuracy: '#f0c04a',
  mistake: '#ee9443',
  miss: '#ee7b6b',
  blunder: '#e0483e',
};
// Ratings with a sign of their own in chess notation (!!, ?! and so on) show that sign; the others an icon.
const ICONS = { best: Star, excellent: CheckCheck, good: Check, book: BookOpen, forced: ArrowRight, miss: X };
export const Badge = ({ cls, ...rest }) => {
  const Icon = ICONS[cls];
  return (
    <span
      className={`badge ${cls}`}
      title={CLASSES[cls].label}
      {...rest}
      style={{ background: COLORS[cls], ...rest.style }}
    >
      {Icon ? (
        <Icon size="1.15em" strokeWidth={3} fill={cls === 'best' ? 'currentColor' : 'none'} />
      ) : (
        CLASSES[cls].icon
      )}
    </span>
  );
};
