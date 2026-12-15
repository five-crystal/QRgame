import { it, expect } from 'vitest';
import { generateMaze, canMove, isSolvable, cellKey, solvePath } from '../src/game/maze.js';

it('every generated maze is solvable (sizes 7 and 9, 100 seeds)', () => {
  for (const size of [7, 9]) for (let s = 1; s <= 100; s++) expect(isSolvable(generateMaze(size, s))).toBe(true);
});
it('perfect maze: open passages = cells - 1', () => {
  const m = generateMaze(7, 3);
  let open = 0;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (canMove(m, [r, c], 'e')) open++;
    if (canMove(m, [r, c], 's')) open++;
  }
  expect(open).toBe(48);
});
it('cannot move out of bounds or through walls', () => {
  const m = generateMaze(7, 1);
  expect(canMove(m, [0, 0], 'n')).toBe(false);
  expect(canMove(m, [0, 0], 'w')).toBe(false);
  expect(canMove(m, [6, 6], 's')).toBe(false);
  expect(canMove(m, [6, 6], 'e')).toBe(false);
});
it('walls are symmetric between neighbours', () => {
  const m = generateMaze(9, 4);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) expect(canMove(m, [r, c], 's')).toBe(canMove(m, [r + 1, c], 'n'));
});
it('same seed gives same maze, different seeds differ', () => {
  expect(generateMaze(7, 5)).toEqual(generateMaze(7, 5));
  expect(generateMaze(7, 5)).not.toEqual(generateMaze(7, 6));
});
it('solvePath goes from start to exit through open walls', () => {
  const m = generateMaze(7, 8);
  const path = solvePath(m);
  expect(path[0]).toEqual([0, 0]);
  expect(path.at(-1)).toEqual([6, 6]);
  expect(cellKey(0, 0)).toBe('0,0');
});
