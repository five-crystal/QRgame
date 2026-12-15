// 작은아이용: 소리로 읽어 준다. answers 안의 아무 카드나 찍으면 정답.
export const EASY_FIND = [
  { id: 'E01', prompt: '빨간 과일을 찾아 찍어!', answers: ['F01', 'F07', 'F10'] },
  { id: 'E02', prompt: '노란 과일을 찾아 찍어!', answers: ['F02', 'F08'] },
  { id: 'E03', prompt: '보라색 과일을 찾아 찍어!', answers: ['F03', 'F12'] },
  { id: 'E04', prompt: '초록색 과일을 찾아 찍어!', answers: ['F05', 'F09', 'F11'] },
  { id: 'E05', prompt: '주황색 과일을 찾아 찍어!', answers: ['F04'] },
  { id: 'E06', prompt: '파란 과일을 찾아 찍어!', answers: ['F06'] },
  { id: 'E07', prompt: '길쭉하게 생긴 과일을 찾아 찍어!', answers: ['F02'] },
  { id: 'E08', prompt: '작은 알이 송송 모여 있는 과일을 찾아 찍어!', answers: ['F03'] },
  { id: 'E09', prompt: '먹으면 너무 시어서 찡그리게 되는 과일을 찾아 찍어!', answers: ['F08'] },
  { id: 'E10', prompt: '겉에 털이 보송보송한 과일을 찾아 찍어!', answers: ['F09'] },
  { id: 'E11', prompt: '겉에 작은 씨가 콕콕 박힌 과일을 찾아 찍어!', answers: ['F07'] },
];

// 큰아이용: 글자로 읽는다. H11만 두 장을 찍는 짝 문제.
export const HARD_FIND = [
  { id: 'H01', prompt: '이 방에서 가장 큰 숫자가 적힌 카드를 찾아 찍어!', answers: ['F07'] },
  { id: 'H02', prompt: '이 방에서 가장 작은 숫자가 적힌 카드를 찾아 찍어!', answers: ['F09'] },
  { id: 'H03', prompt: '3 + 4 와 같은 숫자가 적힌 카드를 찾아 찍어!', answers: ['F08'] },
  { id: 'H04', prompt: '10 − 2 와 같은 숫자가 적힌 카드를 찾아 찍어!', answers: ['F11'] },
  { id: 'H05', prompt: '홀수 중에서 가장 큰 숫자가 적힌 카드를 찾아 찍어!', answers: ['F12'] },
  { id: 'H06', prompt: '5보다 1 작은 숫자가 적힌 카드를 찾아 찍어!', answers: ['F01'] },
  { id: 'H07', prompt: '노란 과일 카드 두 장의 숫자를 더해 봐! 그 답이 적힌 카드를 찾아 찍어!', answers: ['F10'] },
  { id: 'H08', prompt: '이름이 세 글자인 과일 중에서 더 작은 숫자가 적힌 카드를 찾아 찍어!', answers: ['F05'] },
  { id: 'H09', prompt: '2, 4, 6, □ — 빈칸에 들어갈 숫자가 적힌 카드를 찾아 찍어!', answers: ['F11'] },
  { id: 'H10', prompt: '숫자 "아홉"이 적힌 카드를 찾아 찍어!', answers: ['F03'] },
  { id: 'H11', prompt: '더해서 10이 되는 카드 두 장을 찾아 찍어!', pairs: [['F09', 'F03'], ['F05', 'F11'], ['F02', 'F08'], ['F01', 'F04']] },
];
