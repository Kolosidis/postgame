import { viewFrom } from '../lib/chesscom.js';
import { capital } from '../lib/words.js';

const RUN = 10; // results shown one by one
const NAMES = { Won: ['win', 'wins'], Drew: ['draw', 'draws'], Lost: ['loss', 'losses'] };
const tally = (views) => ['Won', 'Lost', 'Drew'].map((r) => views.filter((v) => v.result === r).length);
const inWords = ([won, lost, drawn]) =>
  [`${won} won`, `${lost} lost`, drawn && `${drawn} drawn`].filter(Boolean).join(', ');

// A period at a glance, above its games (newest first): the score, and each colour.
export default function Glance({ games, user }) {
  const views = games.map((g) => viewFrom(g, user));
  const last = views.slice(0, RUN).reverse();
  return (
    <div className="glance">
      <div>
        <strong className="score">{inWords(tally(views))}</strong>
        <div className="run" role="img" aria-label={`Oldest first: ${last.map((v) => v.result).join(', ')}`}>
          {last.map((v, i) => (
            <span key={i} className={v.result}>
              {v.result[0]}
            </span>
          ))}
        </div>
        <small>{views.length > RUN ? `The last ${RUN} games, newest on the right` : 'Newest on the right'}</small>
      </div>
      <div className="colours">
        <strong>By colour</strong>
        {['white', 'black'].map((side) => {
          const [won, lost, drawn] = tally(views.filter((v) => v.side === side));
          const share = Object.entries({ Won: won, Drew: drawn, Lost: lost }).filter(([, n]) => n);
          return (
            <div key={side} className="colourrow">
              <span>
                <i className={`chip ${side}`} /> {capital(side)}
              </span>
              <span className="parts tallybar" aria-hidden="true">
                {share.map(([r, n]) => (
                  <i key={r} className={r} style={{ flexGrow: n }} data-tip={`${n} ${NAMES[r][n === 1 ? 0 : 1]}`} />
                ))}
              </span>
              <span title={`${inWords([won, lost, drawn])}. A draw counts as 0.5.`}>
                {won + drawn / 2}/{won + lost + drawn}
                <span className="unseen">, {inWords([won, lost, drawn])}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
