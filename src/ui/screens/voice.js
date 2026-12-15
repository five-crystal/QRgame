import { h } from '../dom.js';
import { icon } from '../art/icons.js';
import { loadState, savePrepared } from '../../state/store.js';
import { createGame } from '../../game/newGame.js';
import { voiceLines, fileNumber } from '../../audio/lines.js';
import { speak, setVoiceClips, hasVoiceClip } from '../../audio/speech.js';
import { saveClip, clearClips, loadClipUrls } from '../../audio/voiceStore.js';

const two = n => String(n).padStart(2, '0');

export function render(app, params = {}) {
  let game = loadState().prepared;
  if (!game) { game = createGame('together'); savePrepared(game); }
  const lines = voiceLines(game, app.settings());
  const reload = async note => {
    setVoiceClips(await loadClipUrls());
    app.go('voice', { note });
  };

  const fileInput = h('input', { type: 'file', accept: 'audio/*', multiple: true, class: 'visually-hidden', id: 'voice-files' });
  fileInput.addEventListener('change', async () => {
    let ok = 0;
    const skipped = [];
    for (const file of fileInput.files) {
      const line = lines.find(l => l.no === fileNumber(file.name));
      if (!line) { skipped.push(file.name); continue; }
      try { await saveClip(line.text, file); ok++; } catch { skipped.push(file.name); }
    }
    reload(`${ok}개를 넣었어요.${skipped.length ? ` 번호를 못 찾은 파일: ${skipped.join(', ')}` : ''}`);
  });

  const copyAll = async () => {
    const text = lines.map(l => `${two(l.no)}. ${l.text}`).join('\n');
    try { await navigator.clipboard.writeText(text); copyBtn.textContent = '복사했어요!'; } catch { copyBtn.textContent = '복사가 안 돼요. 길게 눌러 직접 복사해 주세요'; }
  };
  const copyBtn = h('button', { class: 'btn btn-card', type: 'button', onClick: copyAll }, '대사 전체 복사');

  const done = lines.filter(l => hasVoiceClip(l.text)).length;
  const row = l => h('li', { class: `voice-row ${hasVoiceClip(l.text) ? 'has' : ''}`, 'data-line': l.no },
    h('span', { class: 'voice-no' }, two(l.no)),
    h('span', { class: 'voice-text' }, l.text),
    h('button', { class: 'speak-btn', type: 'button', 'aria-label': `${two(l.no)}번 듣기`, html: icon('speaker', 18), onClick: () => speak(l.text) }));

  return h('main', { class: 'screen voice' },
    h('div', { class: 'topbar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': '뒤로', html: icon('back', 20), onClick: () => app.go('setup') }),
      h('span', { class: 'topbar-title' }, '산타 목소리 넣기'),
      h('span', { class: 'counter' }, `${done} / ${lines.length}`)),
    h('section', { class: 'panel stack-10' },
      h('h2', { class: 'voice-h' }, '이렇게 해요'),
      h('ol', { class: 'voice-steps' },
        h('li', {}, '[대사 전체 복사]를 눌러 아래 대사를 복사해요.'),
        h('li', {}, '캡컷이나 제미나이에서 산타 같은 목소리로 대사를 하나씩 소리 파일로 만들어요.'),
        h('li', {}, '파일 이름을 대사 번호로 저장해요. 예: 01.mp3, 02.mp3'),
        h('li', {}, '[목소리 파일 넣기]를 눌러 파일들을 한꺼번에 골라요.')),
      h('p', { class: 'muted small' }, '파일은 이 폰에만 저장돼요. 파일이 없는 대사는 기계 음성으로 읽어요. 공간 이름이나 선물 위치를 바꾸면 그 대사는 다시 만들어야 해요.')),
    params.note && h('p', { class: 'voice-note', role: 'status' }, params.note),
    h('div', { class: 'stack-10' },
      copyBtn,
      fileInput,
      h('label', { class: 'btn btn-primary', for: 'voice-files' }, '목소리 파일 넣기')),
    h('ol', { class: 'voice-list' },
      h('li', { class: 'voice-group' }, '꼭 필요한 대사'),
      lines.filter(l => l.core).map(row),
      h('li', { class: 'voice-group' }, '가끔 나오는 대사 (없어도 돼요)'),
      lines.filter(l => !l.core).map(row)),
    h('div', { class: 'stack-10' },
      h('button', { class: 'btn btn-ghost', type: 'button', onClick: async () => {
        if (!confirm('넣은 목소리 파일을 모두 지울까요?')) return;
        await clearClips();
        reload('목소리 파일을 모두 지웠어요.');
      } }, '목소리 파일 모두 지우기'),
      h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => {
        if (!confirm('크리스마스 판을 다시 섞을까요? 문제, 레시피, 속담이 바뀌어서 그 대사들은 다시 만들어야 해요.')) return;
        savePrepared(createGame('together'));
        app.go('voice', { note: '판을 새로 섞었어요.' });
      } }, '크리스마스 판 다시 섞기')),
  );
}
