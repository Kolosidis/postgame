import { ArrowLeft } from 'lucide-react';

// The way back, above a page's title. `children` names the page it leads to.
export default function Back({ to = '#/train', children = 'Train' }) {
  return (
    <a className="button" href={to} aria-label={`Back to ${children}`}>
      <ArrowLeft size="1.1em" /> {children}
    </a>
  );
}

// The top of a page with a board: the way back, and what the page is.
export const LessonHead = ({ to, back, children }) => (
  <div className="lessonhead">
    <p className="back">
      <Back to={to}>{back}</Back>
    </p>
    <h1>{children}</h1>
  </div>
);

export const Loading = ({ children = 'Loading…' }) => (
  <main className="home">
    <p role="status">{children}</p>
  </main>
);
