// 산타 목소리 파일을 이 폰(IndexedDB)에 저장한다. 열쇠는 대사 문장 그대로.
const DB = 'sgf1-voice';
const STORE = 'clips';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no indexedDB')); return; }
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(mode, fn) {
  return openDb().then(db => new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const out = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(out?.result);
    t.onerror = () => reject(t.error);
  }));
}

export function saveClip(text, blob) {
  return tx('readwrite', s => s.put(blob, text));
}

export function clearClips() {
  return tx('readwrite', s => s.clear()).catch(() => {});
}

/** 저장된 파일 전부 → Map(문장 → 재생 주소). 저장소를 못 쓰면 빈 Map. */
export async function loadClipUrls() {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const map = new Map();
      const req = db.transaction(STORE).objectStore(STORE).openCursor();
      req.onsuccess = () => {
        const c = req.result;
        if (!c) { resolve(map); return; }
        map.set(c.key, URL.createObjectURL(c.value));
        c.continue();
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return new Map();
  }
}
