// 앱 첫 진입: 부모용 바로가기 주소와 카카오톡 안 브라우저 처리.

const PARENT_LINKS = { '#parent': 'setup', '#print': 'print' };

/** 주소 끝(#parent, #print)으로 첫 화면을 고른다. */
export function startScreen(hash) {
  return PARENT_LINKS[hash] ?? 'home';
}

/** 카카오톡 안 브라우저면 휴대폰 기본 브라우저로 여는 주소. 아니면 null. */
export function externalBrowserUrl(userAgent, href) {
  if (/KAKAOTALK/i.test(userAgent)) return 'kakaotalk://web/openExternal?url=' + encodeURIComponent(href);
  return null;
}
