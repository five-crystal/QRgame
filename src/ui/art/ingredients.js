// 재료 11종. 수량 카드(달걀 1·2·3개 등)는 같은 재료 그림을 쓴다. 숫자는 화면/카드에서 따로 적는다.
import { cardById } from '../../data/cards.js';

const INK = '#2A2522';
const wrap = (body, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const BY_NAME = {
  우유: `<path d="M16 14l4-7h8l4 7v28H16z" fill="#FFFDF7"/><path d="M16 14h16"/><rect x="16" y="22" width="16" height="12" fill="#3F5FA8"/><path d="M21 28c2-2 4-2 6 0" stroke="#FFFDF7" stroke-width="2"/>`,
  딸기: `<path d="M24 42c-8-4-15-13-14-21 1-6 7-8 14-8s13 2 14 8c1 8-6 17-14 21z" fill="#E03B3B"/><path d="M14 13c3 4 7 4 10 0 3 4 7 4 10 0-2-3-6-5-10-5s-8 2-10 5z" fill="#4E8A3E"/>`,
  밀가루: `<path d="M12 16c0-3 3-6 6-6h12c3 0 6 3 6 6v24H12z" fill="#EFE6D2"/><path d="M14 10c3 3 7 3 10 0 3 3 7 3 10 0"/><path d="M24 22v12M19 25l5 4 5-4M19 31l5 3 5-3" stroke="#C49A3A" stroke-width="2"/>`,
  버터: `<path d="M8 22l10-8h22v14l-10 8H8z" fill="#F7DC6F"/><path d="M8 22h22l10-8M30 22v14"/>`,
  바나나: `<path d="M8 14c2 14 12 24 30 22 3-1 3-4 0-4-13 0-21-8-24-19-1-3-6-3-6 1z" fill="#F2C94C"/><path d="M8 14 7 9" stroke="#6B4428"/>`,
  당근: `<path d="M8 42 28 14c4-5 11 0 8 6L12 44c-2 1-5 0-4-2z" fill="#F08A24"/><path d="M33 13c-1-5 0-8 3-10M34 14c4-3 8-2 10 0M34 13c2-4 6-6 9-5" stroke="#4E8A3E"/><path d="M18 32l4 2M24 24l4 2" stroke-width="2"/>`,
  생선: `<path d="M6 24c6-9 18-11 28-4l8-6v20l-8-6C24 35 12 33 6 24z" fill="#7FA7C9"/><circle cx="14" cy="22" r="1.8" fill="${INK}" stroke="none"/><path d="M20 18c2 4 2 8 0 12" stroke-width="2"/>`,
  달걀: `<path d="M24 6c8 0 14 13 14 22 0 8-6 14-14 14s-14-6-14-14c0-9 6-22 14-22z" fill="#FFFDF7"/><path d="M17 20c1-4 3-7 5-8" stroke-width="2"/>`,
  초콜릿: `<rect x="10" y="8" width="28" height="34" rx="3" fill="#6B4428"/><path d="M10 19h28M10 30h28M24 8v34" stroke="#3F2716" stroke-width="2"/><path d="M10 34l8 8H10z" fill="#C8432F"/>`,
  사과: `<path d="M24 14c-4-3-14-3-15 8-1 9 5 19 10 19 2 0 3-1 5-1s3 1 5 1c5 0 11-10 10-19-1-11-11-11-15-8z" fill="#D33A2C"/><path d="M24 14c0-4 1-7 3-9" stroke="#6B4428"/><path d="M26 10c3-4 8-4 10-2-3 3-7 4-10 2z" fill="#4E8A3E"/>`,
  설탕: `<path d="M4 28c0 7 6 11 15 11s15-4 15-11z" fill="#C8432F"/><path d="M7 28c2-7 7-11 12-11s10 4 12 11z" fill="#FFFDF7"/><path d="M13 23h1M19 21h1M24 24h1" stroke-width="2"/><path d="M34 31l11-5" stroke-width="4"/>`,
};

export function ingredientSvg(cardId, size = 48) {
  const name = cardById(cardId)?.name;
  return wrap(BY_NAME[name] ?? '<circle cx="24" cy="24" r="16" fill="#E9DFCB"/>', size);
}
