// 과일 12종. 48칸 그리드, 굵은 잉크 외곽선, 단색 채움.
const INK = '#2A2522';
const LEAF = '#4E8A3E';
const STEM = '#6B4428';

const wrap = (body, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const apple = fill => `<path d="M24 14c-4-3-14-3-15 8-1 9 5 19 10 19 2 0 3-1 5-1s3 1 5 1c5 0 11-10 10-19-1-11-11-11-15-8z" fill="${fill}"/><path d="M24 14c0-4 1-7 3-9" stroke="${STEM}"/><path d="M26 10c3-4 8-4 10-2-3 3-7 4-10 2z" fill="${LEAF}"/>`;

const BODIES = {
  F01: apple('#D33A2C'),
  F02: `<path d="M8 14c2 14 12 24 30 22 3-1 3-4 0-4-13 0-21-8-24-19-1-3-6-3-6 1z" fill="#F2C94C"/><path d="M8 14 7 9" stroke="${STEM}"/><path d="M14 13c3 9 9 16 19 18"/>`,
  F03: `<path d="M24 10c0-3 2-5 4-6" stroke="${STEM}"/><path d="M25 8c4-3 9-2 10 1-4 2-7 2-10-1z" fill="${LEAF}"/>${[[18,16],[30,16],[24,17],[14,24],[24,25],[34,24],[19,32],[29,32],[24,39]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#7A4A9E"/>`).join('')}`,
  F04: `<circle cx="24" cy="27" r="15" fill="#F08A24"/><path d="M24 12c-1-3 0-5 2-6" stroke="${STEM}"/><path d="M25 11c3-4 8-3 9-1-3 3-6 3-9 1z" fill="${LEAF}"/><circle cx="19" cy="22" r="1" fill="${INK}" stroke="none"/><circle cx="28" cy="30" r="1" fill="${INK}" stroke="none"/><circle cx="30" cy="21" r="1" fill="${INK}" stroke="none"/>`,
  F05: apple('#8CC63F'),
  F06: `<path d="M8 6c6 1 9 4 10 9" stroke="${STEM}"/>${[[16,22],[31,20],[23,33],[36,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#3F5FA8"/><path d="M${x-2} ${y-3}l2 2 2-2" stroke-width="2"/>`).join('')}`,
  F07: `<path d="M24 42c-8-4-15-13-14-21 1-6 7-8 14-8s13 2 14 8c1 8-6 17-14 21z" fill="#E03B3B"/><path d="M14 13c3 4 7 4 10 0 3 4 7 4 10 0-2-3-6-5-10-5s-8 2-10 5z" fill="${LEAF}"/>${[[18,21],[24,24],[30,21],[20,30],[28,30],[24,36]].map(([x,y])=>`<path d="M${x} ${y}v1.5" stroke="#FFE9A8" stroke-width="2"/>`).join('')}`,
  F08: `<path d="M8 24c0-8 7-13 16-13s16 5 16 13-7 13-16 13S8 32 8 24z" fill="#F5D63D"/><path d="M8 24H4M40 24h4"/><path d="M15 20c2-3 5-4 8-4" stroke-width="2"/>`,
  F09: `<circle cx="24" cy="24" r="17" fill="#8A6A3F"/><circle cx="24" cy="24" r="13" fill="#7BC043"/><circle cx="24" cy="24" r="4.5" fill="#F4F1C9"/>${Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return `<circle cx="${(24+Math.cos(a)*8).toFixed(1)}" cy="${(24+Math.sin(a)*8).toFixed(1)}" r="1.1" fill="${INK}" stroke="none"/>`;}).join('')}`,
  F10: `<path d="M16 30c2-12 6-20 14-25M32 31c0-12-1-20-2-26" stroke="${STEM}"/><path d="M30 5c4-2 9 0 10 3-4 2-8 1-10-3z" fill="${LEAF}"/><circle cx="15" cy="34" r="8" fill="#C8102E"/><circle cx="33" cy="35" r="8" fill="#C8102E"/><path d="M12 31a3 3 0 0 1 3-3M30 32a3 3 0 0 1 3-3" stroke="#FFFDF7" stroke-width="2"/>`,
  F11: `<circle cx="24" cy="26" r="16" fill="#B5D98A"/><path d="M14 16c6 4 7 16 0 21M24 12v29M34 16c-6 4-7 16 0 21M10 26h28" stroke="#FFFDF7" stroke-width="2"/><path d="M24 10V6" stroke="${STEM}"/>`,
  F12: `<path d="M24 12c10 0 16 7 16 15s-7 14-16 14S8 35 8 27s6-15 16-15z" fill="#8E3B76"/><path d="M24 13c-3 8-3 19 0 27" stroke-width="2"/><path d="M24 12c0-3 1-5 3-7" stroke="${STEM}"/><path d="M26 9c3-3 7-3 9-1-3 2-6 3-9 1z" fill="${LEAF}"/>`,
};

export function fruitSvg(cardId, size = 48) {
  return wrap(BODIES[cardId] ?? '<circle cx="24" cy="24" r="16" fill="#E9DFCB"/>', size);
}
