import { getLocale, t } from './i18n';
import { textZoom } from './textSize';

/** Link päris allikale: avaneb uues aknas. */
export const sourceLink = (l: { url: string; label: string }): string => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`;

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function el<T extends HTMLElement = HTMLElement>(html: string): T {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as T;
}

export function fmtMoney(n: number): string {
  const sign = n < 0 ? '−' : '';
  return getLocale() === 'en' ? `${sign}€${Math.abs(n)}` : `${sign}${Math.abs(n)} €`;
}

/** Kellaaeg sõnadega, nagu öeldakse („Kell on neli"); poole tunni pealt numbritega („Kell on 15:30"). */
export function clockWords(minute: number): string {
  const total = 8 * 60 + Math.floor(minute);
  if (total % 60) return fmtClock(minute);
  return t('clock.hours').split(',')[Math.floor(total / 60) % 12];
}

export function fmtClock(minute: number): string {
  const total = 8 * 60 + Math.floor(minute);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

/** Lihtne modaalaken. Tagastab sulgemisfunktsiooni. */
export function modal(root: HTMLElement, inner: string, cls = ''): { box: HTMLElement; close: () => void } {
  const wrap = el(`<div class="modal-backdrop"><div class="modal ${cls}">${inner}</div></div>`);
  // Akna taga olev on klaviatuurile ja hiirele kättesaamatu, kuni aken on lahti (Tab ei vii lauale, Enter ei kutsu järgmist).
  const behind = [...root.children].filter((n): n is HTMLElement => n instanceof HTMLElement && !n.inert);
  behind.forEach((n) => (n.inert = true));
  root.appendChild(wrap);
  growCard(wrap, wrap.querySelector('.modal') as HTMLElement, 0.9, { max: 1.3 });
  // Fookus ei tohi jääda avanud nupule: muidu klahv Tühik/Enter vajutab seda uuesti akna taga.
  (document.activeElement as HTMLElement | null)?.blur?.();
  const box = wrap.querySelector('.modal') as HTMLElement;
  box.querySelector<HTMLElement>('button, select, input, a[href]')?.focus({ preventScroll: true });
  return {
    box,
    close: () => {
      wrap.remove();
      behind.forEach((n) => (n.inert = false));
    },
  };
}

/** Lohistamine viewporti skaleerimist arvestades. */
/** `inside`: ese jääb tervenisti piiridesse (kingid laual); paberi võib lükata osaliselt üle serva ja telefonis üles lugemiseks. */
export function makeDraggable(node: HTMLElement, bounds: HTMLElement, getScale: () => number, inside = false): void {
  node.addEventListener('pointerdown', (ev) => {
    const target = ev.target as HTMLElement;
    if (target.closest('button, .fact, select')) return;
    ev.preventDefault();
    const scale = getScale();
    const startX = ev.clientX;
    const startY = ev.clientY;
    const ox = node.offsetLeft;
    const oy = node.offsetTop;
    // Mobiilis on laud madal: paberi saab lugemiseks lükata üles patsiendi kohale (aga mitte ülemise riba alla).
    const desk = bounds.offsetParent as HTMLElement | null;
    let minTop = isMobile() && desk ? -Math.max(10, desk.offsetTop - 70) : -10;
    // Ülemine riba võib kitsal ekraanil olla kahel real: paber jääb selle alumise serva alla.
    const bar = isMobile() ? node.closest('.scene')?.querySelector('.topbar') : null;
    if (bar) minTop = Math.max(minTop, (bar.getBoundingClientRect().bottom - bounds.getBoundingClientRect().top) / scale + 4);
    node.classList.add('dragging');
    node.style.zIndex = String(++zTop);
    node.setPointerCapture(ev.pointerId);
    const move = (e: PointerEvent) => {
      const nx = ox + (e.clientX - startX) / scale;
      const ny = oy + (e.clientY - startY) / scale;
      if (inside) {
        node.style.left = `${Math.max(0, Math.min(bounds.clientWidth - node.offsetWidth, nx))}px`;
        node.style.top = `${Math.max(0, Math.min(bounds.clientHeight - node.offsetHeight, ny))}px`;
        return;
      }
      node.style.left = `${Math.max(-40, Math.min(bounds.clientWidth - 60, nx))}px`;
      node.style.top = `${Math.max(minTop, Math.min(bounds.clientHeight - 40, ny))}px`;
    };
    const up = () => {
      node.classList.remove('dragging');
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
    };
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
  });
}
let zTop = 10;
/** Tõstab dokumendi teiste peale. z-index kehtib ainult `.desk-surface` sees (see on oma kihtide kontekst). */
export function bringToFront(node: HTMLElement): void {
  node.style.zIndex = String(++zTop);
}

/** Kas mäng on püstise telefoni paigutuses. */
export function isMobile(): boolean {
  return !!document.getElementById('stage')?.classList.contains('mobile');
}

/**
 * Telefonis: stseeni kaardid ükshaaval, libistades vasakule-paremale (CSS scroll-snap). All on täpid ja nupp
 * „Edasi", mis viimasel lehel asendub `finish` nupuga (nt „Mine magama", „Ava vastuvõtt"). `lastExtra` (nt lisanupp)
 * läheb viimasele lehele. `always`: `finish` on põhinupp kõigil lehtedel ja „Edasi" selle kõrval väiksem.
 * Laual mahub kõik korraga ja seda ei kasutata.
 */
export function pager(scene: HTMLElement, cards: HTMLElement[], finish: HTMLButtonElement, lastExtra?: HTMLElement | null, always = false): void {
  const track = el(`<div class="pg-track"></div>`);
  for (const c of cards) {
    const page = el(`<div class="pg-page"></div>`);
    page.appendChild(c);
    track.appendChild(page);
  }
  if (lastExtra) track.lastElementChild!.appendChild(lastExtra);
  const foot = el(`<div class="pg-foot${always ? ' pg-always' : ''}">
      <div class="pg-dots">${cards.map((_, i) => `<button class="pg-dot" aria-label="${esc(t('pager.page', { n: i + 1, total: cards.length }))}"></button>`).join('')}</div>
      <button class="btn btn-big btn-pg-next">${esc(t('pager.next'))}</button>
    </div>`);
  foot.appendChild(finish);
  scene.innerHTML = '';
  scene.classList.add('paged');
  scene.append(track, foot);
  const dots = [...foot.querySelectorAll<HTMLButtonElement>('.pg-dot')];
  const next = foot.querySelector<HTMLButtonElement>('.btn-pg-next')!;
  let page = 0;
  const show = (i: number) => {
    page = i;
    dots.forEach((d, j) => d.classList.toggle('on', j === i));
    const last = i === cards.length - 1;
    next.classList.toggle('hidden', last);
    finish.classList.toggle('hidden', !last && !always);
  };
  const go = (i: number) => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    if (i !== page) show(Math.max(0, Math.min(cards.length - 1, i)));
  });
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  next.addEventListener('click', () => go(page + 1));
  show(0);

  // Kui lehel on ruumi üle, on kaardi tekst suurem (vt autoGrow).
  for (const pg of [...track.children] as HTMLElement[]) autoGrow(pg, () => [...pg.children] as HTMLElement[], () => pg.scrollHeight <= pg.clientHeight);
}

/** Suurim suurendus, mille juures lühike sisu veel kerimata ära mahub. */
const ZOOM_MAX = 1.4;

/**
 * Suurendab elemente (CSS zoom: tekst kasvab ja murdub uuesti, laius jääb ümbrise järgi) nii palju, kui `fits`
 * lubab, alates `min`-ist (suur kiri). Kui sisu ei mahu ka tavasuuruses, jääb tavasuurus (ja ümbris keritakse).
 */
function growToFit(targets: HTMLElement[], fits: () => boolean, max: number, min = 1): void {
  const set = (z: number) => targets.forEach((c) => (c.style.zoom = z === 1 ? '' : String(z)));
  set(min);
  if (!fits()) {
    // Suur kiri, aga nii suurelt ei mahu: nii suur, kui mahub (tavasuurusest väiksemaks ei lähe).
    for (let z = min; z > 1 && !fits(); set(z)) z = Math.max(1, Math.round((z - 0.03) * 100) / 100);
    return;
  }
  if (max <= min) return;
  set(max);
  if (fits()) return;
  let lo = min;
  let hi = max;
  for (let i = 0; i < 6; i++) {
    const mid = (lo + hi) / 2;
    set(mid);
    if (fits()) lo = mid;
    else hi = mid;
  }
  // Ridade murdumine ei kasva suurendusega päris ühtlaselt: kontrolli üle ja astu vajadusel alla.
  let z = Math.floor(lo * 100) / 100;
  for (set(z); z > min && !fits(); set(z)) z = Math.max(min, Math.round((z - 0.02) * 100) / 100);
}

/**
 * Telefonis: kui `host`-is on ruumi üle, on `targets` suuremad ja tekst loetavam (suure kirjaga vähemalt `TEXT_ZOOM`, ka laual). Mõõdetakse uuesti, kui lava kuju
 * muutub. Sisu muutudes mõõdetakse uuesti ainult siis, kui see enam ära ei mahu (muidu hüppaks tekst iga
 * valikuga); `regrow` mõõdab iga muutuse järel täiesti uuesti (stseenid, kus iga samm on uus sisu). Laual ei tee
 * midagi: seal on lava kindla suurusega.
 */
export function autoGrow(host: HTMLElement, targets: () => HTMLElement[], fits: () => boolean, opts: { max?: number; regrow?: boolean } = {}): void {
  const fit = () => {
    const base = textZoom();
    // Laual on lava kindla suurusega: kaart kasvab ainult suure kirja korral.
    if (!isMobile()) {
      if (base === 1) return targets().forEach((c) => (c.style.zoom = ''));
      if (host.clientHeight) growToFit(targets(), fits, base, base);
      return;
    }
    if (host.clientHeight) growToFit(targets(), fits, Math.max(base, opts.max ?? ZOOM_MAX), base);
  };
  let queued = false;
  let full = false;
  const refit = (everything: boolean) => {
    full ||= everything;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (!host.isConnected) {
        window.removeEventListener('stage-resize', onResize);
        observer.disconnect();
        return;
      }
      if (full || opts.regrow || !isMobile() || !fits()) fit();
      full = false;
    });
  };
  const onResize = () => refit(true);
  const observer = new MutationObserver(() => refit(false));
  fit();
  observer.observe(host, { childList: true, subtree: true, characterData: true });
  window.addEventListener('stage-resize', onResize);
}

/** `autoGrow` ühele keskel olevale kaardile: kaart kasvab, kuni võtab `room` osa ümbrise kõrgusest. */
export function growCard(host: HTMLElement, card: HTMLElement, room = 0.94, opts: { max?: number; regrow?: boolean } = {}): void {
  // Mõõdud ekraanil (lava on skaleeritud, suhe mitte). Oma kerimisega kaart ei tohi kerima hakata.
  // `data-fit`: kaardi osa, mis kerib ainult siis, kui muidu ei mahu (kirja suurendamine ei tohi teda kerima panna).
  // Ka laius: kaart, mille sisu kerib (nt lõppude kogu), mahub alati kõrguselt ega tohi suurenedes üle külgede minna.
  const fits = () => {
    const c = card.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    return c.height <= h.height * room && c.width <= h.width + 1 && card.scrollHeight <= card.clientHeight + 1 && [...card.querySelectorAll('[data-fit]')].every((x) => x.scrollHeight <= x.clientHeight + 1);
  };
  autoGrow(host, () => [card], fits, opts);
}

/** Külili telefon: mängu katab „keera telefon püsti" (sama tingimus kui style.css-is `#rotate`). */
export const SIDEWAYS_QUERY = '(orientation: landscape) and (max-height: 500px) and (pointer: coarse)';
