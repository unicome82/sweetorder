// Store purchases go through `billing`. In the apps it is the App Store or Google Play (storeBilling.ts, on the
// platforms in STORE_BILLING_PLATFORMS); elsewhere a fake approves every purchase at once.
import { Capacitor } from '@capacitor/core';
import type { Language } from '../i18n/messages';
import { storeBilling } from './storeBilling';
import { STORE_BILLING_PLATFORMS } from './storeConfig';

/** Shown on the pass offer until the store's own localized price replaces it. */
export const PASS_PRICE: Record<Language, string> = { ko: '₩1,900', en: '$1.99' };

/**
 * How a purchase ended. `cancelled` (the player closed the store sheet, or a purchase is already running) needs no
 * message; `pending` is waiting for approval (Ask to Buy, cash payment) and is delivered at a later launch.
 */
export type PurchaseResult = { status: 'bought' } | { status: 'cancelled' } | { status: 'pending' } | { status: 'failed'; reason: string };

export interface BillingService {
  /**
   * Buys the item pack. `grant` adds it to the save; it runs once per purchase, before the store is told the pack
   * was delivered.
   */
  purchasePass(grant: () => void): Promise<PurchaseResult>;
  /** Adds packs that were paid for but not delivered (the app closed mid-purchase). Run once at launch. */
  recover(grant: () => void): Promise<void>;
  /** The store's localized price for the pack, when the store knows it. */
  passPrice(): Promise<string | undefined>;
}

export const fakeBilling: BillingService = {
  purchasePass: async grant => { grant(); return { status: 'bought' }; },
  recover: async () => undefined,
  passPrice: async () => undefined,
};

export const billing: BillingService = Capacitor.isNativePlatform() && STORE_BILLING_PLATFORMS.includes(Capacitor.getPlatform())
  ? storeBilling
  : fakeBilling;
