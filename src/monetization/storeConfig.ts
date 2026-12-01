// Store and AdMob settings for the app. Until the accounts exist these are Google's public test ad IDs and the
// product ID the store consoles will be given. When the AdMob account is ready, put its IDs here and its app IDs in
// ios/App/App/Info.plist (GADApplicationIdentifier) and android/app/src/main/res/values/strings.xml (admob_app_id).

/** Rewarded ad unit per platform. These are Google's sample IDs, which always serve test ads. */
export const ADMOB_REWARDED_AD_ID = {
  ios: 'ca-app-pub-3940256099942544/1712485313',
  android: 'ca-app-pub-3940256099942544/5224354917',
} as const;

/** Ask AdMob for test ads. Must be false for release, together with real IDs above. */
export const ADMOB_TEST_ADS = true;

/** The item pack, a consumable in-app product with this ID in both App Store Connect and Google Play Console. */
export const PASS_PRODUCT_ID = 'com.unicome.sweetorder.itempack';

/**
 * Platforms that buy the item pack from the store. iOS can already test it with the StoreKit file in Xcode
 * (ios/App/SweetOrder.storekit). Add 'android' once the product exists in Google Play Console.
 */
export const STORE_BILLING_PLATFORMS: readonly string[] = ['ios'];
