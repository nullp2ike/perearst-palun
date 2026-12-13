import { ARCS } from '../content/arcs';
import type { DayContent } from '../content/types';
import { applyFamily, dailyExpenses, dailyIncome, type EveningChoice } from '../rules/economy';
import { applyEffects, type GameState } from '../state/gameState';
import { el, esc, fmtMoney } from '../ui';
import type { DayResult } from './desk';
import { t } from '../i18n';

/** Üldised tagajärjed, mis jõuavad sinuni õhtul (üks kord). Tekst: `flagNote.<lipp>`. */
const FLAG_NOTES = ['mia_unustatud', 'spioon_nahtud'] as const;

/** Kõik õhtused märkmed: üldised + korduvate tegelaste lugudest. */
const NOTES = [...FLAG_NOTES.map((flag) => ({ flag, text: () => t(`flagNote.${flag}`) })), ...ARCS.flatMap((a) => a.notes ?? []).map((n) => ({ flag: n.flag, text: () => n.text }))];

export function runEvening(root: HTMLElement, s: GameState, day: DayContent, r: DayResult): Promise<void> {
  return new Promise((resolve) => {
    for (const { flag, text } of NOTES) {
      if (s.flags.includes(flag) && !s.flags.includes(`teatatud:${flag}`)) {
        r.log.unshift(text());
        s.flags.push(`teatatud:${flag}`);
      }
    }
    const income = dailyIncome(s, r.visitFees, r.fines);
    const expenses = dailyExpenses(s);
    const choice: EveningChoice = { kute: true, toit: true, rohud: true };
    const chosenActions = new Set<string>();
    const actions = day.resistance ?? [];

    const scene = el(`
      <div class="scene evening">
        <div class="ledger">
          <h2>${esc(t('evening.title', { day: day.day }))}</h2>
          <div class="ledger-sub">${esc(t('evening.sub', { seen: r.seen, wrong: r.citations.length, unseen: r.unseen }))}</div>
          <div class="ledger-lines"></div>
          <div class="ledger-total"></div>
          ${r.citations.length ? `<div class="ledger-cites"><h3>${esc(t('evening.citesTitle'))}</h3>${r.citations.map((c) => `<div class="lc">• ${esc(c.name)}: ${esc(c.reason)} ${c.fine ? `<b>(${c.fine} €)</b>` : `<i>(${esc(t('evening.warning'))})</i>`}</div>`).join('')}</div>` : ''}
        </div>
        <div class="side">
          <div class="family card">
            <h3>${esc(t('evening.home'))}</h3>
            <div class="fam-status"></div>
          </div>
          <div class="resist card">
            <h3>${esc(t('evening.resistance'))}</h3>
            <div class="res-stats"></div>
            ${actions.length ? `<div class="res-actions">${actions.map((a) => `<label class="ra"><input type="checkbox" data-a="${a.id}"> <b>${esc(a.label)}</b>${a.cost ? ` (${a.cost} €)` : ''}<br><small>${esc(a.desc)}</small></label>`).join('')}</div>` : `<p class="muted">${esc(t('evening.noActions'))}</p>`}
          </div>
          ${r.log.length || day.eveningNote ? `<div class="card log"><h3>${esc(t('evening.events'))}</h3>${day.eveningNote ? `<p>${esc(day.eveningNote)}</p>` : ''}${r.log.map((l) => `<p>• ${esc(l)}</p>`).join('')}</div>` : ''}
          <button class="btn btn-big btn-sleep">${esc(t('evening.sleep'))}</button>
        </div>
      </div>`);
    root.appendChild(scene);

    const linesEl = scene.querySelector('.ledger-lines')!;
    const totalEl = scene.querySelector('.ledger-total')!;
    const famEl = scene.querySelector('.fam-status')!;
    const resEl = scene.querySelector('.res-stats')!;

    function render() {
      const opt = (id: string) => (id === 'kute' ? choice.kute : id === 'toit' ? choice.toit : id === 'rohud' ? choice.rohud : true);
      const actionCost = actions.filter((a) => chosenActions.has(a.id)).reduce((sum, a) => sum + (a.cost ?? 0), 0);
      linesEl.innerHTML =
        `<div class="ll ll-head">${esc(t('evening.savings'))}</div><div class="ll"><span>${esc(t('evening.opening'))}</span><span>${fmtMoney(s.money)}</span></div>` +
        income.map((l) => `<div class="ll"><span>${esc(l.label)}</span><span class="${l.amount < 0 ? 'neg' : 'pos'}">${fmtMoney(l.amount)}</span></div>`).join('') +
        expenses
          .map(
            (l) =>
              `<div class="ll ${l.optional && !opt(l.id) ? 'off' : ''}"><span>${l.optional ? `<label><input type="checkbox" data-opt="${l.id}" ${opt(l.id) ? 'checked' : ''}> ` : ''}${esc(l.label)}${l.optional ? '</label>' : ''}</span><span class="neg">${fmtMoney(l.amount)}</span></div>`,
          )
          .join('') +
        (actionCost ? `<div class="ll"><span>${esc(t('evening.resistanceCost'))}</span><span class="neg">${fmtMoney(-actionCost)}</span></div>` : '');
      const total =
        s.money +
        income.reduce((sum, l) => sum + l.amount, 0) +
        expenses.filter((l) => !l.optional || opt(l.id)).reduce((sum, l) => sum + l.amount, 0) -
        actionCost;
      totalEl.innerHTML = `<span>${esc(t('evening.closing'))}</span><span class="${total < 0 ? 'neg' : 'pos'}">${fmtMoney(total)}</span>`;
      linesEl.querySelectorAll<HTMLInputElement>('[data-opt]').forEach((cb) =>
        cb.addEventListener('change', () => {
          (choice as unknown as Record<string, boolean>)[cb.dataset.opt!] = cb.checked;
          render();
        }),
      );
      const f = s.family;
      famEl.innerHTML = [
        `<div>${esc(t('evening.partner', { state: f.hungry ? t('evening.hungry') : t('evening.ok') }))}</div>`,
        `<div>${esc(t('evening.child', { state: f.childSick ? t('evening.sick') : f.cold ? t('evening.cold') : t('evening.ok') }))}</div>`,
        `<div>${esc(t('evening.burnout'))} <meter min="0" max="100" low="50" high="80" optimum="0" value="${s.burnout}"></meter> ${s.burnout}%</div>`,
      ].join('');
      resEl.innerHTML = `<div>${t('evening.evidence', { n: s.evidence })}</div><div>${t('evening.allies', { n: s.allies })}</div><div>${t('evening.list', { n: s.listSize })}</div><div>${t('evening.audit', { n: s.auditRisk })}</div>`;
      return total;
    }
    render();

    scene.querySelectorAll<HTMLInputElement>('[data-a]').forEach((cb) =>
      cb.addEventListener('change', () => {
        if (cb.checked) chosenActions.add(cb.dataset.a!);
        else chosenActions.delete(cb.dataset.a!);
        render();
      }),
    );

    scene.querySelector('.btn-sleep')!.addEventListener('click', () => {
      const total = render();
      s.money = total;
      for (const a of actions) if (chosenActions.has(a.id)) applyEffects(s, a.effects);
      const notes = applyFamily(s, choice);
      scene.remove();
      if (notes.length) {
        const n = el(`<div class="scene night"><div class="night-box">${notes.map((x) => `<p>${esc(x)}</p>`).join('')}<button class="btn btn-big">${esc(t('evening.newDay'))}</button></div></div>`);
        root.appendChild(n);
        n.querySelector('button')!.addEventListener('click', () => {
          n.remove();
          resolve();
        });
      } else resolve();
    });
  });
}
