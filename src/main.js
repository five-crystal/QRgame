import { createApp } from './ui/router.js';
import { SCREENS } from './ui/screens/index.js';
import { startScreen, externalBrowserUrl } from './entry.js';
import { installSpeechUnlock } from './audio/speech.js';

const outside = externalBrowserUrl(navigator.userAgent, location.href);
if (outside) location.href = outside;

installSpeechUnlock(document);
const app = createApp(document.getElementById('app'), SCREENS);
app.go(startScreen(location.hash));
if (location.hash) history.replaceState(null, '', location.pathname); // 새로고침하면 아이 화면으로
