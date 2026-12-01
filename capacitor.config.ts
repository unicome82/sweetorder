import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.unicome.sweetorder',
  appName: 'SweetOrder',
  webDir: 'dist-app',
  plugins: {
    // The still donut launch screen stays until the game's intro takes over and hides it (src/components/SplashIntro.tsx).
    SplashScreen: { launchAutoHide: false, launchFadeOutDuration: 0, backgroundColor: '#FCD2E5', showSpinner: false },
    // The game adds the item pack to its save first, then finishes the purchase itself (src/monetization/storeBilling.ts).
    NativePurchases: { autoFinishTransactions: false },
  },
};

export default config;
