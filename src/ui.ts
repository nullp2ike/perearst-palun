export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function el<T extends HTMLElement = HTMLElement>(html: string): T {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as T;
}

export function fmtMoney(n: number): string {
  return `${n < 0 ? '−' : ''}${Math.abs(n)} €`;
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
export function makeDraggable(node: HTMLElement, bounds: HTMLElement, getScale: () => number): void {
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
