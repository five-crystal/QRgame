import { h } from '../dom.js';
import { icon } from '../art/icons.js';
import { startScanner, createScanGate } from '../../qr/scanner.js';
import { decodePayload } from '../../game/payload.js';
import { handleScan, initialProgress, currentRoom, HARDER } from '../../game/flow.js';
import { announce, isPositive } from '../feedback.js';
import { screenForStage } from '../stageScreen.js';

const CAMERA_HELP = {
  denied: ['카메라를 허용해 주세요', '주소창의 카메라 아이콘이나 휴대폰 설정 → 브라우저 → 카메라에서 "허용"으로 바꾼 뒤 다시 시도해 주세요.'],
  nocamera: ['카메라를 찾을 수 없어요', '카메라가 있는 휴대폰에서 열어 주세요.'],
  busy: ['카메라를 켜지 못했어요', '다른 앱이나 다른 탭이 카메라를 쓰고 있어요. 카메라를 쓰는 앱(캡컷, 카메라, 영상통화 등)과 다른 브라우저 탭을 닫고 [다시 시도]를 눌러 주세요.'],
  other: ['카메라를 켜지 못했어요', '잠시 뒤 다시 시도해 주세요. 다른 앱이 카메라를 쓰고 있으면 닫아 주세요.'],
};

export function render(app) {
  const settings = app.settings();
  const roomIdx = currentRoom(app.state.progress);
  const title = roomIdx === null ? '시작 QR 찍기' : `${settings.rooms[roomIdx].name}의 QR 카드`;

  let scanner = null;
  let busy = false;      // 결과 창이 떠 있는 동안 true
  let alive = true;

  const video = h('video', { class: 'scan-video', playsinline: true, muted: true });
  const overlay = h('div', { class: 'scan-overlay' });
  const hint = h('p', { class: 'scan-hint' }, 'QR 카드를 노란 네모 안에 맞춰 봐');

  const stop = () => { scanner?.stop(); scanner = null; };

  const showPanel = (children) => {
    overlay.replaceChildren(h('div', { class: 'result-panel', role: 'dialog', 'aria-live': 'assertive' }, children));
    overlay.classList.add('open');
  };
  const closePanel = () => { overlay.replaceChildren(); overlay.classList.remove('open'); };

  const begin = async (attempt = 1) => {
    closePanel();
    busy = false;
    try {
      const s = await startScanner(video, gate);
      if (!alive) { s.stop(); return; }
      scanner = s;
    } catch (err) {
      if (!alive) return;
      const reason = err?.reason ?? 'other';
      // 앞 화면의 카메라가 아직 덜 꺼졌을 때처럼 잠깐의 오류는 한 번 저절로 다시 해 본다.
      if (attempt === 1 && (reason === 'other' || reason === 'busy')) {
        setTimeout(() => { if (alive) begin(2); }, 800);
        return;
      }
      const [head, body] = CAMERA_HELP[reason] ?? CAMERA_HELP.other;
      busy = true;
      showPanel([
        h('h2', { class: 'result-title bad' }, head),
        h('p', { class: 'result-text' }, body),
        h('button', { class: 'btn btn-primary', type: 'button', onClick: () => begin() }, '다시 시도'),
        h('p', { class: 'error-detail' }, `오류 내용: ${err?.message || '알 수 없음'}`),
      ]);
    }
  };

  const nextScreen = (feedback, progress) => {
    if (feedback.kind === 'success') return 'success';
    if (feedback.kind === 'started') return 'room';
    if (feedback.kind === 'stageClear') return progress.stage === 'maze' ? 'maze' : 'room';
    return screenForStage(progress.stage);
  };

  const onText = text => {
    if (busy) return;
    busy = true;
    stop();
    const { game, progress } = app.state;
    const r = handleScan(game, settings, progress, decodePayload(text));

    if (r.feedback.kind === 'restartPrompt') {
      announce(r.feedback);
      showPanel([
        h('h2', { class: 'result-title' }, '처음부터 다시 할까?'),
        h('p', { class: 'result-text' }, '시작 QR을 찍었어. 하던 게임을 계속할 수도 있어.'),
        h('button', { class: 'btn btn-primary', type: 'button', onClick: () => app.go(screenForStage(progress.stage)) }, '이어서 하기'),
        h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => {
          const restarted = handleScan(game, settings, initialProgress(), 'S00');
          app.setState({ progress: restarted.progress });
          app.go('room');
        } }, '처음부터'),
      ]);
      return;
    }

    app.setState({ progress: r.progress });
    announce(r.feedback);
    const good = isPositive(r.feedback.kind);
    const already = r.feedback.kind === 'already';
    showPanel([
      h('h2', { class: `result-title ${good || already ? 'good' : 'bad'}` }, good ? '성공했어!' : already ? '벌써 찾았어!' : '앗!'),
      h('p', { class: 'result-text' }, r.feedback.text),
      good || already
        ? h('button', { class: 'btn btn-santa', type: 'button', onClick: () => app.go(nextScreen(r.feedback, r.progress)) },
          r.feedback.kind === 'success' ? '선물 확인하기' : r.feedback.text === HARDER ? '어려운 문제 보기' : '다음 QR 찾기')
        : h('button', { class: 'btn btn-primary', type: 'button', onClick: () => begin() }, '다시 찍기'),
      !good && h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => app.go(screenForStage(r.progress.stage)) }, '문제 다시 보기'),
    ]);
  };
  const gate = createScanGate(onText);

  const el = h('main', { class: 'screen dark scan' },
    h('div', { class: 'topbar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': '뒤로', html: icon('back', 20),
        onClick: () => app.go(screenForStage(app.state.progress.stage)) }),
      h('span', { class: 'topbar-title light' }, title),
      h('span', { style: 'width:44px' })),
    h('div', { class: 'scan-box' }, video, h('div', { class: 'scan-frame', 'aria-hidden': 'true' }, h('span'), h('span'), h('span'), h('span')), overlay),
    hint,
  );
  el.cleanup = () => { alive = false; stop(); };
  begin();
  return el;
}
