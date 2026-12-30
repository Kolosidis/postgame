import { ArrowLeft } from 'lucide-react';

// The way back, above a page's title. `children` names the page it leads to.
export default function Back({ to = '#/train', children = 'Train' }) {
  return <a className="button" href={to} aria-label={`Back to ${children}`}><ArrowLeft size="1.1em" /> {children}</a>;
}
