import { getLocale, t } from './i18n';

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
    const minTop = isMobile() && desk ? -Math.max(10, desk.offsetTop - 70) : -10;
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
 * läheb viimasele lehele. Laual mahub kõik korraga ja seda ei kasutata.
 */
export function pager(scene: HTMLElement, cards: HTMLElement[], finish: HTMLButtonElement, lastExtra?: HTMLElement | null): void {
  const track = el(`<div class="pg-track"></div>`);
  for (const c of cards) {
    const page = el(`<div class="pg-page"></div>`);
    page.appendChild(c);
    track.appendChild(page);
  }
  if (lastExtra) track.lastElementChild!.appendChild(lastExtra);
  const foot = el(`<div class="pg-foot">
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
    finish.classList.toggle('hidden', !last);
  };
  const go = (i: number) => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    if (i !== page) show(Math.max(0, Math.min(cards.length - 1, i)));
  });
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  next.addEventListener('click', () => go(page + 1));
  show(0);

  // Kui lehel on ruumi üle, on kaardi tekst suurem. Sisu muutudes (õhtused valikud) ja lava kuju muutudes uuesti.
  const pages = [...track.children] as HTMLElement[];
  let queued = false;
  // Sisu muutudes mõõdetakse uuesti ainult leht, mis enam ära ei mahu: muidu hüppaks tekst iga valikuga.
  let all = false;
  const refit = (everything: boolean) => {
    all ||= everything;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (!scene.isConnected) return window.removeEventListener('stage-resize', onResize);
      pages.filter((p) => all || p.scrollHeight > p.clientHeight).forEach(fitPage);
      all = false;
    });
  };
  const onResize = () => refit(true);
  pages.forEach(fitPage);
  new MutationObserver(() => refit(false)).observe(track, { childList: true, subtree: true, characterData: true });
  window.addEventListener('stage-resize', onResize);
}

/** Suurim suurendus, mille juures lühike leht veel kerimata ära mahub. */
const PAGE_ZOOM_MAX = 1.4;

/**
 * Suurendab lehe kaarte (CSS zoom: tekst kasvab ja murdub uuesti, kaart jääb lehe laiuseks) nii palju, kui lehe
 * kõrgus lubab. Pikk leht jääb tavasuuruses ja keritakse.
 */
function fitPage(page: HTMLElement): void {
  const cards = [...page.children] as HTMLElement[];
  const set = (z: number) => cards.forEach((c) => (c.style.zoom = z === 1 ? '' : String(z)));
  const fits = () => page.scrollHeight <= page.clientHeight;
  set(1);
  if (!page.clientHeight || !fits()) return;
  let lo = 1;
  let hi = PAGE_ZOOM_MAX;
  set(hi);
  if (fits()) return;
  for (let i = 0; i < 6; i++) {
    const mid = (lo + hi) / 2;
    set(mid);
    if (fits()) lo = mid;
    else hi = mid;
  }
  // Ridade murdumine ei kasva suurendusega päris ühtlaselt: kontrolli üle ja astu vajadusel alla.
  let z = Math.floor(lo * 100) / 100;
  for (set(z); z > 1 && !fits(); set(z)) z = Math.max(1, Math.round((z - 0.02) * 100) / 100);
}
