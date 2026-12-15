import { h } from '../dom.js';
import { icon } from '../art/icons.js';
import { speak } from '../../audio/speech.js';
import { START_LINE, roomLine } from '../../audio/lines.js';
import { currentRoom } from '../../game/flow.js';
import { withRo } from '../../game/korean.js';
import { screenForStage } from '../stageScreen.js';

const STEPS = ['find', 'collect', 'maze', 'lock', 'done'];

function stepIndex(stage) {
  if (stage === 'quiz') return 2;
  return Math.max(-1, STEPS.indexOf(stage));
}

export function render(app) {
  const { progress } = app.state;
  const settings = app.settings();
  const roomIdx = currentRoom(progress);
  const atStart = progress.stage === 'start' || roomIdx === null;
  const roomInfo = atStart ? null : settings.rooms[roomIdx];

  const message = atStart
    ? '산타 할아버지가 남긴 시작 QR을 찾아서 찍어 봐!'
    : progress.stage === 'lock'
      ? `${withRo(roomInfo.name)} 가서 자물쇠 상자를 찾아봐!`
      : `${withRo(roomInfo.name)} 가서 숨어 있는 QR 카드를 찾아봐!`;
  const say = () => speak(atStart ? START_LINE : roomLine(settings, roomIdx, progress.stage));

  const current = stepIndex(progress.stage);
  const dots = h('div', { class: 'dots', 'aria-label': `5단계 중 ${Math.max(1, current + 1)}단계` },
    STEPS.map((_, i) => h('span', { class: `dot ${i < current ? 'done' : i === current ? 'now' : ''}` })));

  const action = atStart
    ? h('button', { class: 'btn btn-primary', type: 'button', onClick: () => app.go('scan') }, h('span', { html: icon('camera', 28) }), '찾았어! QR 찍기')
    : h('button', { class: 'btn btn-primary', type: 'button', onClick: () => app.go(screenForStage(progress.stage)) }, '도착했어!');

  const el = h('main', { class: 'screen' },
    h('div', { class: 'topbar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': '처음 화면으로', html: icon('back', 20), onClick: () => app.go('home') }),
      dots,
      h('span', { style: 'width:44px' })),
    h('section', { class: 'panel room-card' },
      h('span', { class: 'muted' }, atStart ? '게임 시작!' : '다음 장소는'),
      h('div', { html: atStart ? icon('star', 120) : icon(roomInfo.icon, 140) }),
      h('h1', { class: 'room-name' }, atStart ? '시작 QR' : roomInfo.name),
      h('p', { class: 'room-msg' }, message),
      h('button', { class: 'btn btn-ghost listen', type: 'button', onClick: say }, h('span', { html: icon('speaker', 22) }), '다시 듣기')),
    action,
  );
  setTimeout(say, 300);
  return el;
}
