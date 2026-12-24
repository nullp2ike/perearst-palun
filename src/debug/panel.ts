import { ENDINGS } from '../content/endings';
import { DAYS } from '../content/days';
import { DOCTORS } from '../content/doctor';
import { t } from '../i18n';
import { esc } from '../ui';
import { EVIDENCE, WITNESSES } from '../content/hearing/evidence';
import { allEvidencePreset, DEBUG_DEFAULTS, DEFAULT_STRATEGY, knownFlags, previewDebug, strategyNames } from './build';
import { DEBUG_STATS, type DebugMode, type DebugStart, type DebugStat } from './types';

const LAST_KEY = 'perearst-palun-debug';

/** Testija vorm uue mängu ekraanil. Viimased valikud jäävad brauserisse meelde. */
export function renderDebugPanel(body: HTMLElement, start: (o: DebugStart) => void): void {
  const last = (() => {
    try {
      return JSON.parse(localStorage.getItem(LAST_KEY) ?? '{}') as Partial<DebugStart>;
    } catch {
      return {};
    }
  })();
  const mode = last.mode ?? 'day';
  const strategy = last.strategy ?? DEFAULT_STRATEGY;
  const flags = knownFlags();
  const statLabel = (k: DebugStat) => t(`debug.stat.${k}` as Parameters<typeof t>[0]);
  body.innerHTML = `
    <p class="muted small">${esc(t('debug.hint'))}</p>
    <div class="dbg-presets">
      <button type="button" class="btn btn-small dbg-preset">${esc(t('debug.presetAll'))}</button>
      <button type="button" class="btn btn-small dbg-reset">${esc(t('debug.reset'))}</button>
      <button type="button" class="btn btn-small dbg-screen">${esc(t('debug.screen'))}</button>
      <button type="button" class="btn btn-small dbg-films">${esc(t('debug.films'))}</button>
    </div>
    <div class="dbg-grid">
      <label>${esc(t('debug.mode'))}
        <select data-k="mode">
          ${(['day', 'hearing', 'ending'] as DebugMode[]).map((m) => `<option value="${m}" ${m === mode ? 'selected' : ''}>${esc(t(`debug.mode.${m}` as Parameters<typeof t>[0]))}</option>`).join('')}
        </select>
      </label>
      <label data-for="day ending">${esc(t('debug.day'))}
        <select data-k="day">${DAYS.map((d) => `<option value="${d.day}" ${d.day === (last.day ?? 1) ? 'selected' : ''}>${d.day} · ${esc(d.weekday)} ${d.date.slice(8, 10)}.${d.date.slice(5, 7)}.</option>`).join('')}</select>
      </label>
      <label data-for="day" class="dbg-wide">${esc(t('debug.call'))}
        <select data-k="call"></select>
      </label>
      <label data-for="ending">${esc(t('debug.ending'))}
        <select data-k="ending">${Object.entries(ENDINGS).map(([id, e]) => `<option value="${id}" ${id === last.ending ? 'selected' : ''}>${esc(e.title)} (${id})</option>`).join('')}</select>
      </label>
      <label class="dbg-wide">${esc(t('debug.strategy'))}
        <select data-k="strategy">${strategyNames().map((n) => `<option ${n === strategy ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
      </label>
      <label class="dbg-wide">${esc(t('debug.doctor'))}
        <select data-k="doctor"><option value="">${esc(t('debug.doctorNone'))}</option>${DOCTORS.map((d) => `<option value="${d.id}" ${d.id === last.doctor ? 'selected' : ''}>${esc(d.name)} · ${esc(d.title)}</option>`).join('')}</select>
      </label>
      <label>${esc(t('debug.seed'))}<input type="number" data-k="seed" min="1" value="${last.seed ?? 1}"></label>
      <label data-for="day" class="dbg-check"><input type="checkbox" data-k="audit" ${last.audit ? 'checked' : ''}> ${esc(t('debug.audit'))}</label>
    </div>
    <fieldset class="dbg-stats"><legend>${esc(t('debug.stats'))}</legend>
      ${DEBUG_STATS.map((k) => `<label>${esc(statLabel(k))}<input type="number" data-stat="${k}" placeholder="—" value="${last.set?.[k] ?? ''}"></label>`).join('')}
    </fieldset>
    <label class="dbg-wide">${esc(t('debug.addFlags'))}<input type="text" data-k="addFlags" list="dbg-flags" value="${esc((last.addFlags ?? []).join(', '))}" placeholder="maie_lahkus, keeldus_loobumast"></label>
    <label class="dbg-wide">${esc(t('debug.removeFlags'))}<input type="text" data-k="removeFlags" list="dbg-flags" value="${esc((last.removeFlags ?? []).join(', '))}"></label>
    <datalist id="dbg-flags">${flags.map((f) => `<option value="${esc(f)}">`).join('')}</datalist>
    <p class="muted small">${esc(t('debug.flagCount', { n: flags.length }))}</p>
    <label class="dbg-check"><input type="checkbox" data-k="save" ${last.save ? 'checked' : ''}> ${esc(t('debug.save'))}</label>
    <p class="dbg-preview small" aria-live="polite"></p>
    <div class="title-btns"><button class="btn btn-big btn-debug-start">${esc(t('debug.start'))}</button></div>`;

  const q = <T extends HTMLElement>(k: string) => body.querySelector<T>(`[data-k="${k}"]`)!;
  const list = (k: string) =>
    q<HTMLInputElement>(k)
      .value.split(/[\s,]+/)
      .map((x) => x.trim())
      .filter(Boolean);
  // Eelmised valikud ka otse väärtusena (mõni brauser ei võta valikuloendis `selected`-it arvesse).
  q<HTMLSelectElement>('mode').value = mode;
  q<HTMLSelectElement>('day').value = String(last.day ?? 1);
  if (strategyNames().includes(strategy)) q<HTMLSelectElement>('strategy').value = strategy;
  // Näita ainult valitud režiimi välju.
  const sync = () => {
    const m = q<HTMLSelectElement>('mode').value;
    body.querySelectorAll<HTMLElement>('[data-for]').forEach((n) => n.classList.toggle('hidden', !n.dataset.for!.split(' ').includes(m)));
  };
  q('mode').addEventListener('change', sync);
  sync();
  // Kõnede valik sõltub päevast: kellaaeg · helistaja · teema.
  const fillCalls = (keep?: number) => {
    const d = DAYS[Number(q<HTMLSelectElement>('day').value) - 1];
    const clock = (m: number) => `${String(8 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    q<HTMLSelectElement>('call').innerHTML =
      `<option value="">${esc(t('debug.callNone'))}</option>` +
      d.calls.map((c, i) => `<option value="${i + 1}" ${keep === i + 1 ? 'selected' : ''}>${clock(c.atMinute)} · ${esc(c.caller)} · ${esc(c.topic.length > 60 ? `${c.topic.slice(0, 59)}…` : c.topic)}</option>`).join('');
  };
  fillCalls(last.call);
  q('day').addEventListener('change', () => fillCalls());

  /** Vormi praegune seis. */
  const read = (): DebugStart => {
    const set: DebugStart['set'] = {};
    body.querySelectorAll<HTMLInputElement>('[data-stat]').forEach((i) => {
      if (i.value.trim() !== '') set[i.dataset.stat as DebugStat] = Number(i.value);
    });
    return {
      kind: 'debug',
      mode: q<HTMLSelectElement>('mode').value as DebugMode,
      day: Number(q<HTMLSelectElement>('day').value),
      ending: q<HTMLSelectElement>('ending').value,
      call: Number(q<HTMLSelectElement>('call').value) || undefined,
      strategy: q<HTMLSelectElement>('strategy').value,
      doctor: q<HTMLSelectElement>('doctor').value || undefined,
      seed: Number(q<HTMLInputElement>('seed').value) || 1,
      audit: q<HTMLInputElement>('audit').checked,
      save: q<HTMLInputElement>('save').checked,
      set,
      addFlags: list('addFlags'),
      removeFlags: list('removeFlags'),
    };
  };
  /** Paneb vormi väljad (eelseade ja vaikimisi). */
  const fill = (o: DebugStart) => {
    q<HTMLSelectElement>('mode').value = o.mode;
    q<HTMLSelectElement>('day').value = String(o.day);
    fillCalls(o.call);
    q<HTMLSelectElement>('strategy').value = o.strategy;
    q<HTMLSelectElement>('doctor').value = o.doctor ?? '';
    q<HTMLInputElement>('seed').value = String(o.seed);
    q<HTMLInputElement>('audit').checked = o.audit;
    q<HTMLInputElement>('save').checked = o.save;
    body.querySelectorAll<HTMLInputElement>('[data-stat]').forEach((i) => (i.value = String(o.set[i.dataset.stat as DebugStat] ?? '')));
    q<HTMLInputElement>('addFlags').value = o.addFlags.join(', ');
    q<HTMLInputElement>('removeFlags').value = o.removeFlags.join(', ');
    sync();
    refresh();
  };

  // Mis selle valikuga tuleb: hoiatus, kui mängustiil jõudis enne alguspäeva lõpuni, ja kuulamise tõendid ning tunnistajad.
  const preview = body.querySelector<HTMLElement>('.dbg-preview')!;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const refresh = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const o = read();
      if (o.mode === 'ending') return void (preview.innerHTML = '');
      const p = previewDebug(o);
      const lines: string[] = [];
      if (p.ended) lines.push(`<span class="dbg-warn">${esc(t('debug.ended', { day: p.ended.day, ending: ENDINGS[p.ended.ending]?.title ?? p.ended.ending }))}</span>`);
      if (p.hearing) lines.push(esc(t('debug.hearingHave', { ev: p.hearing.evidence, evAll: EVIDENCE.length, wi: p.hearing.witnesses, wiAll: WITNESSES.length, claims: p.hearing.claims, votes: p.hearing.votes })));
      preview.innerHTML = lines.join('<br>');
    }, 150);
  };
  body.addEventListener('input', refresh);
  body.addEventListener('change', refresh);
  refresh();

  body.querySelector('.dbg-screen')!.addEventListener('click', () => void import('./screen').then((m) => m.openScreenCheck()));
  body.querySelector('.dbg-films')!.addEventListener('click', () => void import('./films').then((m) => m.openFilmPicker(body.closest<HTMLElement>('#stage') ?? body)));
  body.querySelector('.dbg-preset')!.addEventListener('click', () => fill(allEvidencePreset()));
  body.querySelector('.dbg-reset')!.addEventListener('click', () => {
    localStorage.removeItem(LAST_KEY);
    fill(DEBUG_DEFAULTS);
  });

  body.querySelector('.btn-debug-start')!.addEventListener('click', () => {
    const o = read();
    localStorage.setItem(LAST_KEY, JSON.stringify(o));
    start(o);
  });
}
