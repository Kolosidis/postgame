// What the review page shows around the board. Review.jsx decides which parts, and when.
import { useEffect, useRef, useState } from 'react';
import { CLASSES, gameRating, isBad, THEMES } from './analysis.js';
import { ATTACKS, BASICS, HABITS } from './basics.js';
import { Badge, COLORS } from './ratings.jsx';
import { saveSettings, useSettings } from './settings.js';
import Text from './Text.jsx';
import { capital, moveInWords } from './words.js';

// The start of a review: both players' ratings and what the game can teach.
export function Ready({
  moves,
  review,
  headers,
  clocks,
  side,
  practice,
  learned,
  lesson,
  attack,
  saved,
  onSave,
  onPractise,
  go,
}) {
  const settings = useSettings();
  const { simple } = settings;
  const say = (san) => (simple ? moveInWords(san) : san);
  return (
    <>
      <h2>Your review is ready</h2>
      <div className="actions">
        <button className="primary" onClick={() => go(1)}>
          Start review
        </button>
        {practice.length > 0 && (
          <button onClick={onPractise}>
            Practise {side === 'white' ? 'White' : 'Black'}’s mistakes ({practice.length})
          </button>
        )}
      </div>
      {!simple && <Overview moves={moves} review={review} headers={headers} />}
      <Takeaways list={learned} moves={moves} side={side} say={say} onPick={(i) => go(i + 1)} />
      <details>
        <summary>{simple ? 'Accuracy and move ratings' : 'What do these ratings mean?'}</summary>
        {simple && <Overview moves={moves} review={review} headers={headers} />}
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
        {rated(headers) && (
          <p>
            <strong>Game rating</strong> estimates how strong the play was in this one game. It starts from the player’s
            rating, and goes up or down when the accuracy was better or worse than usual for it. It needs at least ten
            moves.
          </p>
        )}
        {!simple && (
          <p>
            New to chess?{' '}
            <button onClick={() => saveSettings({ ...settings, simple: true })}>Turn on beginner mode</button>
          </p>
        )}
      </details>
      {clocks && !simple && <Pace moves={moves} items={review.items} clocks={clocks} color={side[0]} />}
      {attack && <Attack attack={attack} move={moves[attack.i]} say={say} />}
      {lesson && <Learn lesson={lesson} />}
      {onSave && (
        <button disabled={saved} onClick={onSave}>
          {saved ? 'Saved in Train' : 'Save these mistakes for daily practice'}
        </button>
      )}
    </>
  );
}

// One move of the game: how good it was, why, and what was better.
export function MoveNotes({ move, item, notes, score, clock, lesson, attack, preview, onPreview }) {
  const { simple } = useSettings();
  const say = (san) => (simple ? moveInWords(san) : san);
  return (
    <>
      <h2>
        <Badge cls={item.cls} /> {simple ? capital(say(move.san)) : move.san} {CLASSES[item.cls].phrase}
        {!simple && <span className="score">{score.text}</span>}
      </h2>
      {!simple && isBad(item.cls) && (
        <p className="odds">
          {move.color === 'w' ? 'White' : 'Black'}’s winning chances: {Math.round(item.winBefore)}% →{' '}
          {Math.round(item.winAfter)}%
        </p>
      )}
      {clock && <Clock clock={clock} bad={isBad(item.cls)} />}
      {isBad(item.cls) && <h3>Why it’s a problem</h3>}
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
          title={isBad(item.cls) ? 'How it can go wrong' : 'What could come next'}
          steps={notes.continuation}
          active={preview}
          onPick={onPreview}
        />
      )}
      {notes.best && item.cls !== 'book' && (
        <>
          <h3>
            {isBad(item.cls)
              ? `Better was ${say(notes.best.san)}`
              : `The engine’s first choice was ${say(notes.best.san)}`}
          </h3>
          {notes.best.reasons.map((t) => (
            <Text key={t}>{t}</Text>
          ))}
          <Line
            title={`How ${say(notes.best.san)} could continue`}
            steps={notes.best.steps}
            active={preview}
            onPick={onPreview}
          />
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
            <div className="line">
              {at.map((i) => (
                <button key={i} onClick={() => onPick(i)}>
                  Move {moves[i].before.split(' ')[5]}: {say(moves[i].san)}
                </button>
              ))}
            </div>
            {lesson && (
              <a className="button" href={`#/train/${lesson}`}>
                Short lesson: {BASICS.find((b) => b.id === lesson).name.toLowerCase()}
              </a>
            )}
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
  async function send() {
    const url = location.href.split('#')[0] + link;
    try {
      // Phones get their own share sheet; elsewhere the link is copied.
      if (navigator.share && matchMedia('(pointer: coarse)').matches)
        await navigator.share({ title: 'Chess game review', url });
      else {
        await navigator.clipboard.writeText(url);
        setSaid('Link copied. It opens at this move.');
      }
    } catch (e) {
      if (e.name !== 'AbortError') setSaid(`Copy this link: ${url}`);
    }
  }
  useEffect(() => setSaid(''), [link]);
  return (
    <>
      <button onClick={send}>Share this position</button>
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

export function Player({ color, headers, review, rating }) {
  const key = color === 'w' ? 'White' : 'Black';
  const elo = headers[`${key}Elo`];
  const accuracy = review?.accuracy[color];
  return (
    <div className="player">
      <i className={`chip ${key.toLowerCase()}`} />
      <strong>{headers[key] && headers[key] !== '?' ? headers[key] : key}</strong>
      {elo && <small>({elo})</small>}
      {accuracy != null && (
        <span className="playerstats">
          <span className="stat">
            <small>Accuracy</small> {accuracy.toFixed(1)}
          </span>
          {rating != null && (
            <span className="stat gold">
              <small>Game rating</small> {rating}
            </span>
          )}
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

export function MoveList({ marked, moves, items, ply, onPick }) {
  const current = useRef(null);
  useEffect(() => {
    // Scroll only the list itself, never the page.
    const el = current.current;
    const box = el?.closest('.moves');
    if (box) box.scrollTop = el.offsetTop - box.clientHeight / 2;
  }, [ply]);
  const rows = [];
  moves.forEach((m, i) => {
    if (m.color === 'w' || !rows.length) rows.push({ n: m.before.split(' ')[5], cells: m.color === 'b' ? [null] : [] });
    rows.at(-1).cells.push(i);
  });
  return (
    <ol className="moves">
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
  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    onPick(Math.round(((e.clientX - box.left) / box.width) * last));
  };
  return (
    <div className="graph" onClick={pick} aria-hidden="true" title="White’s winning chances. Click to jump.">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon points={`0,100 ${evals.map((e, i) => `${x(i)},${100 - e.score.win}`).join(' ')} 100,100`} />
        <line x1="0" x2="100" y1="50" y2="50" />
        <line className="now" x1={x(ply)} x2={x(ply)} y1="0" y2="100" />
      </svg>
      {items.map((it, i) =>
        (isBad(it.cls) && it.cls !== 'inaccuracy') || it.cls === 'brilliant' || it.cls === 'great' ? (
          <i
            key={i}
            style={{ left: `${x(i + 1)}%`, top: `${100 - evals[i + 1].score.win}%`, background: COLORS[it.cls] }}
          />
        ) : null,
      )}
    </div>
  );
}

// What each player's moves were worth in this game. Only when both have a rating: accuracy alone says too little
// (on 2,220 real results it missed by about 390 points), and "You" against a bot have none.
const rated = (headers) => +headers.WhiteElo > 0 && +headers.BlackElo > 0;
export function ratingsOf(headers, moves, review) {
  if (!rated(headers)) return {};
  const of = (color, elo) => gameRating(review.accuracy[color], +elo, moves.filter((m) => m.color === color).length);
  return { w: of('w', headers.WhiteElo), b: of('b', headers.BlackElo) };
}

const Stat = ({ tone = '', children }) => (
  <td>{children == null ? '–' : <span className={`stat ${tone}`}>{children}</span>}</td>
);

// Both players side by side: accuracy, then only the move ratings that occurred.
function Overview({ moves, review, headers }) {
  const count = (cls, color) => review.items.filter((it, i) => it.cls === cls && moves[i].color === color).length;
  const rows = Object.keys(CLASSES)
    .map((c) => [c, count(c, 'w'), count(c, 'b')])
    .filter(([, w, b]) => w + b);
  const name = (key) => (headers[key] && headers[key] !== '?' ? headers[key] : key);
  const { w, b } = ratingsOf(headers, moves, review);
  return (
    <table className="summary">
      <thead>
        <tr>
          <td />
          <th scope="col">{name('White')}</th>
          <th scope="col">{name('Black')}</th>
        </tr>
      </thead>
      <tbody>
        <tr className="big">
          <th scope="row">Accuracy</th>
          <Stat>{review.accuracy.w?.toFixed(1)}</Stat>
          <Stat>{review.accuracy.b?.toFixed(1)}</Stat>
        </tr>
        {(w ?? b) && (
          <tr className="big">
            <th scope="row">Game rating</th>
            <Stat tone="gold">{w}</Stat>
            <Stat tone="gold">{b}</Stat>
          </tr>
        )}
        {rows.map(([c, w, b]) => (
          <tr key={c} style={{ '--tone': COLORS[c] }}>
            <th scope="row">
              <Badge cls={c} /> {CLASSES[c].label}
            </th>
            <td>{w}</td>
            <td>{b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
