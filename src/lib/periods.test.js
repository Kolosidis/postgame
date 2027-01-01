import assert from 'node:assert/strict';
import test from 'node:test';
import {
  dateText,
  dayName,
  dayOf,
  daysOf,
  monthDays,
  monthsOf,
  periodOf,
  storyYear,
  within,
  yearsOf,
} from './periods.js';

const now = new Date(2026, 11, 31, 12); // a Thursday

test('each period has its first and last day', () => {
  assert.deepEqual(daysOf('today', null, now), ['2026-12-31', '2026-12-31']);
  assert.deepEqual(daysOf('yesterday', null, now), ['2026-12-30', '2026-12-30']);
  assert.deepEqual(daysOf('week', null, now), ['2026-12-28', '2026-12-31']);
  assert.deepEqual(daysOf('month', null, now), ['2026-12-01', '2026-12-31']);
  assert.deepEqual(daysOf('year', null, now), ['2026-01-01', '2026-12-31']);
  assert.deepEqual(daysOf('dates', { from: '2026-12-01', to: '2026-12-31' }, now), ['2026-12-01', '2026-12-31']);
});

test('days that match a period get its name', () => {
  const name = (from, to, at = now) => periodOf({ from, to }, at);
  assert.equal(name('2026-12-31', '2026-12-31'), 'today');
  assert.equal(name('2026-12-30', '2026-12-30'), 'yesterday');
  assert.equal(name('2026-12-28', '2026-12-31'), 'week');
  assert.equal(name('2026-01-01', '2026-12-31'), 'year');
  assert.equal(name('2026-12-01', '2026-12-31', new Date(2026, 11, 15)), 'month'); // the rest is still to come
  assert.equal(name('2026-12-14', '2026-12-14', new Date(2026, 11, 14)), 'today'); // a Monday, so also the week
  assert.equal(name('2026-12-02', '2026-12-31'), undefined);
  assert.equal(name('2027-01-05', '2027-01-06'), undefined);
});

test('yesterday and the week cross a new year, and a week starts on Monday', () => {
  assert.deepEqual(daysOf('yesterday', null, new Date(2027, 0, 1, 0, 5)), ['2026-12-31', '2026-12-31']);
  assert.deepEqual(daysOf('week', null, new Date(2027, 0, 3, 23)), ['2026-12-28', '2027-01-03']); // a Sunday
  assert.deepEqual(daysOf('week', null, new Date(2027, 0, 4, 1)), ['2027-01-04', '2027-01-04']);
});

test('only the months a period touches are loaded, with a day to spare', () => {
  const months = ['2026/12', '2026/11', '2026/10', '2025/12', '2025/01'];
  assert.deepEqual(monthsOf(months, ['2026-12-31', '2026-12-31']), ['2026/12']);
  assert.deepEqual(monthsOf(months, ['2026-12-01', '2026-12-01']), ['2026/12', '2026/11']);
  assert.deepEqual(monthsOf(months, ['2026-01-01', '2026-12-31']), ['2026/12', '2026/11', '2026/10', '2025/12']);
  assert.deepEqual(monthDays('2024/02'), { from: '2024-02-01', to: '2024-02-29' });
});

test('a game belongs to the day it ended, from midnight to midnight', () => {
  const at = (...t) => ({ end_time: new Date(2026, 11, ...t) / 1000 });
  const day = ['2026-12-30', '2026-12-30'];
  assert.equal(within(at(30, 0, 0), day), true);
  assert.equal(within(at(30, 23, 59), day), true);
  assert.equal(within(at(31, 0, 0), day), false);
  assert.equal(within(at(29, 23, 59), day), false);
});

test('a day is written with its year only when that is not this one', () => {
  const today = dayOf(new Date());
  assert.equal(dateText('2020-02-03'), '3 February 2020');
  assert.equal(dayName('2020-02-03'), '3 February 2020');
  assert.equal(dayName(today), `Today, ${dateText(today)}`);
  assert.doesNotMatch(dateText(today), /\d{4}/);
});

test('the recap is a story from 1 December until 10 January', () => {
  assert.equal(storyYear(new Date(2026, 10, 30, 23)), null);
  assert.equal(storyYear(new Date(2026, 11, 1)), 2026);
  assert.equal(storyYear(new Date(2027, 0, 10, 23)), 2026);
  assert.equal(storyYear(new Date(2027, 0, 11)), null);
});

test('the years with games, newest first, each from its 1 December on', () => {
  const months = ['2025/11', '2025/12', '2027/01'];
  assert.deepEqual(yearsOf(months, new Date(2027, 10, 30, 23)), [2025]);
  assert.deepEqual(yearsOf(months, new Date(2027, 11, 1)), [2027, 2025]);
});
