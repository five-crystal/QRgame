import { h } from '../dom.js';
import { icon, giftArt } from '../art/icons.js';
import { createGame } from '../../game/newGame.js';
import { loadState } from '../../state/store.js';
import { initialProgress } from '../../game/flow.js';
import { unlockSpeech } from '../../audio/speech.js';
import { isMusicOn, setMusicOn, startMusic } from '../../audio/music.js';
import { screenForStage } from '../stageScreen.js';

export function render(app) {
  const { game, progress } = app.state;
  const canContinue = game && progress && progress.stage !== 'done';

  const startMode = mode => () => {
    unlockSpeech();
    const prepared = mode === 'together' ? loadState().prepared : null;
    app.setState({ game: prepared ?? createGame(mode), progress: initialProgress() });
    app.go('room');
  };

  const settingsBtn = h('button', {
    class: 'icon-btn', type: 'button', 'aria-label': '부모님 설정', html: icon('gear', 22),
    onClick: () => app.go('setup'),
  });

  const musicLabel = () => (isMusicOn() ? '배경음악 끄기' : '배경음악 켜기');
  const musicBtn = h('button', {
    class: 'icon-btn', type: 'button', 'data-music': '', 'aria-label': musicLabel(),
    html: icon(isMusicOn() ? 'music' : 'musicOff', 22),
    onClick: () => {
      const on = !isMusicOn();
      setMusicOn(on);
      if (on) startMusic();
      musicBtn.setAttribute('aria-label', musicLabel());
      musicBtn.innerHTML = icon(on ? 'music' : 'musicOff', 22);
    },
  });

  const el = h('main', { class: 'screen home' },
    h('div', { class: 'topbar' }, h('span', { class: 'muted small' }, '12월 25일 아침'), h('div', { class: 'top-icons' }, musicBtn, settingsBtn)),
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
  return el;
}
