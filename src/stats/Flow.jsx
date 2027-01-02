import { capital, percent } from '../lib/words.js';
import { RESULTS, STATES } from './stats.js';

const GAP = 30; // of a height of 300: room for a label beside each part, however thin the part is
const HEIGHT = 300;
const total = (list) => list.reduce((a, b) => a + b, 0);

// Where each part of a side starts and how high it is.
function stack(counts) {
  const unit = (HEIGHT - 2 * GAP) / total(counts);
  let y = 0;
  return counts.map((n) => {
    const part = { n, y, height: n * unit };
    y += part.height + GAP;
    return part;
  });
}

// From who was ahead (the left) to the result (the right): each band is as wide as its number of games.
// `flow[state][result]` is that number.
export default function Flow({ flow }) {
  const left = stack(flow.map(total));
  const right = stack(RESULTS.map((_, r) => total(flow.map((results) => results[r]))));
  const unit = (HEIGHT - 2 * GAP) / total(flow.flat());
  const from = left.map((p) => p.y);
  const to = right.map((p) => p.y);
  const bands = flow.flatMap((results, s) =>
    results.map((n, r) => {
      const [a, b, h] = [from[s], to[r], n * unit];
      from[s] += h;
      to[r] += h;
      return { s, r, n, d: `M0 ${a}C50 ${a} 50 ${b} 100 ${b}V${b + h}C50 ${b + h} 50 ${a + h} 0 ${a + h}Z` };
    }),
  );
  const score = ([won, drawn, lost]) => percent((won + drawn / 2) / (won + drawn + lost));
  return (
    <div className="flow">
      <Labels parts={left}>{(i) => [STATES[i], left[i].n > 0 && `${score(flow[i])} score`]}</Labels>
      <div
        role="img"
        aria-label={bands
          .filter((b) => b.n)
          .map((b) => `${capital(STATES[b.s])} at move 15 and ${RESULTS[b.r].toLowerCase()}: ${b.n}`)
          .join('. ')}
      >
        <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          {bands.map((b) => (
            <path key={`${b.s}${b.r}`} className={RESULTS[b.r]} d={b.d}>
              <title>{`${capital(STATES[b.s])} at move 15, ${RESULTS[b.r].toLowerCase()}: ${b.n}`}</title>
            </path>
          ))}
        </svg>
      </div>
      <Labels parts={right}>{(i) => [['won', 'drawn', 'lost'][i]]}</Labels>
    </div>
  );
}

const Labels = ({ parts, children }) => (
  <ul>
    {parts.map(({ n, y, height }, i) => {
      const [name, more] = children(i);
      return (
        <li key={name} style={{ top: `${((y + height / 2) / HEIGHT) * 100}%` }}>
          <b>{n}</b> {name}
          {more && <small>{more}</small>}
        </li>
      );
    })}
  </ul>
);
