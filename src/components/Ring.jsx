// A round icon in a ring that fills up. `share` goes from 0 to 1.
export const Ring = ({ share, children }) => (
  <span className="ring" style={{ '--share': `${100 * share}%` }} aria-hidden="true">
    {children}
  </span>
);
