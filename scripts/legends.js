// Measures how the legends play, for the yearly recap: node scripts/legends.js <folder> <usual.ndjson>
// The folder holds one PGN file for each legend, such as Tal.pgn, from https://www.pgnmentor.com/files.html#players
// The second file holds games of ordinary players online, one a line: { w, b: numbers of the players, win, m: moves }.
// Everybody is compared with their own kind, because long games on a stage differ from blitz at home: the result says
// how far a legend is from the other legends, and what is usual for a player online.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { averageOf, habitsOf, sansOf } from '../src/recap/habits.js';

const [folder, usualFile] = process.argv.slice(2);
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const spread = (list) => Math.sqrt(mean(list.map((x) => (x - mean(list)) ** 2)));
// The middle and the spread around it, by rank, so one extreme player does not squeeze the others together.
const middle = (list) => at(list, 0.5);
const width = (list) => (at(list, 0.75) - at(list, 0.25)) / 1.35;
const at = (list, part) => list.toSorted((a, b) => a - b)[Math.round((list.length - 1) * part)];
const resultOf = (winner, side) => (!winner ? 'Drew' : winner === side ? 'Won' : 'Lost');
const round = (x) => +x.toFixed(3);

const header = (pgn, name) => new RegExp(`\\[${name} "([^"]*)"`).exec(pgn)?.[1] ?? '';
function legendGames(file) {
  const games = readFileSync(`${folder}/${file}`, 'utf8')
    .replaceAll('\r', '')
    .split(/\n(?=\[Event )/);
  // Others with the same family name are in there too, so go by the name most of the games have.
  const names = Object.groupBy(
    games.flatMap((g) => [header(g, 'White'), header(g, 'Black')]),
    (name) => name,
  );
  const [legend] = Object.entries(names).sort(([, a], [, b]) => b.length - a.length)[0];
  return games.flatMap((g) => {
    const side = ['White', 'Black'].find((s) => header(g, s) === legend);
    if (!side) return [];
    const winner = { '1-0': 'White', '0-1': 'Black' }[header(g, 'Result')];
    return habitsOf(sansOf(g), side.toLowerCase(), resultOf(winner, side)) ?? [];
  });
}

const legends = Object.fromEntries(
  readdirSync(folder).map((file) => [file.replace('.pgn', '').toLowerCase(), averageOf(legendGames(file))]),
);
const habits = Object.keys(Object.values(legends)[0]);

const players = new Map();
for (const line of readFileSync(usualFile, 'utf8').trim().split('\n')) {
  const { w, b, win, m } = JSON.parse(line);
  for (const [id, side] of [
    [w, 'white'],
    [b, 'black'],
  ]) {
    const game = habitsOf(m.split(' '), side, resultOf(win, side));
    if (game) players.set(id, [...(players.get(id) ?? []), game]);
  }
}
const regulars = [...players.values()].filter((games) => games.length >= 8);

const result = { usual: {}, legends: Object.fromEntries(Object.keys(legends).map((id) => [id, {}])) };
for (const habit of habits) {
  const all = Object.values(legends).map((l) => l[habit]);
  for (const id in legends) result.legends[id][habit] = round((legends[id][habit] - middle(all)) / width(all));
  // Players differ less than these few games of each suggest: what chance adds is taken off.
  const known = regulars
    .map((games) => games.map((g) => g[habit]).filter((x) => x !== null))
    .filter((g) => g.length > 1);
  const chance = mean(known.map((g) => spread(g) ** 2 / (g.length - 1)));
  const seen = spread(known.map(mean)) ** 2;
  result.usual[habit] = [round(mean(known.map(mean))), round(Math.sqrt(Math.max(seen - chance, seen / 4)))];
}
writeFileSync(new URL('../src/recap/habits.json', import.meta.url), `${JSON.stringify(result, null, 2)}\n`);
console.log(`${Object.keys(legends).length} legends, ${regulars.length} ordinary players`);
