const INK = '#2A2522';
const S = `fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"`;

// 작은 UI 아이콘 (24 그리드, 글자색을 따른다)
const UI = {
  speaker: `<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>`,
  lock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>`,
  back: `<path d="M15 5l-7 7 7 7"/>`,
  arrowN: `<path d="M5 15l7-7 7 7"/>`,
  arrowS: `<path d="M5 9l7 7 7-7"/>`,
  arrowW: `<path d="M15 5l-7 7 7 7"/>`,
  arrowE: `<path d="M9 5l7 7-7 7"/>`,
  gear: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>`,
  music: `<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>`,
  musicOff: `<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/>`,
  check: `<path d="M5 12l5 5 9-10"/>`,
  camera: `<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><rect x="8" y="8" width="8" height="8" rx="1"/>`,
  print: `<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/>`,
  people: `<circle cx="8" cy="8" r="3.5"/><circle cx="17" cy="8" r="3"/><path d="M2 21c.5-5 3-7.5 6-7.5s5.5 2.5 6 7.5"/><path d="M13 19c.5-3.5 2-5.5 4-5.5s3.5 2 4 5.5"/>`,
};

// 공간 아이콘 (64 그리드, 색을 칠한 그림)
const ROOMS = {
  sofa: `<rect x="12" y="16" width="40" height="20" rx="5" fill="#1F4D3A"/><rect x="6" y="28" width="52" height="16" rx="5" fill="#2F6A50"/><rect x="4" y="25" width="10" height="21" rx="4" fill="#1F4D3A"/><rect x="50" y="25" width="10" height="21" rx="4" fill="#1F4D3A"/><path d="M11 46v6M53 46v6"/><rect x="22" y="21" width="9" height="8" rx="2.5" fill="#C8432F"/><rect x="33" y="22" width="9" height="7" rx="2.5" fill="#F2C14E"/>`,
  pot: `<path d="M10 26h44v18a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z" fill="#C8432F"/><path d="M6 26h52"/><path d="M22 26v-4a10 10 0 0 1 20 0v4" fill="#D9543F"/><path d="M28 12c0-3 4-3 4-6M36 13c0-3 4-3 4-6" stroke-width="2"/>`,
  bed: `<rect x="6" y="30" width="52" height="16" rx="3" fill="#FFFDF7"/><rect x="6" y="22" width="14" height="10" rx="3" fill="#F2C14E"/><path d="M20 30h38v-6a4 4 0 0 0-4-4H20z" fill="#1F4D3A"/><path d="M6 14v38M58 36v16"/>`,
  door: `<rect x="16" y="6" width="32" height="52" rx="3" fill="#C8432F"/><rect x="22" y="12" width="20" height="16" rx="2" fill="#E9DFCB"/><circle cx="41" cy="36" r="2.5" fill="${INK}"/><path d="M10 58h44"/>`,
  tree: `<path d="M32 4l14 18h-8l12 16h-9l11 14H12l11-14h-9l12-16h-8z" fill="#1F4D3A"/><rect x="28" y="52" width="8" height="8" fill="#8A5A3B"/><circle cx="32" cy="6" r="3" fill="#F2C14E"/><circle cx="26" cy="30" r="2.5" fill="#C8432F"/><circle cx="38" cy="42" r="2.5" fill="#F2C14E"/>`,
  wave: `<path d="M4 26c6-6 10-6 14 0s8 6 14 0 10-6 14 0 8 6 14 0" fill="none" stroke="#3F5FA8" stroke-width="4"/><path d="M4 40c6-6 10-6 14 0s8 6 14 0 10-6 14 0 8 6 14 0" fill="none" stroke="#3F5FA8" stroke-width="4"/><path d="M4 54c6-6 10-6 14 0s8 6 14 0 10-6 14 0 8 6 14 0" fill="none" stroke="#3F5FA8" stroke-width="4"/>`,
  star: `<path d="M32 5l8 17 18 2-13 13 4 19-17-9-17 9 4-19L6 24l18-2z" fill="#F2C14E"/>`,
  box: `<rect x="10" y="26" width="44" height="30" rx="3" fill="#C8432F"/><rect x="6" y="18" width="52" height="10" rx="3" fill="#D9543F"/><rect x="28" y="18" width="8" height="38" fill="#1F4D3A"/><path d="M32 18c-8-12-18-6-11 0zM32 18c8-12 18-6 11 0z" fill="#1F4D3A"/>`,
};

export const ROOM_ICON_LABELS = { sofa: '소파', pot: '냄비', bed: '침대', door: '문', tree: '트리', wave: '물결', star: '별', box: '상자' };

export function icon(name, size = 24) {
  if (ROOMS[name]) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ROOMS[name]}</svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" ${S} aria-hidden="true">${UI[name] ?? ''}</svg>`;
}

/** 시작 화면의 선물 상자 그림 */
export function giftArt(size = 148) {
  return `<svg width="${size}" height="${Math.round(size * 128 / 148)}" viewBox="0 0 148 128" aria-hidden="true">
<rect x="20" y="52" width="108" height="70" rx="6" fill="#C8432F" stroke="${INK}" stroke-width="3"/>
<rect x="12" y="38" width="124" height="22" rx="5" fill="#D9543F" stroke="${INK}" stroke-width="3"/>
<rect x="64" y="38" width="20" height="84" fill="#1F4D3A" stroke="${INK}" stroke-width="3"/>
<path d="M74 38 C 56 10, 34 22, 50 36 Z" fill="#1F4D3A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M74 38 C 92 10, 114 22, 98 36 Z" fill="#1F4D3A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<circle cx="30" cy="16" r="3" fill="${INK}"/><circle cx="122" cy="10" r="2.5" fill="${INK}"/><circle cx="134" cy="30" r="2" fill="${INK}"/></svg>`;
}
