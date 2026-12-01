import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { splashIntro } from '../app/splashIntro';
import donut from '../assets/game/splash-donut.png';

/** How long the donut bounces, then how long the intro takes to fade into the game. */
const BOUNCE_MS = 1300;
const FADE_MS = 350;
/** If the picture never loads, the game shows anyway after this long. */
const FALLBACK_MS = 4000;

// `?intro` shows it on the website too, to check the animation in a browser.
const inApp = Capacitor.isNativePlatform() || new URLSearchParams(location.search).has('intro');
if (!inApp) splashIntro.finish();

/**
 * In the apps, takes over from the still launch screen with the same donut at the same place and size, bounces it,
 * then fades into the game. The launch screen fills the screen with a square picture (aspect fill), so the donut's
 * size follows the longer side of the screen (vmax). The website has no intro.
 */
export function SplashIntro() {
  const [stage, setStage] = useState<'waiting' | 'bouncing' | 'fading' | 'gone'>(inApp ? 'waiting' : 'gone');
  useEffect(() => {
    if (stage === 'gone') { splashIntro.finish(); return; }
    if (stage === 'waiting') {
      const timer = setTimeout(() => setStage('gone'), FALLBACK_MS);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setStage(stage === 'bouncing' ? 'fading' : 'gone'), stage === 'bouncing' ? BOUNCE_MS : FADE_MS);
    return () => clearTimeout(timer);
  }, [stage]);
  // The still launch screen stays until the intro is drawn, and is hidden whatever happens to the intro.
  useEffect(() => {
    if (!inApp || (stage !== 'bouncing' && stage !== 'gone')) return;
    void import('@capacitor/splash-screen').then(({ SplashScreen }) => SplashScreen.hide({ fadeOutDuration: 0 })).catch(() => undefined);
  }, [stage]);
  if (stage === 'gone') return null;
  return <div className={`splash-intro splash-intro--${stage}`} aria-hidden="true">
    <img className="splash-intro-donut" src={donut} alt="" draggable={false}
      onLoad={() => setStage(previous => previous === 'waiting' ? 'bouncing' : previous)} />
  </div>;
}
