# 산타의 선물 찾기 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 부모가 인쇄한 QR 카드를 집에 숨기면 아이 둘이 폰 한 대로 찍고 풀며 자물쇠 숫자를 모으는 크리스마스 방탈출 웹앱을 GitHub Pages에 배포한다.

**Architecture:** 화면(UI)과 게임 규칙을 분리한다. `src/data`는 카드와 문제 은행(순수 데이터), `src/game`은 판 만들기·판정·진행 상태 기계·미로(순수 함수, 전부 단위 테스트), `src/ui`는 상태를 받아 화면을 그리는 함수들이다. 상태는 localStorage에 저장하고, 단일 페이지 안에서 상태값으로 화면을 바꾼다.

**Tech Stack:** Vite 6, 순수 JavaScript(ES 모듈), Vitest(jsdom), `qr-scanner`(카메라 QR 인식), `qrcode`(인쇄용 QR 생성), `@vitejs/plugin-basic-ssl`(폰 HTTPS 개발 서버), Web Speech API, GitHub Actions → GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-15-santa-escape-design.md` (실행자는 이 문서도 함께 읽는다)

## Global Constraints

- 저장소 루트에 앱을 둔다. Vite `base: '/QRgame/'` (저장소 이름 `QRgame`과 대소문자 일치).
- React 등 UI 프레임워크와 라우터 라이브러리를 쓰지 않는다.
- QR 내용은 URL이 아닌 카드 ID 문자열 `SGF1:<ID>` 형식이다. 예: `SGF1:F07`.
- 색: 바탕 `#F4EEE2`, 카드 `#FFFDF7`, 글자 `#2A2522`, 초록 `#1F4D3A`, 빨강 `#C8432F`, 금색 `#F2C14E`. 테두리 3px `#2A2522`, 단색 그림자 버튼. 그라데이션과 이모지는 쓰지 않는다.
- 글꼴: 제목 Jua, 본문 Gowun Dodum (Google Fonts).
- 버튼 최소 44px, 아이용 주요 버튼 64px 이상.
- 틀려도 벌점, 시간 제한, 목숨은 없다.
- 화면 문구는 한국어, 아이에게 반말로 말한다("다시 찾아봐!").
- 화면 시안: https://claude.ai/artifact/RN1mQffESgHaFgqPWXDpiD (레이아웃·문구 참고).

## Review Focus

1. 스캐너가 같은 QR을 연달아 여러 번 인식한다 → 첫 인식에서 카메라를 멈추고 가운데 결과 창("성공했어!" + [다음 QR 찾기] / "다시 찾아봐!" + [다시 찍기])을 띄운다. 버튼을 누르기 전에는 더 인식하지 않는다. 이미 맞힌 카드를 다시 찍으면 "벌써 찾았어!"로 답하고 두 번 세지 않는다. (Task 4, Task 8)
2. 게임 중 새로고침하거나 앱을 닫았다 연다 → 같은 단계, 같은 문제, 모은 숫자 그대로 이어진다. 화면을 당겨서 생기는 실수 새로고침은 `overscroll-behavior-y: none`으로 막는다. (Task 1, Task 5)
3. 부모 설정 없이 게임을 시작한다 → 기본값(거실/주방/트리 밑, 비번 `000`, 기본 선물 문구)으로 바로 진행한다. 설정 화면에서 비번이 숫자 3자리가 아니거나 공간 이름이 비면 저장을 막는다. (Task 5, Task 7)
4. QR 찍기 화면에 처음 들어오면 카메라 권한을 요청한다. 거부했거나 카메라가 없으면 빈 화면 대신 이유, 허용 방법, [다시 시도] 버튼을 보여준다. (Task 8)
5. "더해서 10이 되는 두 장" 문제에서 첫 장을 찍고 짝이 안 맞는 둘째 장을 찍는다 → "다시 도전해봐!"를 보여주고 찍어둔 첫 장을 비운다. (Task 4)

---

## 파일 구조

```
index.html                     앱 진입 HTML, 폰트 링크
vite.config.js                 base, basic-ssl, vitest(jsdom) 설정
package.json
.github/workflows/deploy.yml   main/작업 브랜치 push 시 Pages 배포
src/main.js                    시작점: store 읽기 → 화면 라우터 실행
src/styles.css                 디자인 토큰, 공통 버튼·카드 스타일, 인쇄 CSS
src/data/cards.js              과일 12, 재료 16, 시작/성공 카드
src/data/findQuestions.js      찾아 찍기 쉬운 11 / 어려운 11
src/data/recipes.js            레시피 10
src/data/proverbs.js           속담 10
src/data/roomIcons.js          공간 아이콘 8개 키 목록
src/game/rng.js                시드 난수
src/game/newGame.js            모드별로 이번 판 문제 뽑기
src/game/flow.js               진행 상태 기계 (스캔·미로·문제 처리)
src/game/maze.js               미로 생성·이동·해결 확인
src/game/payload.js            QR 문자열 ↔ 카드 ID
src/state/store.js             localStorage 읽기/쓰기
src/audio/speech.js            음성 안내, 효과음
src/qr/scanner.js              qr-scanner 감싸기
src/ui/router.js               상태 → 화면 선택, 화면 전환
src/ui/dom.js                  h() 요소 생성 도우미
src/ui/screens/*.js            home, setup, room, scan, find, collect, maze, quiz, lock, success, print
src/ui/art/fruits.js           과일 12 SVG
src/ui/art/ingredients.js      재료 11종 SVG (수량 카드는 같은 재료 그림 + 숫자)
src/ui/art/icons.js            공간 아이콘 8, 스피커·화살표·체크 등 UI 아이콘
tests/*.test.js
public/sounds/correct.mp3, wrong.mp3
```

## 공통 데이터 형태 (모든 Task가 이 이름을 쓴다)

```js
// cards.js
FruitCard      = { id: 'F01', name: '사과', color: 'red'|'yellow'|'purple'|'orange'|'green'|'blue', number: 4 }
IngredientCard = { id: 'I01', name: '우유', kind: 'picture' }
               | { id: 'I08', name: '달걀', kind: 'qty', qty: 1, unit: '개'|'숟갈' }
SpecialCard    = { id: 'S00', kind: 'start' } | { id: 'S99', kind: 'success' }
// findQuestions.js
EasyFind = { id: 'E01', prompt: '빨간 과일을 찾아봐', answers: ['F01','F07','F10'] }
HardFind = { id: 'H01', prompt: '가장 큰 숫자가 적힌 카드를 찾아 찍어!', answers: ['F07'] }
         | { id: 'H11', prompt: '더해서 10이 되는 카드 두 장을 찍어!', pairs: [['F09','F03'], ...] }
// recipes.js
Recipe = { id: 'R01', name: '산타 쿠키', pictures: ['I01','I02'],
           calcs: [{ text: '달걀 1개 + 1개', answer: 'I09' }, { text: '초콜릿 8개 − 3개', answer: 'I12' }] }
// proverbs.js
Proverb = { id: 'P01', before: '가는 말이 고와야', after: '말이 곱다', answer: '오는', wrong: ['가는', '먹는'] }

// 저장 상태
Settings = { rooms: [{ name: '거실', icon: 'sofa' }, { name: '주방', icon: 'pot' }, { name: '트리 밑', icon: 'tree' }],
             code: '352', giftPlace: '아빠 옷장 맨 아래 칸' }
Game     = { mode: 'together'|'easy'|'hard', easyFind: 'E01'|null, hardFind: 'H03'|null,
             recipe: 'R01', proverb: 'P01'|null, mazeSize: 7|9, mazeSeed: number }
Progress = { stage: 'start'|'find'|'collect'|'maze'|'quiz'|'lock'|'done',
             found: { easy: boolean, hard: boolean }, pending: string|null,  // 짝 문제의 첫 장
             collected: string[], digits: string[] }
Feedback = { kind: 'ok'|'stageClear'|'wrong'|'wrongRoom'|'already'|'notYet'|'notOurs'|'restartPrompt'|'started'|'success',
             text: string, room?: 0|1|2 }
```

공간 번호: 0 = 찾아 찍기 공간(과일 카드), 1 = 재료·미로 공간(재료 카드), 2 = 자물쇠 있는 곳(성공 카드).

---

### Task 1: 프로젝트 뼈대와 배포

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.js`, `src/styles.css`, `.github/workflows/deploy.yml`, `.gitignore`, `README.md`
- Test: `tests/smoke.test.js`

**Interfaces:**
- Produces: `npm run dev`(HTTPS, `--host`), `npm test`(vitest run), `npm run build`(dist). `src/styles.css`의 CSS 변수 `--paper --card --ink --pine --santa --gold`.

- [ ] **Step 1: 패키지 설치와 설정**

`npm init -y` 후 `npm i -D vite vitest jsdom @vitejs/plugin-basic-ssl`, `npm i qr-scanner qrcode`. scripts: `"dev": "vite --host"`, `"build": "vite build"`, `"preview": "vite preview"`, `"test": "vitest run"`. `vite.config.js`: `base: '/QRgame/'`, `plugins: [basicSsl()]`, `test: { environment: 'jsdom' }`.

- [ ] **Step 2: smoke 테스트 작성**

```js
// tests/smoke.test.js
import { describe, it, expect } from 'vitest';
describe('smoke', () => {
  it('runs in jsdom', () => { expect(typeof document.createElement).toBe('function'); });
});
```

- [ ] **Step 3: `index.html`, `src/main.js`, `src/styles.css` 작성**

`index.html`은 `lang="ko"`, viewport meta, Google Fonts(Jua, Gowun Dodum) link, `<div id="app">`, `src/main.js` 모듈. `main.js`는 지금은 "산타의 선물 찾기" 제목만 그린다. `styles.css`에 Global Constraints의 색을 CSS 변수로 정의하고 `body { margin:0; background: var(--paper); font-family: 'Gowun Dodum', sans-serif; color: var(--ink); overscroll-behavior-y: none }` (당겨서 새로고침 방지).

- [ ] **Step 4: 테스트와 빌드 확인**

Run: `npm test && npm run build`
Expected: 1 passed, `dist/index.html` 생성.

- [ ] **Step 5: 배포 워크플로 작성**

`.github/workflows/deploy.yml`: `on: push` (branches: `main`, `claude/**`) + `workflow_dispatch`; jobs: checkout → setup-node 20 → `npm ci` → `npm test` → `npm run build` → `actions/upload-pages-artifact`(path `dist`) → `actions/deploy-pages`. permissions `pages: write`, `id-token: write`.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vite.config.js index.html src .github tests .gitignore README.md
git commit -m "Scaffold Vite app with tests and Pages deploy"
```

README에는 부모가 할 일(저장소 Settings → Pages → Source: GitHub Actions)을 적는다.

---

### Task 2: 카드와 문제 은행 데이터

**Files:**
- Create: `src/data/cards.js`, `src/data/findQuestions.js`, `src/data/recipes.js`, `src/data/proverbs.js`, `src/data/roomIcons.js`
- Test: `tests/data.test.js`

**Interfaces:**
- Produces: `FRUIT_CARDS: FruitCard[]`, `INGREDIENT_CARDS: IngredientCard[]`, `START_CARD`, `SUCCESS_CARD`, `cardById(id): Card|undefined`, `roomOfCard(id): 0|1|2|null`, `EASY_FIND: EasyFind[]`, `HARD_FIND: HardFind[]`, `RECIPES: Recipe[]`, `PROVERBS: Proverb[]`, `ROOM_ICONS: string[]` (`['sofa','pot','bed','door','tree','wave','star','box']`).

값은 설계 문서 §7.1~§7.4를 그대로 옮긴다. ID 규칙:
- 과일 F01~F12: 사과(red,4) 바나나(yellow,3) 포도(purple,9) 귤(orange,6) 청사과(green,2) 블루베리(blue,5) 딸기(red,12) 레몬(yellow,7) 키위(green,1) 체리(red,10) 멜론(green,8) 자두(purple,11)
- 재료 I01~I07 그림: 우유 딸기 밀가루 버터 바나나 당근 생선 / I08~I16 수량: 달걀1개 달걀2개 달걀3개 초콜릿3개 초콜릿5개 사과2개 사과4개 설탕1숟갈 설탕3숟갈
- 쉬운 찾기 E01~E11, 어려운 찾기 H01~H11, 레시피 R01~R10, 속담 P01~P10 (설계 문서 순서대로)
- 쉬운 찾기의 `answers`는 색 문제면 그 색의 모든 과일 ID이다.

- [ ] **Step 1: 데이터 검증 테스트 작성**

```js
// tests/data.test.js
import { FRUIT_CARDS, INGREDIENT_CARDS, cardById, roomOfCard } from '../src/data/cards.js';
import { EASY_FIND, HARD_FIND } from '../src/data/findQuestions.js';
import { RECIPES } from '../src/data/recipes.js';
import { PROVERBS } from '../src/data/proverbs.js';

it('has 12 fruit cards with unique numbers 1..12', () => {
  expect(FRUIT_CARDS).toHaveLength(12);
  expect(FRUIT_CARDS.map(c => c.number).sort((a, b) => a - b)).toEqual([1,2,3,4,5,6,7,8,9,10,11,12]);
});
it('has 16 ingredient cards: 7 picture, 9 qty', () => {
  expect(INGREDIENT_CARDS.filter(c => c.kind === 'picture')).toHaveLength(7);
  expect(INGREDIENT_CARDS.filter(c => c.kind === 'qty')).toHaveLength(9);
});
it('color questions list every fruit of that color', () => {
  const red = EASY_FIND.find(q => q.id === 'E01');
  expect(red.answers.sort()).toEqual(FRUIT_CARDS.filter(c => c.color === 'red').map(c => c.id).sort());
});
it('every answer id points to a real card of the right room', () => {
  for (const q of EASY_FIND) q.answers.forEach(id => expect(roomOfCard(id)).toBe(0));
  for (const q of HARD_FIND) (q.answers ?? q.pairs.flat()).forEach(id => expect(roomOfCard(id)).toBe(0));
  for (const r of RECIPES) [...r.pictures, ...r.calcs.map(c => c.answer)].forEach(id => expect(roomOfCard(id)).toBe(1));
});
it('hard questions have exactly one answer except the pair question', () => {
  for (const q of HARD_FIND) if (q.answers) expect(q.answers).toHaveLength(1);
  const pair = HARD_FIND.find(q => q.pairs);
  for (const [a, b] of pair.pairs) expect(cardById(a).number + cardById(b).number).toBe(10);
});
it('recipes: 10, two picture items and two qty answers each', () => {
  expect(RECIPES).toHaveLength(10);
  for (const r of RECIPES) {
    r.pictures.forEach(id => expect(cardById(id).kind).toBe('picture'));
    r.calcs.forEach(c => expect(cardById(c.answer).kind).toBe('qty'));
  }
});
it('proverbs: 10, answer not among wrong choices', () => {
  expect(PROVERBS).toHaveLength(10);
  for (const p of PROVERBS) { expect(p.wrong).toHaveLength(2); expect(p.wrong).not.toContain(p.answer); }
});
it('bank sizes: at least 10 easy and 10 hard find questions', () => {
  expect(EASY_FIND.length).toBeGreaterThanOrEqual(10);
  expect(HARD_FIND.length).toBeGreaterThanOrEqual(10);
});
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run tests/data.test.js`
Expected: FAIL (모듈 없음)

- [ ] **Step 3: 데이터 파일 작성**

`roomOfCard`: F로 시작 → 0, I → 1, `S99` → 2, `S00` → null, 그 외 → null.

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run tests/data.test.js`
Expected: PASS (8 tests)

- [ ] **Step 5: Commit**

```bash
git add src/data tests/data.test.js
git commit -m "Add card decks and question banks"
```

---

### Task 3: 시드 난수와 판 만들기

**Files:**
- Create: `src/game/rng.js`, `src/game/newGame.js`
- Test: `tests/newGame.test.js`

**Interfaces:**
- Consumes: Task 2의 `EASY_FIND`, `HARD_FIND`, `RECIPES`, `PROVERBS`
- Produces: `makeRng(seed: number): () => number` (0 이상 1 미만, mulberry32), `pick(rng, array)`, `createGame(mode, seed?: number): Game`, `findAnswerSets(game): { easy: Set<string>, hard: Set<string> }`

모드별 규칙 (설계 문서 §5 표):
- together: easyFind와 hardFind 둘 다, proverb 있음, mazeSize 7
- easy: easyFind만(hardFind null), proverb null, mazeSize 7
- hard: hardFind만(easyFind null), proverb 있음, mazeSize 9
- together에서 easyFind 정답 집합과 hardFind 정답 카드(짝 문제면 모든 짝의 카드)가 겹치면 다시 뽑는다.

- [ ] **Step 1: 테스트 작성**

```js
import { createGame, findAnswerSets } from '../src/game/newGame.js';
import { makeRng } from '../src/game/rng.js';

it('same seed gives same sequence', () => {
  const a = makeRng(42), b = makeRng(42);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});
it('together: easy and hard answers never overlap (200 seeds)', () => {
  for (let s = 1; s <= 200; s++) {
    const g = createGame('together', s);
    const { easy, hard } = findAnswerSets(g);
    for (const id of hard) expect(easy.has(id)).toBe(false);
  }
});
it('mode shapes', () => {
  expect(createGame('easy', 1)).toMatchObject({ hardFind: null, proverb: null, mazeSize: 7 });
  expect(createGame('hard', 1)).toMatchObject({ easyFind: null, mazeSize: 9 });
  const t = createGame('together', 1);
  expect(t.easyFind && t.hardFind && t.proverb).toBeTruthy();
});
it('varies recipe across seeds', () => {
  const recipes = new Set(Array.from({ length: 50 }, (_, i) => createGame('together', i + 1).recipe));
  expect(recipes.size).toBeGreaterThan(5);
});
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run tests/newGame.test.js` / Expected: FAIL

- [ ] **Step 3: `rng.js`, `newGame.js` 구현**

`createGame`은 seed가 없으면 `Date.now()`를 쓰고, 그 seed로 `mazeSeed`도 정한다. 겹침 재추첨은 최대 100번이다(데이터상 항상 가능한 조합이 있다).

- [ ] **Step 4: 통과 확인** — Run: `npx vitest run tests/newGame.test.js` / Expected: PASS

- [ ] **Step 5: Commit** — `git add src/game/rng.js src/game/newGame.js tests/newGame.test.js && git commit -m "Pick a fresh game per mode with overlap rule"`

---

### Task 4: 진행 상태 기계 (스캔 판정과 예외 처리)

**Files:**
- Create: `src/game/flow.js`, `src/game/payload.js`
- Test: `tests/flow.test.js`, `tests/payload.test.js`

**Interfaces:**
- Consumes: Task 2 데이터, Task 3 `Game`
- Produces:
  - `decodePayload(text: string): string|null` (`'SGF1:F07'` → `'F07'`, 그 외 → null), `encodePayload(id): string`
  - `initialProgress(): Progress` (stage `'start'`, 나머지 비어 있음)
  - `handleScan(game, settings, progress, cardId): { progress: Progress, feedback: Feedback }`
  - `completeMaze(game, settings, progress): { progress, feedback }`
  - `answerProverb(game, settings, progress, choice: string): { progress, feedback }`
  - `currentRoom(progress): 0|1|2|null` (find→0, collect/maze/quiz→1, lock→2, 그 외 null)
  - `requiredCollect(game): string[]` (easy: pictures만, together/hard: pictures + calcs 정답)
  - 모든 함수는 progress를 바꾸지 않고 새 객체를 돌려준다.

규칙 (설계 문서 §5, §7, §8):
- 단계 통과 시 `digits`에 `settings.code[digits.length]`를 붙이고 다음 단계로: find → collect → maze → (quiz, easy 모드는 건너뜀) → lock. 통과 feedback은 `stageClear`, `room`에 다음 공간 번호.
- find 통과 조건: together는 found.easy && found.hard, easy는 found.easy, hard는 found.hard.
- 문구는 `Feedback.text`에 넣는다. 공간 이름은 `settings.rooms[i].name`.

- [ ] **Step 1: payload 테스트 작성**

```js
import { decodePayload, encodePayload } from '../src/game/payload.js';
it('round trips', () => { expect(decodePayload(encodePayload('F07'))).toBe('F07'); });
it('rejects foreign QR', () => {
  expect(decodePayload('https://example.com')).toBeNull();
  expect(decodePayload('SGF1:ZZZ')).toBeNull();   // 없는 카드
});
```

- [ ] **Step 2: flow 테스트 작성**

테스트 준비: `settings = { rooms: [{name:'거실'},{name:'주방'},{name:'트리 밑'}], code: '352', giftPlace: 'x' }`, `game = { mode:'together', easyFind:'E02'(노란: F02,F08), hardFind:'H02'(가장 작은: F09), recipe:'R01', proverb:'P01', mazeSize:7, mazeSeed:1 }`.

```js
it('start card moves to find and names room 0', () => {
  const r = handleScan(game, settings, initialProgress(), 'S00');
  expect(r.progress.stage).toBe('find');
  expect(r.feedback).toMatchObject({ kind: 'started', room: 0 });
  expect(r.feedback.text).toContain('거실');
});
it('find needs both answers, then gives first digit', () => {
  let p = handleScan(game, settings, initialProgress(), 'S00').progress;
  let r = handleScan(game, settings, p, 'F02');
  expect(r.feedback.kind).toBe('ok'); expect(r.progress.stage).toBe('find');
  r = handleScan(game, settings, r.progress, 'F09');
  expect(r.feedback).toMatchObject({ kind: 'stageClear', room: 1 });
  expect(r.progress.digits).toEqual(['3']); expect(r.progress.stage).toBe('collect');
});
it('wrong fruit in find says try again and changes nothing', () => {
  const p = handleScan(game, settings, initialProgress(), 'S00').progress;
  const r = handleScan(game, settings, p, 'F01');
  expect(r.feedback.kind).toBe('wrong'); expect(r.progress).toEqual(p);
});
it('rescanning a found card says already and does not double count', () => {
  let p = handleScan(game, settings, initialProgress(), 'S00').progress;
  p = handleScan(game, settings, p, 'F02').progress;
  const r = handleScan(game, settings, p, 'F08');      // 같은 문제의 다른 정답
  expect(r.feedback.kind).toBe('already'); expect(r.progress).toEqual(p);
});
it('ingredient card during find is wrongRoom pointing to room 0', () => {
  const p = handleScan(game, settings, initialProgress(), 'S00').progress;
  expect(handleScan(game, settings, p, 'I01').feedback).toMatchObject({ kind: 'wrongRoom', room: 0 });
});
it('collect: wrong qty card is rejected, all four required', () => { /* R01: I01,I02,I09,I12 → I08 은 wrong, 넷 다 찍으면 stageClear, digits ['3','5'], stage 'maze' */ });
it('maze then proverb then lock', () => { /* completeMaze → stage 'quiz', feedback 'ok'; answerProverb 오답 → 'wrong', 정답 '오는' → stageClear room 2, digits ['3','5','2'], stage 'lock' */ });
it('easy mode skips quiz: maze clear goes straight to lock with digit', () => { /* mode 'easy' */ });
it('success card before 3 digits is notYet; after is success', () => { /* stage 'collect'에서 S99 → notYet; lock에서 S99 → success, stage 'done', text에 giftPlace */ });
it('start card mid-game asks to restart', () => { /* stage 'collect'에서 S00 → restartPrompt, progress 그대로 */ });
it('unknown card id is notOurs', () => { /* handleScan(..., null) → notOurs */ });
it('pair question: mismatched second card clears pending', () => {
  const g = { ...game, easyFind: 'E06', hardFind: 'H11' };   // 파란 과일(F06) + 합 10
  let p = handleScan(g, settings, initialProgress(), 'S00').progress;
  p = handleScan(g, settings, p, 'F09').progress;              // 1
  expect(p.pending).toBe('F09');
  const r = handleScan(g, settings, p, 'F04');                 // 1+6=7
  expect(r.feedback).toMatchObject({ kind: 'wrong', text: '다시 도전해봐!' }); expect(r.progress.pending).toBeNull();
  p = handleScan(g, settings, r.progress, 'F09').progress;
  const r2 = handleScan(g, settings, p, 'F03');                // 1+9=10
  expect(r2.progress.found.hard).toBe(true);
});
```

주석으로 적은 테스트도 위와 같은 방식으로 단언을 채운다(괄호 안이 기대값).

- [ ] **Step 3: 실패 확인** — Run: `npx vitest run tests/flow.test.js tests/payload.test.js` / Expected: FAIL

- [ ] **Step 4: `payload.js`, `flow.js` 구현**

판정 순서: cardId null → notOurs / S00 → start면 started, 아니면 restartPrompt / S99 → digits 3개 미만 notYet, 아니면 success / 카드 공간 ≠ currentRoom → wrongRoom(room = currentRoom, stage가 start면 "먼저 시작 QR을 찍어!") / find·collect 판정. 짝 문제: pending이 없으면 짝 후보 카드일 때 pending에 저장(feedback ok, "한 장 더!"), 있으면 합이 맞으면 found.hard, 아니면 wrong + pending 비움. 같은 카드를 다시 찍으면 already.

- [ ] **Step 5: 통과 확인** — Run: `npx vitest run` / Expected: 전체 PASS

- [ ] **Step 6: Commit** — `git add src/game tests && git commit -m "Add game flow state machine with scan judging"`

---

### Task 5: 저장소(localStorage)

**Files:**
- Create: `src/state/store.js`
- Test: `tests/store.test.js`

**Interfaces:**
- Produces: `loadState(): { settings: Settings|null, game: Game|null, progress: Progress|null }`, `saveSettings(s)`, `saveGame(game, progress)`, `clearGame()`, `DEFAULT_SETTINGS`, `effectiveSettings(saved: Settings|null): Settings`(빈 항목은 기본값으로 채움), `isSettingsValid(s): boolean`(저장 전 검사), `validateCode(code: string): boolean`. `DEFAULT_SETTINGS = { rooms: [{ name: '거실', icon: 'sofa' }, { name: '주방', icon: 'pot' }, { name: '트리 밑', icon: 'tree' }], code: '000', giftPlace: '엄마 아빠에게 물어봐! 산타 할아버지가 알려주셨대' }`. 저장 키 `sgf1.settings`, `sgf1.game`, `sgf1.progress`.

- [ ] **Step 1: 테스트 작성**

```js
beforeEach(() => localStorage.clear());
it('round trips game and progress (resume after reload)', () => {
  saveGame(game, progress);
  expect(loadState()).toMatchObject({ game, progress });
});
it('corrupted JSON loads as null instead of throwing', () => {
  localStorage.setItem('sgf1.progress', '{oops');
  expect(loadState().progress).toBeNull();
});
it('validateCode accepts exactly three digits', () => {
  expect(validateCode('352')).toBe(true);
  ['35', '3521', 'abc', ''].forEach(c => expect(validateCode(c)).toBe(false));
});
it('no saved settings means defaults', () => {
  expect(effectiveSettings(null)).toEqual(DEFAULT_SETTINGS);
  expect(effectiveSettings({ ...settings, giftPlace: '' }).giftPlace).toBe(DEFAULT_SETTINGS.giftPlace);
});
it('settings with an empty room name are not valid to save', () => {
  expect(isSettingsValid({ ...settings, rooms: [{ name: '' }, { name: '주방' }, { name: '트리' }] })).toBe(false);
  expect(isSettingsValid(settings)).toBe(true);
});
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run tests/store.test.js` / Expected: FAIL
- [ ] **Step 3: `store.js` 구현** (JSON.parse를 try/catch로 감싼다)
- [ ] **Step 4: 통과 확인** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "Persist settings, game and progress"`

---

### Task 6: 미로

**Files:**
- Create: `src/game/maze.js`
- Test: `tests/maze.test.js`

**Interfaces:**
- Consumes: `makeRng`
- Produces: `generateMaze(size: number, seed: number): Maze` where `Maze = { size, walls: { [cellKey]: { n,e,s,w: boolean } } }`, `cellKey(r,c) = r + ',' + c`, `canMove(maze, from: [r,c], dir: 'n'|'e'|'s'|'w'): boolean`, `isSolvable(maze): boolean`. 출발 [0,0], 도착 [size-1,size-1].

- [ ] **Step 1: 테스트 작성**

```js
it('every generated maze is solvable (sizes 7 and 9, 100 seeds)', () => {
  for (const size of [7, 9]) for (let s = 1; s <= 100; s++) expect(isSolvable(generateMaze(size, s))).toBe(true);
});
it('perfect maze: open passages = cells - 1', () => { /* 7×7 → 48개 통로 */ });
it('cannot move out of bounds or through walls', () => {
  const m = generateMaze(7, 1);
  expect(canMove(m, [0, 0], 'n')).toBe(false);
  expect(canMove(m, [0, 0], 'w')).toBe(false);
});
it('same seed gives same maze', () => { expect(generateMaze(7, 5)).toEqual(generateMaze(7, 5)); });
```

- [ ] **Step 2: 실패 확인** — Expected: FAIL
- [ ] **Step 3: 구현** — 시드 난수를 쓴 깊이 우선 탐색(recursive backtracker, 반복문 버전). 벽은 양쪽 셀에 함께 지운다.
- [ ] **Step 4: 통과 확인** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "Generate solvable mazes from a seed"`

---

### Task 7: 화면 틀, 시작 화면, 부모 설정, 음성

**Files:**
- Create: `src/ui/dom.js`, `src/ui/router.js`, `src/ui/screens/home.js`, `src/ui/screens/setup.js`, `src/audio/speech.js`, `src/ui/art/icons.js`, `public/sounds/correct.mp3`, `public/sounds/wrong.mp3` (1초 미만 효과음. 직접 만들거나 무료 라이선스 음원, 출처를 README에 적는다)
- Modify: `src/main.js`, `src/styles.css`
- Test: `tests/ui-home-setup.test.js`

**Interfaces:**
- Consumes: Task 3 `createGame`, Task 4 `initialProgress`, Task 5 store 함수, `ROOM_ICONS`
- Produces:
  - `h(tag, props, ...children): HTMLElement` (props의 `on*`은 이벤트, `class`, `style`, `aria-*` 지원)
  - `createApp(root: HTMLElement): App`, `App = { state, go(screen: string, params?), setState(patch), toast(feedback: Feedback) }`. 화면 모듈은 모두 `export function render(app, params): HTMLElement` 형태.
  - `speak(text: string): void`, `unlockSpeech(): void`(첫 터치에서 호출), `hasKoreanVoice(): boolean`, `playSound('correct'|'wrong'): void`
  - `icon(name): string` (SVG 문자열; 공간 아이콘 8개 + `speaker`, `lock`, `arrowN/E/S/W`, `check`, `back`)

화면 사양:
- **home**: 시안 1번. 버튼 [함께 하기](크게) / [쉬운 버전] / [어려운 버전], 오른쪽 위 자물쇠 버튼. 모드 버튼 → 설정은 `effectiveSettings(saved)`로 읽어서(없으면 기본값) `createGame(mode)`, `initialProgress()`, 저장, `room` 화면으로 가서 "시작 QR을 찾아 찍어!"(시작 QR 위치는 부모 자유라 공간 이름 없이). 진행 중인 판이 있으면 [이어서 하기] 버튼을 위에 보인다. 첫 버튼 터치에서 `unlockSpeech()`.
- **자물쇠 버튼**: pointerdown 후 2000ms 유지해야 setup으로 간다. 짧게 떼면 아무 일 없음.
- **setup**: 시안 "부모님 설정". 공간 3개(이름 입력 + 아이콘 8개 중 선택), 비밀번호(처음 값 `000`, 숫자 3자리, `validateCode` 실패 시 저장 버튼 비활성 + "숫자 3자리를 넣어 주세요"), 선물 위치, [새 게임 만들기](현재 판 초기화 확인창 후 `clearGame`), [QR 카드 인쇄하기](print 화면), 한국어 음성이 없으면 경고 문구.

- [ ] **Step 1: 테스트 작성**

```js
// jsdom: vi.useFakeTimers()
it('mode button without settings starts with defaults', () => { /* localStorage 비움 → 함께 하기 클릭 → loadState().game.mode === 'together', 다음 화면 room */ });
it('lock button opens setup only after a 2 s hold', () => { /* pointerdown → 1500ms → pointerup → 화면 home 그대로; pointerdown → 2000ms → setup */ });
it('setup refuses to save a 2-digit code', () => { /* '35' 입력 → 저장 버튼 disabled */ });
it('with saved progress, home shows a continue button', () => { /* saveGame 후 render → '이어서 하기' 존재 */ });
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run tests/ui-home-setup.test.js` / Expected: FAIL
- [ ] **Step 3: 구현** — 시안의 마크업과 인라인 스타일을 그대로 옮기되 공통 스타일은 `styles.css` 클래스로(`.btn-primary`, `.btn-card`, `.panel`). `speech.js`는 `speechSynthesis`, `lang 'ko-KR'`, rate 0.95. 새 문장을 말하기 전에 이전 말은 취소한다.
- [ ] **Step 4: 통과 확인** — Expected: PASS
- [ ] **Step 5: 폰 확인** — `npm run dev`, 같은 Wi-Fi의 폰으로 `https://<PC IP>:5173/QRgame/` 접속(인증서 경고 통과). 시작 버튼 후 음성이 나오는지 iPhone과 Android에서 본다.
- [ ] **Step 6: Commit** — `git commit -m "Add app shell, home, parent setup and speech"`

---

### Task 8: 공간 안내와 QR 찍기

**Files:**
- Create: `src/qr/scanner.js`, `src/ui/screens/room.js`, `src/ui/screens/scan.js`, `src/ui/feedback.js`
- Test: `tests/ui-scan.test.js`

**Interfaces:**
- Consumes: `handleScan`, `decodePayload`, `currentRoom`, store, speech
- Produces:
  - `startScanner(videoEl, onText: (text) => void): Promise<{ stop(): void }>` — `qr-scanner` 사용, 후면 카메라. 실패 시 `ScannerError`(`.reason: 'denied'|'nocamera'|'other'`)를 던진다.
  - `createScanGate(handler, { cooldownMs = 2500 }): (text) => void` — 같은 문자열이 cooldown 안에 다시 오면 무시한다.
  - `showFeedback(app, feedback)`: 정답 계열은 초록 큰 글씨 + correct 소리, 오답 계열은 빨강 + wrong 소리, 음성으로 text를 읽는다. `stageClear`면 다음 화면(공간 이동이 있으면 room, 공간B 안에서는 maze)으로 이동하는 버튼을 띄운다.
- **room**: 시안 2번. 공간 아이콘, 공간 이름(큰 글씨), "○○로 가서 숨어 있는 QR 카드를 찾아봐!", 다시 듣기, [찾았어! QR 찍기]. 위에 단계 진행 점.
- **scan**: 시안 3번. 화면에 들어오면 `startScanner`로 카메라 권한을 요청한다. 카메라 영상 + 노란 네모. 인식 → gate → `decodePayload` → `handleScan` → 저장 → **즉시 스캐너 `stop()`** → 화면 가운데 결과 창: 정답 계열이면 "성공했어!" + 피드백 문구 + [다음 QR 찾기](누르면 현재 단계 화면 find/collect로, 단계 통과면 다음 공간 안내로), 오답 계열이면 피드백 문구 + [다시 찍기](누르면 스캐너 다시 시작). 결과 창이 떠 있는 동안에는 인식하지 않는다. 카메라 실패 시 이유별 문구("카메라를 허용해 주세요" + 브라우저 설정에서 허용하는 방법 한 줄 / "카메라를 찾을 수 없어요")와 [다시 시도] 버튼. `restartPrompt`면 [이어서 하기]/[처음부터] 선택창.

- [ ] **Step 1: 테스트 작성**

```js
it('scan gate ignores the same QR within 2.5 s', () => {
  vi.useFakeTimers(); const seen = []; const gate = createScanGate(t => seen.push(t));
  gate('SGF1:F02'); gate('SGF1:F02'); vi.advanceTimersByTime(2600); gate('SGF1:F02');
  expect(seen).toEqual(['SGF1:F02', 'SGF1:F02']);
});
it('after one successful scan the camera stops and a center result panel waits for the button', async () => {
  /* startScanner mock: onText를 테스트가 직접 호출. S00 인식 → stop 호출됨, '성공했어!'와 '다음 QR 찾기' 버튼 보임,
     onText('SGF1:S00') 한 번 더 → handleScan 추가 호출 없음. 오답(F01, find 단계) → '다시 찍기' 버튼 → 누르면 startScanner 재호출 */
});
it('scan screen shows retry when camera is denied', async () => {
  /* vi.mock('../src/qr/scanner.js') → startScanner가 ScannerError('denied') reject → 화면에 '카메라를 허용해 주세요'와 '다시 시도' 버튼 */
});
```

- [ ] **Step 2: 실패 확인** — Expected: FAIL
- [ ] **Step 3: 구현**
- [ ] **Step 4: 통과 확인** — Expected: PASS
- [ ] **Step 5: 폰 확인** — 화면에 `encodePayload('S00')` QR을 띄워(임시로 print 없이 qrcode 라이브러리로 PC에 표시) 폰으로 찍어 find 단계로 넘어가는지 본다. 폰 기본 카메라로 찍으면 `SGF1:S00` 글자만 보이는지도 본다.
- [ ] **Step 6: Commit** — `git commit -m "Add room guide and in-app QR scanning"`

---

### Task 9: 찾아 찍기와 재료 모으기 화면

**Files:**
- Create: `src/ui/screens/find.js`, `src/ui/screens/collect.js`
- Test: `tests/ui-find-collect.test.js`

**Interfaces:**
- Consumes: `game`, `progress`, 문제 은행, `requiredCollect`, art 함수(Task 11, 그 전에는 색 동그라미로 대신), speech
- Produces: `render(app)` 두 개

- **find**: 시안 4번. 모드에 맞는 문제 줄(together 2줄, easy/hard 1줄). 쉬운 문제 줄은 과일 그림 아이콘 + 스피커 버튼(누르면 읽어줌, 화면 들어올 때 자동으로 한 번). 어려운 문제 줄은 글자. 각 줄 왼쪽에 체크 동그라미(`progress.found`). 짝 문제에서 pending이 있으면 "한 장 더!"와 찍은 카드 표시. 아래 [카드 찍기] 버튼.
- **collect**: 시안 5번. "오늘의 레시피 · {name}". 4줄(easy 모드는 그림 2줄): 그림 재료는 그림 + 이름, 계산 재료는 `calc.text`. 모은 줄은 초록 체크. hard 모드의 그림 재료는 글자로만. 스피커 버튼은 레시피 전체를 읽는다(계산 재료도 읽는다). [재료 카드 찍기] 버튼, 상단 `모은 수 / 필요한 수`.

- [ ] **Step 1: 테스트 작성**

```js
it('find in easy mode shows only the easy question', () => { /* mode easy → 문제 줄 1개, hardFind 문구 없음 */ });
it('find marks found rows', () => { /* found.easy true → 첫 줄에 체크 클래스 */ });
it('collect in easy mode lists only the two picture items', () => { /* 줄 2개 */ });
it('collect counter shows 2 / 4 after two items', () => { /* collected 2개 → '2 / 4' */ });
```

- [ ] **Step 2~4: 실패 확인 → 구현 → 통과 확인** — Run: `npx vitest run tests/ui-find-collect.test.js`
- [ ] **Step 5: Commit** — `git commit -m "Add find and collect screens"`

---

### Task 10: 미로, 속담, 자물쇠, 성공 화면

**Files:**
- Create: `src/ui/screens/maze.js`, `src/ui/screens/quiz.js`, `src/ui/screens/lock.js`, `src/ui/screens/success.js`
- Test: `tests/ui-endgame.test.js`

**Interfaces:**
- Consumes: `generateMaze`, `canMove`, `completeMaze`, `answerProverb`, store
- Produces: `render(app)` 네 개

- **maze**: 시안 6번. `generateMaze(game.mazeSize, game.mazeSeed)`를 CSS grid로 그린다(벽은 칸 테두리). 루돌프 위치는 화면 상태(저장 안 함, 새로고침하면 미로 처음부터 - 미로 모양은 같다). 화살표 버튼 4개 + 손가락 끌기(pointermove로 인접 칸에 들어가면 `canMove`일 때 이동). 도착하면 `completeMaze` → feedback.
- **quiz**: 시안 7번. `before` + 빈칸 + `after`, 보기 3개(정답 + wrong 2개를 시드로 섞음). 고르면 `answerProverb`. 정답이면 빈칸에 답을 채워 보여준다.
- **lock**: 시안 8번. 모은 숫자 3칸(각 칸 아래 공간 이름), "진짜 자물쇠의 숫자를 맞춰 봐. 열리면 상자 안의 마지막 QR을 찍어!", [상자 안 QR 찍기] → scan.
- **success**: 시안 9번. "둘이 힘을 합쳐 해냈구나!"(easy/hard 모드는 "해냈구나!"), `settings.giftPlace`, 산타 목소리로 듣기(읽어주기), [처음 화면으로] → home에서 진행 중인 판 지움.

- [ ] **Step 1: 테스트 작성**

```js
it('reaching the maze exit calls completeMaze and moves on', () => { /* 미로 seed 고정, 해답 경로를 BFS로 구해 화살표 클릭 → progress.stage가 'quiz' */ });
it('quiz shows three choices including the answer', () => { /* P01 → 버튼 3개, '오는' 포함 */ });
it('lock shows collected digits', () => { /* digits ['3','5','2'] → 화면에 3,5,2 */ });
it('success shows gift place', () => { /* giftPlace 문구 표시 */ });
```

- [ ] **Step 2~4: 실패 확인 → 구현 → 통과 확인** — Run: `npx vitest run tests/ui-endgame.test.js`
- [ ] **Step 5: Commit** — `git commit -m "Add maze, proverb, lock and success screens"`

---

### Task 11: 그림 (과일, 재료, 공간 아이콘)

**Files:**
- Create: `src/ui/art/fruits.js`, `src/ui/art/ingredients.js`
- Modify: `src/ui/art/icons.js`, find/collect/print 화면에서 색 동그라미를 그림으로 교체
- Test: `tests/art.test.js`

**Interfaces:**
- Produces: `fruitSvg(cardId, size = 48): string`, `ingredientSvg(cardId, size = 48): string` (수량 카드는 같은 재료 그림, 숫자는 화면에서 따로 쓴다)

그림 규칙: 시안 스타일. 굵은 `#2A2522` 외곽선(2.5px), 단색 채움, 그라데이션 없음. 색 문제 정답이 그림만 봐도 분명해야 한다. 키위는 반으로 자른 초록 단면, 체리는 밝은 빨강 두 알, 청사과는 초록 사과, 블루베리는 파란 알 몇 개.

- [ ] **Step 1: 테스트 작성**

```js
it('every fruit and ingredient card has a drawing', () => {
  FRUIT_CARDS.forEach(c => expect(fruitSvg(c.id)).toMatch(/^<svg/));
  INGREDIENT_CARDS.forEach(c => expect(ingredientSvg(c.id)).toMatch(/^<svg/));
});
it('every room icon key renders', () => { ROOM_ICONS.forEach(k => expect(icon(k)).toMatch(/^<svg/)); });
```

- [ ] **Step 2~4: 실패 확인 → 구현 → 통과 확인**
- [ ] **Step 5: 눈으로 확인** — `npm run dev`에서 find/collect 화면을 열어 그림을 본다. 색 문제(빨강·노랑·보라·초록·주황·파랑)가 그림만으로 구분되는지 확인한다.
- [ ] **Step 6: Commit** — `git commit -m "Draw fruit, ingredient and room art"`

---

### Task 12: 인쇄 페이지

**Files:**
- Create: `src/ui/screens/print.js`
- Modify: `src/styles.css` (`@media print`, `@page { size: A4; margin: 10mm }`)
- Test: `tests/ui-print.test.js`

**Interfaces:**
- Consumes: 카드 데이터, art, `encodePayload`, `qrcode`의 `toString(text, { type: 'svg', margin: 1 })`, settings
- Produces: `render(app)`, 보조 함수 `printPages(settings): PageSpec[]` where `PageSpec = { title, note, cards: string[], big?: string[] }`

페이지 구성 (설계 문서 §6):
1. 제목 "{rooms[0].name} 카드 · 12장", 안내 "점선을 따라 자른 뒤, {rooms[0].name} 안 아무 데나 숨겨 주세요." / F01~F12
2. "{rooms[1].name} 재료 카드 · 12장" / I01~I12
3. "{rooms[1].name} 재료 카드 4장 · 시작 QR · 성공 QR" / I13~I16 + big: S00, S99

카드 규격: 한 쪽 3×4 격자, 점선 테두리. 모든 작은 카드의 QR은 같은 크기 30mm. 과일 카드는 그림 + 큰 숫자 + 이름, 재료 카드는 그림 + 이름(수량 포함, "달걀 2개"). 시작 QR "여기서 시작!", 성공 QR "열었구나!"는 각 70mm. 화면에는 [인쇄하기](window.print) 버튼과 미리보기, 인쇄 때는 버튼이 숨는다.

- [ ] **Step 1: 테스트 작성**

```js
it('three pages with 12, 12 and 4 small cards', () => {
  const pages = printPages(settings);
  expect(pages.map(p => p.cards.length)).toEqual([12, 12, 4]);
  expect(pages[2].big).toEqual(['S00', 'S99']);
});
it('page titles use the parent room names', () => { expect(printPages(settings)[0].title).toContain('거실'); });
it('every small card QR encodes its own id', async () => { /* render 후 각 카드의 data-card-id와 QR 생성에 넘긴 텍스트가 encodePayload(id)와 같다 (qrcode 모듈 mock으로 인자 확인) */ });
```

- [ ] **Step 2~4: 실패 확인 → 구현 → 통과 확인**
- [ ] **Step 5: 실제 인쇄 확인** — 크롬 인쇄 미리보기(A4, 배율 100%)에서 3쪽으로 나뉘고 카드가 쪽 경계에서 잘리지 않는지 본다. 한 장 실제로 뽑아 폰 앱으로 30mm QR이 50cm 거리에서도 인식되는지 확인한다.
- [ ] **Step 6: Commit** — `git commit -m "Add printable card sheets"`

---

### Task 13: 배포와 실제 리허설

**Files:**
- Modify: `README.md` (부모용 사용법: 설정 → 인쇄 → 숨기기 → 시작)

- [ ] **Step 1: 전체 테스트와 빌드** — Run: `npm test && npm run build` / Expected: 전부 PASS, 빌드 성공
- [ ] **Step 2: push 후 배포 확인** — 작업 브랜치 push → Actions의 deploy 작업 성공 → `https://five-crystal.github.io/QRgame/`가 열린다. (부모가 Settings → Pages → Source를 GitHub Actions로 한 번 설정해야 한다. 안 되어 있으면 사용자에게 요청한다.)
- [ ] **Step 3: 폰 리허설 체크리스트** (iPhone Safari, Android Chrome 각각)
  - 홈 화면에 추가 후 실행된다
  - 설정 → 인쇄 3쪽 → 카드 숨기기 → 함께 하기 한 판을 끝까지 진행한다
  - 중간에 앱을 닫고 다시 열면 이어진다
  - 다른 공간 카드, 성공 QR 미리 찍기, 시작 QR 다시 찍기 안내가 맞게 나온다
  - 음성이 모든 쉬운 문제와 공간 이름을 읽는다
  - [새 게임 만들기] 후 문제·레시피·미로가 바뀐다
- [ ] **Step 4: Commit** — `git commit -m "Document parent setup and play steps"`
