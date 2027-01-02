import { BOTS } from '../chess/opponent.js';
import { useSettings } from '../lib/settings.js';
import { storage } from '../lib/storage.js';
import { savedPlayer } from '../lib/store.js';

// Placeholders: the shape of a page until the page itself is here, so nothing jumps when it comes. They use the
// page's own class names, which gives them its layout on every screen. A page that changes needs its ghost changed too.

// A grey block. Without a height it is made by its class.
export const Bone = ({ w, h, className = '' }) => <i className={`bone ${className}`} style={{ width: w, height: h }} />;
// Grey text of about `n` letters, in the size of the text around it. It wraps like the real one.
const Words = ({ n }) => <span className="bone words">{'letters '.repeat(Math.ceil(n / 8)).slice(0, n)}</span>;
const Bones = ({ n, ...rest }) => [...Array(n).keys()].map((i) => <Bone key={i} {...rest} />);
export const Squares = () => (
  <div className="square">
    {[...Array(64).keys()].map((n) => (
      <i key={n} />
    ))}
  </div>
);

// `page` is { name, id } as in App.jsx, or null for the review of a game. `label` is for screen readers.
export default function PageGhost({ page, label = 'Loading…' }) {
  return (
    <>
      <p className="unseen" role="status">
        {label}
      </p>
      {ghostOf(page)}
    </>
  );
}

function ghostOf(page) {
  if (!page) return <ReviewGhost />;
  const { name, id } = page;
  if (name === 'analysis') return <AnalysisGhost />;
  if (name === 'guide') return <GuideGhost />;
  if (name === 'recap') return <RecapPageGhost />;
  if (name === 'stats') return <StatsPageGhost />;
  if (name === 'play') return !id && storage.getItem('play') ? <BoardGhost /> : <BotsGhost from={id} />;
  if (name === 'openings') return id ? <LessonGhost /> : <OpeningsGhost />;
  if (id === 'rush' || id === 'squares') return <TimedGhost lead={id === 'rush' ? 172 : 132} />;
  return id === 'puzzles' ? <PuzzlesGhost /> : <BoardGhost back />; // in Train
}

const Button = ({ w = '7rem' }) => <Bone w={w} h="42px" />;
const BackGhost = ({ w = '5.1rem' }) => (
  <p className="back">
    <Bone w={w} h="36px" />
  </p>
);
const Controls = ({ n }) => (
  <div className="controls">
    <Bones n={n} h="42px" />
  </div>
);

// A page with a board and a card beside it. `head` goes above the title, `tabs` below it, and `more` under the card.
function BoardGhost({ back, backWidth, head, tabs, bar, controls = 0, card, more }) {
  return (
    <main className="review lesson ghosts" inert>
      <div className="lessonhead">
        {back && <BackGhost w={backWidth} />}
        {head}
        <h1>
          <Words n={back ? 18 : 8} />
        </h1>
        {tabs}
      </div>
      <section className="boardcol">
        <div className="boardrow">
          {bar && <Bone className="evalbar" />}
          <Squares />
        </div>
        {controls > 0 && <Controls n={controls} />}
      </section>
      <section className="panel">
        <div className="card">
          <h2>
            <Words n={22} />
          </h2>
          {card ?? (
            <>
              <p>
                <Words n={50} />
              </p>
              <Bone w="100%" h="42px" />
            </>
          )}
        </div>
        {more}
      </section>
    </main>
  );
}

const LessonGhost = () => (
  <BoardGhost
    back
    backWidth="8.4rem"
    head={<Button w="12rem" />}
    tabs={
      <div className="tabs">
        <Bones n={3} w="6rem" h="44px" />
      </div>
    }
    controls={5}
    card={
      <>
        <p>
          <Words n={130} />
        </p>
        <Button />
      </>
    }
    more={
      <div className="card">
        <Bone w="100%" h="5rem" />
      </div>
    }
  />
);

// The best move and its reasons, while the engine looks for them.
export const AnswerGhost = () => (
  <div className="ghosts answer" inert>
    <p>
      <Words n={36} />
    </p>
    <p>
      <Words n={90} />
    </p>
    <div className="line">
      <small>
        <Words n={46} />
      </small>
      <Bones n={6} w="4.2rem" h="36px" />
    </div>
    <div className="actions">
      <Button w="5rem" />
      <Button />
      <Button w="11rem" />
    </div>
  </div>
);
const AnalysisGhost = () => (
  <BoardGhost
    bar
    controls={4}
    card={<AnswerGhost />}
    more={
      <div className="card">
        <Bone w="100%" h="42px" />
        <Bone w="100%" h="42px" />
      </div>
    }
  />
);

// What a review starts with, while the engine works on the game.
export function SummaryGhost() {
  const { simple } = useSettings();
  return (
    <div className="ghosts answer" inert>
      <small>
        <Words n={18} />
      </small>
      <h2>
        <Words n={20} />
      </h2>
      {!simple && (
        <div className="overview">
          {['White', 'Black'].map((side) => (
            <div key={side} className="side">
              <span>
                <Words n={11} />
              </span>
              <p>
                <strong>
                  <Words n={4} />
                </strong>{' '}
                <small>
                  <Words n={8} />
                </small>
              </p>
              <small>
                <Words n={11} />{' '}
                <b className="stat">
                  <Words n={10} />
                </b>
              </small>
              <Bone className="share" w="100%" h="10px" />
            </div>
          ))}
          <ul className="counts">
            {[...Array(8).keys()].map((n) => (
              <li key={n}>
                <Bone className="badge" />
                <span>
                  <Words n={8} />
                </span>
                <strong>
                  <Words n={5} />
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul className="takeaways">
        <li>
          <strong>
            <Words n={16} />
          </strong>
          <p>
            <Words n={90} />
          </p>
        </li>
      </ul>
    </div>
  );
}
const ReviewGhost = () => (
  <main className="review game ghosts" inert>
    <section className="boardcol">
      <div className="back">
        <Bone w="7.2rem" h="36px" />
        <Bones n={2} className="player" h="1.7rem" />
      </div>
      <div className="boardrow">
        <Bone className="evalbar" />
        <Squares />
      </div>
      <Controls n={6} />
    </section>
    <section className="panel">
      <SummaryGhost />
    </section>
  </main>
);

// A list of cards, each with a small board.
const CardsGhost = ({ n, about, even }) => (
  <ul className={even ? 'lessons even' : 'lessons'}>
    {[...Array(n).keys()].map((i) => (
      <li key={i}>
        <a className="pictured">
          <span className={even ? 'art' : 'art whole'}>
            <Bone className="mini" />
          </span>
          <span className="foe">
            <strong>
              <Words n={14} />
            </strong>
            {about.map((letters) => (
              <span key={letters}>
                <Words n={letters} />
              </span>
            ))}
          </span>
          <span className="meta">
            <Words n={10} />
          </span>
        </a>
        {!even && (
          <details>
            <summary>
              <Words n={12} />
            </summary>
          </details>
        )}
      </li>
    ))}
  </ul>
);
const Start = ({ title, lead, children, back }) => (
  <div className="start">
    {back && <BackGhost />}
    <h1>
      <Words n={title} />
    </h1>
    <p className="lead">
      <Words n={lead} />
    </p>
    {children}
  </div>
);
const OpeningsGhost = () => (
  <main className="home openings ghosts" inert>
    <Start title={16} lead={158}>
      <div className="find">
        <Bone className="search" h="42px" />
        <Bones n={2} w="12.2rem" h="42px" />
      </div>
    </Start>
    <section>
      <h2>
        <Words n={16} />
      </h2>
      <CardsGhost n={9} about={[20, 40]} />
    </section>
  </main>
);
const PuzzlesGhost = () => (
  <main className="home openings ghosts" inert>
    <Start back title={7} lead={118} />
    <CardsGhost even n={10} about={[45]} />
  </main>
);
const BotsGhost = ({ from }) => (
  <main className="home ghosts" inert>
    <Start title={9} lead={74}>
      {from && (
        <div className="from">
          <Squares />
        </div>
      )}
      <div className="choose">
        <fieldset className="bots">
          {BOTS.map(({ rating }) => (
            <label key={rating}>
              <Bone className="tile" />
              <span>
                <strong>
                  <Words n={16} />
                </strong>
                <span>
                  <Words n={54} />
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <Button w="13rem" />
        <p>
          <Words n={70} />
        </p>
        <Button w="9rem" />
      </div>
    </Start>
  </main>
);
const TimedGhost = ({ lead }) => (
  <main className="home timed ghosts" inert>
    <Start back title={11} lead={lead}>
      <div className="actions">
        <Button w="5rem" />
      </div>
    </Start>
    <div className="art">
      <Bone className="mini" />
    </div>
  </main>
);
const GuideGhost = () => (
  <main className="home guide ghosts" inert>
    <header>
      <h1>
        <Words n={19} />
      </h1>
      <p>
        <Words n={200} />
      </p>
    </header>
    <Bone h="54px" className="picker" />
    <div className="topics">
      <Bone h="42px" />
      <div className="groups">
        {[3, 5, 5, 4, 4].map((n, i) => (
          <div key={i}>
            <h2>
              <Words n={10} />
            </h2>
            {[...Array(n).keys()].map((k) => (
              <a key={k}>
                <Words n={16 + ((k * 5) % 12)} />
              </a>
            ))}
          </div>
        ))}
      </div>
    </div>
    <article>
      <h2>
        <Words n={17} />
      </h2>
      {[150, 210, 180, 320, 260, 190].map((n) => (
        <p key={n}>
          <Words n={n} />
        </p>
      ))}
    </article>
  </main>
);
// How far the games of a player are read: `progress` goes from 0 to 1.
const Reading = ({ progress, children }) => (
  <label className="reading">
    <span>{children}</span>
    <progress value={progress} max="1" />
  </label>
);
// A year of a player, while its games are read.
export const RecapGhost = ({ progress }) => (
  <div className="ghosts">
    <Reading progress={progress}>Reading the games of the year…</Reading>
    <div className="slides" inert>
      {[...Array(8).keys()].map((i) => (
        <Bone key={i} className="slidebox" />
      ))}
    </div>
  </div>
);
function RecapPageGhost() {
  const { user } = savedPlayer();
  return (
    <main className="home listed ghosts" inert>
      {user ? (
        <div className="start">
          <div className="who">
            <Bone className="avatar" />
            <h1>
              <Words n={user.length + 17} />
            </h1>
          </div>
        </div>
      ) : (
        <Start title={19} lead={80}>
          <Button w="12rem" />
        </Start>
      )}
      {user && (
        <section className="recaps">
          <div className="actions">
            <Button w="4rem" />
            <Button w="10.6rem" />
          </div>
          <RecapGhost />
        </section>
      )}
    </main>
  );
}
// The stats of a player, while the games are read.
export const StatsGhost = ({ progress }) => (
  <div className="statsview ghosts">
    <Reading progress={progress}>Reading your games…</Reading>
    <section inert>
      <h2 className="headline">
        <Words n={28} />
      </h2>
      <p className="lead">
        <Words n={70} />
      </p>
      <Bone className="big" />
    </section>
    <section inert>
      <h2>
        <Words n={24} />
      </h2>
      <p className="lead">
        <Words n={45} />
      </p>
      <Bone className="big" />
    </section>
  </div>
);
const StatsPageGhost = () =>
  savedPlayer().user ? (
    <main className="home listed statspage ghosts" inert>
      <div className="statshead">
        <h1>
          <Words n={10} />
        </h1>
        <Bone w="14.5rem" h="46px" />
        <div className="actions">
          <Bones n={3} w="9rem" h="42px" />
        </div>
      </div>
      <StatsGhost />
    </main>
  ) : (
    <main className="home listed statspage ghosts" inert>
      <Start title={10} lead={88}>
        <Button w="12rem" />
      </Start>
    </main>
  );
export const PatternsGhost = () => (
  <div className="patterns ghosts">
    <p className="unseen" role="status">
      Loading…
    </p>
    <div className="actions" inert>
      <Bones n={3} w="10rem" h="42px" />
      <Button w="10rem" />
    </div>
    <p className="lead" inert>
      <Words n={190} />
    </p>
  </div>
);
