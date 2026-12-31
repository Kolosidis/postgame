// What the review page shows around the board. Review.jsx decides which parts, and when.
import { useEffect, useRef, useState } from 'react';
import { Ellipsis } from 'lucide-react';
import { CLASSES, isBad, THEMES } from './analysis.js';
import { ATTACKS, BASICS, HABITS } from './basics.js';
import { Badge, COLORS } from './ratings.jsx';
import { saveSettings, useSettings } from './settings.js';
import Text from './Text.jsx';
import { capital, moveInWords } from './words.js';

// The start of a review: how both players did, and what the game can teach.
export function Ready({ moves, review, headers, opening, clocks, side, learned, go }) {
  const { simple } = useSettings();
  const say = (san) => (simple ? moveInWords(san) : san);
  return (
    <>
      <div>
        {opening && <small>{opening}</small>}
        <h2>Your review is ready</h2>
      </div>
      {!simple && <Overview moves={moves} review={review} headers={headers} />}
      {clocks && !simple && <Pace moves={moves} items={review.items} clocks={clocks} color={side[0]} />}
      <Takeaways list={learned} moves={moves} side={side} say={say} onPick={(i) => go(i + 1)} />
    </>
  );
}

// Lessons that fit the game, and what the ratings mean.
export function LearnTab({ moves, review, headers, lesson, attack }) {
  const settings = useSettings();
  const { simple } = settings;
  const say = (san) => (simple ? moveInWords(san) : san);
  return (
    <>
      {attack && <Attack attack={attack} move={moves[attack.i]} say={say} />}
      {lesson && <Learn lesson={lesson} />}
      {simple && (
        <>
          <h2>Accuracy and move ratings</h2>
          <Overview moves={moves} review={review} headers={headers} />
        </>
      )}
      <h2>What the ratings mean</h2>
      <dl className="key">
        {Object.entries(CLASSES).map(([k, c]) => (
          <div key={k}>
            <dt>
              <Badge cls={k} /> {c.label}
            </dt>
            <dd>{c.about}</dd>
          </div>
        ))}
      </dl>
      {!simple && (
        <p>
          New to chess?{' '}
          <button onClick={() => saveSettings({ ...settings, simple: true })}>Turn on beginner mode</button>
        </p>
      )}
    </>
  );
}

// The actions that are needed less often. Closes on a click elsewhere and on Escape.
export function More({ children }) {
  const box = useRef(null);
  useEffect(() => {
    const close = (e) => {
      if (!box.current.open || (e.key ? e.key !== 'Escape' : box.current.contains(e.target))) return;
      box.current.open = false;
      if (e.key) box.current.firstChild.focus();
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, []);
  return (
    <details className="extra" ref={box}>
      <summary aria-label="More actions" title="More actions">
        <Ellipsis />
      </summary>
      <div>{children}</div>
    </details>
  );
}

// One move of the game: how good it was and why, and what was better.
export function MoveNotes({ move, item, notes, opening, clock, lesson, attack, preview, onPreview }) {
  const { simple } = useSettings();
  const say = (san) => (simple ? moveInWords(san) : san);
  const bad = isBad(item.cls);
  const best = item.cls !== 'book' && notes.best;
  // The engine's choice is chosen while the board shows it, or a later move of its line.
  const other = !!best && best.steps.includes(preview);
  const side = move.color === 'w' ? 'White' : 'Black';
  return (
    <>
      <div>
        <small>
          Move {move.before.split(' ')[5]}, {side}
          {opening && ` · ${opening}`}
        </small>
        <h2>
          {!best && <Badge cls={item.cls} />} {simple ? capital(say(move.san)) : move.san} {CLASSES[item.cls].phrase}
        </h2>
      </div>
      {best && (
        <div className="versus">
          {[
            ['Played', move.san, item.cls, item.winAfter],
            [bad ? 'Better' : 'First choice', best.san, 'best', item.winBefore],
          ].map(([label, san, cls, win], i) => (
            <button
              key={label}
              aria-pressed={other === !!i}
              style={{ '--tone': COLORS[cls], '--win': `${win}%` }}
              onClick={() => onPreview(i ? best.steps[0] : null)}
            >
              <small>{label}</small>
              <strong>
                <Badge cls={cls} /> {say(san)}
              </strong>
              {!simple && (
                <>
                  <i />
                  <small>
                    <b>{Math.round(win)}%</b> chance for {side}
                  </small>
                </>
              )}
            </button>
          ))}
        </div>
      )}
      {clock && <Clock clock={clock} bad={bad} />}
      {best && other ? (
        <>
          {best.reasons.map((t) => (
            <Text key={t}>{t}</Text>
          ))}
          <Line title={`How ${say(best.san)} could continue`} steps={best.steps} active={preview} onPick={onPreview} />
        </>
      ) : (
        <>
          {notes.played.map((t) => (
            <Text key={t}>{t}</Text>
          ))}
          {notes.idea && (
            <p className="learn">
              This is about {BASICS.find((b) => b.id === notes.idea).name.toLowerCase()}.{' '}
              <a className="button" href={`#/train/${notes.idea}`}>
                Learn the idea
              </a>
            </p>
          )}
          {attack && <Attack attack={attack} move={move} say={say} />}
          {lesson && <Learn lesson={lesson} />}
          {notes.continuation && (
            <Line
              title={bad ? 'How it can go wrong' : 'What could come next'}
              steps={notes.continuation}
              active={preview}
              onPick={onPreview}
            />
          )}
        </>
      )}
    </>
  );
}

// The few things worth remembering from the game, each with its moves and what to do about it.
function Takeaways({ list, moves, side, say, onPick }) {
  const who = side === 'white' ? 'White' : 'Black';
  if (!list.length) return <p>No real mistakes by {who} in this game. Well played!</p>;
  return (
    <>
      <h3>What {who} can learn from this game</h3>
      <ul className="takeaways">
        {list.map(({ theme, lesson, at }) => (
          <li key={theme}>
            <strong>
              {THEMES[theme].label}
              {at.length > 1 && ` (${at.length} times)`}
            </strong>
            <p>{THEMES[theme].tip}</p>
            <div className="links">
              {at.map((i) => (
                <button key={i} onClick={() => onPick(i)}>
                  Move {moves[i].before.split(' ')[5]}: {say(moves[i].san)}
                </button>
              ))}
              {lesson && (
                <a className="button" href={`#/train/${lesson}`}>
                  Short lesson: {BASICS.find((b) => b.id === lesson).name.toLowerCase()}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

// Points from a well-known attack in the game to its lesson.
function Attack({ attack: { id }, move, say }) {
  const { name } = [...ATTACKS, ...HABITS].find((x) => x.id === id);
  // c7 and h7 are c2 and h2 when Black attacks.
  const shown = name.replace(/^(The|Falling|Queen)/, (w) => w.toLowerCase()).replace(/7$/, move.to[1]);
  return (
    <p className="learn">
      Move {move.before.split(' ')[5]}, {say(move.san)}, is about {shown}.{' '}
      <a className="button" href={`#/train/${id}`}>
        Learn to play it and to stop it
      </a>
    </p>
  );
}

// Points from a game to the lesson for its opening.
function Learn({ lesson: { lesson, ply, played, instead } }) {
  return (
    <p className="learn">
      {ply
        ? `On move ${Math.ceil(ply / 2)} you left the lesson’s line (${lesson.name}): ${played} instead of ${instead}.`
        : `Your opening: ${lesson.name}.`}{' '}
      <a className="button" href={`#/openings/${lesson.id}`}>
        Open the lesson
      </a>
    </p>
  );
}

export function Share({ link }) {
  const [said, setSaid] = useState('');
  const [copied, setCopied] = useState(false);
  async function send() {
    const url = location.href.split('#')[0] + link;
    try {
      // Phones get their own share sheet; elsewhere the link is copied.
      if (navigator.share && matchMedia('(pointer: coarse)').matches)
        await navigator.share({ title: 'Chess game review', url });
      else {
        await navigator.clipboard.writeText(url);
        setSaid('');
        setCopied(true);
      }
    } catch (e) {
      if (e.name !== 'AbortError') setSaid(`Copy this link: ${url}`);
    }
  }
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 3000);
    return () => clearTimeout(timer);
  }, [copied]);
  // Another position is another link, which can be copied at once.
  useEffect(() => {
    setSaid('');
    setCopied(false);
  }, [link]);
  return (
    <>
      <button onClick={send} disabled={copied}>
        {copied ? 'Copied' : 'Share this position'}
      </button>
      <span className="unseen" role="status">
        {copied && 'Link copied'}
      </span>
      <span className="said" role="status">
        {said}
      </span>
    </>
  );
}

const time = (s) =>
  s < 10
    ? `${s.toFixed(1)}s`
    : s < 60
      ? `${Math.floor(s)}s`
      : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function Clock({ clock, bad }) {
  return (
    <p className="odds">
      Played in {time(clock.spent)} with {time(clock.left)} left.
      {bad && clock.pace === 'rushed' && ' There was time to look longer.'}
      {bad && clock.pace === 'trouble' && ' Time pressure probably played a part.'}
    </p>
  );
}

// How the clock and the mistakes went together for one player.
function Pace({ moves, items, clocks, color }) {
  const bad = clocks.filter((_, i) => moves[i].color === color && isBad(items[i].cls));
  const count = (pace) => bad.filter((c) => c.pace === pace).length;
  if (!bad.length) return null;
  return (
    <p>
      {color === 'w' ? 'White' : 'Black'} made {bad.length} weak {bad.length === 1 ? 'move' : 'moves'}:{' '}
      {count('rushed')} played quickly with plenty of time left, and {count('trouble')} in time trouble.
    </p>
  );
}

export function Player({ color, headers, review }) {
  const key = color === 'w' ? 'White' : 'Black';
  const elo = headers[`${key}Elo`];
  const accuracy = review?.accuracy[color];
  return (
    <div className="player">
      <i className={`chip ${key.toLowerCase()}`} />
      <strong>{headers[key] && headers[key] !== '?' ? headers[key] : key}</strong>
      {elo && <small>({elo})</small>}
      {accuracy != null && (
        <span className="stat" title="Accuracy">
          <span className="unseen">Accuracy</span> {accuracy.toFixed(1)}
        </span>
      )}
    </div>
  );
}

export function Line({ title, steps, active, onPick }) {
  const { simple } = useSettings();
  return (
    <div className="line">
      <small>{title} (select a move to see it)</small>
      {steps.map((s) => (
        <button key={s.fen} aria-pressed={active?.fen === s.fen} onClick={() => onPick(s)}>
          {simple ? s.label.replace(/\S+$/, moveInWords) : s.label}
        </button>
      ))}
    </div>
  );
}

// All moves in two columns or, as a strip, in one row that scrolls sideways.
export function MoveList({ marked, moves, items, ply, onPick, strip }) {
  const current = useRef(null);
  useEffect(() => {
    // Scroll only the list itself, never the page.
    const el = current.current;
    const box = el?.closest('.moves');
    if (!box) return;
    box.scrollTop = el.offsetTop - box.clientHeight / 2;
    box.scrollLeft = el.offsetLeft + el.offsetWidth / 2 - box.clientWidth / 2;
  }, [ply]);
  const rows = [];
  moves.forEach((m, i) => {
    if (m.color === 'w' || !rows.length) rows.push({ n: m.before.split(' ')[5], cells: m.color === 'b' ? [null] : [] });
    rows.at(-1).cells.push(i);
  });
  return (
    <ol className={strip ? 'moves strip' : 'moves'}>
      {rows.map((r) => (
        <li key={r.n}>
          <span>{r.n}.</span>
          {r.cells.map((i) =>
            i === null ? (
              <span key="gap">…</span>
            ) : (
              <button
                key={i}
                ref={i === ply - 1 ? current : null}
                aria-current={i === ply - 1 || undefined}
                onClick={() => onPick(i + 1)}
              >
                {items && (!marked || marked.includes(i)) && <Badge cls={items[i].cls} />} {moves[i].san}
              </button>
            ),
          )}
        </li>
      ))}
    </ol>
  );
}

// White's winning chances over the game. The move list carries the same data for screen readers.
export function Graph({ evals, items, ply, onPick }) {
  const last = evals.length - 1;
  const x = (i) => (i / last) * 100;
  const y = (i) => 6 + (100 - evals[i].score.win) * 0.94; // room for the dots at the top
  const line = evals.map((_, i) => `${x(i)},${y(i)}`).join(' ');
  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    onPick(Math.round(((e.clientX - box.left) / box.width) * last));
  };
  return (
    <div className="graph" onClick={pick} aria-hidden="true" title="White’s winning chances. Click to jump.">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon points={`0,100 ${line} 100,100`} />
        <line x1="0" x2="100" y1="53" y2="53" />
        <polyline points={line} />
        <line className="now" x1={x(ply)} x2={x(ply)} y1="0" y2="100" />
      </svg>
      {items.map((it, i) =>
        (isBad(it.cls) && it.cls !== 'inaccuracy') || it.cls === 'brilliant' || it.cls === 'great' || i === ply - 1 ? (
          <i key={i} style={{ left: `${x(i + 1)}%`, top: `${y(i + 1)}%`, background: COLORS[it.cls] }} />
        ) : null,
      )}
    </div>
  );
}

// Both players side by side: accuracy, then only the move ratings that occurred.
function Overview({ moves, review, headers }) {
  const count = (cls, color) => review.items.filter((it, i) => it.cls === cls && moves[i].color === color).length;
  const rows = Object.keys(CLASSES)
    .map((c) => ({ c, w: count(c, 'w'), b: count(c, 'b') }))
    .filter(({ w, b }) => w + b);
  return (
    <div className="overview">
      {['White', 'Black'].map((key) => {
        const color = key[0].toLowerCase();
        return (
          <div key={key} className="side">
            <span>{headers[key] && headers[key] !== '?' ? headers[key] : key}</span>
            <p>
              <strong>{review.accuracy[color]?.toFixed(1) ?? '–'}</strong> <small>accuracy</small>
            </p>
            <div className="share" aria-hidden="true">
              {rows.map((r) => r[color] > 0 && <i key={r.c} style={{ flex: r[color], background: COLORS[r.c] }} />)}
            </div>
          </div>
        );
      })}
      <ul className="counts" aria-label="Moves of each rating, White against Black">
        {rows.map(({ c, w, b }) => (
          <li key={c}>
            <Badge cls={c} />
            <span>{CLASSES[c].label}</span>
            <strong>
              {w} <small>vs</small> {b}
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
