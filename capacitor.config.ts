import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.unicome.sweetorder',
  appName: 'SweetOrder',
  webDir: 'dist-app',
  plugins: {
    // Hold the pink donut launch screen briefly so it is seen, then fade into the game.
    SplashScreen: { launchShowDuration: 1500, launchFadeOutDuration: 300, backgroundColor: '#FCD2E5', showSpinner: false },
    // The game adds the item pack to its save first, then finishes the purchase itself (src/monetization/storeBilling.ts).
    NativePurchases: { autoFinishTransactions: false },
  },
};

export default config;
