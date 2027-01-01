import { LEGENDS, needsCredit } from './legends.js';

// The photographers of the portraits. It is in the guide, out of the way of the recap.
export default function PhotoCredits() {
  return (
    <details className="credits">
      <summary>Photo credits</summary>
      <p>The portraits in the recap come from Wikimedia Commons. They are cropped and made black and white.</p>
      <ul>
        {LEGENDS.filter(needsCredit).map(({ id, name, photo }) => (
          <li key={id}>
            {name}:{' '}
            <a href={photo.page}>
              {photo.by}, {photo.licence}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
