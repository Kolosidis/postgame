import {
  BookOpen,
  CalendarDays,
  CalendarHeart,
  ChevronsUp,
  Clock,
  CloudRain,
  Clover,
  Crosshair,
  Crown,
  Flag,
  Flame,
  Gift,
  GraduationCap,
  Handshake,
  History,
  Hourglass,
  MapPin,
  Maximize2,
  Medal,
  Moon,
  Mountain,
  MoveDiagonal,
  Repeat,
  Search,
  Shuffle,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Swords,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  User,
  Zap,
} from 'lucide-react';
import { NAME } from '../chess/analysis.js';
import { START } from '../chess/position.js';
import { Mini } from '../components/Cards.jsx';
import { usePieces } from '../components/pieces.jsx';
import { noon } from '../lib/periods.js';
import { capital, plural } from '../lib/words.js';
import { LEGENDS } from './legends.js';
import { legendOf, photoOf } from './portraits.js';
import SharePicture from './SharePicture.jsx';

// What two players share, as [icon, more of it than usual, less of it].
const HABITS = {
  kingPawn: [ChevronsUp, 'Starts with e4', 'Avoids e4'],
  gives: [Gift, 'Wins after giving up material', 'Wins without giving up material'],
  checks: [Crosshair, 'Gives many checks', 'Gives few checks'],
  captures: [Swords, 'Captures a lot', 'Keeps pieces on the board'],
  length: [Hourglass, 'Plays long games', 'Finishes quickly'],
  queensOff: [Handshake, 'Trades queens early', 'Keeps the queens on'],
  opposite: [Shuffle, 'Castles on the other side', 'Castles on the same side'],
  pawns: [ChevronsUp, 'Moves many pawns', 'Moves pieces more than pawns'],
  queen: [Crown, 'Moves the queen a lot', 'Keeps the queen calm'],
  knights: [Shuffle, 'Likes knights', 'Likes bishops'],
  longBishop: [MoveDiagonal, 'Bishop on the long diagonal', 'Bishops in the centre'],
  castlesEarly: [Maximize2, 'Castles early', 'Castles late'],
};
const WHOLE = { from: 'a8', to: 'h1' };
// What to work on: [its name, why, its picture, where to practise it, the button].
const FOCUS = {
  clock: ({ games }) => [
    'Your clock',
    `You ran out of time in ${plural(games, 'game')}.`,
    <Clock className="huge" />,
    '#/train/rush',
    'Practise thinking fast',
  ],
  early: ({ games }) => [
    'The first 20 moves',
    `You lost ${plural(games, 'game')} by then.`,
    <Mini {...WHOLE} fen={START} />,
    '#/openings',
    'Learn an opening',
  ],
  late: ({ games }) => [
    'Endgames',
    `You lost ${plural(games, 'game')} after move 45.`,
    <Mini {...WHOLE} fen="8/8/4k3/R7/4P3/4K3/8/r7" hot="a5" />,
    '#/train/end-rook',
    'Train endgames',
  ],
  opening: ({ games, name, side, score }) => [
    name,
    `You scored ${percent(score)} in ${plural(games, 'game')} as ${capital(side)}.`,
    <Mini {...WHOLE} fen={START} flip={side === 'black'} />,
    '#/openings',
    'Look at the openings',
  ],
  tactics: () => [
    'Tactics',
    'One good trick decides most games.',
    <Mini {...WHOLE} fen="3R2k1/5ppp/8/8/8/8/5PPP/6K1" hot="d8" />,
    '#/train/puzzles',
    'Solve puzzles',
  ],
};

const number = (n) => n.toLocaleString('en');
const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n);
const percent = (share) => `${Math.round(share * 100)}%`;
const points = (n) => `${Math.floor(n) || (n % 1 ? '' : 0)}${n % 1 ? '½' : ''}`;
const oclock = (hour) => `${String(hour).padStart(2, '0')}:00`;

// The screens of a recap, in order: { id, colour, icon, kicker, title, line, art }. `title` is a number or some words.
export function slidesOf(recap) {
  const {
    user,
    year,
    total,
    won,
    drawn,
    lost,
    square,
    taken,
    rival,
    rating,
    upset,
    streak,
    slump,
    hours,
    mates,
    legend,
  } = recap;
  const over = year < new Date().getFullYear();
  const change = changeOf(rating);
  const [focus, why, picture, to, train] = FOCUS[recap.focus.kind](recap.focus);
  return [
    {
      id: 'cover',
      colour: 'green',
      icon: Sparkles,
      kicker: `${user}, this ${over ? 'was' : 'is'}`,
      title: `your ${year}${over ? '' : ' so far'}`,
      art: (
        <>
          <Mini {...WHOLE} {...(recap.openings[0]?.board ?? { fen: START })} />
          <div className="five">
            {[...'KQRBN'].map((p) => (
              <Piece key={p} name={p} />
            ))}
          </div>
        </>
      ),
    },
    {
      id: 'games',
      colour: 'yellow',
      icon: Swords,
      kicker: 'You sat down to play',
      title: total,
      line: `${total === 1 ? 'game' : 'games'}. That is ${number(recap.moves)} moves.`,
      art: (
        <>
          <Bars
            rows={[
              [
                <>
                  <Trophy /> Won
                </>,
                won,
                'good',
              ],
              [
                <>
                  <Handshake /> Drawn
                </>,
                drawn,
              ],
              [
                <>
                  <Flag /> Lost
                </>,
                lost,
                'bad',
              ],
            ]}
          />
          {recap.busiest.games > 1 && (
            <Facts>
              <Fact icon={CalendarDays} name={dayIn(recap.busiest.day)}>
                {plural(recap.busiest.games, 'game')}, your busiest day
              </Fact>
            </Facts>
          )}
        </>
      ),
    },
    square && {
      id: 'square',
      colour: 'cream',
      icon: MapPin,
      kicker: 'Your favourite square',
      title: square.name,
      line: `Your pieces landed there ${plural(square.visits, 'time')}, most often a ${nameOf(square.piece)}.`,
      art: (
        <>
          <Heat {...square} />
          <p className="note">The darker a square, the more often you moved there.</p>
        </>
      ),
    },
    rival && {
      id: 'rival',
      colour: 'blue',
      icon: Repeat,
      kicker: 'You just can’t quit',
      title: rival.name,
      line: `${rival.games} games together${rival.points > rival.theirs ? ', and you lead' : rival.points < rival.theirs ? ', and you are behind' : ', and it is a tie'}.`,
      art: (
        <>
          <div className="duel">
            <p>
              <Piece name="K" />
              <b>{points(rival.points)}</b>
              You
            </p>
            <p>
              <Piece name="K" black />
              <b>{points(rival.theirs)}</b>
              <span>{rival.name}</span>
            </p>
          </div>
          <Facts>
            <Fact icon={CalendarHeart} name={dayIn(rival.first, 'short')}>
              your first game
            </Fact>
            <Fact icon={History} name={dayIn(rival.last, 'short')}>
              your last one
            </Fact>
          </Facts>
        </>
      ),
    },
    rating && {
      id: 'rating',
      colour: 'mint',
      icon: change < 0 ? TrendingDown : TrendingUp,
      // Without games before this year there is nothing to compare with.
      kicker:
        change === null
          ? `Your best in ${rating.speed}`
          : `In ${rating.speed}, you ${change > 0 ? 'climbed' : change < 0 ? 'slipped' : 'held your ground'}`,
      title: change === null ? rating.peak : signed(change),
      line: change === null ? `You finished on ${rating.to}.` : `from ${rating.from} to ${rating.to}.`,
      art: (
        <>
          <Line values={[...(rating.from === null ? [] : [rating.from]), ...rating.line]} />
          <Facts>
            <Fact icon={Mountain} name={rating.peak}>
              your peak, {dayIn(rating.day, 'short')}
            </Fact>
          </Facts>
        </>
      ),
    },
    recap.openings.length > 0 && {
      id: 'openings',
      colour: 'peach',
      icon: BookOpen,
      kicker: 'You always come back to',
      title: recap.openings.length === 2 ? 'these two' : 'this one',
      art: (
        <div className="favourites">
          {recap.openings.map((o) => (
            <div key={o.side}>
              <span className="flat">
                <Mini {...WHOLE} {...o.board} />
              </span>
              <p>
                <b>{o.name}</b>
                As {capital(o.side)}, {plural(o.games, 'game')}, {percent(o.score)} score
              </p>
            </div>
          ))}
        </div>
      ),
    },
    upset && {
      id: 'upset',
      colour: 'green',
      icon: Zap,
      kicker: 'Nobody saw it coming',
      title: upset.gap,
      line: `points above you, and you beat ${upset.name}.`,
      art: (
        <>
          <Mini {...WHOLE} {...upset.board} />
          <Facts>
            <Fact icon={User} name={upset.me}>
              you
            </Fact>
            <Fact icon={Crown} name={upset.foe}>
              your opponent
            </Fact>
          </Facts>
        </>
      ),
    },
    taken && {
      id: 'taken',
      colour: 'blue',
      icon: Swords,
      kicker: 'You captured',
      title: taken.total,
      line: `${taken.total === 1 ? 'piece' : 'pieces'}. Your opponents took ${number(taken.lost)} of yours.`,
      art: (
        <Bars
          rows={taken.pieces.map(([piece, n]) => [
            <>
              <Piece name={piece} black /> {capital(nameOf(piece))}s
            </>,
            n,
          ])}
        />
      ),
    },
    streak && {
      id: 'streak',
      colour: 'yellow',
      icon: Flame,
      kicker: `On fire in ${monthOf(streak.day)}`,
      title: streak.games,
      line: 'wins in a row.',
      art: (
        <>
          <Row icon={Flame} n={streak.games} className="fire" />
          {slump && (
            <>
              <p className="note">
                And {dayIn(slump.day)}, which we won’t mention again: {slump.games} losses in a row.
              </p>
              <Row icon={CloudRain} n={slump.games} />
            </>
          )}
        </>
      ),
    },
    hours && {
      id: 'hours',
      colour: 'night',
      icon: Clock,
      kicker: 'You play best at',
      title: oclock(hours.best.hour),
      line: `You score ${percent(hours.best.score)} then, and ${percent(hours.worst.score)} at ${oclock(hours.worst.hour)}.`,
      art: <Hours {...hours} />,
    },
    mates && {
      id: 'mates',
      colour: 'cream',
      icon: Clover,
      kicker: 'Your luckiest piece',
      title: `The ${nameOf(mates.pieces[0][0])}`,
      line: `gave checkmate ${mates.pieces[0][1] === 1 ? 'once' : plural(mates.pieces[0][1], 'time')}.`,
      art: (
        <>
          <Mini {...WHOLE} {...mates.board} />
          <div className="five">
            {mates.pieces.slice(0, 5).map(([p, n]) => (
              <span key={p}>
                <Piece name={p} />
                <b>{n}</b>
              </span>
            ))}
          </div>
        </>
      ),
    },
    legend && {
      id: 'legends',
      colour: 'dark',
      icon: Search,
      kicker: `We looked at ${LEGENDS.length} legends`,
      title: 'One plays like you',
      art: (
        <div className="wall">
          {LEGENDS.map(({ id }) => (
            <Portrait key={id} id={id} className={id === legend[0].id ? 'found' : undefined} />
          ))}
        </div>
      ),
    },
    legend && {
      id: 'legend',
      colour: 'red',
      icon: Crown,
      kicker: 'This year you played like',
      title: legendOf(legend[0].id).name,
      line: legendOf(legend[0].id).about,
      art: (
        <>
          <Portrait id={legend[0].id} className="large" />
          <Facts>
            {legend[0].shared.slice(0, 2).map((habit) => (
              <Shared key={habit[0]} habit={habit} />
            ))}
          </Facts>
          <p className="note">This is about style, not strength. {creditOf(legendOf(legend[0].id))}</p>
        </>
      ),
    },
    legend && {
      id: 'others',
      colour: 'peach',
      icon: Medal,
      kicker: 'And a little like',
      title: 'these three',
      art: (
        <ul className="three">
          {legend.slice(1, 4).map(({ id, shared }) => (
            <li key={id}>
              <Portrait id={id} />
              <p>
                <b>{legendOf(id).name}</b>
                {shared[0] && habitText(shared[0])}
              </p>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: 'focus',
      colour: 'mint',
      icon: Target,
      kicker: `One thing for ${over ? year + 1 : 'the next games'}`,
      title: focus,
      line: why,
      art: (
        <>
          {picture}
          <a className="go" href={to}>
            <GraduationCap /> {train}
          </a>
        </>
      ),
    },
    {
      id: 'end',
      colour: 'green',
      icon: Trophy,
      kicker: `That ${over ? 'was' : 'is'}`,
      title: `your ${year}${over ? '' : ' so far'}`,
      art: (
        <>
          <div className="sum">
            {legend && (
              <p>
                <Portrait id={legend[0].id} />
                <span>
                  <b>{legendOf(legend[0].id).name}</b>
                  you played like
                </span>
              </p>
            )}
            {sumOf(recap).map(([n, what]) => (
              <p key={what}>
                <b>{n}</b>
                {what}
              </p>
            ))}
            {recap.openings.map((o) => (
              <p key={o.side} className="wide">
                <b>{o.name}</b>
                as {capital(o.side)}
              </p>
            ))}
          </div>
          <SharePicture key={year} recap={recap} facts={sumOf(recap)} />
        </>
      ),
    },
  ].filter(Boolean);
}

// How far the rating moved in the year, or null when there is nothing to compare with.
const changeOf = (rating) => (rating?.from == null ? null : rating.to - rating.from);

// The facts on the last screen and on the picture to share, in full rows of three.
function sumOf({ total, won, rating, streak, taken, square, upset, mates, hours }) {
  const change = changeOf(rating);
  const mated = mates?.pieces.reduce((sum, [, n]) => sum + n, 0);
  const facts = [
    [number(total), total === 1 ? 'game' : 'games'],
    [number(won), won === 1 ? 'win' : 'wins'],
    streak && [streak.games, 'in a row'],
    rating && (change === null ? [rating.peak, 'best rating'] : [signed(change), `in ${rating.speed}`]),
    taken && [number(taken.total), taken.total === 1 ? 'capture' : 'captures'],
    square && [square.name, 'top square'],
    upset && [`+${upset.gap}`, 'best upset'],
    mates && [mated, mated === 1 ? 'mate' : 'mates'],
    hours && [oclock(hours.best.hour), 'best hour'],
  ].filter(Boolean);
  return facts.slice(0, facts.length - (facts.length % 3));
}

export const creditOf = ({ photo: { by, licence, page } }) => (
  <a href={page}>
    Photo: {by && `${by}, `}
    {licence}
  </a>
);

// The year is known here, so days go without it.
const dayIn = (day, month = 'long') => noon(day).toLocaleDateString('en-GB', { day: 'numeric', month });
const monthOf = (day) => noon(day).toLocaleDateString('en', { month: 'long' });

const nameOf = (piece) => NAME[piece.toLowerCase()];
function Piece({ name, black }) {
  const Shape = usePieces()[(black ? 'b' : 'w') + name];
  return (
    <span className="piece">
      <Shape />
    </span>
  );
}
const Portrait = ({ id, className }) => (
  <img className={className} src={photoOf(id)} alt={legendOf(id).name} width="400" height="400" decoding="sync" />
);
const Facts = ({ children }) => <div className="facts">{children}</div>;
const Fact = ({ icon: Icon, name, children }) => (
  <p>
    <Icon />
    <span>
      <b>{name}</b>
      {children}
    </span>
  </p>
);
const habitText = ([habit, more]) => HABITS[habit][more ? 1 : 2];
function Shared({ habit }) {
  const [Icon] = HABITS[habit[0]];
  return (
    <p>
      <Icon />
      <span>{habitText(habit)}</span>
    </p>
  );
}
// A board where each square is as dark as it was popular.
function Heat({ name, visits, piece, counts }) {
  const squares = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((rank) => [...'abcdefgh'].map((file) => file + rank));
  return (
    <div className="popular" aria-hidden="true">
      {squares.map((square) => (
        <span
          key={square}
          className={square === name ? 'loved' : undefined}
          style={{ '--heat': `${((counts[square] ?? 0) / visits) * 100}%` }}
        >
          {square === name && <Piece name={piece} />}
        </span>
      ))}
    </div>
  );
}
function Bars({ rows }) {
  const most = Math.max(...rows.map(([, n]) => n));
  return (
    <ul className="bars">
      {rows.map(([name, n, tone], i) => (
        <li key={i}>
          <span>{name}</span>
          <i className={tone} style={{ width: `${(n / most) * 100}%` }} />
          <b>{number(n)}</b>
        </li>
      ))}
    </ul>
  );
}
const MANY = 10; // icons in a row
const Row = ({ icon: Icon, n, className = '' }) => (
  <p className={`row ${className}`} aria-hidden="true">
    {[...Array(Math.min(n, MANY)).keys()].map((i) => (
      <Icon key={i} />
    ))}
  </p>
);
function Line({ values }) {
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const x = (i) => 6 + (i / (values.length - 1)) * 288;
  const y = (v) => 142 - ((v - low) / (high - low || 1)) * 130;
  const line = values.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L');
  return (
    <svg className="curve" viewBox="0 0 300 150" aria-hidden="true">
      <path className="under" d={`M${line}L294 150L6 150Z`} />
      <path d={`M${line}`} />
      <circle cx={x(values.indexOf(high))} cy={y(high)} r="6" />
    </svg>
  );
}
function Hours({ counts, best, worst }) {
  const most = Math.max(...counts);
  return (
    <div className="hours" role="img" aria-label={`Most games at ${oclock(counts.indexOf(most))}`}>
      <div>
        {counts.map((n, h) => (
          <i
            key={h}
            className={h === best.hour ? 'good' : h === worst.hour ? 'bad' : undefined}
            style={{ height: `${3 + (n / most) * 97}%` }}
          />
        ))}
      </div>
      <p>
        {[
          [Moon, 0],
          [Sunrise, 6],
          [Sun, 12],
          [Sunset, 18],
        ].map(([Icon, h]) => (
          <span key={h}>
            <Icon /> {oclock(h)}
          </span>
        ))}
      </p>
    </div>
  );
}

// One screen. Everything in it grows with its box, so it looks the same in the story and on the page.
export const Slide = ({ slide: { colour, icon: Icon, kicker, title, line, art } }) => (
  <div className="slidebox">
    <article className={`slide ${colour}`}>
      <Icon className="ghost" />
      <p className="kicker">
        <span>
          <Icon />
        </span>
        {kicker}
      </p>
      <h3 className={typeof title === 'number' || /^([±+−\d:]+|[a-h]\d)$/.test(title) ? 'figure' : undefined}>
        {typeof title === 'number' ? number(title) : title}
      </h3>
      {line && <p className="what">{line}</p>}
      <div className="art">{art}</div>
    </article>
  </div>
);
