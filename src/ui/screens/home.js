import { h } from '../dom.js';
import { icon, giftArt } from '../art/icons.js';
import { createGame } from '../../game/newGame.js';
import { loadState } from '../../state/store.js';
import { initialProgress } from '../../game/flow.js';
import { unlockSpeech } from '../../audio/speech.js';
import { screenForStage } from '../stageScreen.js';

const HOLD_MS = 2000;

export function render(app) {
  const { game, progress } = app.state;
  const canContinue = game && progress && progress.stage !== 'done';

  const startMode = mode => () => {
    unlockSpeech();
    const prepared = mode === 'together' ? loadState().prepared : null;
    app.setState({ game: prepared ?? createGame(mode), progress: initialProgress() });
    app.go('room');
  };

  let holdTimer = null;
  const cancelHold = () => { clearTimeout(holdTimer); holdTimer = null; };
  const lockBtn = h('button', {
    class: 'icon-btn', type: 'button', 'aria-label': '부모님 설정 (길게 누르기)', html: icon('lock', 20),
    onPointerdown: () => { cancelHold(); holdTimer = setTimeout(() => { holdTimer = null; app.go('setup'); }, HOLD_MS); },
    onPointerup: cancelHold, onPointerleave: cancelHold, onPointercancel: cancelHold,
    onContextmenu: e => e.preventDefault(),
  });

  const el = h('main', { class: 'screen home' },
    h('div', { class: 'topbar' }, h('span', { class: 'muted small' }, '12월 25일 아침'), lockBtn),
    h('div', { class: 'home-hero' },
      h('div', { html: giftArt(148) }),
      h('h1', { class: 'home-title' }, '산타의', h('br'), '선물 찾기'),
      h('p', { class: 'home-lead' }, '산타 할아버지가 선물을 꼭꼭 숨겨두셨대.', h('br'), '둘이 힘을 합쳐 찾아볼까?'),
    ),
    h('div', { class: 'home-actions' },
      canContinue && h('button', {
        class: 'btn btn-santa', type: 'button',
        onClick: () => { unlockSpeech(); app.go(screenForStage(progress.stage)); },
      }, '이어서 하기'),
      h('button', { class: 'btn btn-primary btn-mode', type: 'button', onClick: startMode('together') },
        h('span', { html: icon('people', 40) }),
        h('span', { class: 'btn-mode-text' },
          h('span', { class: 'btn-mode-title' }, canContinue ? '함께 하기 (새로 시작)' : '함께 하기'),
          h('span', { class: 'btn-mode-sub' }, '쉬운 문제 + 어려운 문제, 둘 다 맞혀야 통과'))),
      h('div', { class: 'grid-2' },
        h('button', { class: 'btn btn-card btn-mode-small', type: 'button', onClick: startMode('easy') },
          h('span', { class: 'btn-mode-title' }, '쉬운 버전'), h('span', { class: 'muted small' }, '5~7세 · 그림과 소리')),
        h('button', { class: 'btn btn-card btn-mode-small', type: 'button', onClick: startMode('hard') },
          h('span', { class: 'btn-mode-title' }, '어려운 버전'), h('span', { class: 'muted small' }, '8세 이상 · 글자와 숫자'))),
    ),
  );
  el.cleanup = cancelHold;
  return el;
}
