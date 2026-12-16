import { createApp } from './ui/router.js';
import { SCREENS } from './ui/screens/index.js';
import { startScreen, externalBrowserUrl } from './entry.js';
import { installSpeechUnlock, setVoiceClips } from './audio/speech.js';
import { loadClipUrls } from './audio/voiceStore.js';
import { startMusic, resumeMusic } from './audio/music.js';

const outside = externalBrowserUrl(navigator.userAgent, location.href);
if (outside) location.href = outside;

installSpeechUnlock(document);
document.addEventListener('pointerdown', startMusic, { capture: true, once: true });
loadClipUrls().then(setVoiceClips);
const app = createApp(document.getElementById('app'), SCREENS);
const go = app.go;
app.go = (...args) => { go(...args); resumeMusic(); };
app.go(startScreen(location.hash));
if (location.hash) history.replaceState(null, '', location.pathname); // 새로고침하면 아이 화면으로
