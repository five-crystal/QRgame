import { it, expect, beforeEach, vi } from 'vitest';
import { createApp } from '../src/ui/router.js';
import * as home from '../src/ui/screens/home.js';
import * as voice from '../src/ui/screens/voice.js';
import { savePrepared, loadState } from '../src/state/store.js';
import { setVoiceClips, speak } from '../src/audio/speech.js';
import { START_LINE } from '../src/audio/lines.js';

const prepared = { mode: 'together', easyFind: 'E03', hardFind: 'H05', recipe: 'R04', proverb: 'P02', mazeSize: 7, mazeSeed: 99 };
const stub = name => ({ render: () => Object.assign(document.createElement('div'), { textContent: `stub:${name}` }) });
let root;
const open = name => {
  root = document.createElement('div');
  document.body.replaceChildren(root);
  const app = createApp(root, { home, voice, room: stub('room'), setup: stub('setup') });
  app.go(name);
  return app;
};
beforeEach(() => { localStorage.clear(); setVoiceClips(new Map()); });

it('함께 하기 starts a fresh shuffled game even if an old Christmas game was prepared', () => {
  savePrepared(prepared);
  const app = open('home');
  [...root.querySelectorAll('button')].find(b => b.textContent.includes('함께 하기')).click();
  expect(app.state.game.mode).toBe('together');
  expect(app.state.game).not.toEqual(prepared);
});
it('voice screen prepares a together game once and lists every line', () => {
  open('voice');
  const saved = loadState().prepared;
  expect(saved.mode).toBe('together');
  expect(root.querySelectorAll('[data-line]')).toHaveLength(24);
  expect(root.textContent).toContain(START_LINE);
  expect(root.querySelector('input[type=file]')).not.toBeNull();
  open('voice');
  expect(loadState().prepared).toEqual(saved);
});
it('speak plays the Santa recording when one exists for the line', () => {
  const synthSpeak = vi.fn();
  window.speechSynthesis = { speak: synthSpeak, cancel() {}, resume() {}, getVoices: () => [], addEventListener() {} };
  globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
  setVoiceClips(new Map([[START_LINE, 'blob:santa-1']]));
  speak(START_LINE);
  expect(play).toHaveBeenCalled();
  expect(synthSpeak).not.toHaveBeenCalled();
  speak('녹음 없는 문장');
  expect(synthSpeak).toHaveBeenCalledTimes(1);
  play.mockRestore();
});
