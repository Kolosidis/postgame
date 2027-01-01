// A name for how somebody plays, such as "The night attacker": when they play, and what stands out in their habits.
import habits from './habits.json' with { type: 'json' };

const ENOUGH = 20; // games
const PARTS = { night: [22, 5], morning: [5, 12], afternoon: [12, 18], evening: [18, 22] };
const isIn = ([from, to], hour) => (from < to ? hour >= from && hour < to : hour >= from || hour < to);

// From 0 to 100, where 50 is usual for a player online: the average of some habits, `-` for the less of it the better.
function scoreOf(mine, names) {
  const far = names.map((name) => {
    const habit = name.replace('-', '');
    const [usual, spread] = habits.usual[habit];
    return (((mine[habit] ?? usual) - usual) / spread) * (name === habit ? 1 : -1);
  });
  const average = far.reduce((a, b) => a + b, 0) / far.length;
  return Math.round(Math.max(5, Math.min(95, 50 + 25 * average)));
}

// `mine` are the average habits, and `counts` the number of games in each hour of the day. Null with too few games.
export function typeOf(mine, counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total < ENOUGH) return null;
  const speed = scoreOf(mine, ['-length']);
  const styles = Object.entries({
    attacker: scoreOf(mine, ['checks', 'captures', 'gives']),
    defender: scoreOf(mine, ['castlesEarly', '-gives', '-opposite']),
    sprinter: speed,
    marathoner: 100 - speed,
  }).sort(([, a], [, b]) => b - a);
  const shareOf = (part) => counts.reduce((sum, n, hour) => sum + (isIn(PARTS[part], hour) ? n : 0), 0) / total;
  const [part, share] = Object.keys(PARTS)
    .map((name) => [name, shareOf(name)])
    .sort(([, a], [, b]) => b - a)[0];
  return { name: `The ${part} ${styles[0][0]}`, style: styles[0][0], scores: Object.fromEntries(styles), part, share };
}
