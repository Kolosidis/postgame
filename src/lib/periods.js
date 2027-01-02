import { capital } from './words.js';

// The periods the game list can show, besides 'dates': days chosen by hand. Days are "2026-12-31" texts in the player's own time zone.
export const PERIODS = {
  today: 'Today so far',
  yesterday: 'Yesterday',
  week: 'This week',
  month: 'This month',
  year: 'This year',
};

export const dayOf = (date) => date.toLocaleDateString('sv');
export const endDay = (game) => dayOf(new Date(game.end_time * 1000));
export const noon = (day) => new Date(`${day}T12:00`);
export const shift = (day, n) => {
  const [y, m, d] = day.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d + n));
};

// The first and the last day of a period. `dates` are the two days chosen by hand.
export function daysOf(period, dates, now = new Date()) {
  const today = dayOf(now);
  if (period === 'dates') return [dates.from, dates.to];
  if (period === 'yesterday') return [shift(today, -1), shift(today, -1)];
  if (period === 'week') return [shift(today, -((now.getDay() + 6) % 7)), today]; // from Monday
  if (period === 'month') return [`${today.slice(0, 8)}01`, today];
  if (period === 'year') return [`${today.slice(0, 5)}01-01`, today];
  return [today, today];
}

// Days still to come hold no games, so a period ends today at the latest.
export const upToToday = (day, now = new Date()) => [day, dayOf(now)].sort()[0];

// The period with a name that covers exactly these days, if there is one. Days still to come don't count.
export function periodOf({ from, to }, now = new Date()) {
  const days = [from, upToToday(to, now)].join();
  return Object.keys(PERIODS).find((p) => daysOf(p, null, now).join() === days);
}

export const within = (game, [from, to]) => {
  const day = endDay(game);
  return day >= from && day <= to;
};

// Which of the site's months ("2026/12") can hold games of these days. The sites count months in another
// time zone, so a day more on both sides.
export function monthsOf(months, [from, to]) {
  const month = (day) => day.slice(0, 7).replace('-', '/');
  const [first, last] = [month(shift(from, -1)), month(shift(to, 1))];
  return months.filter((m) => m >= first && m <= last);
}

// The first and the last day of a month.
export function monthDays(month) {
  const [y, m] = month.split('/').map(Number);
  return { from: dayOf(new Date(y, m - 1, 1)), to: dayOf(new Date(y, m, 0)) };
}

// How dates are written. A day of this year goes without the year.
export const monthName = (date) => date.toLocaleDateString('en', { month: 'long', year: 'numeric' });
export const dateText = (day, month = 'long') =>
  noon(day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month,
    year: day.slice(0, 4) === dayOf(new Date()).slice(0, 4) ? undefined : 'numeric',
  });
export function dayName(day) {
  const near = ['today', 'yesterday'].find((p) => daysOf(p)[0] === day);
  return near ? `${capital(near)}, ${dateText(day)}` : dateText(day);
}

// The recap stands beside the player's name as a story from 1 December until 10 January. Otherwise null.
export function storyYear(now = new Date()) {
  if (now.getMonth() === 11) return now.getFullYear();
  return now.getMonth() === 0 && now.getDate() <= 10 ? now.getFullYear() - 1 : null;
}

// The years a player has games in, newest first, from the site's months ("2026/12").
// A year counts from its 1 December on, when its recap opens.
export function yearsOf(months, now = new Date()) {
  const last = now.getFullYear() - (now.getMonth() === 11 ? 0 : 1);
  return [...new Set(months.map((m) => +m.slice(0, 4)))].filter((y) => y <= last).sort((a, b) => b - a);
}
