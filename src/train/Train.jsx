import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Back, { LessonHead, Loading } from '../components/Back.jsx';
import { legalMove } from '../chess/analysis.js';
import { ATTACKS, BASICS, ENDGAMES, HABITS, MOVES } from '../content/basics.js';
import Board from '../components/Board.jsx';
import { BotsArt, Cards, Mini, RushArt, SquaresArt } from '../components/Cards.jsx';
import Endgame from './Endgame.jsx';
import Plan, { Done, PlanNext } from './Plan.jsx';
import Progress from './Progress.jsx';
import Puzzle from './Puzzle.jsx';
import { TOPICS } from '../lib/puzzles.js';
import Retry, { judge } from '../review/Retry.jsx';
import { saveSettings, useSettings } from '../lib/settings.js';
import { playMove } from '../lib/sound.js';
import { answerCard, cardStats, dueCards, finish, finished, openPosition } from '../lib/train.js';
import { useTitle } from '../lib/title.js';
import { plural } from '../lib/words.js';

const Puzzles = lazy(() => import('./Puzzles.jsx')); // brings its positions along
const Timed = lazy(() => import('./Timed.jsx')); // and so does this

const DAILY = 5;
// The lessons with pictures and puzzles, in the order they lead on to each other.
const COURSES = [MOVES, BASICS, HABITS, ATTACKS];

export default function Train({ id }) {
  const basic = COURSES.flat().find((b) => b.id === id);
  const endgame = ENDGAMES.find((e) => e.id === id);
  if (id === 'practice') return <Practice />;
  if (id === 'done') return <Done />;
  if (id === 'rush' || id === 'squares')
    return (
      <Suspense fallback={<Loading />}>
        <Timed key={id} id={id} />
      </Suspense>
    );
  if (id === 'safe' || /^puzzles(-|$)/.test(id))
    return (
      <Suspense fallback={<Loading />}>
        <Puzzles topic={id.replace(/^puzzles-?/, '')} />
      </Suspense>
    );
  if (basic) return <Basic key={id} lesson={basic} />;
  if (endgame) return <Endgame key={id} game={endgame} />;
  return <Index />;
}

// The pictures on the cards: a back-rank checkmate, and a queen about to step where a knight can take it.
const MATE = { fen: '6k1/5ppp/8/3R4/8/8/8/6K1', from: 'c8', to: 'h5', hot: 'd5', arrows: ['d5d8'] };
const TAKEN = { fen: '8/5pk1/5n2/4p3/2Q5/8/8/8', from: 'b7', to: 'g4', hot: 'e4', arrows: ['c4e4'] };

function Index() {
  useTitle('Train');
  const settings = useSettings();
  const due = dueCards().length;
  const stats = cardStats();
  const done = finished();
  const list = (items) => (
    <ul className="lessons">
      {items.map((x) => (
        <li key={x.id}>
          <a href={`#/train/${x.id}`}>
            <span className="foe">
              <strong>{x.name}</strong>
              <span>{x.about}</span>
            </span>
            <span className="meta">{done[x.id] && <b>Done</b>}</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <main className="home openings">
      <div className="start">
        <h1>Train</h1>
        <p className="lead">
          Practise your own mistakes, learn the ideas behind them, and finish the games you are winning.
        </p>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.simple}
            onChange={(e) => saveSettings({ ...settings, simple: e.target.checked })}
          />{' '}
          <span>
            <strong>Beginner mode</strong> Moves in words, no engine numbers, and only the three moments that matter
            most in each game.
          </span>
        </label>
      </div>
      <section>
        <h2>Today’s plan</h2>
        <Plan />
      </section>
      <section>
        <h2>Practise and play</h2>
        <Cards
          items={[
            [
              '#/train/puzzles',
              <Mini {...MATE} />,
              'Puzzles',
              'Thousands of positions from real games, by topic or mixed.',
            ],
            [
              '#/train/safe',
              <Mini {...TAKEN} />,
              'Is this move safe?',
              'Spot the move that loses a piece, before you play it.',
            ],
            ['#/train/rush', <RushArt />, 'Puzzle rush', 'As many puzzles as you can in three minutes.'],
            ['#/train/squares', <SquaresArt />, 'Find the square', 'Learn names like e4 and f7, one minute at a time.'],
            [
              '#/play',
              <BotsArt />,
              'Play bots',
              'Eight bots, rated from 400 to full strength. Review the game afterwards.',
            ],
          ]}
        />
      </section>
      <section>
        <h2>From your own games</h2>
        <div className="card">
          {due > 0 ? (
            <>
              <p>
                <strong>{plural(due, 'position')} ready.</strong> Find the move you missed in the game.
              </p>
              <a className="button primary" href="#/train/practice">
                Practise {Math.min(DAILY, due)} now
              </a>
            </>
          ) : stats.total ? (
            <>
              <p>
                <strong>Nothing left for today.</strong>{' '}
                {stats.next === null
                  ? 'You have learned every position. Review more games to add new ones.'
                  : `The next one comes back ${stats.next === 1 ? 'tomorrow' : `in ${stats.next} days`}. Reviewing more games adds new ones.`}
              </p>
              <a className="button" href="#/">
                Review a game
              </a>
            </>
          ) : (
            <>
              <p>Review one of your games, and the positions where you went wrong will wait for you here.</p>
              <a className="button primary" href="#/">
                Pick a game
              </a>
            </>
          )}
          {stats.total > 0 && (
            <p className="odds">
              {plural(stats.total, 'position')} saved, {stats.learned} learned. Solve one six times in a row and it
              counts as learned.
            </p>
          )}
        </div>
      </section>
      <section>
        <h2>Lessons</h2>
        {[
          ['How the pieces move', 'The rules, one piece at a time.', MOVES],
          ['The basics', 'The ideas behind most mistakes.', BASICS],
          ['Beginner mistakes to avoid', 'Habits that lose games early, and what to do instead.', HABITS],
          [
            'Attacks to aim for and watch out for',
            'Famous ones like the Fried Liver: how to play them, and how to stop them.',
            ATTACKS,
          ],
          ['Endgames against the engine', 'Finish the games you are winning.', ENDGAMES],
        ].map(([name, about, items]) => {
          const n = items.filter((x) => done[x.id]).length;
          // Open while under way. A new player in beginner mode starts with the rules.
          const open = (n > 0 && n < items.length) || (items === MOVES && settings.simple && !n);
          return (
            <details key={name} className="course" open={open}>
              <summary>
                <strong>{name}</strong>{' '}
                <small>{n === items.length ? 'All done' : `${n} of ${items.length} done`}</small>
                <span>{about}</span>
              </summary>
              {list(items)}
              {items === ATTACKS && (
                <p className="odds">
                  See also <a href="#/train/h-scholar">Scholar’s Mate</a> and{' '}
                  <a href="#/train/back-rank">back-rank checkmate</a>. Every <a href="#/openings">opening lesson</a> has
                  traps to use and to avoid too.
                </p>
              )}
              {items === HABITS && (
                <p className="odds">
                  More mistakes to avoid: <a href="#/train/hanging">leaving pieces free to take</a>,{' '}
                  <a href="#/train/safe">missing what your opponent can take</a>, <a href="#/train/trade">bad trades</a>{' '}
                  and <a href="#/train/m-check">stalemate when you are winning</a>.
                </p>
              )}
            </details>
          );
        })}
      </section>
      <section>
        <h2>Your progress</h2>
        <Progress />
      </section>
    </main>
  );
}

// ---------- Practice from the player's own games ----------

function Practice() {
  useTitle('Practice');
  const [cards, setCards] = useState(() => dueCards().slice(0, DAILY));
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const card = cards[at];
  const next = (solved) => {
    answerCard(card.id, solved);
    if (solved) setRight(right + 1);
  };
  if (!card) {
    const more = dueCards().length;
    const again = `Practise ${Math.min(DAILY, more)} more`;
    return (
      <main className="home">
        <div className="start">
          <p className="back">
            <Back />
          </p>
          <h1>{cards.length ? 'Done for now' : 'Nothing to practise today'}</h1>
          <p>
            {cards.length
              ? `You solved ${right} of ${cards.length} at the first try. The ones you missed come back tomorrow.`
              : 'Review a game to add new positions.'}
          </p>
          <PlanNext
            kind="mistakes"
            more={again}
            next={
              more > 0
                ? {
                    label: again,
                    onClick: () => {
                      setCards(dueCards().slice(0, DAILY));
                      setAt(0);
                      setRight(0);
                    },
                  }
                : undefined
            }
          >
            <a className="button" href="#/">
              Review a game
            </a>
          </PlanNext>
        </div>
      </main>
    );
  }
  return (
    <main className="review lesson">
      <LessonHead>
        Your own mistakes{' '}
        <small>
          {at + 1} of {cards.length}
        </small>
      </LessonHead>
      <Card key={card.id} card={card} onAnswer={next} onNext={() => setAt(at + 1)} isLast={at + 1 === cards.length} />
    </main>
  );
}

function Card({ card, onAnswer, onNext, isLast }) {
  const [state, setState] = useState({ status: 'ask' });
  const [hint, setHint] = useState(null); // the square of the piece to move
  const answered = useRef(false);
  // Only the first answer counts.
  const settle = (solved) => {
    if (!answered.current) {
      answered.current = true;
      onAnswer(solved);
    }
  };
  const { move, before, best } = card;
  function attempt(uci) {
    const m = legalMove(move.before, uci);
    if (!m) return false;
    playMove(m.san);
    const pending = { status: 'checking', san: m.san, fen: m.after };
    setState(pending);
    const show = (r) => setState((s) => (s === pending ? r : s));
    judge(move, before, uci).then(
      (r) => {
        const good = r.status === 'best' || r.status === 'good';
        settle(good);
        show({ ...r, flash: { to: uci.slice(2, 4), good } });
      },
      (e) => show({ status: 'error', message: e.message }),
    );
    return true;
  }
  const shown = state.status === 'shown';
  const over = shown || state.status === 'best' || state.status === 'good';
  return (
    <>
      <section className="boardcol">
        <Board
          id="practice"
          fen={state.fen ?? move.before}
          orientation={move.color === 'w' ? 'white' : 'black'}
          playable={state.status === 'ask' ? move.before : null}
          onMove={attempt}
          flash={state.flash}
          mark={state.status === 'ask' ? hint : null}
          arrows={shown ? [before.lines[0].pv[0]] : []}
        />
      </section>
      <section className="panel">
        <Retry
          move={move}
          retry={state}
          best={best}
          onTry={attempt}
          onReset={() => setState({ status: 'ask' })}
          onHint={(square) => {
            settle(false);
            setHint(square);
          }}
          onShow={
            over
              ? undefined
              : () => {
                  settle(false);
                  setState({ status: 'shown' });
                }
          }
        />
        {over && (
          <PlanNext
            kind="mistakes"
            next={{ label: isLast ? 'See the result' : 'Next position', onClick: onNext }}
            more={isLast ? 'See the result' : 'More of my mistakes'}
          >
            <a className="button" href={card.route}>
              See it in the game
            </a>
            {card.idea && (
              <a className="button" href={`#/train/${card.idea}`}>
                Learn the idea: {BASICS.find((b) => b.id === card.idea).name.toLowerCase()}
              </a>
            )}
          </PlanNext>
        )}
      </section>
    </>
  );
}

// ---------- The basics: a few pictures, then puzzles ----------

function Basic({ lesson }) {
  useTitle(lesson.name);
  const [at, setAt] = useState(0);
  const { steps, puzzles } = lesson;
  const total = steps.length + puzzles.length;
  const step = steps[at];
  const puzzle = puzzles[at - steps.length];
  const all = COURSES.flat();
  const following = all[all.indexOf(lesson) + 1];
  useEffect(() => {
    if (at === total) finish(lesson.id);
  }, [at]);
  const fen = useMemo(() => step && openPosition(step.fen).fen(), [step]);
  return (
    <main className="review lesson">
      <LessonHead>{lesson.name}</LessonHead>
      {puzzle ? (
        <Puzzle key={at} puzzle={puzzle} title={`Puzzle ${at - steps.length + 1} of ${puzzles.length}`}>
          <div className="actions">
            <button className="primary" onClick={() => setAt(at + 1)}>
              {at + 1 < total ? 'Next puzzle' : 'Finish'}
            </button>
          </div>
        </Puzzle>
      ) : (
        <>
          <section className="boardcol">
            <Board id="basic" fen={fen ?? openPosition(steps[0].fen).fen()} arrows={step?.arrows} />
          </section>
          <section className="panel">
            <div className="card coach" aria-live="polite">
              {step ? (
                <>
                  <h2>
                    The idea{' '}
                    <small>
                      {at + 1} of {steps.length}
                    </small>
                  </h2>
                  <p>{step.text}</p>
                  <div className="actions">
                    <button className="primary" onClick={() => setAt(at + 1)}>
                      {at + 1 < steps.length ? 'Next' : 'Try it yourself'}
                    </button>
                    {at > 0 && <button onClick={() => setAt(at - 1)}>Back</button>}
                  </div>
                </>
              ) : (
                <>
                  <h2>Lesson finished</h2>
                  <p>
                    {MOVES.includes(lesson)
                      ? 'One more thing you know about the game.'
                      : HABITS.includes(lesson)
                        ? 'Think of it in your next game.'
                        : ATTACKS.includes(lesson)
                          ? 'Look for the chance in your next game, and check that your opponent does not have it.'
                          : `Now look for ${lesson.name.toLowerCase()} in your own games.`}
                  </p>
                  <div className="actions">
                    {following && (
                      <a className="button primary" href={`#/train/${following.id}`}>
                        Next: {following.name}
                      </a>
                    )}
                    {TOPICS[lesson.id] && (
                      <a className="button" href={`#/train/puzzles-${lesson.id}`}>
                        More puzzles like these
                      </a>
                    )}
                    <button onClick={() => setAt(0)}>Start again</button>
                  </div>
                </>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
