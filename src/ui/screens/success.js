import { h } from '../dom.js';
import { icon, giftArt } from '../art/icons.js';
import { speak, playSound } from '../../audio/speech.js';
import { successHead, successLine } from '../../audio/lines.js';
import { clearGame } from '../../state/store.js';

export function render(app) {
  const head = successHead(app.state.game);
  const gift = app.settings().giftPlace;
  const say = () => speak(successLine(app.state.game, app.settings()));

  const el = h('main', { class: 'screen santa-bg' },
    h('div', { class: 'success-art', html: giftArt(148) }),
    h('h1', { class: 'success-title' }, head),
    h('section', { class: 'panel success-card' },
      h('span', { class: 'muted' }, '진짜 선물은 바로…'),
      h('p', { class: 'success-gift' }, gift)),
    h('button', { class: 'btn btn-card', type: 'button', onClick: say }, h('span', { html: icon('speaker', 26) }), '산타 목소리로 듣기'),
    h('div', { class: 'spacer' }),
    h('button', { class: 'btn btn-ghost', type: 'button', 'data-home': '', onClick: () => {
      clearGame();
      app.setState({ game: null, progress: null });
      app.go('home');
    } }, '처음 화면으로'),
  );
  playSound('fireworks');
  setTimeout(say, 1800);
  return el;
}
