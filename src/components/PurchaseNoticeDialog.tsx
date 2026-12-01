import { useLayoutEffect, useRef } from 'react';
import { useMessages } from '../i18n/language';
import type { PurchaseResult } from '../monetization/billing';

export type PurchaseNotice = Extract<PurchaseResult, { status: 'failed' | 'pending' }>;

/** Tells the player a store purchase did not go through (with the store's reason, for support) or awaits approval. */
export function PurchaseNoticeDialog({ notice, onClose }: { notice: PurchaseNotice; onClose: () => void }) {
  const t = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);
  const failed = notice.status === 'failed';
  return <dialog className="glass-popup tray-full-dialog no-hearts-dialog purchase-notice-dialog" ref={dialog} aria-labelledby="purchase-notice-heading"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <h2 id="purchase-notice-heading">{failed ? t.purchaseFailedTitle : t.purchasePendingTitle}</h2>
    <p className="no-hearts-wait">{failed ? t.purchaseFailedText : t.purchasePendingText}</p>
    {failed && <p className="settings-hint purchase-notice-reason" lang="en">{notice.reason}</p>}
    <div className="result-actions">
      <button type="button" className="primary-button popup-primary-button" onClick={onClose}>{t.ok}</button>
    </div>
  </dialog>;
}
