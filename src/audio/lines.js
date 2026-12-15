// 앱이 소리 내어 읽는 모든 문장. 산타 목소리 파일은 이 문장 그대로를 열쇠로 저장한다.
// 화면은 반드시 여기 함수로 문장을 만들어야 녹음 파일과 글자가 맞는다.
import { EASY_FIND } from '../data/findQuestions.js';
import { RECIPES } from '../data/recipes.js';
import { PROVERBS } from '../data/proverbs.js';
import { cardById } from '../data/cards.js';
import { withRo } from '../game/korean.js';

export const START_LINE = '산타 할아버지가 남긴 시작 QR을 찾아서 찍어 봐!';
export const MAZE_LINE = '루돌프가 선물까지 갈 수 있게 길을 찾아 줘!';
export const LOCK_LINE = '모은 숫자로 진짜 자물쇠를 열어 봐. 열리면 상자 안의 마지막 QR을 찍어!';

const SAY = {
  started: '성공했어! 게임 시작!',
  good: '성공했어!',
  harder: '성공했어! 이번엔 좀 어려운 문제야!',
  digit: '성공했어! 자물쇠 숫자를 하나 얻었어!',
  pair: '한 장 더! 더해서 10이 되는 짝을 찾아봐',
  wrong: '그 카드는 아니야, 다시 찾아봐!',
  retry: '다시 도전해봐!',
  think: '다시 생각해 봐!',
  already: '벌써 찾았어!',
  // 드물게 나오는 말 (없어도 기계 음성으로 읽는다)
  startFirst: '먼저 시작 QR을 찍어!',
  otherRoom: '여기 카드가 아니야! 지금 있는 장소에서 찾아봐!',
  notYet: '아직이야! 자물쇠부터 열어야 해',
  notOurs: '이건 산타 카드가 아니야',
  restart: '처음부터 다시 할까?',
};

/** 공간 안내. stage가 'lock'이면 자물쇠 상자를 찾으라고 한다. */
export function roomLine(settings, roomIdx, stage) {
  const name = settings.rooms[roomIdx].name;
  const what = stage === 'lock' ? '자물쇠 상자를 찾아봐!' : '숨어 있는 QR 카드를 찾아봐!';
  return `다음 장소는 ${name}! ${withRo(name)} 가서 ${what}`;
}

export function easyLine(game) {
  return game.easyFind ? EASY_FIND.find(q => q.id === game.easyFind).prompt : null;
}

export function recipeLine(game) {
  const r = RECIPES.find(x => x.id === game.recipe);
  const parts = [
    ...r.pictures.map(id => cardById(id).name),
    ...(game.mode === 'easy' ? [] : r.calcs.map(c => c.text.replace('+', '더하기').replace(/−/g, '빼기'))),
  ];
  return `오늘의 레시피는 ${r.name}! 재료는 ${parts.join(', ')}`;
}

export function quizLine(game) {
  const p = PROVERBS.find(x => x.id === game.proverb);
  return p ? `빈칸에 들어갈 말을 골라 봐! ${p.before} 뭐뭐${p.after}` : null;
}

export function successHead(game) {
  return game?.mode === 'together' ? '둘이 힘을 합쳐 해냈구나!' : '해냈구나!';
}

export function successLine(game, settings) {
  return `${successHead(game)} 진짜 선물은 바로, ${settings.giftPlace}`;
}

/** 결과(feedback)를 소리로 읽을 문장. 장소 이름이나 숫자 없이 늘 같은 말이라 녹음해 둘 수 있다. */
export function spokenText(feedback) {
  const { kind, text = '' } = feedback;
  switch (kind) {
    case 'started': return SAY.started;
    case 'stageClear': return SAY.digit;
    case 'success': return SAY.good;
    case 'ok': return text.startsWith('한 장 더') ? SAY.pair : text === '이번엔 좀 어려운 문제야!' ? SAY.harder : SAY.good;
    case 'wrong': return text === SAY.retry ? SAY.retry : text === SAY.think ? SAY.think : SAY.wrong;
    case 'already': return SAY.already;
    case 'wrongRoom': return text.includes('시작 QR') ? SAY.startFirst : SAY.otherRoom;
    case 'notYet': return SAY.notYet;
    case 'notOurs': return SAY.notOurs;
    case 'restartPrompt': return SAY.restart;
    default: return text;
  }
}

/** 이번 판에서 녹음할 대사 목록. core는 꼭 필요한 것, 나머지는 드물게 나오는 것. */
export function voiceLines(game, settings) {
  const core = [
    START_LINE,
    roomLine(settings, 0, 'find'),
    roomLine(settings, 1, 'collect'),
    roomLine(settings, 2, 'lock'),
    easyLine(game),
    recipeLine(game),
    MAZE_LINE,
    quizLine(game),
    LOCK_LINE,
    successLine(game, settings),
    SAY.started, SAY.good, SAY.harder, SAY.digit, SAY.pair, SAY.wrong, SAY.retry, SAY.think, SAY.already,
  ].filter(Boolean);
  const extra = [SAY.startFirst, SAY.otherRoom, SAY.notYet, SAY.notOurs, SAY.restart];
  return [...core.map(text => ({ text, core: true })), ...extra.map(text => ({ text, core: false }))]
    .map((l, i) => ({ no: i + 1, ...l }));
}

/** '07.mp3', '산타_7.m4a' → 7. 숫자가 없으면 null. */
export function fileNumber(name) {
  const m = String(name).replace(/\.[^.]*$/, '').match(/\d+/);
  return m ? Number(m[0]) : null;
}
