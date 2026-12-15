import { it, expect } from 'vitest';
import { decodePayload, encodePayload } from '../src/game/payload.js';

it('round trips', () => { expect(decodePayload(encodePayload('F07'))).toBe('F07'); });
it('encodes as SGF1:<id>', () => { expect(encodePayload('S00')).toBe('SGF1:S00'); });
it('rejects foreign QR', () => {
  expect(decodePayload('https://example.com')).toBeNull();
  expect(decodePayload('SGF1:ZZZ')).toBeNull();
  expect(decodePayload('')).toBeNull();
  expect(decodePayload(null)).toBeNull();
});
it('tolerates surrounding whitespace', () => { expect(decodePayload(' SGF1:I03\n')).toBe('I03'); });
