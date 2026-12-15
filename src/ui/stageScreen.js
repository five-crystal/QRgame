/** 진행 단계에 맞는 화면 이름 */
export function screenForStage(stage) {
  return { start: 'room', find: 'find', collect: 'collect', maze: 'maze', quiz: 'quiz', lock: 'lock', done: 'success' }[stage] ?? 'home';
}
