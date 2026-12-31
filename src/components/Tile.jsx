// A number with its name, what it means, and its chart below. Tiles stand side by side in `.tiles`.
export const Tile = ({ name, value, children, chart }) => (
  <div className="card">
    <h3>{name}</h3>
    <b>{value}</b>
    {children && <small>{children}</small>}
    {chart}
  </div>
);
