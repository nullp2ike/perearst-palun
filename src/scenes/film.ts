// Filmimängija: animeeritud kaadrid koos tekstiga (sissejuhatus ja lõpufilmid). Kaader vahetub ise või puudutusega,
// „Jäta vahele" lõpetab kohe. Viimases kaadris on nupp, mis viib edasi.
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

export function runFilm(root: HTMLElement, film: FilmShot[], opts: FilmOptions): Promise<void> {
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene intro-film ${opts.cls ?? ''}" role="dialog" aria-label="${esc(opts.label)}">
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

    const show = (n: number) => {
      if (done || n >= shots.length) return;
      i = n;
      clearTimeout(timer);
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
      else timer = setTimeout(() => show(n + 1), readMs(text));
    };

    // Puudutus kaadril või tekstil: järgmine kaader.
    scene.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('.in-skip, .in-start')) return;
      if (i < shots.length - 1) show(i + 1);
    });
    scene.querySelector('.in-skip')!.addEventListener('click', end);
    start.addEventListener('click', end);
    scene.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') end();
      else if ((e.key === 'ArrowRight' || e.key === ' ') && i < shots.length - 1) {
        e.preventDefault();
        show(i + 1);
      }
    });
    show(0);
    scene.querySelector<HTMLButtonElement>('.in-skip')!.focus({ preventScroll: true });
  });
}
