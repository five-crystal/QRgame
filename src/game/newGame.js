import { EASY_FIND, HARD_FIND } from '../data/findQuestions.js';
import { RECIPES } from '../data/recipes.js';
import { PROVERBS } from '../data/proverbs.js';
import { makeRng, pick } from './rng.js';

const easyById = new Map(EASY_FIND.map(q => [q.id, q]));
const hardById = new Map(HARD_FIND.map(q => [q.id, q]));

export function hardAnswerIds(question) {
  return question.answers ?? question.pairs.flat();
}

/** 이번 판 찾아 찍기 문제의 정답 카드 집합 */
export function findAnswerSets(game) {
  const easy = new Set(game.easyFind ? easyById.get(game.easyFind).answers : []);
  const hard = new Set(game.hardFind ? hardAnswerIds(hardById.get(game.hardFind)) : []);
  return { easy, hard };
}

/** mode: 'together' | 'easy' | 'hard' */
export function createGame(mode, seed = Date.now()) {
  const rng = makeRng(seed);
  let easyFind = mode === 'hard' ? null : pick(rng, EASY_FIND).id;
  let hardFind = mode === 'easy' ? null : pick(rng, HARD_FIND).id;
  if (mode === 'together') {
    for (let i = 0; i < 100; i++) {
      const { easy, hard } = findAnswerSets({ easyFind, hardFind });
      if (![...hard].some(id => easy.has(id))) break;
      easyFind = pick(rng, EASY_FIND).id;
      hardFind = pick(rng, HARD_FIND).id;
    }
  }
  return {
    mode,
    easyFind,
    hardFind,
    recipe: pick(rng, RECIPES).id,
    proverb: mode === 'easy' ? null : pick(rng, PROVERBS).id,
    mazeSize: mode === 'hard' ? 9 : 7,
    mazeSeed: Math.floor(rng() * 2 ** 31),
  };
}
