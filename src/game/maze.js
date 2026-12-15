import { makeRng, shuffle } from './rng.js';

const DIRS = { n: [-1, 0, 's'], e: [0, 1, 'w'], s: [1, 0, 'n'], w: [0, -1, 'e'] };

export const cellKey = (r, c) => `${r},${c}`;

/** 깊이 우선 탐색으로 만든 완전 미로: 모든 칸이 이어지고 길은 하나뿐이다. */
export function generateMaze(size, seed) {
  const rng = makeRng(seed);
  const walls = {};
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) walls[cellKey(r, c)] = { n: true, e: true, s: true, w: true };
  const visited = new Set([cellKey(0, 0)]);
  const stack = [[0, 0]];
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const next = shuffle(rng, Object.keys(DIRS)).find(d => {
      const [dr, dc] = DIRS[d];
      const nr = r + dr, nc = c + dc;
      return nr >= 0 && nc >= 0 && nr < size && nc < size && !visited.has(cellKey(nr, nc));
    });
    if (!next) { stack.pop(); continue; }
    const [dr, dc, back] = DIRS[next];
    const nr = r + dr, nc = c + dc;
    walls[cellKey(r, c)][next] = false;
    walls[cellKey(nr, nc)][back] = false;
    visited.add(cellKey(nr, nc));
    stack.push([nr, nc]);
  }
  return { size, walls };
}

export function canMove(maze, [r, c], dir) {
  const cell = maze.walls[cellKey(r, c)];
  return !!cell && cell[dir] === false;
}

export function step([r, c], dir) {
  const [dr, dc] = DIRS[dir];
  return [r + dr, c + dc];
}

/** 출발점에서 도착점까지의 칸 목록 (없으면 null) */
export function solvePath(maze) {
  const goal = cellKey(maze.size - 1, maze.size - 1);
  const prev = new Map([[cellKey(0, 0), null]]);
  const queue = [[0, 0]];
  while (queue.length) {
    const cur = queue.shift();
    if (cellKey(...cur) === goal) {
      const path = [];
      for (let k = goal; k !== null; k = prev.get(k)) path.unshift(k.split(',').map(Number));
      return path;
    }
    for (const d of Object.keys(DIRS)) {
      if (!canMove(maze, cur, d)) continue;
      const nxt = step(cur, d);
      const k = cellKey(...nxt);
      if (!prev.has(k)) { prev.set(k, cellKey(...cur)); queue.push(nxt); }
    }
  }
  return null;
}

export function isSolvable(maze) {
  return solvePath(maze) !== null;
}
