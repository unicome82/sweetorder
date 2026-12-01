// Buying the item pack from the App Store or Google Play. There is no server: the pack is added to the save, and only
// then is the store told it was delivered. A purchase the app could not deliver (it closed mid-purchase) stays
// unfinished in the store and is delivered at the next launch by `recover`.
import { Capacitor } from '@capacitor/core';
import type { BillingService, PurchaseResult } from './billing';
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

/** Turns a store error into a result: closing the sheet is a cancel, a payment awaiting approval is pending. */
export function purchaseError(error: unknown): PurchaseResult {
  const { code, message } = (error ?? {}) as { code?: unknown; message?: unknown };
  const text = typeof message === 'string' && message ? message : String(error);
  if (code === 'USER_CANCELED' || /user cancel/i.test(text)) return { status: 'cancelled' };
  if (code === 'PURCHASE_PENDING' || /pending/i.test(text)) return { status: 'pending' };
  return { status: 'failed', reason: typeof code === 'string' && code && !text.includes(code) ? `${code}: ${text}` : text };
}

export const storeBilling: BillingService = {
  async purchasePass(grant) {
    if (buying) return { status: 'cancelled' };
    buying = true;
    try {
      let purchases: PurchasesModule;
      try {
        purchases = await load();
      } catch (error) {
        return purchaseError(error);
      }
      let transaction: Transaction;
      try {
        transaction = await purchases.NativePurchases.purchaseProduct({
          productIdentifier: PASS_PRODUCT_ID,
          productType: purchases.PURCHASE_TYPE.INAPP,
          isConsumable: true,
          autoAcknowledgePurchases: false,
        });
      } catch (error) {
        return purchaseError(error);
      }
      try {
        await deliver(purchases, transaction, grant);
      } catch {
        // The pack is saved; the store is told again at the next launch.
      }
      if (readDelivered().includes(transaction.transactionId)) return { status: 'bought' };
      // Android: paid in cash later, delivered once Google Play marks it paid.
      if (android() && transaction.purchaseState === '0') return { status: 'pending' };
      return { status: 'failed', reason: `Unexpected product ${transaction.productIdentifier}` };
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
