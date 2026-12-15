// 카드 그림. Task 11에서 실제 그림으로 바뀐다. 지금은 색 동그라미.
import { cardById } from '../../data/cards.js';

const COLORS = {
  red: '#C8432F', yellow: '#F2C14E', purple: '#6B4C9A', orange: '#E8873A', green: '#7DA84A', blue: '#3F5FA8',
};

export function cardPicture(id, size = 48) {
  const c = cardById(id);
  const fill = c?.color ? COLORS[c.color] : '#E9DFCB';
  const r = size / 2 - 3;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="${fill}" stroke="#2A2522" stroke-width="2.5"/></svg>`;
}

export const SWATCH = COLORS;
