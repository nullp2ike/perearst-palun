/**
 * Ootesaali varjud ukse mattklaasil. Ootajad liiguvad vahel ja iga kord isemoodi: astuvad kõrvale, istuvad maha,
 * tulevad klaasi juurde; keegi läheb koridoris mööda; vahel ei ole kedagi näha. Ainult kaunistus: kui palju rahvast
 * päriselt ootab, näitab ülariba. Klaasil ei seisa kunagi rohkem inimesi, kui ootab.
 */
interface Shadow {
  el: HTMLElement;
  /** Asukoht ja laius protsentides klaasi laiusest. */
  x: number;
  w: number;
  /** Maha istudes kaob vari klaasi alumise serva taha (1 = täiesti). */
  down: number;
  scale: number;
  busy: boolean;
  passing: boolean;
}

const MAX_SEEN = 5;
const SHAPES = ['', '', 'hat', 'bun', 'child'];

export class DoorShadows {
  private seen: Shadow[] = [];
  private waiting = -1;
  /** Mitu ootajat praegu klaasi taga seisab (ülejäänud istuvad) ja kui kaua see veel nii on. */
  private target = 0;
  private targetLeft = 0;
  private next = 0;
  private timers: { left: number; run: () => void }[] = [];

  /** `still`: liikumist on palutud vähendada, varjud seisavad paigal. */
  constructor(private box: HTMLElement, private still: boolean, private rnd: () => number = Math.random) {}

  /** Iga kaadriga: `waiting` ootajat, `dt` sekundit eelmisest korrast (0, kui mäng on pausil), `open`: maja on lahti. */
  update(waiting: number, dt: number, open = true): void {
    if (waiting !== this.waiting) this.count(waiting);
    if (this.still || !dt) return;
    for (const x of this.timers) x.left -= dt;
    const due = this.timers.filter((x) => x.left <= 0);
    this.timers = this.timers.filter((x) => x.left > 0);
    for (const x of due) x.run();
    this.targetLeft -= dt;
    this.next -= dt;
    if (this.next <= 0) this.act(open);
  }

  private count(waiting: number): void {
    const first = this.waiting < 0;
    const fewer = waiting < this.waiting;
    this.waiting = waiting;
    if (first || this.still) {
      this.aim();
      const n = this.still ? Math.min(waiting, MAX_SEEN) : this.target;
      while (this.seen.length > n) this.drop(this.seen[0], 0);
      while (this.seen.length < n) {
        const p = this.add();
        this.stand(p, this.freeSpot(p), 0, 0);
      }
      this.next = this.between(1.5, 5);
      return;
    }
    this.target = Math.min(this.target, waiting);
    // Kutsutud inimene läheb uksest sisse: tema vari kaob lingi juures. Vahel tõuseb ta toolilt ja klaasil ei muutu midagi.
    const goes = fewer && this.chance(0.6);
    for (let i = 0; this.standing().length > (goes && !i ? 0 : waiting); i++) {
      const called = this.standing().sort((a, b) => a.x - b.x)[0];
      this.move(called, { x: 4 }, 0.5);
      called.el.style.opacity = '0';
      this.drop(called, 0.5);
    }
  }

  private standing = () => this.seen.filter((p) => !p.passing);
  private between = (a: number, b: number) => a + this.rnd() * (b - a);
  private chance = (p: number) => this.rnd() < p;

  /** Mitu ootajat järgmisel ajal püsti on: vahel mitte keegi. */
  private aim(): void {
    const most = Math.min(this.waiting, MAX_SEEN);
    this.target = !most || this.chance(0.25) ? 0 : 1 + Math.floor(this.rnd() * most);
    this.targetLeft = this.target ? this.between(10, 24) : this.between(6, 14);
  }

  private act(open: boolean): void {
    if (this.targetLeft <= 0) this.aim();
    const here = this.standing();
    const free = here.filter((p) => !p.busy);
    const one = free[Math.floor(this.rnd() * free.length)];
    if (here.length < this.target) {
      this.arrive();
      this.next = this.between(0.8, 3);
      return;
    }
    if (here.length > this.target && one) {
      this.leave(one);
      this.next = this.between(0.8, 3);
      return;
    }
    const roll = this.rnd();
    if (open && roll < (here.length ? 0.22 : 0.45) && this.seen.length === here.length) this.passBy();
    else if (one && roll < 0.52) this.move(one, { x: this.freeSpot(one) });
    else if (one && roll < 0.74) this.fidget(one);
    else if (one && roll < 0.92) this.comeClose(one);
    this.next = this.between(2, 6);
  }

  private add(shape = SHAPES[Math.floor(this.rnd() * SHAPES.length)]): Shadow {
    const el = document.createElement('span');
    const child = shape === 'child';
    const w = child ? 19 : this.between(24, 29);
    el.className = `sil ${shape}`.trim();
    el.style.width = `${w}%`;
    el.style.height = `${child ? this.between(30, 36) : this.between(52, 68)}%`;
    el.innerHTML = '<i><b></b></i>';
    this.box.append(el);
    const p: Shadow = { el, w, x: 0, down: 0, scale: 1, busy: false, passing: false };
    this.seen.push(p);
    return p;
  }

  private drop(p: Shadow, after: number): void {
    this.seen = this.seen.filter((x) => x !== p);
    if (this.still) return p.el.remove();
    this.timers.push({ left: after, run: () => p.el.remove() });
  }

  /** Vaba koht: neljast juhuslikust see, mis on teistest kõige kaugemal. */
  private freeSpot(me?: Shadow): number {
    const others = this.seen.filter((p) => p !== me);
    const gap = (x: number) => Math.min(99, ...others.map((p) => Math.abs(p.x - x)));
    return Array.from({ length: 4 }, () => this.between(-4, 78)).sort((a, b) => gap(b) - gap(a))[0];
  }

  /** Paneb varju kohale; `sec` 0 = kohe, ilma liikumiseta. */
  private stand(p: Shadow, x: number, down: number, sec: number): void {
    Object.assign(p, { x, down });
    p.el.style.transition = sec ? `transform ${sec.toFixed(2)}s ease-in-out, opacity ${Math.min(sec, 0.6).toFixed(2)}s` : 'none';
    p.el.style.transform = `translate(${((x / p.w) * 100).toFixed(1)}%, ${Math.round(down * 125)}%) scale(${p.scale})`;
    // Algkoht peab enne järgmist liigutust päriselt kehtima, muidu ei ole üleminekul kust alata.
    if (!sec) void p.el.offsetWidth;
  }

  /** Liigub kohale ja on selle aja (ja veel `hold` sekundit) hõivatud. */
  private move(p: Shadow, to: { x?: number; down?: number }, sec?: number, hold = 0): number {
    const x = to.x ?? p.x;
    const time = sec ?? Math.max(0.9, Math.abs(x - p.x) / this.between(16, 30));
    p.busy = true;
    p.el.classList.toggle('walk', x !== p.x);
    this.stand(p, x, to.down ?? p.down, time);
    this.timers.push({
      left: time,
      run: () => p.el.classList.remove('walk'),
    });
    this.timers.push({
      left: time + hold,
      run: () => (p.busy = false),
    });
    return time;
  }

  private outside = () => (this.chance(0.5) ? -40 : 112);

  /** Tõuseb toolilt või astub kõrvalt klaasi taha. */
  private arrive(): void {
    const p = this.add();
    const x = this.freeSpot(p);
    if (this.chance(0.5)) {
      this.stand(p, x, 1, 0);
      this.move(p, { down: 0 }, this.between(0.9, 1.5));
    } else {
      this.stand(p, this.outside(), 0, 0);
      this.move(p, { x });
    }
  }

  /** Istub maha või läheb klaasi tagant ära. */
  private leave(p: Shadow): void {
    this.drop(p, this.chance(0.5) ? this.move(p, { down: 1 }, this.between(0.9, 1.5)) : this.move(p, { x: this.outside() }));
  }

  private fidget(p: Shadow): void {
    const cls = this.chance(0.5) ? 'sway' : 'look';
    p.busy = true;
    p.el.classList.add(cls);
    this.timers.push({
      left: 2.6,
      run: () => {
        p.busy = false;
        p.el.classList.remove(cls);
      },
    });
  }

  /** Tuleb klaasi juurde, ootab natuke ja astub tagasi. */
  private comeClose(p: Shadow): void {
    p.scale = 1.22;
    p.el.classList.add('near');
    const stay = this.between(1.5, 3.5);
    this.move(p, {}, 1.1, stay);
    this.timers.push({
      left: 1.1 + stay,
      run: () => {
        if (!this.seen.includes(p)) return;
        p.scale = 1;
        p.el.classList.remove('near');
        this.move(p, {}, 1.1);
      },
    });
  }

  /** Keegi läheb koridoris mööda, vahel peatub korraks. */
  private passBy(): void {
    const p = this.add();
    p.passing = true;
    const from = this.outside();
    const to = from < 0 ? 112 : -40;
    this.stand(p, from, 0, 0);
    const on = () => this.drop(p, this.move(p, { x: to }));
    if (this.chance(0.35)) this.timers.push({ left: this.move(p, { x: this.between(20, 55) }) + this.between(0.8, 2), run: on });
    else on();
  }
}
