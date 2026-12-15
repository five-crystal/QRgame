import { cardById, cardLabel, roomOfCard } from '../data/cards.js';
import { EASY_FIND, HARD_FIND } from '../data/findQuestions.js';
import { RECIPES } from '../data/recipes.js';
import { PROVERBS } from '../data/proverbs.js';
import { withEunNeun } from './korean.js';

const easyById = new Map(EASY_FIND.map(q => [q.id, q]));
const hardById = new Map(HARD_FIND.map(q => [q.id, q]));
const recipeById = new Map(RECIPES.map(r => [r.id, r]));
const proverbById = new Map(PROVERBS.map(p => [p.id, p]));

export const HARDER = '이번엔 좀 어려운 문제야!';

const ROOM_OF_STAGE = { find: 0, collect: 1, maze: 1, quiz: 1, lock: 2 };

export function initialProgress() {
  return { stage: 'start', found: { easy: false, hard: false }, pending: null, collected: [], digits: [] };
}

export function currentRoom(progress) {
  return ROOM_OF_STAGE[progress.stage] ?? null;
}

export function requiredCollect(game) {
  const r = recipeById.get(game.recipe);
  return game.mode === 'easy' ? [...r.pictures] : [...r.pictures, ...r.calcs.map(c => c.answer)];
}

const roomName = (settings, i) => settings.rooms[i].name;
const result = (progress, kind, text, room) => ({ progress, feedback: room === undefined ? { kind, text } : { kind, text, room } });

/** 단계를 통과시키고 자물쇠 숫자 한 자리를 준다. */
function clearStage(settings, progress, nextStage) {
  const digit = settings.code[progress.digits.length];
  return { ...progress, stage: nextStage, pending: null, digits: [...progress.digits, digit] };
}

export function handleScan(game, settings, progress, cardId) {
  if (!cardId || !cardById(cardId)) return result(progress, 'notOurs', '이건 산타 카드가 아니야');

  if (cardId === 'S00') {
    if (progress.stage === 'start') {
      return result({ ...progress, stage: 'find' }, 'started', '게임 시작!', 0);
    }
    return result(progress, 'restartPrompt', '처음부터 다시 할까?');
  }

  if (cardId === 'S99') {
    if (progress.digits.length < 3) return result(progress, 'notYet', '아직이야! 자물쇠부터 열어야 해');
    return result({ ...progress, stage: 'done' }, 'success', `진짜 선물은 바로… ${settings.giftPlace}`);
  }

  if (progress.stage === 'start') return result(progress, 'wrongRoom', '먼저 시작 QR을 찍어!');

  const here = currentRoom(progress);
  const cardRoom = roomOfCard(cardId);
  if (here === null) return result(progress, 'already', '벌써 다 끝났어!');
  if (cardRoom !== here) {
    const there = roomName(settings, cardRoom);
    return result(progress, 'wrongRoom', `이건 ${there} 카드야! 지금은 ${roomName(settings, here)}에서 찾아봐`, here);
  }

  if (progress.stage === 'find') return judgeFind(game, settings, progress, cardId);
  if (progress.stage === 'collect') return judgeCollect(game, settings, progress, cardId);
  return result(progress, 'already', progress.stage === 'maze' ? '재료는 다 모았어! 이제 미로를 풀어봐' : '여기 카드는 다 찾았어!');
}

function findCleared(game, found) {
  if (game.mode === 'easy') return found.easy;
  if (game.mode === 'hard') return found.hard;
  return found.easy && found.hard;
}

function afterFind(game, settings, progress, okText) {
  if (!findCleared(game, progress.found)) return result(progress, 'ok', okText);
  const next = clearStage(settings, progress, 'collect');
  const digit = next.digits[next.digits.length - 1];
  return result(next, 'stageClear', `자물쇠 숫자 [${digit}] 획득!`, 1);
}

function judgeFind(game, settings, progress, id) {
  const easyQ = game.easyFind ? easyById.get(game.easyFind) : null;
  const hardQ = game.hardFind ? hardById.get(game.hardFind) : null;
  const name = cardById(id).name;

  if (easyQ && easyQ.answers.includes(id)) {
    if (progress.found.easy) return result(progress, 'already', '벌써 찾았어!');
    const okText = hardQ ? HARDER : `${name} 찾았다!`;
    return afterFind(game, settings, { ...progress, found: { ...progress.found, easy: true } }, okText);
  }
  // 함께 하기는 쉬운 문제를 먼저 푼다. 그 전에는 어려운 문제의 답도 세지 않는다.
  if (easyQ && !progress.found.easy) return result(progress, 'wrong', '그 카드는 아니야, 다시 찾아봐!');

  if (hardQ?.answers) {
    if (!hardQ.answers.includes(id)) return result(progress, 'wrong', '그 카드는 아니야, 다시 찾아봐!');
    if (progress.found.hard) return result(progress, 'already', '벌써 찾았어!');
    return afterFind(game, settings, { ...progress, found: { ...progress.found, hard: true } }, '정답!');
  }

  if (hardQ?.pairs) {
    const inPair = hardQ.pairs.some(pair => pair.includes(id));
    if (progress.found.hard) return result(progress, inPair ? 'already' : 'wrong', inPair ? '벌써 찾았어!' : '그 카드는 아니야, 다시 찾아봐!');
    if (progress.pending === null) {
      if (!inPair) return result(progress, 'wrong', '그 카드는 아니야, 다시 찾아봐!');
      return result({ ...progress, pending: id }, 'ok', '한 장 더! 더해서 10이 되는 짝을 찾아봐');
    }
    if (progress.pending === id) return result(progress, 'already', '벌써 찍었어! 짝이 되는 다른 카드를 찾아봐');
    const matches = hardQ.pairs.some(([a, b]) => (a === progress.pending && b === id) || (b === progress.pending && a === id));
    if (!matches) return result({ ...progress, pending: null }, 'wrong', '다시 도전해봐!');
    return afterFind(game, settings, { ...progress, pending: null, found: { ...progress.found, hard: true } }, '짝 맞추기 성공!');
  }

  return result(progress, 'wrong', '그 카드는 아니야, 다시 찾아봐!');
}

function judgeCollect(game, settings, progress, id) {
  const label = cardLabel(id);
  const need = requiredCollect(game);
  if (!need.includes(id)) return result(progress, 'wrong', `${withEunNeun(label)} 레시피에 없어!`);
  if (progress.collected.includes(id)) return result(progress, 'already', '벌써 담았어!');
  const collected = [...progress.collected, id];
  const next = { ...progress, collected };
  if (!need.every(n => collected.includes(n))) return result(next, 'ok', `${label} 담았어!`);
  const cleared = clearStage(settings, next, 'maze');
  const digit = cleared.digits[cleared.digits.length - 1];
  return result(cleared, 'stageClear', `자물쇠 숫자 [${digit}] 획득! 다음은 미로야`, 1);
}

export function completeMaze(game, settings, progress) {
  if (progress.stage !== 'maze') return result(progress, 'already', '미로는 벌써 풀었어!');
  if (game.mode === 'easy') {
    const next = clearStage(settings, progress, 'lock');
    return result(next, 'stageClear', `자물쇠 숫자 [${next.digits[2]}] 획득!`, 2);
  }
  return result({ ...progress, stage: 'quiz' }, 'ok', '미로 통과! 이제 문제야');
}

export function answerProverb(game, settings, progress, choice) {
  if (progress.stage !== 'quiz') return result(progress, 'already', '문제는 벌써 풀었어!');
  const p = proverbById.get(game.proverb);
  if (choice !== p.answer) return result(progress, 'wrong', '다시 생각해 봐!');
  const next = clearStage(settings, progress, 'lock');
  return result(next, 'stageClear', `자물쇠 숫자 [${next.digits[2]}] 획득!`, 2);
}
