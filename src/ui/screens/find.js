import { h } from '../dom.js';
import { icon } from '../art/icons.js';
import { cardPicture, SWATCH } from '../art/cardArt.js';
import { speak } from '../../audio/speech.js';
import { easyLine } from '../../audio/lines.js';
import { EASY_FIND, HARD_FIND } from '../../data/findQuestions.js';
import { cardById } from '../../data/cards.js';

const COLOR_OF_QUESTION = { E01: 'red', E02: 'yellow', E03: 'purple', E04: 'green', E05: 'orange', E06: 'blue' };

const checkMark = done => h('span', { class: `check ${done ? 'on' : ''}`, html: icon('check', 20), 'aria-label': done ? '찾았어' : '아직' });

export function render(app) {
  const { game, progress } = app.state;
  const room = app.settings().rooms[0].name;
  const easyQ = game.easyFind ? EASY_FIND.find(q => q.id === game.easyFind) : null;
  const hardQ = game.hardFind ? HARD_FIND.find(q => q.id === game.hardFind) : null;
  const sayEasy = () => easyQ && speak(easyLine(game));

  const easyRow = easyQ && h('div', { class: `q-row ${progress.found.easy ? 'row-done' : ''}`, 'data-row': 'easy' },
    checkMark(progress.found.easy),
    COLOR_OF_QUESTION[easyQ.id]
      ? h('span', { class: 'swatch', style: `background:${SWATCH[COLOR_OF_QUESTION[easyQ.id]]}` })
      : h('span', { class: 'q-ear', html: icon('speaker', 26) }),
    h('span', { class: 'q-text' }, easyQ.prompt),
    h('button', { class: 'speak-btn', type: 'button', 'aria-label': '문제 듣기', html: icon('speaker', 20), onClick: sayEasy }));

  const pending = progress.pending ? cardById(progress.pending) : null;
  const hardRow = hardQ && h('div', { class: `q-row ${progress.found.hard ? 'row-done' : ''}`, 'data-row': 'hard' },
    checkMark(progress.found.hard),
    h('span', { class: 'q-num' }, '123'),
    h('span', { class: 'q-text' }, hardQ.prompt,
      pending && h('span', { class: 'q-pending' }, h('span', { html: cardPicture(pending.id, 22) }), `${pending.name}(${pending.number}) 찍었어! 한 장 더`)));

  // 함께 하기는 쉬운 문제 → 어려운 문제 순서로 한 문제씩 보여준다.
  const together = game.mode === 'together';
  const showEasy = easyQ && !(together && progress.found.easy);
  const showHard = hardQ && (!together || progress.found.easy);
  const step = together && h('span', { class: 'counter' }, progress.found.easy ? '2 / 2' : '1 / 2');
  const label = together && h('h2', { class: 'find-label' }, progress.found.easy ? '어려운 문제' : '쉬운 문제');

  const el = h('main', { class: 'screen' },
    h('div', { class: 'topbar' },
      h('span', { class: 'topbar-title' }, `${room} · 찾아 찍기`),
      step || h('span', { class: 'muted small' }, '카드가 여기저기 숨어 있어')),
    label,
    h('section', { class: 'panel q-list' }, showEasy && easyRow, showHard && hardRow),
    together && h('p', { class: 'muted small center' }, progress.found.easy ? '이 문제까지 맞히면 자물쇠 숫자를 받을 수 있어!' : '이 문제를 맞히면 조금 어려운 문제가 나와!'),
    h('div', { class: 'spacer' }),
    h('button', { class: 'btn btn-primary', type: 'button', onClick: () => app.go('scan') }, h('span', { html: icon('camera', 28) }), '카드 찍기'),
  );
  if (showEasy) setTimeout(sayEasy, 300);
  return el;
}
