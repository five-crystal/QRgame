import { duckMusic } from './music.js';

let koVoice = null;

function synth() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

function findVoice() {
  const s = synth();
  if (!s) return null;
  koVoice = s.getVoices().find(v => v.lang?.toLowerCase().startsWith('ko')) ?? koVoice;
  return koVoice;
}

if (synth()) synth().addEventListener?.('voiceschanged', findVoice);

// 소리는 하나의 audio 요소를 계속 쓴다. 아이폰은 첫 터치 때 한 번 깨운 요소만 나중에 소리를 낸다.
let voiceEl = null;
let fxEl = null;
let clips = new Map();
const isTestEnv = () => typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);

function element(which) {
  if (typeof Audio === 'undefined') return null;
  if (which === 'voice') return (voiceEl ??= new Audio());
  return (fxEl ??= new Audio());
}

/** 산타 목소리 파일 목록: Map(대사 문장 → 재생 주소) */
export function setVoiceClips(map) {
  clips = map ?? new Map();
}

export function hasVoiceClip(text) {
  return clips.has(text);
}

/** 한국어로 읽어 준다. 산타 녹음이 있으면 녹음을, 없으면 기계 음성을. 앞에 하던 말은 끊는다. */
export function speak(text) {
  if (!text) return;
  const s = synth();
  const clip = clips.get(text);
  const el = element('voice');
  if (el && !el.paused) el.pause();
  if (clip && el) {
    if (s && (s.speaking || s.pending)) s.cancel();
    el.src = clip;
    duckMusic(true);
    el.onended = el.onerror = () => duckMusic(false);
    el.play()?.catch?.(() => duckMusic(false));
    return;
  }
  if (!s) return;
  if (s.speaking || s.pending) s.cancel();
  s.resume?.(); // 안드로이드 크롬이 멈춤 상태로 남는 경우
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = 0.95;
  const v = findVoice();
  if (v) u.voice = v;
  u.onend = u.onerror = () => duckMusic(false);
  duckMusic(true);
  s.speak(u);
}

/** iPhone은 사용자의 첫 터치 안에서 한 번 말해야 그 뒤로 소리가 난다. */
export function unlockSpeech() {
  const s = synth();
  if (!s) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.lang = 'ko-KR';
  u.volume = 0;
  u.onend = u.onerror = () => duckMusic(false);
  duckMusic(true);
  s.speak(u);
}

/** 화면 어디든 처음 터치할 때 음성을 한 번 깨운다. */
export function installSpeechUnlock(doc) {
  const once = () => {
    unlockSpeech();
    for (const which of ['voice', 'fx']) {
      const el = element(which);
      if (!el || isTestEnv()) continue;
      if (!el.src) el.src = `${BASE}sounds/correct.wav`;
      el.muted = true;
      el.play()?.then?.(() => { el.pause(); el.muted = false; }, () => { el.muted = false; });
    }
    doc.removeEventListener('pointerdown', once, true);
    doc.removeEventListener('touchend', once, true);
  };
  doc.addEventListener('pointerdown', once, true);
  doc.addEventListener('touchend', once, true);
}

/** 한국어 음성이 있는지. 목록을 아직 못 받았으면 있다고 본다. */
export function hasKoreanVoice() {
  const s = synth();
  if (!s) return false;
  const voices = s.getVoices();
  return voices.length === 0 || voices.some(v => v.lang?.toLowerCase().startsWith('ko'));
}

const BASE = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';

export function playSound(name) {
  if (typeof Audio === 'undefined' || isTestEnv()) return;
  try {
    const a = element('fx');
    a.src = `${BASE}sounds/${name}.wav`;
    a.play()?.catch?.(() => {});
  } catch {
    // 소리는 꼭 필요하지 않다.
  }
}
