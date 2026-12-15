import { it, expect, beforeEach } from 'vitest';
import { loadState, saveSettings, saveGame, clearGame, DEFAULT_SETTINGS, effectiveSettings, isSettingsValid, validateCode } from '../src/state/store.js';

const settings = { rooms: [{ name: '거실', icon: 'sofa' }, { name: '주방', icon: 'pot' }, { name: '트리 밑', icon: 'tree' }], code: '352', giftPlace: '아빠 옷장' };
const game = { mode: 'together', easyFind: 'E02', hardFind: 'H02', recipe: 'R01', proverb: 'P01', mazeSize: 7, mazeSeed: 1 };
const progress = { stage: 'collect', found: { easy: true, hard: true }, pending: null, collected: ['I01'], digits: ['3'] };

beforeEach(() => localStorage.clear());

it('empty storage loads nulls', () => {
  expect(loadState()).toEqual({ settings: null, game: null, progress: null, prepared: null });
});
it('round trips game and progress (resume after reload)', () => {
  saveGame(game, progress);
  expect(loadState()).toMatchObject({ game, progress });
});
it('round trips settings', () => {
  saveSettings(settings);
  expect(loadState().settings).toEqual(settings);
});
it('clearGame keeps settings', () => {
  saveSettings(settings); saveGame(game, progress); clearGame();
  expect(loadState()).toEqual({ settings, game: null, progress: null, prepared: null });
});
it('corrupted JSON loads as null instead of throwing', () => {
  localStorage.setItem('sgf1.progress', '{oops');
  expect(loadState().progress).toBeNull();
});
it('validateCode accepts exactly three digits', () => {
  expect(validateCode('352')).toBe(true);
  expect(validateCode('000')).toBe(true);
  ['35', '3521', 'abc', '', ' 35'].forEach(c => expect(validateCode(c)).toBe(false));
});
it('no saved settings means defaults', () => {
  expect(DEFAULT_SETTINGS).toEqual({
    rooms: [{ name: '거실', icon: 'sofa' }, { name: '주방', icon: 'pot' }, { name: '트리 밑', icon: 'tree' }],
    code: '000',
    giftPlace: '엄마 아빠에게 물어봐! 산타 할아버지가 알려주셨대',
  });
  expect(effectiveSettings(null)).toEqual(DEFAULT_SETTINGS);
  expect(effectiveSettings({ ...settings, giftPlace: '' }).giftPlace).toBe(DEFAULT_SETTINGS.giftPlace);
  expect(effectiveSettings({ ...settings, code: '12' }).code).toBe('000');
  expect(effectiveSettings({ ...settings, rooms: [{ name: ' ', icon: 'sofa' }, settings.rooms[1], settings.rooms[2]] }).rooms[0].name).toBe('거실');
});
it('settings with an empty room name are not valid to save', () => {
  expect(isSettingsValid({ ...settings, rooms: [{ name: '', icon: 'sofa' }, settings.rooms[1], settings.rooms[2]] })).toBe(false);
  expect(isSettingsValid({ ...settings, code: '1a2' })).toBe(false);
  expect(isSettingsValid(settings)).toBe(true);
});
