import test from 'node:test';
import assert from 'node:assert/strict';

const kept = {};
globalThis.localStorage = {
  getItem: (k) => kept[k] ?? null,
  setItem: (k, v) => {
    kept[k] = v;
  },
  removeItem: (k) => {
    delete kept[k];
  },
};
const { answerCard, cardStats, dueCards, gameLog, recordGame, solution, openPosition, today, weeks } =
  await import('./train.js');
const { ATTACKS, BASICS, ENDGAMES, HABITS, MOVES } = await import('../content/basics.js');
const { THEMES, makeScore, reviewGame } = await import('../chess/analysis.js');
const { halves, inWords, moveInWords, findTerm } = await import('./words.js');
const { Chess } = await import('chess.js');

test('every puzzle can be solved and every lesson link exists', () => {
  const ids = [...MOVES, ...BASICS, ...HABITS, ...ATTACKS, ...ENDGAMES].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const b of [...MOVES, ...BASICS, ...HABITS, ...ATTACKS]) {
    b.steps.forEach((s) => openPosition(s.fen));
    for (const p of b.puzzles) assert.equal(solution(p).moves.length % 2, 1, p.fen); // the player moves last
    for (const p of b.puzzles)
      assert.equal(
        solution(p)
          .moves.map((m) => m.san)
          .join(' '),
        p.solve,
      ); // checks and mates are marked right
  }
  for (const t of Object.values(THEMES)) if (t.lesson) assert.ok(ids.includes(t.lesson));
});

test('a mistake is saved, comes back later each time, and is learned in the end', () => {
  const chess = new Chess();
  ['e4', 'e5', 'Qh5', 'Ke7', 'Qxe5#'].forEach((s) => chess.move(s));
  const moves = chess.history({ verbose: true });
  const e = (cp, turn, pv) => {
    const score = makeScore({ cp }, turn);
    return { score, lines: [{ score, pv: [pv] }] };
  };
  const evals = [
    e(30, 'w', 'e2e4'),
    e(-30, 'b', 'e7e5'),
    e(30, 'w', 'g1f3'),
    e(10, 'b', 'b8c6'),
    (() => {
      const score = makeScore({ mate: 1 }, 'w');
      return { score, lines: [{ score, pv: ['h5e5'] }] };
    })(),
    { score: { win: 100, mate: 0 }, lines: [] },
  ];
  const headers = { White: 'Ann', Black: 'Bob', Result: '1-0', UTCDate: '2026.01.02' };
  const game = { id: 'g', side: 'black', moves, evals, ...reviewGame(moves, evals), headers, route: '#/game' };
  recordGame(game);
  assert.equal(dueCards().length, 0); // Bob's mistake, but nobody is signed in as Bob
  kept.username = 'BOB';
  recordGame(game); // a second time adds nothing
  assert.deepEqual(
    dueCards().map((c) => [c.move.san, c.best.san, c.idea, c.route]),
    [['Ke7', 'Nc6', 'mate', '#/game/4']],
  );
  assert.deepEqual([gameLog().length, gameLog()[0].result, gameLog()[0].serious], [1, 'Lost', 1]);
  recordGame({ ...game, side: 'white' }); // Ann's link to the same game leaves Bob's entry alone
  assert.deepEqual([gameLog().length, gameLog()[0].side], [1, 'black']);
  recordGame({ ...game, id: 'bot', user: '', items: [] }); // a game against a bot counts for whoever plays here
  assert.equal(gameLog().length, 2);
  const { id } = dueCards()[0];
  const waits = [true, true, false, true, true, true, true, true].map((right) => {
    answerCard(id, right);
    return JSON.parse(kept.cards)[id].due - today();
  });
  assert.deepEqual(waits, [1, 3, 1, 1, 3, 7, 16, 35]);
  assert.equal(dueCards().length, 0);
  answerCard(id, true);
  assert.deepEqual(cardStats(), { total: 1, learned: 1, next: null });
});

test('when full, other players’ entries go first, then learned positions, then the oldest', () => {
  const before = new Chess();
  before.move('a3');
  const moves = before.history({ verbose: true });
  const at = (cp, turn, pv) => {
    const score = makeScore({ cp }, turn);
    return { score, lines: [{ score, pv: [pv] }] };
  };
  const evals = [at(400, 'w', 'e2e4'), at(400, 'b', 'e7e5')];
  const items = [{ ...reviewGame(moves, evals).items[0], cls: 'blunder' }];
  const add = (id, White) =>
    recordGame({ id, side: 'white', moves, evals, items, accuracy: { w: 50 }, headers: { White }, route: '#/game' });
  const cards = () => JSON.parse(kept.cards);
  const fill = (what, count, entry) => {
    kept[what] = JSON.stringify(Object.fromEntries(Array.from({ length: count }, (_, i) => [`${what}${i}`, entry(i)])));
  };
  kept.username = 'Ann';
  fill('cards', 300, (i) => ({ user: i === 200 ? 'bob' : i ? 'ann' : '', learned: i === 100 }));
  fill('log', 500, (i) => ({ user: i === 200 ? 'bob' : 'ann' }));

  add('new1', 'Ann');
  assert.ok(!cards().cards200 && cards()['new1#0'] && !JSON.parse(kept.log).log200 && JSON.parse(kept.log).log0);
  add('new2', 'Ann');
  assert.ok(!cards().cards100 && cards().cards0); // learned, while the pasted game's position stays
  add('new3', 'Bob'); // full of Ann's: nothing of hers makes room
  assert.ok(!cards()['new3#0'] && cards().cards0 && !JSON.parse(kept.log).new3);
  add('new4', 'Ann');
  assert.ok(!cards().cards0 && cards()['new4#0']);
  assert.deepEqual([Object.keys(cards()).length, Object.keys(JSON.parse(kept.log)).length], [300, 500]);
});

test('moves in words', () => {
  assert.equal(moveInWords('e4'), 'pawn to e4');
  assert.equal(moveInWords('Nbd7'), 'knight to d7');
  assert.equal(moveInWords('exd8=Q+'), 'pawn takes on d8, becoming a queen (check)');
  assert.equal(moveInWords('e8=N'), 'pawn to e8, becoming a knight');
  assert.equal(moveInWords('O-O-O'), 'castling long');
  assert.equal(
    inWords('It leaves the knight on e5 weak, and Black can play Rxe5#.'),
    'It leaves the knight on e5 weak, and Black can play rook takes on e5 (checkmate).',
  );
  assert.equal(findTerm('It pins the knight.')[1], 'pins');
  assert.equal(findTerm('Nothing here.'), null);
});

test('weeks compare the last seven days with the seven before', () => {
  const now = Date.UTC(2026, 0, 20) / 86400000;
  const game = (date, accuracy, serious) => ({ user: 'zoe', date, accuracy, serious });
  const old = { ...kept };
  kept.username = 'Zoe';
  kept.log = JSON.stringify([
    game('2026.01.21 01:00:00', 80, 1),
    game('2026.01.14 10:00:00', 70, 3),
    game('2026.01.13 10:00:00', 60, 4),
    game('2026.01.06', 99, 0),
    game('????.??.??', 5, 9),
  ]);
  assert.deepEqual(weeks(now), [
    { games: 2, accuracy: 75, serious: 2 },
    { games: 1, accuracy: 60, serious: 4 },
  ]);
  kept.log = '{}';
  assert.deepEqual(weeks(now), [null, null]);
  Object.assign(kept, old);
});

test('points are written with a half', () => {
  assert.deepEqual([0, 0.5, 7, 7.5].map(halves), ['0', '½', '7', '7½']);
});
