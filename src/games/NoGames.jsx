import { ChessKnight } from 'lucide-react';
import { daysOf, monthDays, monthName, noon, PERIODS, upToToday } from '../lib/periods.js';
import { capital, plural } from '../lib/words.js';

const WHEN = {
  today: 'today',
  yesterday: 'yesterday',
  week: 'this week',
  month: 'this month',
  year: 'this year',
  dates: 'on these days',
};

// In place of the list when no game fits: the way to some. `filtered` is how many games the filters hide.
export default function NoGames({ player, period, dates, only, colour, speed, filtered, onShowAll, onPeriod }) {
  const newest = monthDays(player.months[0]);
  const month = monthName(noon(newest.from));
  const [from, to] = daysOf(period, dates);
  const covered = from <= newest.from && to >= upToToday(newest.to); // the newest month is on screen
  const result = only === 'Drew' ? 'drawn' : only.toLowerCase();
  const kind =
    filtered > 0
      ? [result, speed.toLowerCase(), 'games', colour && `as ${capital(colour)}`].filter(Boolean).join(' ')
      : 'games';
  return (
    <div className="nothing">
      <span className="art" aria-hidden="true">
        <ChessKnight size="50%" strokeWidth="1.3" />
      </span>
      <div>
        <h3>{`No ${kind} ${WHEN[period]}`}</h3>
        {filtered > 0 ? (
          <>
            <p>The filters hide {plural(filtered, 'game')}.</p>
            <div className="actions">
              <button className="primary" onClick={onShowAll}>
                Show all games
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              {covered
                ? 'Choose other days to find some.'
                : player.site === 'chesscom'
                  ? `${player.user} last played in ${month}. Open that month, or choose other days.`
                  : `Open ${month}, the newest month, or choose other days.`}
            </p>
            <div className="actions">
              {!covered && (
                <button className="primary" onClick={() => onPeriod('dates', newest)}>
                  Show {month}
                </button>
              )}
              {['yesterday', 'week', 'month']
                .filter((k) => k !== period)
                .slice(0, 2)
                .map((k) => (
                  <button key={k} onClick={() => onPeriod(k)}>
                    {PERIODS[k]}
                  </button>
                ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
