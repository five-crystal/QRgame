// 과일·숫자 카드 (공간 0: 찾아 찍기)
export const FRUIT_CARDS = [
  { id: 'F01', name: '사과', color: 'red', number: 4 },
  { id: 'F02', name: '바나나', color: 'yellow', number: 3 },
  { id: 'F03', name: '포도', color: 'purple', number: 9 },
  { id: 'F04', name: '귤', color: 'orange', number: 6 },
  { id: 'F05', name: '청사과', color: 'green', number: 2 },
  { id: 'F06', name: '블루베리', color: 'blue', number: 5 },
  { id: 'F07', name: '딸기', color: 'red', number: 12 },
  { id: 'F08', name: '레몬', color: 'yellow', number: 7 },
  { id: 'F09', name: '키위', color: 'green', number: 1 },
  { id: 'F10', name: '체리', color: 'red', number: 10 },
  { id: 'F11', name: '멜론', color: 'green', number: 8 },
  { id: 'F12', name: '자두', color: 'purple', number: 11 },
];

// 재료 카드 (공간 1: 재료 모으기)
export const INGREDIENT_CARDS = [
  { id: 'I01', name: '우유', kind: 'picture' },
  { id: 'I02', name: '딸기', kind: 'picture' },
  { id: 'I03', name: '밀가루', kind: 'picture' },
  { id: 'I04', name: '버터', kind: 'picture' },
  { id: 'I05', name: '바나나', kind: 'picture' },
  { id: 'I06', name: '당근', kind: 'picture' },
  { id: 'I07', name: '생선', kind: 'picture' },
  { id: 'I08', name: '달걀', kind: 'qty', qty: 1, unit: '개' },
  { id: 'I09', name: '달걀', kind: 'qty', qty: 2, unit: '개' },
  { id: 'I10', name: '달걀', kind: 'qty', qty: 3, unit: '개' },
  { id: 'I11', name: '초콜릿', kind: 'qty', qty: 3, unit: '개' },
  { id: 'I12', name: '초콜릿', kind: 'qty', qty: 5, unit: '개' },
  { id: 'I13', name: '사과', kind: 'qty', qty: 2, unit: '개' },
  { id: 'I14', name: '사과', kind: 'qty', qty: 4, unit: '개' },
  { id: 'I15', name: '설탕', kind: 'qty', qty: 1, unit: '숟갈' },
  { id: 'I16', name: '설탕', kind: 'qty', qty: 3, unit: '숟갈' },
];

export const START_CARD = { id: 'S00', kind: 'start' };
export const SUCCESS_CARD = { id: 'S99', kind: 'success' };

const ALL = [...FRUIT_CARDS, ...INGREDIENT_CARDS, START_CARD, SUCCESS_CARD];
const BY_ID = new Map(ALL.map(c => [c.id, c]));

export function cardById(id) {
  return BY_ID.get(id);
}

/** 카드가 숨겨지는 공간 번호. 시작 카드와 모르는 카드는 null. */
export function roomOfCard(id) {
  if (!BY_ID.has(id)) return null;
  if (id.startsWith('F')) return 0;
  if (id.startsWith('I')) return 1;
  if (id === 'S99') return 2;
  return null;
}

/** 화면과 음성에 쓰는 카드 이름 ("달걀 2개", "사과") */
export function cardLabel(id) {
  const c = cardById(id);
  if (!c) return '';
  return c.kind === 'qty' ? `${c.name} ${c.qty}${c.unit}` : c.name;
}
