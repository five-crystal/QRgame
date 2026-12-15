import { h } from '../dom.js';
import { icon } from '../art/icons.js';
import { cardPicture } from '../art/cardArt.js';
import { FRUIT_CARDS, INGREDIENT_CARDS, cardById, cardLabel } from '../../data/cards.js';
import { encodePayload } from '../../game/payload.js';

/** 인쇄할 A4 3쪽의 구성 */
export function printPages(settings) {
  const [r0, r1] = settings.rooms.map(r => r.name);
  const ing = INGREDIENT_CARDS.map(c => c.id);
  return [
    { title: `${r0} 카드 · 12장`, note: `점선을 따라 자른 뒤, ${r0} 안 아무 데나 숨겨 주세요.`, cards: FRUIT_CARDS.map(c => c.id) },
    { title: `${r1} 재료 카드 · 12장`, note: `점선을 따라 자른 뒤, ${r1} 안 아무 데나 숨겨 주세요. 레시피에 없는 함정 카드도 같이 숨겨요.`, cards: ing.slice(0, 12) },
    { title: `${r1} 재료 카드 4장 · 시작 QR · 성공 QR`, note: `재료 카드 4장은 ${r1}에 숨기고, 시작 QR은 게임을 시작할 곳에, 성공 QR은 자물쇠 상자 안에 넣어 주세요.`, cards: ing.slice(12), big: ['S00', 'S99'] },
  ];
}

const BIG_TEXT = { S00: ['여기서 시작!', '이 QR을 찍으면 게임이 시작돼'], S99: ['열었구나!', '이 QR을 찍으면 선물 위치가 나와'] };

function smallCard(id) {
  const c = cardById(id);
  const isFruit = id.startsWith('F');
  return h('div', { class: 'pcard', 'data-card-id': id },
    h('div', { class: 'pcard-top' },
      h('span', { class: 'pcard-pic', html: cardPicture(id, 64) }),
      isFruit && h('span', { class: 'pcard-num' }, String(c.number))),
    h('div', { class: 'pcard-qr qr-slot', 'data-text': encodePayload(id) }),
    h('div', { class: 'pcard-name' }, cardLabel(id)));
}

function bigCard(id) {
  const [head, sub] = BIG_TEXT[id];
  return h('div', { class: 'pcard pcard-big', 'data-card-id': id },
    h('div', { class: 'pcard-big-head' }, head),
    h('div', { class: 'pcard-big-qr qr-slot', 'data-text': encodePayload(id) }),
    h('div', { class: 'pcard-name' }, sub));
}

async function fillQrs(root) {
  const QRCode = (await import('qrcode')).default;
  await Promise.all([...root.querySelectorAll('.qr-slot')].map(async slot => {
    slot.innerHTML = await QRCode.toString(slot.dataset.text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#ffffff' } });
  }));
}

export function render(app) {
  const pages = printPages(app.settings());
  const el = h('main', { class: 'print-screen' },
    h('div', { class: 'print-bar no-print' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': '뒤로', html: icon('back', 24), onClick: () => app.go('setup') }),
      h('span', { class: 'topbar-title' }, 'QR 카드 인쇄'),
      h('button', { class: 'btn btn-primary print-go', type: 'button', onClick: () => window.print() }, h('span', { html: icon('print', 22) }), '인쇄하기')),
    h('p', { class: 'muted small no-print print-tip' }, 'A4 용지, 배율 100%(실제 크기)로 인쇄해 주세요. 모두 3쪽이에요.'),
    pages.map(p => h('section', { class: 'sheet' },
      h('header', { class: 'sheet-head' }, h('h2', {}, p.title), h('p', {}, p.note)),
      h('div', { class: 'sheet-grid' }, p.cards.map(smallCard)),
      p.big && h('div', { class: 'sheet-big' }, p.big.map(bigCard)))));
  el.ready = fillQrs(el).catch(() => {
    el.querySelectorAll('.qr-slot').forEach(s => { s.textContent = 'QR을 만들지 못했어요. 새로고침해 주세요.'; });
  });
  return el;
}
