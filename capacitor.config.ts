import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.unicome.sweetorder',
  appName: 'SweetOrder',
  webDir: 'dist-app',
  plugins: {
    // The game adds the item pack to its save first, then finishes the purchase itself (src/monetization/storeBilling.ts).
    NativePurchases: { autoFinishTransactions: false },
  },
};

export default config;
