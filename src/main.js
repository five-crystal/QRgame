import { createApp } from './ui/router.js';
import { SCREENS } from './ui/screens/index.js';

const app = createApp(document.getElementById('app'), SCREENS);
app.go('home');
