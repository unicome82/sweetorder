import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMessages } from '../i18n/language';
import type { Language } from '../i18n/messages';
import { Icon } from './Icon';
// The same page as the website's privacy policy, bundled so it opens inside the game, offline and without an address bar.
import privacyPage from '../../public/privacy.html?url';

/** The policy's section for one language (#ko or #en) as HTML. The page is our own file, so its markup is trusted. */
async function loadPolicy(language: Language) {
  const page = await (await fetch(privacyPage)).text();
  return new DOMParser().parseFromString(page, 'text/html').getElementById(language)?.innerHTML ?? '';
}

/**
 * Shows the privacy policy in the game. The text is drawn in the dialog itself rather than in a frame, because iOS
 * does not scroll a frame inside the app. The dialog goes straight under <body>: the bars holding the settings button
 * let touches through (pointer-events: none), and a dialog inside them would inherit that and never scroll.
 */
export function PrivacyDialog({ language, onClose }: { language: Language; onClose: () => void }) {
  const t = useMessages();
  const dialog = useRef<HTMLDialogElement>(null);
  const [policy, setPolicy] = useState<string>();
  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);
  useEffect(() => {
    let open = true;
    loadPolicy(language).then(html => { if (open) setPolicy(html); }, () => { if (open) setPolicy(''); });
    return () => { open = false; };
  }, [language]);
  return createPortal(<dialog className="glass-popup tray-full-dialog privacy-dialog" ref={dialog} aria-labelledby="privacy-heading"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="settings-header">
      <h2 id="privacy-heading">{t.privacyPolicy}</h2>
      <button type="button" className="icon-button settings-close" onClick={onClose} aria-label={t.close}><Icon name="close" /></button>
    </header>
    <div className="privacy-body" lang={language} dangerouslySetInnerHTML={{ __html: policy ?? '' }} />
  </dialog>, document.body);
}
