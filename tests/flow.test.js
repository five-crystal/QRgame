import { describe, it, expect } from 'vitest';
import { initialProgress, handleScan, completeMaze, answerProverb, currentRoom, requiredCollect } from '../src/game/flow.js';

const settings = { rooms: [{ name: '거실', icon: 'sofa' }, { name: '주방', icon: 'pot' }, { name: '트리 밑', icon: 'tree' }], code: '352', giftPlace: '아빠 옷장' };
const game = { mode: 'together', easyFind: 'E02', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 };

const started = (g = game) => handleScan(g, settings, initialProgress(), 'S00').progress;
// 함께 하기는 쉬운 문제를 먼저 풀어야 어려운 문제로 넘어간다.
const easyDone = (g = game) => ({ ...started(g), found: { easy: true, hard: false } });
function scanAll(g, p, ids) {
  let r = { progress: p };
  for (const id of ids) r = handleScan(g, settings, r.progress, id);
  return r;
}
const afterFind = (g = game) => scanAll(g, started(g), ['F02', 'F09']).progress;
const afterCollect = (g = game) => scanAll(g, afterFind(g), requiredCollect(g)).progress;

describe('start', () => {
  it('start card moves to find and names room 0', () => {
    const r = handleScan(game, settings, initialProgress(), 'S00');
    expect(r.progress.stage).toBe('find');
    expect(r.feedback).toMatchObject({ kind: 'started', room: 0 });
    // 장소 안내는 다음 화면(공간 안내)이 맡는다. 결과 창에서 겹치지 않게.
    expect(r.feedback.text).toBe('게임 시작!');
  });
  it('fruit card before the start card asks for the start QR', () => {
    const r = handleScan(game, settings, initialProgress(), 'F02');
    expect(r.feedback.kind).toBe('wrongRoom');
    expect(r.feedback.text).toContain('시작');
    expect(r.progress).toEqual(initialProgress());
  });
  it('start card mid-game asks to restart and keeps progress', () => {
    const p = afterFind();
    const r = handleScan(game, settings, p, 'S00');
    expect(r.feedback.kind).toBe('restartPrompt');
    expect(r.progress).toEqual(p);
  });
});

describe('find', () => {
  it('needs both answers, then gives first digit', () => {
    let r = handleScan(game, settings, started(), 'F02');
    expect(r.feedback.kind).toBe('ok');
    expect(r.progress.stage).toBe('find');
    r = handleScan(game, settings, r.progress, 'F09');
    expect(r.feedback).toMatchObject({ kind: 'stageClear', room: 1 });
    expect(r.feedback.text).toBe('자물쇠 숫자 [3] 획득!');
    expect(r.progress.digits).toEqual(['3']);
    expect(r.progress.stage).toBe('collect');
  });
  it('wrong fruit says try again and changes nothing', () => {
    const p = started();
    const r = handleScan(game, settings, p, 'F01');
    expect(r.feedback.kind).toBe('wrong');
    expect(r.progress).toEqual(p);
  });
  it('rescanning a found question says already and does not double count', () => {
    const p = handleScan(game, settings, started(), 'F02').progress;
    for (const id of ['F02', 'F08']) {
      const r = handleScan(game, settings, p, id);
      expect(r.feedback.kind).toBe('already');
      expect(r.progress).toEqual(p);
    }
  });
  it('ingredient card during find is wrongRoom pointing to room 0', () => {
    const r = handleScan(game, settings, started(), 'I01');
    expect(r.feedback).toMatchObject({ kind: 'wrongRoom', room: 0 });
    expect(r.feedback.text).toContain('거실');
  });
  it('easy mode clears find with the easy answer alone', () => {
    const g = { ...game, mode: 'easy', hardFind: null, proverb: null };
    const r = handleScan(g, settings, started(g), 'F08');
    expect(r.feedback.kind).toBe('stageClear');
  });
  it('hard mode clears find with the hard answer alone', () => {
    const g = { ...game, mode: 'hard', easyFind: null };
    const r = handleScan(g, settings, started(g), 'F09');
    expect(r.feedback.kind).toBe('stageClear');
  });
  it('pair question: mismatched second card clears pending', () => {
    const g = { ...game, easyFind: 'E06', hardFind: 'H11' };
    let p = handleScan(g, settings, easyDone(g), 'F09').progress;
    expect(p.pending).toBe('F09');
    const r = handleScan(g, settings, p, 'F04');
    expect(r.feedback).toMatchObject({ kind: 'wrong', text: '다시 도전해봐!' });
    expect(r.progress.pending).toBeNull();
    p = handleScan(g, settings, r.progress, 'F09').progress;
    const r2 = handleScan(g, settings, p, 'F03');
    expect(r2.progress.found.hard).toBe(true);
    expect(r2.progress.pending).toBeNull();
  });
  it('pair question: scanning the pending card again says already', () => {
    const g = { ...game, easyFind: 'E06', hardFind: 'H11' };
    const p = handleScan(g, settings, easyDone(g), 'F09').progress;
    const r = handleScan(g, settings, p, 'F09');
    expect(r.feedback.kind).toBe('already');
    expect(r.progress).toEqual(p);
  });
  it('pair question: a card in no pair is wrong', () => {
    const g = { ...game, easyFind: 'E06', hardFind: 'H11' };
    const r = handleScan(g, settings, easyDone(g), 'F07');
    expect(r.feedback.kind).toBe('wrong');
  });
});

describe('together mode asks the easy question first, then the hard one', () => {
  it('finding the easy answer announces the harder question', () => {
    const r = handleScan(game, settings, started(), 'F02');
    expect(r.feedback).toMatchObject({ kind: 'ok', text: '이번엔 좀 어려운 문제야!' });
    expect(r.progress.found).toEqual({ easy: true, hard: false });
  });
  it('the hard answer before the easy one is not counted yet', () => {
    const p = started();
    const r = handleScan(game, settings, p, 'F09');
    expect(r.feedback.kind).toBe('wrong');
    expect(r.progress).toEqual(p);
  });
  it('the hard answer after the easy one clears the stage', () => {
    const r = handleScan(game, settings, easyDone(), 'F09');
    expect(r.feedback.kind).toBe('stageClear');
  });
});

describe('collect', () => {
  it('requires picture items and calc answers in together mode', () => {
    expect(requiredCollect(game)).toEqual(['I01', 'I02', 'I09', 'I12']);
    expect(requiredCollect({ ...game, mode: 'easy' })).toEqual(['I01', 'I02']);
  });
  it('wrong qty card is rejected; all four clear the stage', () => {
    const p = afterFind();
    const wrong = handleScan(game, settings, p, 'I08');
    expect(wrong.feedback.kind).toBe('wrong');
    expect(wrong.feedback.text).toContain('레시피에 없어');
    expect(wrong.progress).toEqual(p);
    const r = scanAll(game, p, ['I01', 'I02', 'I09']);
    expect(r.progress.stage).toBe('collect');
    expect(r.progress.collected).toEqual(['I01', 'I02', 'I09']);
    const done = handleScan(game, settings, r.progress, 'I12');
    expect(done.feedback.kind).toBe('stageClear');
    expect(done.progress.digits).toEqual(['3', '5']);
    expect(done.progress.stage).toBe('maze');
  });
  it('collecting the same ingredient twice says already', () => {
    const p = handleScan(game, settings, afterFind(), 'I01').progress;
    const r = handleScan(game, settings, p, 'I01');
    expect(r.feedback.kind).toBe('already');
    expect(r.progress).toEqual(p);
  });
});

describe('maze, proverb, lock, success', () => {
  it('maze then proverb then lock', () => {
    const m = completeMaze(game, settings, afterCollect());
    expect(m.progress.stage).toBe('quiz');
    expect(m.feedback.kind).toBe('ok');
    const bad = answerProverb(game, settings, m.progress, '가는');
    expect(bad.feedback.kind).toBe('wrong');
    expect(bad.progress).toEqual(m.progress);
    const good = answerProverb(game, settings, m.progress, '오는');
    expect(good.feedback).toMatchObject({ kind: 'stageClear', room: 2 });
    expect(good.progress.digits).toEqual(['3', '5', '2']);
    expect(good.progress.stage).toBe('lock');
  });
  it('easy mode skips quiz: maze clear goes straight to lock with digit', () => {
    const g = { ...game, mode: 'easy', hardFind: null, proverb: null };
    const p = scanAll(g, scanAll(g, started(g), ['F02']).progress, requiredCollect(g)).progress;
    expect(p.stage).toBe('maze');
    const r = completeMaze(g, settings, p);
    expect(r.feedback).toMatchObject({ kind: 'stageClear', room: 2 });
    expect(r.progress.stage).toBe('lock');
    expect(r.progress.digits).toEqual(['3', '5', '2']);
  });
  it('completeMaze outside the maze stage changes nothing', () => {
    const p = afterFind();
    expect(completeMaze(game, settings, p).progress).toEqual(p);
  });
  it('success card before 3 digits is notYet; after is success', () => {
    const early = handleScan(game, settings, afterFind(), 'S99');
    expect(early.feedback.kind).toBe('notYet');
    const lock = answerProverb(game, settings, completeMaze(game, settings, afterCollect()).progress, '오는').progress;
    const r = handleScan(game, settings, lock, 'S99');
    expect(r.feedback.kind).toBe('success');
    expect(r.feedback.text).toContain('아빠 옷장');
    expect(r.progress.stage).toBe('done');
  });
  it('unknown card id is notOurs', () => {
    expect(handleScan(game, settings, started(), null).feedback.kind).toBe('notOurs');
  });
  it('currentRoom follows the stage', () => {
    expect(currentRoom(initialProgress())).toBeNull();
    expect(currentRoom(started())).toBe(0);
    expect(currentRoom(afterFind())).toBe(1);
    expect(currentRoom({ ...afterFind(), stage: 'lock' })).toBe(2);
  });
  it('functions never mutate the given progress', () => {
    const p = started();
    const copy = structuredClone(p);
    handleScan(game, settings, p, 'F02');
    expect(p).toEqual(copy);
  });
});

describe('result panel copy leaves the place to the next screen', () => {
  it('easy maze and proverb clears name only the digit', () => {
    const lockSettings = { ...settings, code: '352' };
    const g = { ...game, mode: 'easy', hardFind: null, proverb: null };
    const m = completeMaze(g, lockSettings, { ...initialProgress(), stage: 'maze', digits: ['3', '5'] });
    expect(m.feedback.text).toBe('자물쇠 숫자 [2] 획득!');
    const q = answerProverb(game, lockSettings, { ...initialProgress(), stage: 'quiz', digits: ['3', '5'] }, '오는');
    expect(q.feedback.text).toBe('자물쇠 숫자 [2] 획득!');
  });
});
