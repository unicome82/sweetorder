import { useLayoutEffect, useRef } from 'react';
import { useMessages } from '../i18n/language';
import type { Language } from '../i18n/messages';
import { Icon } from './Icon';
// The same page as the website's privacy policy, bundled so it opens inside the game, offline and without an address bar.
import privacyPage from '../../public/privacy.html?url';

export function PrivacyDialog({ language, onClose }: { language: Language; onClose: () => void }) {
  const t = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);
  return <dialog className="glass-popup tray-full-dialog privacy-dialog" ref={dialog} aria-labelledby="privacy-heading"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="settings-header">
      <h2 id="privacy-heading">{t.privacyPolicy}</h2>
      <button type="button" className="icon-button settings-close" onClick={onClose} aria-label={t.close}><Icon name="close" /></button>
    </header>
    <iframe className="privacy-frame" src={`${privacyPage}?lang=${language}`} title={t.privacyPolicy} />
  </dialog>;
}
