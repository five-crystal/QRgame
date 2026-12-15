import { it, expect, beforeEach, afterEach, vi } from 'vitest';

const scannerMock = vi.hoisted(() => ({ onText: null, stops: 0, starts: 0, fail: null, detail: null }));
vi.mock('../src/qr/scanner.js', async importOriginal => {
  const real = await importOriginal();
  return {
    ...real,
    startScanner: vi.fn(async (_video, onText) => {
      scannerMock.starts++;
      if (scannerMock.fail) throw new real.ScannerError(scannerMock.fail, scannerMock.detail ?? scannerMock.fail);
      scannerMock.onText = onText;
      return { stop: () => { scannerMock.stops++; } };
    }),
  };
});

import { createScanGate } from '../src/qr/scanner.js';
import { createApp } from '../src/ui/router.js';
import * as scan from '../src/ui/screens/scan.js';
import * as room from '../src/ui/screens/room.js';
import { saveGame, loadState } from '../src/state/store.js';
import { initialProgress } from '../src/game/flow.js';

const game = { mode: 'together', easyFind: 'E02', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 };
const stub = name => ({ render: () => Object.assign(document.createElement('div'), { textContent: `stub:${name}` }) });
let root;
function start(progress = initialProgress()) {
  saveGame(game, progress);
  root = document.createElement('div');
  document.body.replaceChildren(root);
  const app = createApp(root, { scan, room, home: stub('home'), find: stub('find'), collect: stub('collect'), maze: stub('maze'), lock: stub('lock'), success: stub('success') });
  return app;
}
const button = text => [...root.querySelectorAll('button')].find(b => b.textContent.includes(text));
const flush = () => new Promise(r => setTimeout(r, 0));

beforeEach(() => { localStorage.clear(); Object.assign(scannerMock, { onText: null, stops: 0, starts: 0, fail: null, detail: null }); });
afterEach(() => vi.useRealTimers());

it('scan gate ignores the same QR within 2.5 s', () => {
  vi.useFakeTimers();
  const seen = []; const gate = createScanGate(t => seen.push(t));
  gate('SGF1:F02'); gate('SGF1:F02'); vi.advanceTimersByTime(2600); gate('SGF1:F02');
  expect(seen).toEqual(['SGF1:F02', 'SGF1:F02']);
});

it('after one successful scan the camera stops and a center result panel waits for the button', async () => {
  const app = start();
  app.go('scan'); await flush();
  expect(scannerMock.starts).toBe(1);
  scannerMock.onText('SGF1:S00');
  expect(scannerMock.stops).toBe(1);
  expect(root.textContent).toContain('성공했어!');
  expect(loadState().progress.stage).toBe('find');
  scannerMock.onText('SGF1:S00');               // 결과 창이 떠 있는 동안 무시
  expect(loadState().progress.stage).toBe('find');
  expect(root.textContent).not.toContain('처음부터 다시 할까');
  button('다음 QR 찾기').click();
  expect(app.screen).toBe('room');
});

it('a wrong card shows retry and restarts the camera', async () => {
  const p = { ...initialProgress(), stage: 'find' };
  const app = start(p);
  app.go('scan'); await flush();
  scannerMock.onText('SGF1:F01');
  expect(root.textContent).toContain('다시 찾아봐');
  button('다시 찍기').click(); await flush();
  expect(scannerMock.starts).toBe(2);
  expect(app.screen).toBe('scan');
});

it('a foreign QR says it is not ours', async () => {
  const app = start({ ...initialProgress(), stage: 'find' });
  app.go('scan'); await flush();
  scannerMock.onText('https://example.com');
  expect(root.textContent).toContain('산타 카드가 아니야');
});

it('start card mid-game offers continue or restart', async () => {
  const app = start({ ...initialProgress(), stage: 'collect', digits: ['0'] });
  app.go('scan'); await flush();
  scannerMock.onText('SGF1:S00');
  expect(button('이어서 하기')).toBeTruthy();
  button('처음부터').click();
  expect(loadState().progress.stage).toBe('find');
  expect(loadState().progress.digits).toEqual([]);
  expect(app.screen).toBe('room');
});

it('scan screen shows retry when camera is denied', async () => {
  scannerMock.fail = 'denied';
  const app = start();
  app.go('scan'); await flush();
  expect(root.textContent).toContain('카메라를 허용해 주세요');
  scannerMock.fail = null;
  button('다시 시도').click(); await flush();
  expect(scannerMock.starts).toBe(2);
  expect(root.textContent).not.toContain('카메라를 허용해 주세요');
});

it('leaving the scan screen stops the camera', async () => {
  const app = start();
  app.go('scan'); await flush();
  app.go('room');
  expect(scannerMock.stops).toBe(1);
});

it('room screen: before start asks for the start QR, then names the room', () => {
  const app = start();
  app.go('room');
  expect(root.textContent).toContain('시작 QR');
  button('QR 찍기').click();
  expect(app.screen).toBe('scan');
  const app2 = start({ ...initialProgress(), stage: 'find' });
  app2.go('room');
  expect(root.textContent).toContain('거실');
  button('도착했어').click();
  expect(app2.screen).toBe('find');
});

it('an unknown camera error retries once by itself, then shows the reason', async () => {
  vi.useFakeTimers();
  scannerMock.fail = 'other';
  scannerMock.detail = 'NotReadableError: Could not start video source';
  start().go('scan');
  await vi.advanceTimersByTimeAsync(0);
  expect(root.querySelector('.result-panel')).toBeNull();
  await vi.advanceTimersByTimeAsync(1000);
  expect(scannerMock.starts).toBe(2);
  expect(root.textContent).toContain('카메라를 켜지 못했어요');
  expect(root.querySelector('.error-detail').textContent).toContain('NotReadableError');
});
it('a camera another app is using gets its own advice', async () => {
  const { classifyCameraError } = await import('../src/qr/scanner.js');
  expect(classifyCameraError({ name: 'NotReadableError', message: 'Could not start video source' }).reason).toBe('busy');
  expect(classifyCameraError({ name: 'NotAllowedError' }).reason).toBe('denied');
  expect(classifyCameraError('Camera not found.').reason).toBe('nocamera');
});
