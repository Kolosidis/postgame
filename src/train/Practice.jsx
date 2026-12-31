import { useRef, useState } from 'react';
import { legalMove } from '../chess/analysis.js';
import { isSolved, judge } from '../chess/judge.js';
import Back, { LessonHead } from '../components/Back.jsx';
import Board from '../components/Board.jsx';
import Retry from '../components/Retry.jsx';
import { BASICS } from '../content/basics.js';
import { playMove } from '../lib/sound.js';
import { useTitle } from '../lib/title.js';
import { answerCard, dueCards } from '../lib/train.js';
import { PlanNext } from './Plan.jsx';

export const DAILY = 5; // positions in one round

// Practice from the player's own games.
export default function Practice() {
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
        const good = isSolved(r);
        settle(good);
        show({ ...r, flash: { to: uci.slice(2, 4), good } });
      },
      (e) => show({ status: 'error', message: e.message }),
    );
    return true;
  }
  const shown = state.status === 'shown';
  const over = shown || isSolved(state);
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
