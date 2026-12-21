// Mängu paigaldamine avaekraanile (veebirakendus): täisekraan ilma brauseri ribadeta ja mäng töötab võrguta
// (public/sw.js hoiab failid telefonis). Chrome/Android/arvuti: brauseri enda paigaldusaken. iPhone/iPad: Safari
// ei paku seda aknaga, seega näitame, kust see leida. Juba paigaldatud mängus nuppu pole.
import { t } from './i18n';
import { el, esc, modal } from './ui';

/** Chrome'i `beforeinstallprompt` sündmus (pole veel TypeScripti DOM-tüüpides). */
interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((f) => f());

/** Kutsu üks kord mängu alguses: brauser võib paigalduse pakkumise saata enne või pärast tiitlit. */
export function initInstall(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', (e) => {
    // Oma nupp tiitlis brauseri riba asemel.
    e.preventDefault();
    deferred = e as InstallPrompt;
    changed();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    changed();
  });
}

/** Mäng töötab juba avaekraanilt (eraldi aknas). */
export function standalone(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true || (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches);
}

/** iPhone või iPad (ka iPadOS, mis esitleb end Macina). */
export function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export const canInstall = (): boolean => !standalone() && (!!deferred || isIos());

/** iPhone'i juhis: Jaga → „Lisa avaekraanile". */
export function openInstallHelp(root: HTMLElement): void {
  const m = modal(
    root,
    `<h2>${esc(t('install.title'))}</h2><p>${esc(t('install.ios'))}</p><p class="muted small">${esc(t('install.offline'))}</p><button class="btn btn-big install-ok">${esc(t('install.ok'))}</button>`,
    'install-modal',
  );
  m.box.querySelector('.install-ok')!.addEventListener('click', m.close);
}

/** Tiitli nupp „📲 Paigalda": peidus, kuni paigaldamine on võimalik; ilmub ka siis, kui brauser pakub seda hiljem. */
export function installButton(root: HTMLElement): HTMLButtonElement {
  const b = el(`<button type="button" class="btn btn-small btn-install">${esc(t('title.install'))}</button>`) as HTMLButtonElement;
  const render = () => b.classList.toggle('hidden', !canInstall());
  render();
  const update = () => (b.isConnected ? render() : listeners.delete(update));
  listeners.add(update);
  b.addEventListener('click', async () => {
    if (deferred) {
      const p = deferred;
      deferred = null;
      await p.prompt();
      await p.userChoice.catch(() => undefined);
      changed();
    } else if (isIos()) openInstallHelp(root);
  });
  return b;
}
