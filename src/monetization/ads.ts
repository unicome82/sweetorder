// The game asks for ads only through `ads`. In the apps it is AdMob (admob.ts); on the website it is a fake that
// shows a stand-in ad on screen (see FakeAdHost).
import { Capacitor } from '@capacitor/core';
import { admobAds } from './admob';

/** Ads the player chooses to watch for a reward. */
export type RewardedPlacement = 'trayClear' | 'quickOrder' | 'peek' | 'addTime' | 'hearts';

export interface AdService {
  /** Resolves true only when the ad was watched to the end, so the reward may be given. */
  showRewarded(placement: RewardedPlacement): Promise<boolean>;
}

// There are no forced (interstitial) ads: ads only ever run when the player picks one for a reward.
export type FakeAd = { id: number; kind: 'rewarded'; placement: RewardedPlacement; finish: (watched: boolean) => void };

/** How long the stand-in ad runs before it can be closed with the reward. */
export const FAKE_AD_MS = 3_000;

let current: FakeAd | null = null;
let nextId = 0;
const listeners = new Set<() => void>();
const notify = () => { for (const listener of listeners) listener(); };

export const fakeAdStore = {
  subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  current: () => current,
};

function show(ad: Omit<FakeAd, 'id' | 'finish'>): Promise<boolean> {
  // One ad at a time: a second request while one is showing is turned down.
  if (current) return Promise.resolve(false);
  return new Promise(resolve => {
    const id = nextId += 1;
    current = { ...ad, id, finish: watched => {
      if (current?.id !== id) return;
      current = null;
      notify();
      resolve(watched);
    } } as FakeAd;
    notify();
  });
}

export const fakeAds: AdService = {
  showRewarded: placement => show({ kind: 'rewarded', placement }),
};

/** AdMob inside the iOS and Android apps; the stand-in ad on the website. */
export const ads: AdService = Capacitor.isNativePlatform() ? admobAds : fakeAds;

/** Loads the first real ad early so it is ready when the player asks for one. */
export function warmUpAds() {
  if (ads === admobAds) admobAds.warmUp();
}
