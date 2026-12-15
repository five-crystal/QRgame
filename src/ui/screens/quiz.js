import { h } from '../dom.js';
import { icon } from '../art/icons.js';
import { PROVERBS } from '../../data/proverbs.js';
import { answerProverb } from '../../game/flow.js';
import { makeRng, shuffle } from '../../game/rng.js';
import { announce } from '../feedback.js';
import { speak } from '../../audio/speech.js';
import { quizLine } from '../../audio/lines.js';

export function render(app) {
  const { game } = app.state;
  const p = PROVERBS.find(x => x.id === game.proverb);
  // 보기 순서는 판마다 정해져 있어 새로고침해도 같다.
  const choices = shuffle(makeRng(game.mazeSeed + 7), [p.answer, ...p.wrong]);

  const blank = h('span', { class: 'blank' }, '?');
  const message = h('p', { class: 'quiz-msg', 'aria-live': 'polite' });
  const say = () => speak(quizLine(game));

  const buttons = choices.map(choice => h('button', {
    class: 'btn btn-card', type: 'button', 'data-choice': choice,
    onClick: () => {
      const r = answerProverb(app.state.game, app.settings(), app.state.progress, choice);
      app.setState({ progress: r.progress });
      announce(r.feedback);
      message.textContent = r.feedback.text;
      if (r.feedback.kind === 'stageClear') {
        blank.textContent = choice;
        blank.classList.add('filled');
        buttons.forEach(b => { b.disabled = true; });
        next.hidden = false;
      }
    },
  }, choice));

  const next = h('button', { class: 'btn btn-santa', type: 'button', onClick: () => app.go('room') }, '다음 장소로');
  next.hidden = true;

  const el = h('main', { class: 'screen' },
    h('div', { class: 'topbar' },
      h('span', { class: 'topbar-title' }, '속담 문제'),
      h('button', { class: 'speak-btn', type: 'button', 'aria-label': '다시 듣기', html: icon('speaker', 20), onClick: say })),
    h('p', { class: 'muted center' }, '빈칸에 들어갈 말은?'),
    h('section', { class: 'panel proverb' }, p.before, ' ', blank, p.after),
    h('div', { class: 'stack-10' }, buttons),
    message,
    h('div', { class: 'spacer' }),
    next);
  setTimeout(say, 300);
  return el;
}
