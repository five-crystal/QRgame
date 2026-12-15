import { it, expect } from 'vitest';
import { voiceLines, spokenText, fileNumber, roomLine, START_LINE } from '../src/audio/lines.js';
import { DEFAULT_SETTINGS } from '../src/state/store.js';

const game = { mode: 'together', easyFind: 'E01', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 };

it('core lines come first, numbered from 1, with the day-of texts filled in', () => {
  const lines = voiceLines(game, DEFAULT_SETTINGS);
  expect(lines[0]).toEqual({ no: 1, text: START_LINE, core: true });
  const texts = lines.map(l => l.text);
  expect(texts).toContain('다음 장소는 거실! 거실로 가서 숨어 있는 QR 카드를 찾아봐!');
  expect(texts).toContain('다음 장소는 트리 밑! 트리 밑으로 가서 자물쇠 상자를 찾아봐!');
  expect(texts.some(t => t.includes('산타 쿠키'))).toBe(true);
  expect(texts.some(t => t.includes('가는 말이 고와야'))).toBe(true);
  expect(texts.some(t => t.includes(DEFAULT_SETTINGS.giftPlace))).toBe(true);
  expect(lines.filter(l => l.core)).toHaveLength(19);
  expect(new Set(texts).size).toBe(texts.length);
  lines.forEach((l, i) => expect(l.no).toBe(i + 1));
});
it('every spoken feedback is one of the listed lines', () => {
  const texts = new Set(voiceLines(game, DEFAULT_SETTINGS).map(l => l.text));
  const samples = [
    { kind: 'started', text: '게임 시작!' }, { kind: 'ok', text: '사과 찾았다!' }, { kind: 'ok', text: '이번엔 좀 어려운 문제야!' }, { kind: 'ok', text: '우유 담았어!' },
    { kind: 'ok', text: '한 장 더! 더해서 10이 되는 짝을 찾아봐' }, { kind: 'ok', text: '미로 통과! 이제 문제야' },
    { kind: 'stageClear', text: '자물쇠 숫자 [3] 획득!' }, { kind: 'wrong', text: '그 카드는 아니야, 다시 찾아봐!' },
    { kind: 'wrong', text: '달걀 2개는 레시피에 없어!' }, { kind: 'wrong', text: '다시 도전해봐!' }, { kind: 'wrong', text: '다시 생각해 봐!' },
    { kind: 'already', text: '벌써 담았어!' }, { kind: 'success', text: '진짜 선물은…' }, { kind: 'wrongRoom', text: '먼저 시작 QR을 찍어!' },
    { kind: 'wrongRoom', text: '이건 주방 카드야! 지금은 거실에서 찾아봐' }, { kind: 'notYet', text: '아직이야! 자물쇠부터 열어야 해' },
    { kind: 'notOurs', text: '이건 산타 카드가 아니야' }, { kind: 'restartPrompt', text: '처음부터 다시 할까?' },
  ];
  samples.forEach(f => expect(texts.has(spokenText(f)), `${f.kind}: ${spokenText(f)}`).toBe(true));
});
it('room lines follow the parent room names', () => {
  const s = { ...DEFAULT_SETTINGS, rooms: [{ name: '놀이방', icon: 'star' }, ...DEFAULT_SETTINGS.rooms.slice(1)] };
  expect(roomLine(s, 0, 'find')).toBe('다음 장소는 놀이방! 놀이방으로 가서 숨어 있는 QR 카드를 찾아봐!');
});
it('file names map to line numbers', () => {
  expect(fileNumber('07.mp3')).toBe(7);
  expect(fileNumber('7.m4a')).toBe(7);
  expect(fileNumber('산타_12.wav')).toBe(12);
  expect(fileNumber('santa.mp3')).toBeNull();
});
it('the proverb line reads the blank as 뭐뭐 so it sounds natural', () => {
  const lines = voiceLines({ ...game, proverb: 'P02' }, DEFAULT_SETTINGS).map(l => l.text);
  expect(lines).toContain('빈칸에 들어갈 말을 골라 봐! 낮말은 뭐뭐가 듣고 밤말은 쥐가 듣는다');
});
it('the harder-question line is spoken as its own line', () => {
  expect(spokenText({ kind: 'ok', text: '이번엔 좀 어려운 문제야!' })).toBe('성공했어! 이번엔 좀 어려운 문제야!');
});
