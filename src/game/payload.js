import { cardById } from '../data/cards.js';

const PREFIX = 'SGF1:';

export function encodePayload(id) {
  return PREFIX + id;
}

/** QR 글자를 카드 ID로. 이 게임의 카드가 아니면 null. */
export function decodePayload(text) {
  if (typeof text !== 'string') return null;
  const t = text.trim();
  if (!t.startsWith(PREFIX)) return null;
  const id = t.slice(PREFIX.length);
  return cardById(id) ? id : null;
}
