// 받침에 따라 조사를 고른다. 한글이 아니면 받침 없음으로 본다.
function finalConsonant(word) {
  const ch = (word ?? '').trim().slice(-1);
  const code = ch.charCodeAt(0) - 0xac00;
  if (Number.isNaN(code) || code < 0 || code > 11171) return 0;
  return code % 28;
}

/** "거실로", "주방으로" (ㄹ 받침은 "로") */
export function withRo(word) {
  const f = finalConsonant(word);
  return word + (f === 0 || f === 8 ? '로' : '으로');
}

/** "우유는", "달걀 2개는" */
export function withEunNeun(word) {
  return word + (finalConsonant(word) === 0 ? '는' : '은');
}
