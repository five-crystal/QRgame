// 배경음악: 첫 터치 때 시작해서 작은 소리로 계속 반복한다. 안내 음성이 나오는 동안은 더 줄인다.
export const MUSIC_VOLUME = 0.25;
export const DUCK_VOLUME = 0.08;
const KEY = 'sgf1.music';
const BASE = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';

let el = null;
let started = false;

export function musicElement() {
  if (!el && typeof Audio !== 'undefined') {
    el = new Audio(`${BASE}sounds/bgm.mp3`);
    el.loop = true;
    el.preload = 'auto';
    el.volume = MUSIC_VOLUME;
  }
  return el;
}

export function isMusicOn() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}

/** 사용자 터치 안에서 불러야 폰이 소리를 허락한다. */
export function startMusic() {
  started = true;
  if (!isMusicOn()) return;
  const a = musicElement();
  a?.play()?.catch?.(() => {});
}

/** 카메라를 쓰고 나면 아이폰이 음악을 멈추기도 해서, 화면이 바뀔 때 다시 틀어 준다. */
export function resumeMusic() {
  if (started && isMusicOn() && el?.paused) el.play()?.catch?.(() => {});
}

export function setMusicOn(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* 저장 못 해도 지금은 적용 */ }
  if (!on) el?.pause();
  else if (started) startMusic();
}

export function duckMusic(on) {
  if (el) el.volume = on ? DUCK_VOLUME : MUSIC_VOLUME;
}
