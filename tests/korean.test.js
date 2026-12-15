import { it, expect } from 'vitest';
import { withRo, withEunNeun } from '../src/game/korean.js';

it('picks 로/으로 by final consonant', () => {
  expect(withRo('거실')).toBe('거실로');
  expect(withRo('주방')).toBe('주방으로');
  expect(withRo('트리 밑')).toBe('트리 밑으로');
  expect(withRo('놀이터')).toBe('놀이터로');
  expect(withRo('Room')).toBe('Room로');
});
it('picks 은/는 by final consonant', () => {
  expect(withEunNeun('우유')).toBe('우유는');
  expect(withEunNeun('생선')).toBe('생선은');
  expect(withEunNeun('달걀 2개')).toBe('달걀 2개는');
});
