// 카드 ID로 알맞은 그림을 고른다. 화면에서는 이 함수만 쓴다.
import { fruitSvg } from './fruits.js';
import { ingredientSvg } from './ingredients.js';

export function cardPicture(id, size = 48) {
  return id?.startsWith('I') ? ingredientSvg(id, size) : fruitSvg(id, size);
}

export const SWATCH = {
  red: '#D33A2C', yellow: '#F2C94C', purple: '#7A4A9E', orange: '#F08A24', green: '#8CC63F', blue: '#3F5FA8',
};
