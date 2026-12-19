// Keele valik: esimesel käivitusel terve ekraan, tiitlis väike lüliti. Sisu tõlgitakse mooduli laadimisel, seega uus keel vajab lehe uuesti laadimist.
import { getLocale, LOCALES, localeSaved, setLocale } from '../i18n';
import { el, esc, growCard } from '../ui';

function choose(code: string): boolean {
  const changed = code !== getLocale();
  setLocale(code);
  if (!localeSaved(code)) {
    // Brauser ei salvesta (nt privaatrežiim): keel jääb aadressiribale.
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    location.href = url.toString();
    return true;
  }
  if (new URLSearchParams(location.search).has('lang')) {
    // Aadressi ?lang= võidaks salvestatud valiku; eemaldame selle, muidu ei saaks keelt vahetada.
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    location.href = url.toString();
    return true;
  }
  if (changed) location.reload();
  return changed;
}

const buttons = (cls: string) =>
  Object.entries(LOCALES)
    .map(([code, l]) => `<button type="button" class="btn ${cls}" data-lang="${code}" lang="${code}" aria-pressed="${code === getLocale()}"><span aria-hidden="true">${l.flag}</span> ${esc(l.name)}</button>`)
    .join('');

/** Esimene käivitus: „Vali keel · Choose your language". Lahendub, kui valitud keel on juba kasutusel; muidu laeb lehe uuesti. */
export function runLanguagePick(root: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene title lang-scene">
        <div class="title-box">
          <div class="logo">PEREARST,<br><span>palun</span></div>
          <h2 class="lang-head"><span lang="et">Vali keel</span> · <span lang="en">Choose your language</span></h2>
          <div class="title-btns lang-btns">${buttons('btn-big lang-pick')}</div>
        </div>
      </div>`);
    root.appendChild(scene);
    growCard(scene, scene.querySelector<HTMLElement>('.title-box')!);
    scene.querySelectorAll<HTMLButtonElement>('.lang-pick').forEach((b) =>
      b.addEventListener('click', () => {
        if (choose(b.dataset.lang!)) return;
        scene.remove();
        resolve();
      }),
    );
  });
}

/** Tiitli keelelüliti: vajutus teisele keelele laeb lehe uuesti. */
export function languageSwitch(): HTMLElement {
  const box = el(`<div class="lang-switch" role="group" aria-label="Keel / Language">${buttons('btn-small lang-t')}</div>`);
  box.querySelectorAll<HTMLButtonElement>('.lang-t').forEach((b) => b.addEventListener('click', () => choose(b.dataset.lang!)));
  return box;
}
