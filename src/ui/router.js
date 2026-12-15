import { loadState, saveGame, effectiveSettings } from '../state/store.js';

/**
 * 화면 하나만 보여주는 앱 틀.
 * screens: { name: { render(app, params) -> HTMLElement } }
 * 화면 요소에 cleanup 함수(el.cleanup)가 있으면 다른 화면으로 갈 때 부른다.
 */
export function createApp(root, screens) {
  const saved = loadState();
  let current = null;

  const app = {
    screen: null,
    state: { savedSettings: saved.settings, game: saved.game, progress: saved.progress },
    settings() {
      return effectiveSettings(app.state.savedSettings);
    },
    setState(patch) {
      Object.assign(app.state, patch);
      if (app.state.game && app.state.progress) saveGame(app.state.game, app.state.progress);
    },
    go(name, params = {}) {
      const screen = screens[name];
      if (!screen) throw new Error(`unknown screen: ${name}`);
      current?.cleanup?.();
      app.screen = name;
      current = screen.render(app, params);
      root.replaceChildren(current);
      window.scrollTo?.(0, 0);
    },
    refresh(params) {
      app.go(app.screen, params);
    },
  };
  return app;
}
