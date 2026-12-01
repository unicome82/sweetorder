import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PASS_PRODUCT_ID } from './storeConfig';

const store = vi.hoisted(() => ({
  platform: 'ios',
  purchase: vi.fn(),
  unfinished: vi.fn(),
  finish: vi.fn(),
  consume: vi.fn(),
}));

vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => store.platform, isNativePlatform: () => true } }));
vi.mock('@capgo/native-purchases', () => ({
  PURCHASE_TYPE: { INAPP: 'inapp' },
  NativePurchases: {
    purchaseProduct: store.purchase,
    getUnfinishedTransactions: store.unfinished,
    finishTransaction: store.finish,
    consumePurchase: store.consume,
  },
}));

const { purchaseError, storeBilling } = await import('./storeBilling');

const memory = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => { memory.set(key, value); },
});

const bought = (id: string, extra: object = {}) => ({ transactionId: id, productIdentifier: PASS_PRODUCT_ID, ...extra });

describe('스토어 결제', () => {
  beforeEach(() => {
    memory.clear();
    store.platform = 'ios';
    for (const fn of [store.purchase, store.unfinished, store.finish, store.consume]) fn.mockReset();
  });

  it('구매하면 아이템을 넣은 뒤에 거래를 끝내고, 취소하면 아무것도 넣지 않는다', async () => {
    const order: string[] = [];
    store.purchase.mockResolvedValueOnce(bought('t1'));
    store.finish.mockImplementation(async () => { order.push('finish'); });
    expect(await storeBilling.purchasePass(() => order.push('grant'))).toEqual({ status: 'bought' });
    expect(order).toEqual(['grant', 'finish']);
    expect(store.finish).toHaveBeenCalledWith({ transactionId: 't1' });

    store.purchase.mockRejectedValueOnce(new Error('User cancelled'));
    const grant = vi.fn();
    expect(await storeBilling.purchasePass(grant)).toEqual({ status: 'cancelled' });
    store.purchase.mockRejectedValueOnce(new Error('Product not found'));
    expect(await storeBilling.purchasePass(grant)).toEqual({ status: 'failed', reason: 'Product not found' });
    expect(grant).not.toHaveBeenCalled();
  });

  it('끝내지 못한 구매는 다음 실행 때 한 번만 넣는다', async () => {
    // Delivered, but the store never heard back.
    store.purchase.mockResolvedValueOnce(bought('t2'));
    store.finish.mockRejectedValueOnce(new Error('offline'));
    const grant = vi.fn();
    expect(await storeBilling.purchasePass(grant)).toEqual({ status: 'bought' });
    // Next launch: t2 is unfinished but already in the save; t3 was paid while the app was closed.
    store.unfinished.mockResolvedValueOnce({ transactions: [bought('t2'), bought('t3'), { ...bought('x'), productIdentifier: 'other' }] });
    store.finish.mockResolvedValue(undefined);
    await storeBilling.recover(grant);
    expect(grant).toHaveBeenCalledTimes(2);
    expect(store.finish).toHaveBeenCalledWith({ transactionId: 't2' });
    expect(store.finish).toHaveBeenCalledWith({ transactionId: 't3' });
    expect(store.finish).not.toHaveBeenCalledWith({ transactionId: 'x' });
  });

  it('Android는 결제가 끝난 구매만 넣고 소비 처리해서 다시 살 수 있게 한다', async () => {
    store.platform = 'android';
    const grant = vi.fn();
    store.purchase.mockResolvedValueOnce(bought('p1', { purchaseState: '0', purchaseToken: 'p1' }));
    expect(await storeBilling.purchasePass(grant)).toEqual({ status: 'pending' });
    expect(grant).not.toHaveBeenCalled();
    expect(store.consume).not.toHaveBeenCalled();

    store.unfinished.mockResolvedValueOnce({ transactions: [bought('p1', { purchaseState: '1', purchaseToken: 'p1' })] });
    await storeBilling.recover(grant);
    expect(grant).toHaveBeenCalledTimes(1);
    expect(store.consume).toHaveBeenCalledWith({ purchaseToken: 'p1' });
  });

  it('스토어 오류를 취소 · 대기 · 실패로 나눈다', () => {
    expect(purchaseError(Object.assign(new Error('canceled'), { code: 'USER_CANCELED' }))).toEqual({ status: 'cancelled' });
    expect(purchaseError(new Error('Transaction pending'))).toEqual({ status: 'pending' });
    expect(purchaseError(Object.assign(new Error('Billing unavailable'), { code: 'BILLING_UNAVAILABLE' })))
      .toEqual({ status: 'failed', reason: 'BILLING_UNAVAILABLE: Billing unavailable' });
  });
});
