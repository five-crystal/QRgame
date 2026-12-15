import { it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/ui/router.js';
import * as find from '../src/ui/screens/find.js';
import * as collect from '../src/ui/screens/collect.js';
import { saveGame } from '../src/state/store.js';
import { initialProgress } from '../src/game/flow.js';

const base = { mode: 'together', easyFind: 'E02', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 };
const stub = name => ({ render: () => Object.assign(document.createElement('div'), { textContent: `stub:${name}` }) });
let root;
function open(screen, game, progress) {
  saveGame(game, { ...initialProgress(), ...progress });
  root = document.createElement('div');
  document.body.replaceChildren(root);
  const app = createApp(root, { find, collect, scan: stub('scan'), home: stub('home') });
  app.go(screen);
  return app;
}
const rows = () => [...root.querySelectorAll('[data-row]')];

beforeEach(() => localStorage.clear());

it('find in together mode shows only the easy question first', () => {
  open('find', base, { stage: 'find' });
  expect(rows()).toHaveLength(1);
  expect(root.textContent).toContain('노란 과일');
  expect(root.textContent).not.toContain('가장 작은 숫자');
  expect(root.textContent).toContain('1 / 2');
});
it('find in together mode shows only the hard question after the easy one', () => {
  open('find', base, { stage: 'find', found: { easy: true, hard: false } });
  expect(rows()).toHaveLength(1);
  expect(root.textContent).toContain('가장 작은 숫자');
  expect(root.textContent).not.toContain('노란 과일');
  expect(root.textContent).toContain('2 / 2');
  expect(root.textContent).toContain('어려운 문제');
});
it('find in easy mode shows only the easy question', () => {
  open('find', { ...base, mode: 'easy', hardFind: null }, { stage: 'find' });
  expect(rows()).toHaveLength(1);
  expect(root.textContent).not.toContain('가장 작은 숫자');
});
it('find marks found rows', () => {
  open('find', { ...base, mode: 'easy', hardFind: null }, { stage: 'find', found: { easy: true, hard: false } });
  expect(rows()[0].classList.contains('row-done')).toBe(true);
  open('find', base, { stage: 'find', found: { easy: true, hard: false } });
  expect(rows()[0].dataset.row).toBe('hard');
  expect(rows()[0].classList.contains('row-done')).toBe(false);
});
it('find pair question shows the pending card', () => {
  open('find', { ...base, easyFind: 'E06', hardFind: 'H11' }, { stage: 'find', pending: 'F09', found: { easy: true, hard: false } });
  expect(root.textContent).toContain('키위');
  expect(root.textContent).toContain('한 장 더');
});
it('find card button goes to the scanner', () => {
  const app = open('find', base, { stage: 'find' });
  [...root.querySelectorAll('button')].find(b => b.textContent.includes('카드 찍기')).click();
  expect(app.screen).toBe('scan');
});
it('collect in easy mode lists only the two picture items', () => {
  open('collect', { ...base, mode: 'easy', hardFind: null, proverb: null }, { stage: 'collect' });
  expect(rows()).toHaveLength(2);
});
it('collect in together mode lists pictures and calc texts', () => {
  open('collect', base, { stage: 'collect' });
  expect(rows()).toHaveLength(4);
  expect(root.textContent).toContain('산타 쿠키');
  expect(root.textContent).toContain('달걀 1개 + 1개');
});
it('collect counter shows 2 / 4 after two items and marks them', () => {
  open('collect', base, { stage: 'collect', collected: ['I01', 'I09'] });
  expect(root.textContent).toContain('2 / 4');
  expect(rows().filter(r => r.classList.contains('row-done'))).toHaveLength(2);
});
