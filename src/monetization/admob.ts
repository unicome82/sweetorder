// Rewarded ads from AdMob, used inside the iOS and Android apps. The plugin is loaded on first use so the web
// build never runs it.
import { Capacitor } from '@capacitor/core';
import type { AdService } from './ads';
import { ADMOB_REWARDED_AD_ID, ADMOB_TEST_ADS } from './storeConfig';

type AdMobModule = typeof import('@capacitor-community/admob');

/** If the ad never reports closing after its reward, the game carries on after this long anyway. */
const DISMISS_FALLBACK_MS = 120_000;

let started: Promise<AdMobModule | undefined> | undefined;
let prepared: Promise<boolean> | undefined;
let showing = false;

function adId() {
  return Capacitor.getPlatform() === 'ios' ? ADMOB_REWARDED_AD_ID.ios : ADMOB_REWARDED_AD_ID.android;
}

/** Starts the SDK once, asking for consent first where the law needs it (the form comes from the AdMob console). */
function start(): Promise<AdMobModule | undefined> {
  started ??= (async () => {
    const admob = await import('@capacitor-community/admob');
    const { AdMob, AdmobConsentStatus } = admob;
    await AdMob.initialize();
    try {
      const consent = await AdMob.requestConsentInfo();
      if (consent.isConsentFormAvailable && consent.status === AdmobConsentStatus.REQUIRED) await AdMob.showConsentForm();
    } catch {
      // No consent message set up yet (or offline): ads are still requested where consent is not needed.
    }
    return admob;
  })().catch(() => {
    started = undefined;
    return undefined;
  });
  return started;
}

/** Loads the next ad in the background so it is ready when the player asks. */
function prepare(): Promise<boolean> {
  prepared ??= start().then(async admob => {
    if (!admob) return false;
    await admob.AdMob.prepareRewardVideoAd({ adId: adId(), isTesting: ADMOB_TEST_ADS });
    return true;
  }).catch(() => false).then(ready => {
    if (!ready) prepared = undefined;
    return ready;
  });
  return prepared;
}

async function showRewarded(): Promise<boolean> {
  // One ad at a time, like the fake.
  if (showing) return false;
  showing = true;
  try {
    const admob = await start();
    if (!admob || !await prepare()) return false;
    prepared = undefined;
    const { AdMob, RewardAdPluginEvents } = admob;
    // The reward arrives while the ad is still on screen; the game resumes only once it is closed.
    let closed!: () => void;
    const dismissed = new Promise<void>(resolve => { closed = resolve; });
    const listener = await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => closed());
    try {
      try {
        await AdMob.showRewardVideoAd();
      } catch {
        // Closed before the reward, or the ad failed to show.
        return false;
      }
      await Promise.race([dismissed, new Promise(resolve => setTimeout(resolve, DISMISS_FALLBACK_MS))]);
      return true;
    } finally {
      void listener.remove();
      void prepare();
    }
  } finally {
    showing = false;
  }
}

export const admobAds: AdService & { warmUp: () => void } = {
  showRewarded,
  warmUp: () => void prepare(),
};
