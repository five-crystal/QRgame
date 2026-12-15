const KEYS = { settings: 'sgf1.settings', game: 'sgf1.game', progress: 'sgf1.progress', prepared: 'sgf1.prepared' };

export const DEFAULT_SETTINGS = Object.freeze({
  rooms: [{ name: '거실', icon: 'sofa' }, { name: '주방', icon: 'pot' }, { name: '트리 밑', icon: 'tree' }],
  code: '000',
  giftPlace: '엄마 아빠에게 물어봐! 산타 할아버지가 알려주셨대',
});

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장 공간이 없거나 사생활 보호 모드: 게임은 계속하고 저장만 건너뛴다.
  }
}

export function loadState() {
  return { settings: read(KEYS.settings), game: read(KEYS.game), progress: read(KEYS.progress), prepared: read(KEYS.prepared) };
}

export function saveSettings(settings) {
  write(KEYS.settings, settings);
}

export function saveGame(game, progress) {
  write(KEYS.game, game);
  write(KEYS.progress, progress);
}

/** 크리스마스 당일 판: '함께 하기'를 누르면 늘 이 판으로 한다(산타 목소리 대사와 맞추려고). */
export function savePrepared(game) {
  write(KEYS.prepared, game);
}

export function clearPrepared() {
  localStorage.removeItem(KEYS.prepared);
}

export function clearGame() {
  localStorage.removeItem(KEYS.game);
  localStorage.removeItem(KEYS.progress);
}

export function validateCode(code) {
  return typeof code === 'string' && /^\d{3}$/.test(code);
}

const filled = s => typeof s === 'string' && s.trim() !== '';

/** 저장된 설정의 빈 칸을 기본값으로 채운 실제 사용 설정 */
export function effectiveSettings(saved) {
  const d = DEFAULT_SETTINGS;
  if (!saved) return structuredClone({ ...d });
  return {
    rooms: d.rooms.map((def, i) => {
      const r = saved.rooms?.[i];
      return { name: filled(r?.name) ? r.name.trim() : def.name, icon: r?.icon || def.icon };
    }),
    code: validateCode(saved.code) ? saved.code : d.code,
    giftPlace: filled(saved.giftPlace) ? saved.giftPlace.trim() : d.giftPlace,
  };
}

/** 설정 화면에서 저장해도 되는지 */
export function isSettingsValid(s) {
  return !!s && Array.isArray(s.rooms) && s.rooms.length === 3 && s.rooms.every(r => filled(r.name)) && validateCode(s.code);
}
