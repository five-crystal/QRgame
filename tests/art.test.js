import { it, expect } from 'vitest';
import { FRUIT_CARDS, INGREDIENT_CARDS } from '../src/data/cards.js';
import { ROOM_ICONS } from '../src/data/roomIcons.js';
import { fruitSvg } from '../src/ui/art/fruits.js';
import { ingredientSvg } from '../src/ui/art/ingredients.js';
import { icon } from '../src/ui/art/icons.js';
import { cardPicture } from '../src/ui/art/cardArt.js';

it('every fruit and ingredient card has a drawing', () => {
  FRUIT_CARDS.forEach(c => expect(fruitSvg(c.id)).toMatch(/^<svg/));
  INGREDIENT_CARDS.forEach(c => expect(ingredientSvg(c.id)).toMatch(/^<svg/));
});
it('every room icon key renders', () => { ROOM_ICONS.forEach(k => expect(icon(k)).toMatch(/^<svg/)); });
it('drawings use no gradients', () => {
  [...FRUIT_CARDS.map(c => fruitSvg(c.id)), ...INGREDIENT_CARDS.map(c => ingredientSvg(c.id))]
    .forEach(s => expect(s).not.toMatch(/Gradient/));
});
it('qty cards of one ingredient share the same drawing', () => {
  expect(ingredientSvg('I08')).toBe(ingredientSvg('I10'));
});
it('cardPicture dispatches to fruit and ingredient art', () => {
  expect(cardPicture('F01', 40)).toBe(fruitSvg('F01', 40));
  expect(cardPicture('I03', 40)).toBe(ingredientSvg('I03', 40));
});
