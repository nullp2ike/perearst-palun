// „Sinu kuu" lõpuekraanil: raha, läbipõlemine ja nimistu päevade kaupa (kolm väikest graafikut ühel päevateljel),
// erilised päevad, auditid ja kõige kallimad vead. Andmed: rules/month.ts.
import { t } from '../i18n';
import { BANKRUPT_BELOW, BURNOUT_LIMIT, LIST_LOST_BELOW } from '../rules/economy';
import { monthLastDay, monthMarkers, worstMistakes, type MonthMarker } from '../rules/month';
import type { DayLog, GameState } from '../state/gameState';
import { esc, fmtMoney } from '../ui';

interface Series {
  key: 'money' | 'burnout' | 'list';
  value: (x: DayLog) => number;
  fmt: (n: number) => string;
  limit: number;
  domain: (values: number[]) => [number, number];
}

const SERIES: Series[] = [
  { key: 'money', value: (x) => x.money, fmt: fmtMoney, limit: BANKRUPT_BELOW, domain: (v) => [Math.min(BANKRUPT_BELOW, ...v), Math.max(0, ...v)] },
  { key: 'burnout', value: (x) => x.burnout, fmt: String, limit: BURNOUT_LIMIT, domain: () => [0, BURNOUT_LIMIT] },
  { key: 'list', value: (x) => x.list, fmt: String, limit: LIST_LOST_BELOW, domain: (v) => [Math.min(LIST_LOST_BELOW, ...v), Math.max(...v)] },
];

const PLOT_H = 58;
const PAD_T = 6;
const PAD_B = 6;
const PAD_L = 44;
const PAD_R = 8;
const ROW = 20;
const AXIS_H = 18;
const NS = 'http://www.w3.org/2000/svg';

const markerIcon = (m: MonthMarker) => (m.kind === 'audit' ? '🧾' : t(`twist.${m.twist}.title`).split(' ')[0]);
const markerLabel = (m: MonthMarker) => (m.kind === 'audit' ? `🧾 ${t('month.audit')}` : t(`twist.${m.twist}.title`));

/** Graafiku HTML (joonis tuleb `wireMonth`-ist, kui laius on teada). Vähem kui kahe päevaga tühi. */
export function monthHtml(s: GameState): string {
  const log = s.log ?? [];
  if (log.length < 2) return '';
  const last = log[log.length - 1];
  const markers = monthMarkers(s);
  const worst = worstMistakes(s);
  const legend = [...new Map(markers.map((m) => [markerLabel(m), m])).keys()];
  return `<section class="month" aria-labelledby="month-title">
    <h2 id="month-title" class="month-title">${esc(t('month.title'))}</h2>
    <div class="mc-readout" aria-live="polite">${esc(t('month.hint'))}</div>
    <div class="mc-plots" tabindex="0" role="group" aria-label="${esc(t('month.aria', { from: log[0].day, to: last.day }))}">
      <svg class="mc-marks" aria-hidden="true"></svg>
      ${SERIES.map(
        (x) => `<div class="mc-row" data-key="${x.key}">
        <div class="mc-head"><span>${esc(t(`month.${x.key}`))}</span><b>${esc(x.fmt(x.value(last)))}</b></div>
        <svg class="mc-svg" role="img" aria-label="${esc(t(`month.${x.key}`))}: ${esc(log.map((d) => x.fmt(x.value(d))).join(', '))}"></svg>
      </div>`,
      ).join('')}
      <svg class="mc-axis" aria-hidden="true"></svg>
    </div>
    ${legend.length ? `<div class="mc-legend">${legend.map((l) => `<span>${esc(l)}</span>`).join('')}</div>` : ''}
    ${worst.length ? `<h3 class="mc-worst-title">${esc(t('month.worstTitle'))}</h3>
    <ol class="mc-worst">${worst
      .map((m, i) => `<li><i class="mc-num">${i + 1}</i><div><b>${esc(t('month.worstItem', { day: m.record.day, name: m.patient.name }))}</b><span>${esc(m.reason)}</span></div></li>`)
      .join('')}</ol>` : ''}
  </section>`;
}

const svgEl = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, text?: string): SVGElementTagNameMap[K] => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
};

/** Joonistab graafikud konteineri laiuse järgi ja seob puudutuse/hiire/klaviatuuri päevalugemiga. */
export function wireMonth(scene: HTMLElement, s: GameState): void {
  const root = scene.querySelector<HTMLElement>('.month');
  const log = s.log ?? [];
  if (!root || log.length < 2) return;
  const plots = root.querySelector<HTMLElement>('.mc-plots')!;
  const readout = root.querySelector<HTMLElement>('.mc-readout')!;
  const markers = monthMarkers(s);
  const worst = worstMistakes(s);
  const d0 = log[0].day;
  // Mängu lõpetanud auditi hommik on graafikul veel üks päev (jooned lõpevad eelmise õhtuga).
  const d1 = monthLastDay(s);
  let width = 0;
  let active: number | undefined;
  const x = (d: number) => PAD_L + ((d - d0) / (d1 - d0)) * (width - PAD_L - PAD_R);
  const step = () => (width - PAD_L - PAD_R) / (d1 - d0);
  const cursors: { line: SVGLineElement; dot: SVGCircleElement; y: (d: DayLog) => number }[] = [];

  const draw = () => {
    cursors.length = 0;
    // Erilised päevad: kerge triip kõigil graafikutel.
    const bands = (svg: SVGSVGElement, h: number) => {
      // Audit on kitsam triip: sama päeva erilise päeva triip jääb näha.
      for (const m of markers) {
        const w = step() * (m.kind === 'audit' ? 0.4 : 1);
        svg.append(svgEl('rect', { class: `mc-band mc-band-${m.kind}`, x: x(m.day) - w / 2, y: 0, width: w, height: h }));
      }
    };
    // Märgirida: erilised päevad, auditid ja kallimad vead päeva kohal (samal päeval üksteise kohal).
    const marks = root.querySelector<SVGSVGElement>('.mc-marks')!;
    // Kitsal ekraanil on päevad vaid mõne piksli kaugusel: märk läheb esimesele reale, kus naabrit liiga lähedal pole.
    const taken: { cx: number; lv: number }[] = [];
    const level = (d: number) => {
      const cx = x(d);
      let lv = 0;
      while (taken.some((q) => q.lv === lv && Math.abs(q.cx - cx) < ROW - 2)) lv++;
      taken.push({ cx, lv });
      return lv;
    };
    const items: { day: number; draw: (cx: number, cy: number) => SVGElement[] }[] = [
      ...markers.map((m) => ({ day: m.day, draw: (cx: number, cy: number) => [svgEl('text', { class: 'mc-icon', x: cx, y: cy + 5, 'text-anchor': 'middle' }, markerIcon(m))] })),
      ...worst.map((m, i) => ({
        day: m.record.day,
        draw: (cx: number, cy: number) => [svgEl('circle', { class: 'mc-num-dot', cx, cy, r: 8 }), svgEl('text', { class: 'mc-num-text', x: cx, y: cy + 4, 'text-anchor': 'middle' }, String(i + 1))],
      })),
    ];
    const placed = items.map((it) => ({ ...it, lv: level(it.day) }));
    const rows = Math.max(1, ...placed.map((p) => p.lv + 1));
    marks.replaceChildren();
    marks.setAttribute('width', String(width));
    marks.setAttribute('height', String(rows * ROW));
    marks.setAttribute('viewBox', `0 0 ${width} ${rows * ROW}`);
    for (const p of placed) marks.append(...p.draw(x(p.day), rows * ROW - ROW / 2 - p.lv * ROW));

    const h = PAD_T + PLOT_H + PAD_B;
    for (const series of SERIES) {
      const svg = root.querySelector<SVGSVGElement>(`.mc-row[data-key="${series.key}"] .mc-svg`)!;
      const values = log.map(series.value);
      let [lo, hi] = series.domain(values);
      if (hi - lo < 1) hi = lo + 1;
      const y = (v: number) => PAD_T + (1 - (v - lo) / (hi - lo)) * PLOT_H;
      svg.replaceChildren();
      svg.setAttribute('width', String(width));
      svg.setAttribute('height', String(h));
      svg.setAttribute('viewBox', `0 0 ${width} ${h}`);
      bands(svg, h);
      for (const v of [hi, lo]) svg.append(svgEl('text', { class: 'mc-tick', x: PAD_L - 6, y: y(v) + (v === hi ? 8 : -1), 'text-anchor': 'end' }, series.fmt(Math.round(v))));
      svg.append(svgEl('line', { class: 'mc-grid', x1: PAD_L, x2: width - PAD_R, y1: y(hi), y2: y(hi) }));
      // Mängu lõpu piir: kriipsjoon ja selle nimi.
      const ly = y(series.limit);
      svg.append(svgEl('line', { class: 'mc-limit', x1: PAD_L, x2: width - PAD_R, y1: ly, y2: ly }));
      svg.append(svgEl('text', { class: 'mc-limit-label', x: PAD_L + 4, y: series.key === 'burnout' ? ly + 11 : ly - 4, 'text-anchor': 'start' }, t(`month.limit.${series.key}`, { v: series.fmt(series.limit) })));
      const d = log.map((p, i) => `${i ? 'L' : 'M'}${x(p.day).toFixed(1)},${y(series.value(p)).toFixed(1)}`).join('');
      svg.append(svgEl('path', { class: 'mc-line', d }));
      const lastP = log[log.length - 1];
      svg.append(svgEl('circle', { class: 'mc-end', cx: x(lastP.day), cy: y(series.value(lastP)), r: 3.5 }));
      const line = svgEl('line', { class: 'mc-cursor', x1: 0, x2: 0, y1: 0, y2: h, visibility: 'hidden' });
      const dot = svgEl('circle', { class: 'mc-cursor-dot', cx: 0, cy: 0, r: 4.5, visibility: 'hidden' });
      svg.append(line, dot);
      cursors.push({ line, dot, y: (p) => y(series.value(p)) });
    }

    const axis = root.querySelector<SVGSVGElement>('.mc-axis')!;
    axis.replaceChildren();
    axis.setAttribute('width', String(width));
    axis.setAttribute('height', String(AXIS_H));
    axis.setAttribute('viewBox', `0 0 ${width} ${AXIS_H}`);
    const ticks = Array.from({ length: d1 - d0 + 1 }, (_, i) => d0 + i).filter((day) => day === d0 || day === d1 || (day % 5 === 0 && day - d0 >= 3 && d1 - day >= 3));
    for (const day of ticks) axis.append(svgEl('text', { class: 'mc-tick', x: x(day), y: 12, 'text-anchor': 'middle' }, String(day)));
    show(active);
  };

  const show = (day: number | undefined) => {
    active = day;
    const p = log.find((q) => q.day === day);
    for (const c of cursors) {
      // Päeval ilma lõpuseisuta (mängu lõpetanud auditi hommik) on ainult joon, punkti pole.
      c.line.setAttribute('visibility', day === undefined ? 'hidden' : 'visible');
      c.dot.setAttribute('visibility', p ? 'visible' : 'hidden');
      if (day === undefined) continue;
      const cx = String(x(day));
      c.line.setAttribute('x1', cx);
      c.line.setAttribute('x2', cx);
      if (!p) continue;
      c.dot.setAttribute('cx', cx);
      c.dot.setAttribute('cy', String(c.y(p)));
    }
    if (day === undefined) return;
    const parts = p ? [t('month.readout', { day: p.day, money: fmtMoney(p.money), burnout: p.burnout, list: p.list })] : [t('month.readoutDay', { day })];
    if (p?.fines) parts.push(t('month.readoutFines', { fines: fmtMoney(p.fines) }));
    for (const m of markers.filter((q) => q.day === day)) parts.push(markerLabel(m));
    const text = parts.join(' · ');
    if (readout.textContent !== text) readout.textContent = text;
  };

  const dayAt = (clientX: number) => {
    const r = plots.getBoundingClientRect();
    if (!r.width) return undefined;
    const px = ((clientX - r.left) / r.width) * width;
    return Math.max(d0, Math.min(d1, Math.round(d0 + ((px - PAD_L) / (width - PAD_L - PAD_R)) * (d1 - d0))));
  };
  const onPoint = (e: PointerEvent) => {
    const day = dayAt(e.clientX);
    if (day !== undefined) show(day);
  };
  plots.addEventListener('pointermove', onPoint);
  plots.addEventListener('pointerdown', onPoint);
  plots.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const step = e.key === 'ArrowRight' ? 1 : -1;
    show(active === undefined ? (step > 0 ? d0 : d1) : Math.max(d0, Math.min(d1, active + step)));
  });

  const measure = (w: number) => {
    const next = Math.max(200, Math.floor(w));
    if (next === width) return;
    width = next;
    draw();
  };
  measure(plots.clientWidth || 320);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(([e]) => {
      if (!plots.isConnected) return ro.disconnect();
      // Joonis muudab iseenda kõrgust: järgmises kaadris, muidu teatab Safari ResizeObserveri ringist.
      requestAnimationFrame(() => measure(e.contentRect.width));
    });
    ro.observe(plots);
  }
}
