import { it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/ui/router.js';
import * as maze from '../src/ui/screens/maze.js';
import * as quiz from '../src/ui/screens/quiz.js';
import * as lock from '../src/ui/screens/lock.js';
import * as success from '../src/ui/screens/success.js';
import { saveGame, saveSettings, loadState, DEFAULT_SETTINGS } from '../src/state/store.js';
import { initialProgress } from '../src/game/flow.js';
import { generateMaze, solvePath } from '../src/game/maze.js';

const base = { mode: 'together', easyFind: 'E02', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 42 };
const stub = name => ({ render: () => Object.assign(document.createElement('div'), { textContent: `stub:${name}` }) });
let root;
function open(screen, game, progress) {
  saveGame(game, { ...initialProgress(), ...progress });
  root = document.createElement('div');
  document.body.replaceChildren(root);
  const app = createApp(root, { maze, quiz, lock, success, scan: stub('scan'), home: stub('home'), room: stub('room') });
  app.go(screen);
  return app;
}
const ARROW = { '-1,0': 'n', '1,0': 's', '0,1': 'e', '0,-1': 'w' };

beforeEach(() => localStorage.clear());

it('reaching the maze exit calls completeMaze and moves on', () => {
  const app = open('maze', base, { stage: 'maze', digits: ['0', '0'] });
  const path = solvePath(generateMaze(7, 42));
  for (let i = 1; i < path.length; i++) {
    const d = ARROW[`${path[i][0] - path[i - 1][0]},${path[i][1] - path[i - 1][1]}`];
    root.querySelector(`[data-dir="${d}"]`).click();
  }
  expect(app.state.progress.stage).toBe('quiz');
  expect(loadState().progress.stage).toBe('quiz');
  expect(root.textContent).toContain('성공했어!');
});
it('maze arrow into a wall does not move', () => {
  const app = open('maze', base, { stage: 'maze', digits: ['0', '0'] });
  const before = root.querySelector('.maze-cell.me').dataset.cell;
  root.querySelector('[data-dir="n"]').click(); // 맨 윗줄에서 위쪽은 언제나 벽
  expect(root.querySelector('.maze-cell.me').dataset.cell).toBe(before);
  expect(app.state.progress.stage).toBe('maze');
});
it('quiz shows three choices including the answer', () => {
  open('quiz', base, { stage: 'quiz', digits: ['0', '0'] });
  const choices = [...root.querySelectorAll('[data-choice]')].map(b => b.dataset.choice);
  expect(choices).toHaveLength(3);
  expect(choices).toContain('오는');
  expect(root.textContent).toContain('가는 말이 고와야');
});
it('quiz wrong choice keeps the stage, right choice fills the blank and goes to lock', () => {
  const app = open('quiz', base, { stage: 'quiz', digits: ['0', '0'] });
  root.querySelector('[data-choice="먹는"]').click();
  expect(app.state.progress.stage).toBe('quiz');
  expect(root.textContent).toContain('다시 생각해 봐!');
  root.querySelector('[data-choice="오는"]').click();
  expect(app.state.progress.stage).toBe('lock');
  expect(root.querySelector('.blank').textContent).toBe('오는');
});
it('lock shows collected digits with room names', () => {
  saveSettings({ ...DEFAULT_SETTINGS, code: '352' });
  open('lock', base, { stage: 'lock', digits: ['3', '5', '2'] });
  const digits = [...root.querySelectorAll('.lock-digit')].map(d => d.textContent);
  expect(digits).toEqual(['3', '5', '2']);
  expect(root.textContent).toContain('거실');
  root.querySelector('.btn-primary').click();
  expect(root.textContent).toBe('stub:scan');
});
it('success shows gift place and home clears the game', () => {
  saveSettings({ ...DEFAULT_SETTINGS, giftPlace: '아빠 옷장 맨 아래 칸' });
  const app = open('success', base, { stage: 'done', digits: ['0', '0', '0'] });
  expect(root.textContent).toContain('아빠 옷장 맨 아래 칸');
  expect(root.textContent).toContain('둘이 힘을 합쳐 해냈구나!');
  root.querySelector('[data-home]').click();
  expect(loadState().game).toBeNull();
  expect(app.state.game).toBeNull();
});
it('success in easy mode says 해냈구나 without 둘이', () => {
  open('success', { ...base, mode: 'easy' }, { stage: 'done' });
  expect(root.textContent).toContain('해냈구나!');
  expect(root.textContent).not.toContain('둘이');
});
