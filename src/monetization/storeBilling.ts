// Buying the item pack from the App Store or Google Play. There is no server: the pack is added to the save, and only
// then is the store told it was delivered. A purchase the app could not deliver (it closed mid-purchase) stays
// unfinished in the store and is delivered at the next launch by `recover`.
import { Capacitor } from '@capacitor/core';
import type { BillingService } from './billing';
import { PASS_PRODUCT_ID } from './storeConfig';

type PurchasesModule = typeof import('@capgo/native-purchases');
type Transaction = import('@capgo/native-purchases').Transaction;

/** The game saves after it renders, so delivery waits this long before telling the store. */
const SAVE_WAIT_MS = 300;
/** Purchases already added to the save, so one whose store finish failed is not added twice. */
const deliveredKey = 'sweet-order-delivered-purchases-v1';
const DELIVERED_KEPT = 50;

const load = () => import('@capgo/native-purchases');
const android = () => Capacitor.getPlatform() === 'android';
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function readDelivered(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(deliveredKey) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function markDelivered(id: string) {
  try {
    localStorage.setItem(deliveredKey, JSON.stringify([...readDelivered(), id].slice(-DELIVERED_KEPT)));
  } catch {
    // Storage full or blocked: at worst a pack is delivered twice, never lost.
  }
}

const inFlight = new Set<string>();

/** Adds the pack once per purchase, then tells the store (Android: consume, so it can be bought again). */
async function deliver({ NativePurchases }: PurchasesModule, transaction: Transaction, grant: () => void) {
  const id = transaction.transactionId;
  if (transaction.productIdentifier !== PASS_PRODUCT_ID || inFlight.has(id)) return;
  // Android: a pending payment (e.g. cash at a shop) is delivered later, once Google Play marks it paid.
  if (android() && transaction.purchaseState !== undefined && transaction.purchaseState !== '1') return;
  inFlight.add(id);
  try {
    if (!readDelivered().includes(id)) {
      grant();
      await wait(SAVE_WAIT_MS);
      markDelivered(id);
    }
    if (android()) await NativePurchases.consumePurchase({ purchaseToken: transaction.purchaseToken ?? id });
    else await NativePurchases.finishTransaction({ transactionId: id });
  } finally {
    inFlight.delete(id);
  }
}

let buying = false;

export const storeBilling: BillingService = {
  async purchasePass(grant) {
    if (buying) return false;
    buying = true;
    try {
      const purchases = await load();
      let transaction: Transaction;
      try {
        transaction = await purchases.NativePurchases.purchaseProduct({
          productIdentifier: PASS_PRODUCT_ID,
          productType: purchases.PURCHASE_TYPE.INAPP,
          isConsumable: true,
          autoAcknowledgePurchases: false,
        });
      } catch {
        // Cancelled, or the store could not take the payment.
        return false;
      }
      try {
        await deliver(purchases, transaction, grant);
      } catch {
        // The pack is saved; the store is told again at the next launch.
      }
      return readDelivered().includes(transaction.transactionId);
    } finally {
      buying = false;
    }
  },

  async recover(grant) {
    try {
      const purchases = await load();
      const { transactions } = await purchases.NativePurchases.getUnfinishedTransactions();
      for (const transaction of transactions) await deliver(purchases, transaction, grant).catch(() => undefined);
    } catch {
      // Offline or the store is unavailable: try again at the next launch.
    }
  },

  async passPrice() {
    try {
      const { NativePurchases, PURCHASE_TYPE } = await load();
      const { product } = await NativePurchases.getProduct({ productIdentifier: PASS_PRODUCT_ID, productType: PURCHASE_TYPE.INAPP });
      return product.priceString || undefined;
    } catch {
      return undefined;
    }
  },
};
