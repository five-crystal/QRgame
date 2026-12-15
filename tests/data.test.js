import { it, expect } from 'vitest';
import { FRUIT_CARDS, INGREDIENT_CARDS, cardById, roomOfCard } from '../src/data/cards.js';
import { EASY_FIND, HARD_FIND } from '../src/data/findQuestions.js';
import { RECIPES } from '../src/data/recipes.js';
import { PROVERBS } from '../src/data/proverbs.js';
import { ROOM_ICONS } from '../src/data/roomIcons.js';

it('has 12 fruit cards with unique numbers 1..12', () => {
  expect(FRUIT_CARDS).toHaveLength(12);
  expect(FRUIT_CARDS.map(c => c.number).sort((a, b) => a - b)).toEqual([1,2,3,4,5,6,7,8,9,10,11,12]);
});
it('has 16 ingredient cards: 7 picture, 9 qty', () => {
  expect(INGREDIENT_CARDS.filter(c => c.kind === 'picture')).toHaveLength(7);
  expect(INGREDIENT_CARDS.filter(c => c.kind === 'qty')).toHaveLength(9);
});
it('color questions list every fruit of that color', () => {
  const colorOf = { E01: 'red', E02: 'yellow', E03: 'purple', E04: 'green', E05: 'orange', E06: 'blue' };
  for (const [id, color] of Object.entries(colorOf)) {
    const q = EASY_FIND.find(x => x.id === id);
    expect([...q.answers].sort()).toEqual(FRUIT_CARDS.filter(c => c.color === color).map(c => c.id).sort());
  }
});
it('every answer id points to a real card of the right room', () => {
  for (const q of EASY_FIND) q.answers.forEach(id => expect(roomOfCard(id)).toBe(0));
  for (const q of HARD_FIND) (q.answers ?? q.pairs.flat()).forEach(id => expect(roomOfCard(id)).toBe(0));
  for (const r of RECIPES) [...r.pictures, ...r.calcs.map(c => c.answer)].forEach(id => expect(roomOfCard(id)).toBe(1));
});
it('hard questions have exactly one answer except the pair question', () => {
  for (const q of HARD_FIND) if (q.answers) expect(q.answers).toHaveLength(1);
  const pair = HARD_FIND.find(q => q.pairs);
  for (const [a, b] of pair.pairs) expect(cardById(a).number + cardById(b).number).toBe(10);
});
it('hard single answers match the spec', () => {
  const num = id => cardById(HARD_FIND.find(q => q.id === id).answers[0]).number;
  expect([num('H01'), num('H02'), num('H03'), num('H04'), num('H05'), num('H06'), num('H07'), num('H08'), num('H09'), num('H10')])
    .toEqual([12, 1, 7, 8, 11, 4, 10, 2, 8, 9]);
});
it('recipes: 10, two picture items and two qty answers each', () => {
  expect(RECIPES).toHaveLength(10);
  for (const r of RECIPES) {
    expect(r.pictures).toHaveLength(2); expect(r.calcs).toHaveLength(2);
    r.pictures.forEach(id => expect(cardById(id).kind).toBe('picture'));
    r.calcs.forEach(c => expect(cardById(c.answer).kind).toBe('qty'));
  }
});
it('proverbs: 10, answer not among wrong choices', () => {
  expect(PROVERBS).toHaveLength(10);
  for (const p of PROVERBS) { expect(p.wrong).toHaveLength(2); expect(p.wrong).not.toContain(p.answer); }
});
it('bank sizes: at least 10 easy and 10 hard find questions', () => {
  expect(EASY_FIND.length).toBeGreaterThanOrEqual(10);
  expect(HARD_FIND.length).toBeGreaterThanOrEqual(10);
});
it('special cards map to rooms', () => {
  expect(roomOfCard('S99')).toBe(2);
  expect(roomOfCard('S00')).toBeNull();
  expect(roomOfCard('X01')).toBeNull();
  expect(ROOM_ICONS).toEqual(['sofa', 'pot', 'bed', 'door', 'tree', 'wave', 'star', 'box']);
});

it('the yellow-sum question says to add first, so kids do not scan the yellow cards', async () => {
  const { HARD_FIND } = await import('../src/data/findQuestions.js');
  expect(HARD_FIND.find(q => q.id === 'H07').prompt).toBe('노란 과일 카드 두 장의 숫자를 더해 봐! 그 답이 적힌 카드를 찾아 찍어!');
});
