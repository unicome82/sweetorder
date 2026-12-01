// Whether the launch intro (SplashIntro) is still on screen. Popups that open at launch wait for it, because a modal
// dialog would otherwise sit on top of the intro.
let done = false;
const listeners = new Set<() => void>();

export const splashIntro = {
  subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  isDone: () => done,
  finish() {
    if (done) return;
    done = true;
    for (const listener of listeners) listener();
  },
};
