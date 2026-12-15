import { h } from '../dom.js';
import { icon, giftArt } from '../art/icons.js';
import { generateMaze, canMove, step, cellKey } from '../../game/maze.js';
import { completeMaze } from '../../game/flow.js';
import { announce } from '../feedback.js';
import { speak } from '../../audio/speech.js';
import { MAZE_LINE } from '../../audio/lines.js';

const ARROWS = [['n', 'arrowN', '위로'], ['w', 'arrowW', '왼쪽으로'], ['e', 'arrowE', '오른쪽으로'], ['s', 'arrowS', '아래로']];

// 루돌프 머리: 갈색 얼굴, 빨간 코.
const RUDOLPH = `<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><path d="M9 9 5 3M9 6 4 7M23 9l4-6M23 6l5 1" stroke="#2A2522" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="16" cy="17" r="10" fill="#8A5A3B" stroke="#2A2522" stroke-width="2"/><circle cx="12.5" cy="15" r="1.6" fill="#2A2522"/><circle cx="19.5" cy="15" r="1.6" fill="#2A2522"/><circle cx="16" cy="21" r="3.2" fill="#C8432F" stroke="#2A2522" stroke-width="1.5"/></svg>`;

export function render(app) {
  const { game } = app.state;
  const maze = generateMaze(game.mazeSize, game.mazeSeed);
  const n = maze.size;
  const goal = cellKey(n - 1, n - 1);
  let pos = [0, 0]; // 화면 상태만: 새로고침하면 처음 칸에서 다시 (미로 모양은 같다)
  let finished = false;

  const cells = new Map();
  const grid = h('div', { class: 'maze-grid', style: `grid-template-columns:repeat(${n},1fr)`, role: 'img', 'aria-label': `${n}칸 미로` });
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const w = maze.walls[cellKey(r, c)];
      const cls = ['maze-cell', w.n && 'wn', w.e && 'we', w.s && 'ws', w.w && 'ww'].filter(Boolean).join(' ');
      const cell = h('div', { class: cls, 'data-cell': cellKey(r, c) });
      if (cellKey(r, c) === goal) cell.append(h('span', { class: 'maze-goal', html: giftArt(28) }));
      cells.set(cellKey(r, c), cell);
      grid.append(cell);
    }
  }
  const me = h('span', { class: 'maze-me', html: RUDOLPH });

  const overlay = h('div', { class: 'screen-overlay' });
  const finish = () => {
    finished = true;
    const r = completeMaze(app.state.game, app.settings(), app.state.progress);
    app.setState({ progress: r.progress });
    announce(r.feedback);
    const next = r.progress.stage === 'quiz' ? 'quiz' : 'room';
    overlay.replaceChildren(h('div', { class: 'result-panel', role: 'dialog', 'aria-live': 'assertive' },
      h('h2', { class: 'result-title good' }, '성공했어!'),
      h('p', { class: 'result-text' }, r.feedback.text),
      h('button', { class: 'btn btn-santa', type: 'button', onClick: () => app.go(next) }, next === 'quiz' ? '문제 풀러 가기' : '다음 장소로')));
    overlay.classList.add('open');
  };

  const draw = () => {
    cells.forEach(cell => cell.classList.remove('me'));
    const cell = cells.get(cellKey(...pos));
    cell.classList.add('me');
    cell.append(me);
  };
  const move = dir => {
    if (finished || !canMove(maze, pos, dir)) return false;
    pos = step(pos, dir);
    draw();
    if (cellKey(...pos) === goal) finish();
    return true;
  };

  // 손가락으로 끌기: 지금 칸과 붙어 있는 칸으로 들어가면 한 칸 움직인다.
  let dragging = false;
  grid.addEventListener('pointerdown', e => { dragging = true; grid.setPointerCapture?.(e.pointerId); });
  const stopDrag = () => { dragging = false; };
  grid.addEventListener('pointerup', stopDrag);
  grid.addEventListener('pointercancel', stopDrag);
  grid.addEventListener('pointermove', e => {
    if (!dragging) return;
    const key = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('.maze-cell')?.dataset.cell;
    if (!key) return;
    const [r, c] = key.split(',').map(Number);
    const dir = { '-1,0': 'n', '1,0': 's', '0,1': 'e', '0,-1': 'w' }[`${r - pos[0]},${c - pos[1]}`];
    if (dir) move(dir);
  });

  const pad = h('div', { class: 'maze-pad' }, ARROWS.map(([dir, ic, label]) =>
    h('button', { class: `icon-btn arrow-${dir}`, type: 'button', 'data-dir': dir, 'aria-label': label, html: icon(ic, 30), onClick: () => move(dir) })));

  const say = () => speak(MAZE_LINE);
  const el = h('main', { class: 'screen' },
    h('div', { class: 'topbar' },
      h('span', { class: 'topbar-title' }, '미로 탈출'),
      h('button', { class: 'speak-btn', type: 'button', 'aria-label': '다시 듣기', html: icon('speaker', 20), onClick: say })),
    h('p', { class: 'muted center' }, '루돌프를 선물까지 데려다 줘! 화살표를 누르거나 손가락으로 끌어 봐.'),
    h('div', { class: 'maze-wrap' }, grid),
    pad,
    overlay);
  draw();
  setTimeout(say, 300);
  return el;
}
