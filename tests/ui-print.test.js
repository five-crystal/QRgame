import { it, expect, vi, beforeEach } from 'vitest';

const calls = [];
vi.mock('qrcode', () => ({
  default: { toString: vi.fn(async (text) => { calls.push(text); return `<svg data-qr="${text}"></svg>`; }) },
}));

const { printPages, render } = await import('../src/ui/screens/print.js');
const { DEFAULT_SETTINGS } = await import('../src/state/store.js');
const { encodePayload } = await import('../src/game/payload.js');

const settings = DEFAULT_SETTINGS;
beforeEach(() => { calls.length = 0; });

it('three pages with 12, 12 and 4 small cards', () => {
  const pages = printPages(settings);
  expect(pages.map(p => p.cards.length)).toEqual([12, 12, 4]);
  expect(pages[2].big).toEqual(['S00', 'S99']);
  expect(pages[0].cards[0]).toBe('F01');
  expect(pages[1].cards[11]).toBe('I12');
});
it('page titles use the parent room names', () => {
  const pages = printPages({ ...settings, rooms: [{ name: '놀이방', icon: 'star' }, { name: '수영장', icon: 'wave' }, { name: '현관', icon: 'door' }] });
  expect(pages[0].title).toContain('놀이방');
  expect(pages[1].title).toContain('수영장');
  expect(pages[0].note).toContain('놀이방');
});
it('every small card QR encodes its own id', async () => {
  const app = { settings: () => settings, go: vi.fn() };
  const el = render(app);
  await el.ready;
  const cards = [...el.querySelectorAll('[data-card-id]')];
  expect(cards).toHaveLength(30);
  for (const card of cards) {
    expect(card.querySelector('[data-qr]').dataset.qr).toBe(encodePayload(card.dataset.cardId));
  }
  expect(new Set(calls).size).toBe(30);
});
it('fruit cards show the big number and qty cards show the amount', async () => {
  const el = render({ settings: () => settings, go: vi.fn() });
  await el.ready;
  expect(el.querySelector('[data-card-id="F07"]').textContent).toContain('12');
  expect(el.querySelector('[data-card-id="I09"]').textContent).toContain('달걀 2개');
  expect(el.querySelector('[data-card-id="S00"]').textContent).toContain('여기서 시작!');
  expect(el.querySelector('[data-card-id="S99"]').textContent).toContain('열었구나!');
});
