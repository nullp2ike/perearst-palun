// Jutt ilmub tähthaaval, samas tempos kui patsiendi pobin (vt audio/voice.ts). Read tulevad järjest:
// järgmine rida ootab, kuni eelmine on välja kirjutatud. Puudutus või klahv näitab kogu jutu kohe.
// Ainult siis, kui hääled kõlavad ja liikumist pole keelatud: muidu ilmub tekst nagu varem, korraga.

import { marking } from './debug/marking';

/** Tähti sekundis: umbes nii kiire kui pobin (12 silpi ≈ 1 s), aeglasest lugejast kiirem. */
export const TYPE_CPS = 70;

interface Job {
  nodes: { node: Text; full: string }[];
  total: number;
  /** Kutsutakse, kui rida hakkab ilmuma (siis algab ka hääl). */
  onStart?: () => void;
  /** Iga kord, kui tekst kasvab (nt et vestlusaken keriks kaasa). */
  onStep?: () => void;
  onDone?: () => void;
  el: HTMLElement;
}

/** Elemendi tekstisõlmed, mida kirjutada: `skip` jätab välja (nt nime silt ja tõlge, mis on kohe näha). */
function textNodes(el: HTMLElement, skip: string): Text[] {
  const out: Text[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (skip && n.parentElement?.closest(skip) && el.contains(n.parentElement.closest(skip))) continue;
    out.push(n as Text);
  }
  return out;
}

function show(job: Job, chars: number): void {
  let left = chars;
  for (const { node, full } of job.nodes) {
    const n = Math.max(0, Math.min(full.length, left));
    if (node.data.length !== n) node.data = full.slice(0, n);
    left -= full.length;
  }
}

/** Ühe vaate (nt laua vestluse) jutu järjekord. */
export class Typewriter {
  private queue: Job[] = [];
  private current: { job: Job; start: number; raf: number } | null = null;

  constructor(private readonly cps = TYPE_CPS) {}

  get busy(): boolean {
    return !!this.current || this.queue.length > 0;
  }

  /**
   * Lisab rea järjekorda: tekst kaob kohe ja ilmub oma järjekorras. `onStart` kutsutakse, kui rida hakkab
   * ilmuma (hääl), `onDone`, kui see on täies pikkuses näha (ka siis, kui mängija jutu vahele jättis).
   */
  add(el: HTMLElement, opts: { skip?: string; onStart?: () => void; onStep?: () => void; onDone?: () => void } = {}): void {
    const nodes = textNodes(el, opts.skip ?? '').map((node) => ({ node, full: node.data }));
    const job: Job = { nodes, total: nodes.reduce((n, x) => n + x.full.length, 0), onStart: opts.onStart, onStep: opts.onStep, onDone: opts.onDone, el };
    show(job, 0);
    // Ootel rida on peidus (style.css .typing-wait): tühjad nimesildid ei kuhjuks.
    el.classList.add('typing', 'typing-wait');
    this.queue.push(job);
    this.pump();
  }

  private pump(): void {
    if (this.current) return;
    const job = this.queue.shift();
    if (!job) return;
    const start = performance.now();
    this.current = { job, start, raf: 0 };
    job.el.classList.remove('typing-wait');
    job.onStart?.();
    const step = (now: number) => {
      if (!this.current || this.current.job !== job) return;
      // Testija märgib tekste: poolikut lauset märkida ei saa.
      if (marking.on) return this.finish();
      const chars = Math.floor(((now - start) / 1000) * this.cps);
      if (chars >= job.total || !job.el.isConnected) return this.end(job);
      show(job, chars);
      job.onStep?.();
      this.current.raf = requestAnimationFrame(step);
    };
    this.current.raf = requestAnimationFrame(step);
  }

  private end(job: Job): void {
    show(job, job.total);
    job.el.classList.remove('typing', 'typing-wait');
    if (this.current?.job === job) {
      cancelAnimationFrame(this.current.raf);
      this.current = null;
    }
    job.onDone?.();
    this.pump();
  }

  /** Mängija ei taha oodata: kogu jutt (ka järjekorras olev) on kohe näha. Hääl jätkab ainult käimasoleval real. */
  finish(): void {
    const pending = [...(this.current ? [this.current.job] : []), ...this.queue];
    this.queue = [];
    if (this.current) cancelAnimationFrame(this.current.raf);
    this.current = null;
    for (const job of pending) {
      show(job, job.total);
      job.el.classList.remove('typing', 'typing-wait');
      job.onDone?.();
    }
  }
}

/** Kas tekst tohib tähthaaval ilmuda: hääled kõlavad ja mängija pole liikumist keelanud. */
export function typingAllowed(voicesPlaying: boolean): boolean {
  if (!voicesPlaying) return false;
  return !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
