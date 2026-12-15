import { it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createApp } from '../src/ui/router.js';
import * as home from '../src/ui/screens/home.js';
import * as setup from '../src/ui/screens/setup.js';
import { loadState, saveGame, saveSettings } from '../src/state/store.js';

const stub = name => ({ render: () => { const d = document.createElement('div'); d.textContent = `stub:${name}`; return d; } });
let root;
function start() {
  root = document.createElement('div');
  document.body.replaceChildren(root);
  const app = createApp(root, { home, setup, room: stub('room'), print: stub('print') });
  app.go('home');
  return app;
}
const button = text => [...root.querySelectorAll('button, a')].find(b => b.textContent.includes(text));

beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); });
afterEach(() => vi.useRealTimers());

it('mode button without settings starts with defaults', () => {
  const app = start();
  button('함께 하기').click();
  expect(loadState().game.mode).toBe('together');
  expect(loadState().progress.stage).toBe('start');
  expect(app.screen).toBe('room');
});
it('easy and hard buttons start those modes', () => {
  start(); button('쉬운 버전').click();
  expect(loadState().game.mode).toBe('easy');
  start(); button('어려운 버전').click();
  expect(loadState().game.mode).toBe('hard');
});
it('settings icon in the corner opens setup with one tap', () => {
  const app = start();
  root.querySelector('[aria-label="부모님 설정"]').click();
  expect(app.screen).toBe('setup');
});
it('setup has a print icon button at the top', () => {
  const app = start();
  app.go('setup');
  const print = root.querySelector('.topbar [aria-label="QR 카드 인쇄"]');
  expect(print.querySelector('svg')).not.toBeNull();
  print.click();
  expect(root.textContent).toBe('stub:print');
});
it('with saved progress, home shows a continue button', () => {
  saveGame({ mode: 'together', easyFind: 'E01', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 },
    { stage: 'collect', found: { easy: true, hard: true }, pending: null, collected: [], digits: ['0'] });
  start();
  expect(button('이어서 하기')).toBeTruthy();
});
it('finished game shows no continue button', () => {
  saveGame({ mode: 'together', easyFind: 'E01', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 },
    { stage: 'done', found: { easy: true, hard: true }, pending: null, collected: [], digits: ['0', '0', '0'] });
  start();
  expect(button('이어서 하기')).toBeFalsy();
});
it('setup refuses to save a 2-digit code and saves a valid one', () => {
  const app = start();
  app.go('setup');
  const code = root.querySelector('#code');
  expect(code.value).toBe('000');
  code.value = '35'; code.dispatchEvent(new Event('input'));
  expect(button('저장').disabled).toBe(true);
  expect(root.textContent).toContain('숫자 3자리를 넣어 주세요');
  code.value = '352'; code.dispatchEvent(new Event('input'));
  const room0 = root.querySelector('#room0');
  room0.value = '놀이방'; room0.dispatchEvent(new Event('input'));
  expect(button('저장').disabled).toBe(false);
  button('저장').click();
  expect(loadState().settings).toMatchObject({ code: '352', rooms: [{ name: '놀이방' }, {}, {}] });
  expect(app.screen).toBe('home');
});
it('setup shows saved values and lets you pick a room icon', () => {
  saveSettings({ rooms: [{ name: '놀이방', icon: 'star' }, { name: '수영장', icon: 'wave' }, { name: '현관', icon: 'door' }], code: '123', giftPlace: '신발장' });
  const app = start(); app.go('setup');
  expect(root.querySelector('#room1').value).toBe('수영장');
  const bed = root.querySelector('[data-room="0"][data-icon="bed"]');
  bed.click();
  expect(root.querySelector('[data-room="0"][data-icon="bed"]').getAttribute('aria-pressed')).toBe('true');
});
it('new game button clears the current game after confirm', () => {
  saveGame({ mode: 'together', easyFind: 'E01', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 },
    { stage: 'collect', found: { easy: true, hard: true }, pending: null, collected: [], digits: ['0'] });
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  const app = start(); app.go('setup');
  button('새 게임 만들기').click();
  expect(loadState().game).toBeNull();
});
it('going to print saves the settings first', () => {
  const app = start();
  app.go('setup');
  const room0 = root.querySelector('#room0');
  room0.value = '놀이방';
  room0.dispatchEvent(new Event('input'));
  root.querySelector('.topbar [aria-label="QR 카드 인쇄"]').click();
  expect(loadState().settings.rooms[0].name).toBe('놀이방');
  expect(app.settings().rooms[0].name).toBe('놀이방');
  expect(app.screen).toBe('print');
});
it('the bottom print button also saves, but not when the code is wrong', () => {
  const app = start();
  app.go('setup');
  const code = root.querySelector('#code');
  code.value = '12';
  code.dispatchEvent(new Event('input'));
  button('QR 카드 인쇄하기').click();
  expect(app.screen).toBe('setup');
  expect(loadState().settings).toBeNull();
  expect(root.textContent).toContain('숫자 3자리를 넣어 주세요');
  code.value = '352';
  code.dispatchEvent(new Event('input'));
  button('QR 카드 인쇄하기').click();
  expect(loadState().settings.code).toBe('352');
  expect(app.screen).toBe('print');
});
