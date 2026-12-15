import { it, expect } from 'vitest';
import { createGame, findAnswerSets } from '../src/game/newGame.js';
import { makeRng, pick } from '../src/game/rng.js';

it('same seed gives same sequence', () => {
  const a = makeRng(42), b = makeRng(42);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});
it('rng stays in [0, 1)', () => {
  const r = makeRng(7);
  for (let i = 0; i < 1000; i++) { const x = r(); expect(x >= 0 && x < 1).toBe(true); }
});
it('pick returns an element of the array', () => {
  const r = makeRng(3);
  expect(['a', 'b', 'c']).toContain(pick(r, ['a', 'b', 'c']));
});
it('together: easy and hard answers never overlap (200 seeds)', () => {
  for (let s = 1; s <= 200; s++) {
    const g = createGame('together', s);
    const { easy, hard } = findAnswerSets(g);
    for (const id of hard) expect(easy.has(id)).toBe(false);
  }
});
it('mode shapes', () => {
  expect(createGame('easy', 1)).toMatchObject({ mode: 'easy', hardFind: null, proverb: null, mazeSize: 7 });
  expect(createGame('hard', 1)).toMatchObject({ mode: 'hard', easyFind: null, mazeSize: 9 });
  const t = createGame('together', 1);
  expect(t.easyFind && t.hardFind && t.proverb).toBeTruthy();
  expect(t.mazeSize).toBe(7);
  expect(typeof t.mazeSeed).toBe('number');
});
it('varies recipe across seeds', () => {
  const recipes = new Set(Array.from({ length: 50 }, (_, i) => createGame('together', i + 1).recipe));
  expect(recipes.size).toBeGreaterThan(5);
});
it('same seed gives same game', () => {
  expect(createGame('together', 9)).toEqual(createGame('together', 9));
});
