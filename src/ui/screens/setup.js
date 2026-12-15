import { h } from '../dom.js';
import { icon, ROOM_ICON_LABELS } from '../art/icons.js';
import { ROOM_ICONS } from '../../data/roomIcons.js';
import { saveSettings, clearGame, isSettingsValid, validateCode } from '../../state/store.js';
import { hasKoreanVoice } from '../../audio/speech.js';

const ROOM_ROLES = ['찾아 찍기 공간', '재료 + 미로 공간', '자물쇠 상자 있는 곳'];

export function render(app) {
  const draft = structuredClone(app.settings());

  /** 저장한 뒤 다음 화면으로. 입력이 틀렸으면 저장하지 않고 이 화면에 남아 오류를 보여준다. */
  const saveAndGo = screen => () => {
    if (!isSettingsValid(draft)) {
      validate();
      error.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      return;
    }
    saveSettings(draft);
    app.setState({ savedSettings: structuredClone(draft) });
    app.go(screen);
  };
  const saveBtn = h('button', { class: 'btn btn-primary', type: 'button', onClick: saveAndGo('home') }, '저장하고 돌아가기');
  const error = h('p', { class: 'field-error', role: 'alert' });
  const notice = h('p', { class: 'muted small', role: 'status' });

  const validate = () => {
    const msgs = [];
    if (!validateCode(draft.code)) msgs.push('숫자 3자리를 넣어 주세요');
    if (!draft.rooms.every(r => r.name.trim())) msgs.push('공간 이름을 모두 적어 주세요');
    error.textContent = msgs.join(' · ');
    saveBtn.disabled = msgs.length > 0;
  };

  const roomRow = i => {
    const input = h('input', { id: `room${i}`, class: 'input', value: draft.rooms[i].name, maxlength: '12',
      onInput: e => { draft.rooms[i].name = e.target.value; validate(); } });
    const icons = ROOM_ICONS.map(key => h('button', {
      type: 'button', class: 'icon-pick', 'data-room': String(i), 'data-icon': key,
      'aria-label': ROOM_ICON_LABELS[key], 'aria-pressed': String(draft.rooms[i].icon === key), html: icon(key, 30),
      onClick: e => {
        draft.rooms[i].icon = key;
        e.currentTarget.parentElement.querySelectorAll('.icon-pick').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.icon === key)));
      },
    }));
    return h('div', { class: 'room-row' },
      h('label', { for: `room${i}`, class: 'muted small' }, `${i + 1}. ${ROOM_ROLES[i]}`),
      input,
      h('div', { class: 'icon-picks' }, icons));
  };

  const el = h('main', { class: 'screen setup' },
    h('div', { class: 'stack-4' },
      h('div', { class: 'topbar' },
        h('h1', { class: 'title-l pine' }, '게임 준비하기'),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'QR 카드 인쇄', title: 'QR 카드 인쇄', html: icon('print', 22), onClick: saveAndGo('print') })),
      h('span', { class: 'muted small' }, '아이들 몰래 채워 주세요. 비워 두면 기본값으로 진행해요.')),
    !hasKoreanVoice() && h('p', { class: 'warn' }, '이 폰에는 한국어 음성이 없어서 소리 안내가 나오지 않아요. 글자로만 진행돼요.'),
    h('section', { class: 'stack-10' },
      h('h2', { class: 'title-s' }, '놀이 공간'),
      [0, 1, 2].map(roomRow),
      h('span', { class: 'muted small' }, '펜션이면 "놀이방", "수영장"처럼 바꿔 쓰세요. 이름은 음성으로 읽어줘요.')),
    h('section', { class: 'stack-10' },
      h('label', { for: 'code', class: 'title-s' }, '자물쇠 비밀번호 (3자리)'),
      h('input', { id: 'code', class: 'input input-code', value: draft.code, inputmode: 'numeric', maxlength: '3', autocomplete: 'off',
        onInput: e => { draft.code = e.target.value.trim(); validate(); } }),
      h('span', { class: 'muted small' }, '새 숫자 자물쇠는 보통 000이에요.')),
    h('section', { class: 'stack-10' },
      h('label', { for: 'gift', class: 'title-s' }, '진짜 선물이 있는 곳'),
      h('input', { id: 'gift', class: 'input', value: draft.giftPlace, maxlength: '60',
        onInput: e => { draft.giftPlace = e.target.value; } }),
      h('span', { class: 'muted small' }, '성공 카드에만 보여요.')),
    error,
    h('div', { class: 'stack-10 actions' },
      saveBtn,
      h('button', { class: 'btn btn-card', type: 'button', onClick: saveAndGo('voice') },
        h('span', { html: icon('speaker', 22) }), '산타 목소리 넣기'),
      h('button', { class: 'btn btn-card', type: 'button', onClick: saveAndGo('print') },
        h('span', { html: icon('print', 22) }), 'QR 카드 인쇄하기'),
      h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => {
        if (!window.confirm('지금 하던 게임을 지우고 새로 시작할까요?')) return;
        clearGame();
        app.setState({ game: null, progress: null });
        notice.textContent = '새 게임 준비 완료! 카드를 다시 숨기고 시작 화면에서 모드를 골라 주세요. 쉬운·어려운 버전은 문제가 새로 섞이고, 함께 하기는 산타 목소리에 맞춘 크리스마스 판으로 해요.';
      } }, '새 게임 만들기'),
      notice,
      h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => app.go('home') }, '취소')),
  );
  validate();
  return el;
}
