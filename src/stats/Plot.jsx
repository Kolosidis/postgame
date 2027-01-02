// A chart in the size of its box. Places go from 0 to 1, from the left and from the bottom.
const at = (x, y) => `${x * 100} ${100 - y * 100}`;

// The lines of a chart of shares.
export const PERCENTS = [
  [0, '0%'],
  [0.5, '50%'],
  [1, '100%'],
];

// `ticks` is [[y, text]], `lines` is [{ name, points: [[x, y]] }] and `dots` is [{ name, points }], where `name` is a
// class. `label` says for screen readers what the chart shows.
export default function Plot({ label, ticks, lines, dots = [], children }) {
  return (
    <div className="chart plot" role="img" aria-label={label}>
      {ticks.map(([y, text]) => (
        <span key={text} style={{ bottom: `${y * 100}%` }}>
          {text}
        </span>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {ticks.map(([y]) => (
          <path key={y} className="grid" d={`M${at(0, y)}H100`} />
        ))}
        {/* A line of no length has round or square ends, so a path of them is a dot for each game. */}
        {dots.map(({ name, points }) => (
          <path key={name} className={`dots ${name}`} d={points.map(([x, y]) => `M${at(x, y)}h0`).join('')} />
        ))}
        {lines.map(({ name, points }) => (
          <polyline key={name} className={name} points={points.map(([x, y]) => at(x, y)).join(' ')} />
        ))}
      </svg>
      {children}
    </div>
  );
}

// Something on a chart, such as a number beside a line.
export const Spot = ({ x, y, ...rest }) => <b {...rest} style={{ left: `${x * 100}%`, bottom: `${y * 100}%` }} />;

// What the marks mean: [class, text].
export const Legend = ({ items }) => (
  <p className="legend">
    {items.map(([name, text]) => (
      <span key={name}>
        <i className={name} /> {text}
      </span>
    ))}
  </p>
);
