import { it, expect } from 'vitest';
import { readFileSync } from 'fs';

// 브라우저 다크 모드가 색을 뒤집으면 인쇄한 QR이 검은 바탕의 회색이 된다.
it('the page tells browsers it is light only', () => {
  expect(readFileSync('index.html', 'utf8')).toMatch(/<meta name="color-scheme" content="only light">/);
  expect(readFileSync('src/styles.css', 'utf8')).toMatch(/color-scheme: only light/);
});
it('print QR codes are pure black on white', () => {
  expect(readFileSync('src/ui/screens/print.js', 'utf8')).toMatch(/color: \{ dark: '#000000', light: '#ffffff' \}/);
});
