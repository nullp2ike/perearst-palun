// Filmimängija: animeeritud kaadrid koos tekstiga (sissejuhatus ja lõpufilmid). Kaader vahetub ise, puudutusega või libistades
// (vasakule järgmine, paremale eelmine), „Jäta vahele" lõpetab kohe. Viimases kaadris on nupp, mis viib edasi.
import { marking } from '../debug/marking';
import { sfx, type Sfx } from '../audio';
import { t } from '../i18n';
import { el, esc } from '../ui';

export interface FilmShot {
  /** Kaadri pilt (SVG). */
  art: string;
  /** Tekst kaadri all. */
  caption: string;
  /** Heli kaadri alguses; vaikimisi „whoosh". */
  sfx?: Sfx;
}

export interface FilmOptions {
  /** Ekraanilugeja nimi. */
  label: string;
  /** Viimase kaadri nupp. */
  done: string;
  /** Lisaklassid stseenile. */
  cls?: string;
}

/** Lugemisaeg: vähemalt 6 s, pikemal tekstil rohkem (umbes 3 sõna sekundis). */
export const readMs = (text: string) => Math.max(6000, text.split(/\s+/).length * 330 + 2500);

/** Libistus loeb, kui sõrm on liikunud nii suure osa kaadri laiusest või nii kiiresti (px/ms, vähemalt 24 px). */
const SWIPE_PART = 0.12;
const SWIPE_SPEED = 0.35;

export function runFilm(root: HTMLElement, film: FilmShot[], opts: FilmOptions): Promise<void> {
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene intro-film ${opts.cls ?? ''}" role="dialog" tabindex="-1" aria-label="${esc(opts.label)}">
        <button type="button" class="btn btn-small in-skip">${esc(t('intro.skip'))}</button>
        <div class="in-frame">${film.map((shot, i) => `<div class="in-shot" data-i="${i}">${shot.art}</div>`).join('')}</div>
        <p class="in-caption" aria-live="polite"></p>
        <div class="in-dots">${film.map(() => '<i></i>').join('')}</div>
        <div class="in-foot"><span class="in-hint muted small">${esc(t('intro.next'))}</span><button type="button" class="btn btn-big in-start hidden">${esc(opts.done)}</button></div>
      </div>`);
    root.appendChild(scene);
    const shots = [...scene.querySelectorAll<HTMLElement>('.in-shot')];
    const dots = [...scene.querySelectorAll<HTMLElement>('.in-dots i')];
    const caption = scene.querySelector<HTMLElement>('.in-caption')!;
    const start = scene.querySelector<HTMLButtonElement>('.in-start')!;
    const skip = scene.querySelector<HTMLButtonElement>('.in-skip')!;
    const frame = scene.querySelector<HTMLElement>('.in-frame')!;
    let i = -1;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;

    const end = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      scene.classList.add('in-out');
      setTimeout(() => {
        scene.remove();
        resolve();
      }, 450);
    };

    /** Käivitab kaadri lugemisaja: selle lõpus tuleb järgmine kaader ise. */
    const wait = () => {
      clearTimeout(timer);
      if (i < shots.length - 1) timer = setTimeout(() => (marking.on ? wait() : show(i + 1)), readMs(film[i].caption));
    };

    const show = (n: number) => {
      if (done || n < 0 || n >= shots.length) return;
      settle();
      i = n;
      shots.forEach((s, k) => s.classList.toggle('on', k === n));
      dots.forEach((d, k) => d.classList.toggle('on', k <= n));
      const text = film[n].caption;
      caption.textContent = text;
      caption.classList.remove('in-type');
      void caption.offsetWidth;
      caption.classList.add('in-type');
      sfx(film[n].sfx ?? 'whoosh');
      const last = n === shots.length - 1;
      start.classList.toggle('hidden', !last);
      scene.querySelector('.in-hint')!.classList.toggle('hidden', last);
      if (last) start.focus({ preventScroll: true });
      else if (document.activeElement === start) scene.focus({ preventScroll: true }); // Nupp kaob: klaviatuur töötab edasi.
      wait();
    };

    // Libistamine: kaader käib sõrmega kaasa ja naaberkaader tuleb servast järele.
    let drag: { id: number; x: number; y: number; at: number; dx: number; on: boolean } | null = null;
    let swiped = false;
    let slide: ReturnType<typeof setTimeout> | undefined;
    /** Kaadrid tagasi oma kohale, ilma üleminekuta. */
    function settle(): void {
      clearTimeout(slide);
      frame.classList.remove('in-slide');
      frame.classList.add('in-drag');
      for (const s of shots) {
        s.style.transform = '';
        s.classList.remove('in-peek');
      }
      void frame.offsetWidth;
      frame.classList.remove('in-drag');
    }
    /** Kaader `n` on nihkes `dx` px, tema kõrval paistab naaber sealt poolt, kust sõrm eemaldub. */
    const place = (n: number, dx: number) => {
      const w = frame.clientWidth;
      const beside = n + (dx < 0 ? 1 : -1);
      shots.forEach((s, k) => {
        const seen = k === n || (k === beside && dx !== 0);
        s.classList.toggle('in-peek', seen);
        s.style.transform = seen ? `translateX(${k === n ? dx : dx + Math.sign(-dx) * w}px)` : '';
      });
    };
    /** Libistus lõppes: kaader `from` libiseb `to` px kaugusele ja naaber selle kõrval kaasa. */
    const glide = (from: number, to: number, dir: number) => {
      const w = frame.clientWidth;
      frame.classList.remove('in-drag');
      frame.classList.add('in-slide');
      shots[from].style.transform = `translateX(${to}px)`;
      const beside = shots[from + dir];
      if (beside) beside.style.transform = `translateX(${to + dir * w}px)`;
      slide = setTimeout(settle, 320);
    };
    scene.addEventListener('pointerdown', (e) => {
      swiped = false;
      if (done || !e.isPrimary || e.button > 0 || (e.target as HTMLElement).closest('.in-skip, .in-start')) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, dx: 0, on: false };
    });
    scene.addEventListener('pointermove', (e) => {
      if (!drag || done || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.on) {
        // Pöidla tee algab sageli veidi üles või alla: oota, kuni liikumine läheb külgsuunas. Filmis pole midagi kerida
        // (CSS: `touch-action: pinch-zoom`), seega brauser libistust ära ei võta.
        if (Math.abs(dx) < 8 || Math.abs(dy) > Math.abs(dx)) return;
        settle();
        clearTimeout(timer);
        drag.on = swiped = true;
        scene.setPointerCapture?.(e.pointerId);
        frame.classList.add('in-drag');
      }
      drag.dx = dx;
      // Laual on lava suurendatud või vähendatud: sõrme tee ekraanil ei ole sama mis kaadri nihe.
      const scale = frame.getBoundingClientRect().width / frame.clientWidth || 1;
      const edge = !shots[i + (dx < 0 ? 1 : -1)];
      place(i, (dx / scale) * (edge ? 0.2 : 1));
    });
    const release = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { on, dx, at } = drag;
      drag = null;
      if (!on || done) return;
      const dir = dx < 0 ? 1 : -1;
      const far = Math.abs(dx) > frame.getBoundingClientRect().width * SWIPE_PART;
      const fast = Math.abs(dx) > 24 && Math.abs(dx) / Math.max(1, e.timeStamp - at) > SWIPE_SPEED;
      const from = i;
      if (e.type === 'pointerup' && shots[from + dir] && (far || fast)) {
        const was = shots.map((s) => s.style.transform);
        show(from + dir);
        // `show` pani kaadrid paika: jätka libisemist sealt, kuhu sõrm need jättis.
        frame.classList.add('in-drag');
        for (const k of [from, from + dir]) {
          shots[k].classList.add('in-peek');
          shots[k].style.transform = was[k];
        }
        void frame.offsetWidth;
        glide(from, -dir * frame.clientWidth, dir);
      } else {
        glide(from, 0, dir);
        wait();
      }
    };
    scene.addEventListener('pointerup', release);
    scene.addEventListener('pointercancel', release);

    // Puudutus kaadril või tekstil: järgmine kaader.
    scene.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('.in-skip, .in-start')) return;
      // Hiirega libistamise lõpus tuleb ka klõps: see ei vii teist kaadrit edasi.
      if (swiped) {
        swiped = false;
        return;
      }
      if (i < shots.length - 1) show(i + 1);
    });
    skip.addEventListener('click', end);
    start.addEventListener('click', end);
    scene.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') end();
      else if ((e.key === 'ArrowRight' || e.key === ' ') && i < shots.length - 1) {
        e.preventDefault();
        show(i + 1);
      } else if (e.key === 'ArrowLeft') show(i - 1);
    });
    show(0);
    skip.focus({ preventScroll: true });
  });
}
