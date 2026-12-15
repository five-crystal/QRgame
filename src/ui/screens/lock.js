import { h } from '../dom.js';
import { icon } from '../art/icons.js';
import { speak } from '../../audio/speech.js';
import { LOCK_LINE } from '../../audio/lines.js';

export function render(app) {
  const { progress } = app.state;
  const rooms = app.settings().rooms;
  const say = () => speak(LOCK_LINE);

  const el = h('main', { class: 'screen' },
    h('div', { class: 'topbar' },
      h('span', { class: 'topbar-title' }, `${rooms[2].name} · 자물쇠`),
      h('button', { class: 'speak-btn', type: 'button', 'aria-label': '다시 듣기', html: icon('speaker', 20), onClick: say })),
    h('section', { class: 'panel lock-panel' },
      h('span', { class: 'lock-icon', html: icon('lock', 56) }),
      h('div', { class: 'lock-digits' }, [0, 1, 2].map(i => h('div', { class: 'lock-slot' },
        h('span', { class: 'lock-digit' }, progress.digits[i] ?? '?'),
        h('span', { class: 'muted small' }, rooms[i < 2 ? i : 1].name)))),
    ),
    h('p', { class: 'center lock-msg' }, '진짜 자물쇠의 숫자를 맞춰 봐. 열리면 상자 안의 마지막 QR을 찍어!'),
    h('div', { class: 'spacer' }),
    h('button', { class: 'btn btn-primary', type: 'button', onClick: () => app.go('scan') }, h('span', { html: icon('camera', 28) }), '상자 안 QR 찍기'),
  );
  setTimeout(say, 300);
  return el;
}
