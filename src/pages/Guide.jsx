import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import html, { contents } from '../../GUIDE.md'; // made into HTML by vite.config.js
import PhotoCredits from '../recap/PhotoCredits.jsx';
import { useTitle } from '../lib/title.js';
import { plain } from '../lib/words.js';

const [intro, ...sections] = html.split(/(?=<h2 )/);
const article = sections.join('');
const textOf = (part) => plain(new DOMParser().parseFromString(part, 'text/html').body.textContent);
const TOPICS = contents.flatMap(([, topics]) => topics);
const TEXTS = Object.fromEntries(TOPICS.map(([id], i) => [id, textOf(sections[i])]));

const headingOf = (id) => document.getElementById(`g-${id}`);
// The last section that starts in the upper third of the window. At the end of the page: the last one of all.
function sectionInView() {
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) return TOPICS.at(-1)[0];
  const started = TOPICS.filter(([id]) => headingOf(id).getBoundingClientRect().top < window.innerHeight / 3);
  return (started.at(-1) ?? TOPICS[0])[0];
}

// The section being read. One that was chosen stays so until the reader scrolls on: near the end of the page
// it may have no room to reach the top.
function useReading(at) {
  const [reading, setReading] = useState(TOPICS[0][0]);
  const jumpedTo = useRef(null); // how far down the page
  useEffect(() => {
    const heading = headingOf(at.id);
    if (!heading) return;
    heading.scrollIntoView();
    jumpedTo.current = window.scrollY;
    setReading(at.id);
  }, [at]);
  useEffect(() => {
    const follow = () => {
      if (window.scrollY === jumpedTo.current) return;
      jumpedTo.current = null;
      setReading(sectionInView());
    };
    window.addEventListener('scroll', follow, { passive: true });
    return () => window.removeEventListener('scroll', follow);
  }, []);
  return reading;
}

// `at` is { id }: the section to show, or '' for the top. A new object scrolls there again.
export default function Guide({ at }) {
  useTitle('Guide');
  const reading = useReading(at);
  return (
    <main className="home guide">
      <header dangerouslySetInnerHTML={{ __html: intro }} />
      <button className="picker" popoverTarget="topics">
        <span>
          <small>You are reading</small> {TOPICS.find(([id]) => id === reading)[1]}
        </span>
        <ChevronDown size="1.2em" />
      </button>
      <Topics reading={reading} />
      <article dangerouslySetInnerHTML={{ __html: article }} />
      <PhotoCredits />
    </main>
  );
}

// Beside the text, or on a small screen behind the button above it.
function Topics({ reading }) {
  const [q, setQ] = useState('');
  const list = useRef(null);
  const words = plain(q).split(/\s+/);
  const found = contents
    .map(([group, topics]) => [group, topics.filter(([id]) => words.every((w) => TEXTS[id].includes(w)))])
    .filter(([, topics]) => topics.length);

  // Keeps the marked topic in sight when the list is taller than its place.
  const showMarked = () => {
    const link = list.current.querySelector('[aria-current]');
    if (!link) return;
    const { top, bottom } = list.current.getBoundingClientRect();
    const place = link.getBoundingClientRect();
    if (place.top < top || place.bottom > bottom) list.current.scrollTop += place.top - (top + bottom) / 2;
  };
  useEffect(showMarked, [reading]);

  return (
    <nav
      id="topics"
      className="topics"
      aria-label="Guide"
      popover="auto"
      onToggle={showMarked}
      onClick={(e) => e.target.closest('a') && e.currentTarget.hidePopover()}
    >
      <input
        type="search"
        aria-label="Search the guide"
        placeholder="Search the guide"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="groups" ref={list}>
        {found.map(([group, topics]) => (
          <div key={group}>
            <h2>{group}</h2>
            <ul>
              {topics.map(([id, title]) => (
                <li key={id}>
                  <a href={`#/guide/${id}`} aria-current={id === reading ? 'true' : undefined}>
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p role="status">{found.length ? '' : 'No topic has these words.'}</p>
      </div>
    </nav>
  );
}
