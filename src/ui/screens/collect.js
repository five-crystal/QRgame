import { h } from '../dom.js';
import { icon } from '../art/icons.js';
import { cardPicture } from '../art/cardArt.js';
import { speak } from '../../audio/speech.js';
import { RECIPES } from '../../data/recipes.js';
import { cardById } from '../../data/cards.js';
import { requiredCollect } from '../../game/flow.js';

export function render(app) {
  const { game, progress } = app.state;
  const room = app.settings().rooms[1].name;
  const recipe = RECIPES.find(r => r.id === game.recipe);
  const need = requiredCollect(game);
  const got = id => progress.collected.includes(id);
  const count = need.filter(got).length;

  const pictureRows = recipe.pictures.map(id => h('div', { class: `q-row ${got(id) ? 'row-done' : ''}`, 'data-row': id },
    h('span', { class: `check ${got(id) ? 'on' : ''}`, html: icon('check', 20) }),
    game.mode !== 'hard' && h('span', { html: cardPicture(id, 40) }),
    h('span', { class: 'q-text big' }, cardById(id).name)));
  const calcRows = game.mode === 'easy' ? [] : recipe.calcs.map(c => h('div', { class: `q-row ${got(c.answer) ? 'row-done' : ''}`, 'data-row': c.answer },
    h('span', { class: `check ${got(c.answer) ? 'on' : ''}`, html: icon('check', 20) }),
    h('span', { class: 'q-num' }, '+−'),
    h('span', { class: 'q-text big' }, c.text)));

  const sayRecipe = () => speak(`오늘의 레시피는 ${recipe.name}! 재료는 ${[
    ...recipe.pictures.map(id => cardById(id).name),
    ...(game.mode === 'easy' ? [] : recipe.calcs.map(c => c.text.replace('+', '더하기').replace(/−/g, '빼기'))),
  ].join(', ')}`);

  const el = h('main', { class: 'screen' },
    h('div', { class: 'topbar' },
      h('span', { class: 'topbar-title' }, `${room} · 재료 모으기`),
      h('span', { class: 'counter' }, `${count} / ${need.length}`)),
    h('section', { class: 'panel recipe' },
      h('div', { class: 'recipe-head' },
        h('h2', { class: 'recipe-name' }, `오늘의 레시피 · ${recipe.name}`),
        h('button', { class: 'speak-btn', type: 'button', 'aria-label': '레시피 듣기', html: icon('speaker', 20), onClick: sayRecipe })),
      pictureRows, calcRows),
    h('p', { class: 'muted small center' }, '레시피에 있는 재료 카드만 찾아서 찍어! 함정 카드도 숨어 있어.'),
    h('div', { class: 'spacer' }),
    h('button', { class: 'btn btn-primary', type: 'button', onClick: () => app.go('scan') }, h('span', { html: icon('camera', 28) }), '재료 카드 찍기'),
  );
  setTimeout(sayRecipe, 300);
  return el;
}
