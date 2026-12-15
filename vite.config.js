import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  base: '/QRgame/',
  plugins: [basicSsl()],
  test: { environment: 'jsdom' },
});
