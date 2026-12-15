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

/** 한국어로 읽어 준다. 앞에 읽던 말은 끊는다. */
export function speak(text) {
  const s = synth();
  if (!s || !text) return;
  if (s.speaking || s.pending) s.cancel();
  s.resume?.(); // 안드로이드 크롬이 멈춤 상태로 남는 경우
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = 0.95;
  const v = findVoice();
  if (v) u.voice = v;
  s.speak(u);
}

/** iPhone은 사용자의 첫 터치 안에서 한 번 말해야 그 뒤로 소리가 난다. */
export function unlockSpeech() {
  const s = synth();
  if (!s) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.lang = 'ko-KR';
  u.volume = 0;
  s.speak(u);
}

/** 화면 어디든 처음 터치할 때 음성을 한 번 깨운다. */
export function installSpeechUnlock(doc) {
  const once = () => {
    unlockSpeech();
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
  if (typeof Audio === 'undefined' || /jsdom/i.test(navigator.userAgent)) return;
  try {
    const a = new Audio(`${BASE}sounds/${name}.wav`);
    a.play()?.catch?.(() => {});
  } catch {
    // 소리는 꼭 필요하지 않다.
  }
}
