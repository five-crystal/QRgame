import { it, expect, vi } from 'vitest';

const spoken = vi.hoisted(() => []);
vi.mock('../src/audio/speech.js', async importOriginal => {
  const real = await importOriginal();
  return { ...real, speak: text => spoken.push(text) };
});

import { createApp } from '../src/ui/router.js';
import * as collect from '../src/ui/screens/collect.js';
import { saveGame } from '../src/state/store.js';
import { initialProgress } from '../src/game/flow.js';

const game = { mode: 'together', easyFind: 'E02', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 5 };
const stub = { render: () => document.createElement('div') };

it('the recipe is read aloud only the first time the collect screen opens', () => {
  vi.useFakeTimers();
  saveGame(game, { ...initialProgress(), stage: 'collect' });
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  const app = createApp(root, { collect, scan: stub });
  app.go('collect'); vi.advanceTimersByTime(500);
  app.go('scan'); app.go('collect'); vi.advanceTimersByTime(500);
  app.go('scan'); app.go('collect'); vi.advanceTimersByTime(500);
  expect(spoken.filter(t => t.startsWith('오늘의 레시피'))).toHaveLength(1);
  root.querySelector('[aria-label="레시피 듣기"]').click();
  expect(spoken.filter(t => t.startsWith('오늘의 레시피'))).toHaveLength(2);
  vi.useRealTimers();
});
