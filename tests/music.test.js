import { it, expect, beforeEach, vi } from 'vitest';

const sounds = vi.hoisted(() => []);
vi.mock('../src/audio/speech.js', async importOriginal => {
  const real = await importOriginal();
  return { ...real, playSound: name => sounds.push(name) };
});

import { startMusic, setMusicOn, isMusicOn, duckMusic, musicElement, MUSIC_VOLUME, DUCK_VOLUME } from '../src/audio/music.js';
import { createApp } from '../src/ui/router.js';
import * as success from '../src/ui/screens/success.js';
import * as home from '../src/ui/screens/home.js';
import { saveGame } from '../src/state/store.js';
import { initialProgress } from '../src/game/flow.js';

let play;
beforeEach(() => {
  localStorage.clear();
  sounds.length = 0;
  play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  setMusicOn(true);
});

it('background music loops quietly once started', () => {
  startMusic();
  const el = musicElement();
  expect(el.loop).toBe(true);
  expect(el.volume).toBeCloseTo(MUSIC_VOLUME);
  expect(el.src).toContain('sounds/bgm.mp3');
  expect(play).toHaveBeenCalled();
});
it('music gets quieter while a voice line plays', () => {
  startMusic();
  duckMusic(true);
  expect(musicElement().volume).toBeCloseTo(DUCK_VOLUME);
  duckMusic(false);
  expect(musicElement().volume).toBeCloseTo(MUSIC_VOLUME);
});
it('turning music off is remembered and stops it', () => {
  startMusic();
  setMusicOn(false);
  expect(isMusicOn()).toBe(false);
  expect(localStorage.getItem('sgf1.music')).toBe('off');
  play.mockClear();
  startMusic();
  expect(play).not.toHaveBeenCalled();
});
it('home has a music on/off button', () => {
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  createApp(root, { home }).go('home');
  const btn = root.querySelector('[data-music]');
  expect(btn.getAttribute('aria-label')).toBe('배경음악 끄기');
  btn.click();
  expect(isMusicOn()).toBe(false);
  expect(btn.getAttribute('aria-label')).toBe('배경음악 켜기');
});
it('the mission success screen plays fireworks once', () => {
  saveGame({ mode: 'together', easyFind: 'E01', hardFind: 'H01', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 }, { ...initialProgress(), stage: 'done' });
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  createApp(root, { success }).go('success');
  expect(sounds).toEqual(['fireworks']);
});
