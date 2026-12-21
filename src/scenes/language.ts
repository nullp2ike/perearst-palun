// Keele valik: esimesel käivitusel terve ekraan, tiitlis üks nupp, mis avab valiku. Sisu tõlgitakse mooduli laadimisel, seega uus keel vajab lehe uuesti laadimist.
import { getLocale, LOCALES, localeSaved, setLocale } from '../i18n';
import { el, esc, growCard, modal } from '../ui';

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

const HEAD = '<span lang="et">Vali keel</span> · <span lang="en">Choose your language</span>';

/** Esimene käivitus: „Vali keel · Choose your language". Lahendub, kui valitud keel on juba kasutusel; muidu laeb lehe uuesti. */
export function runLanguagePick(root: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene title lang-scene">
        <div class="title-box">
          <div class="logo">PEREARST,<br><span>palun</span></div>
          <h2 class="lang-head">${HEAD}</h2>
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

/** Tiitli keelenupp (praegune keel): avab valiku; teine keel laeb lehe uuesti. */
export function languageButton(): HTMLButtonElement {
  const cur = LOCALES[getLocale()];
  const b = el(`<button type="button" class="btn btn-small btn-lang" aria-haspopup="dialog" aria-label="Keel / Language: ${esc(cur.name)}"><span aria-hidden="true">${cur.flag}</span> ${esc(cur.name)} ▾</button>`) as HTMLButtonElement;
  b.addEventListener('click', () => {
    const root = (b.closest('.scene') as HTMLElement | null) ?? document.getElementById('stage')!;
    const m = modal(root, `<h2 class="lang-head">${HEAD}</h2><div class="title-btns lang-btns">${buttons('btn-big lang-pick')}</div>`, 'lang-modal');
    m.box.querySelectorAll<HTMLButtonElement>('.lang-pick').forEach((p) =>
      p.addEventListener('click', () => {
        if (!choose(p.dataset.lang!)) m.close();
      }),
    );
  });
  return b;
}
