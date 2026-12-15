import { speak, playSound } from '../audio/speech.js';
import { spokenText } from '../audio/lines.js';

const POSITIVE = new Set(['ok', 'stageClear', 'started', 'success']);

export function isPositive(kind) {
  return POSITIVE.has(kind);
}

/** 결과를 소리와 음성으로 알려준다. */
export function announce(feedback) {
  if (isPositive(feedback.kind)) playSound('correct');
  else if (feedback.kind !== 'already' && feedback.kind !== 'restartPrompt') playSound('wrong');
  speak(spokenText(feedback));
}
