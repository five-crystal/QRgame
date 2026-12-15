import { it, expect } from 'vitest';
import { startScreen, externalBrowserUrl } from '../src/entry.js';

it('parent links open setup or print directly', () => {
  expect(startScreen('#parent')).toBe('setup');
  expect(startScreen('#print')).toBe('print');
  expect(startScreen('')).toBe('home');
  expect(startScreen('#whatever')).toBe('home');
});
it('KakaoTalk in-app browser is sent to the phone browser', () => {
  const href = 'https://five-crystal.github.io/QRgame/#print';
  const kakao = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 KAKAOTALK 10.4.5';
  expect(externalBrowserUrl(kakao, href)).toBe('kakaotalk://web/openExternal?url=' + encodeURIComponent(href));
  expect(externalBrowserUrl('Mozilla/5.0 (iPhone) Safari/604.1', href)).toBeNull();
});

it('the first touch anywhere unlocks speech once', async () => {
  const spoken = [];
  window.speechSynthesis = { speak: u => spoken.push(u), cancel() {}, resume() {}, getVoices: () => [], speaking: false, addEventListener() {} };
  globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  const { installSpeechUnlock } = await import('../src/audio/speech.js');
  installSpeechUnlock(document);
  document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  expect(spoken).toHaveLength(1);
});
