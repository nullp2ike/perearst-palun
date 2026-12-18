import type { DayContent, Mood } from '../content/types';
import { patientSvg } from '../art/patient';
import { doctorLook } from '../content/doctor';
import { BANKRUPT_BELOW, type EveningChoice } from '../rules/economy';
import { actionsCost, closingBalance, isPaid, ledger, settleEvening, takeEveningNotes, availableActions } from '../rules/evening';
import type { DayResult, Gift } from '../rules/session';
import { giftArt } from '../art/gifts';
import type { GameState } from '../state/gameState';
import { el, esc, fmtMoney, isMobile, modal, pager } from '../ui';
import { t } from '../i18n';
import { CONDITIONS, type ConditionId } from '../content/mentalHealth';
import { openConditionCard } from './infoCard';
import { linksForTopics, REAL_LIFE, type RealLink } from '../content/realLife';

const link = (l: RealLink) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`;
/** Vea all: päris juhised samal teemal. */
const linkRow = (links: RealLink[]) => (links.length ? `<div class="lc-links">📘 ${esc(t('evening.realFor'))} ${links.map(link).join(' · ')}</div>` : '');

/** Arsti nägu läbipõlemise järgi: puhanud → rõõmus, siis rahulik, kurb, ärev ja lõpuks kurnatud. */
export function burnoutMood(burnout: number): Mood {
  if (burnout < 25) return 'roomus';
  if (burnout < 50) return 'rahulik';
  if (burnout < 70) return 'kurb';
  if (burnout < 85) return 'arev';
  return 'haige';
}

/**
 * Õhtune arveldus. `persist` kutsutakse kohe pärast õhtu tulemuse rakendamist (enne ööekraani), et lehe uuesti
 * laadimine ööekraanil ei kordaks sama päeva.
 */
const signed = (n: number) => (n > 0 ? `+${n}` : `−${-n}`);

/** Kink õhtul kodu all: mis see oli, kes tõi ja kuidas see arsti stressi (läbipõlemist) mõjutas. Lugu edasi viivaid lippe ei näidata. */
function giftRow(g: Gift): string {
  const fx = g.effects;
  const stress = fx.burnout
    ? `<span class="gift-stress ${fx.burnout < 0 ? 'down' : 'up'}">${esc(t('gift.burnout', { n: signed(fx.burnout) }))}</span>`
    : `<span class="gift-stress">${esc(t('gift.noBurnout'))}</span>`;
  const notes = [fx.auditRisk ? t('gift.auditRisk', { n: fx.auditRisk }) : '', fx.money ? t('gift.money', { n: fx.money }) : '', g.seenBy ? t('gift.seenBy', { name: g.seenBy }) : ''].filter(Boolean);
  return `<div class="gift-row${g.small ? '' : ' gift-bribe'}"><span class="gift-icon" aria-hidden="true">${giftArt(g.icon)}</span><div><b>${esc(g.item)}</b> <span class="muted">· ${esc(t('gift.from', { name: g.from }))}</span><br>${stress}<br><small><span class="gift-kind">${esc(t(g.small ? 'gift.small' : 'gift.bribe'))}</span> ${notes.map(esc).join(' ')}</small></div></div>`;
}

/** Kodu kaardi kingid: iga kink ja kokku, kui palju need täna läbipõlemist muutsid. */
function giftsAtHome(gifts: Gift[]): string {
  const total = gifts.reduce((n, g) => n + (g.effects.burnout ?? 0), 0);
  return `<div class="fam-gifts"><h4>${esc(t('gift.title'))}</h4>${gifts.map(giftRow).join('')}${gifts.length > 1 && total ? `<div class="gift-total">${esc(t('gift.total', { n: signed(total) }))}</div>` : ''}</div>`;
}

export function runEvening(root: HTMLElement, s: GameState, day: DayContent, r: DayResult, persist: (s: GameState) => void = () => {}): Promise<void> {
  return new Promise((resolve) => {
    // Täna käsiraamatusse lisandunud päris juhised.
    const fresh = REAL_LIFE.filter((l) => l.from === day.day);
    r.log.unshift(...takeEveningNotes(s).reverse());
    const books = ledger(s, r, day);
    const { income, expenses } = books;
    const choice: EveningChoice = { kute: true, toit: true, rohud: true };
    const chosenActions = new Set<string>();
    const actions = availableActions(day, s);

    const scene = el(`
      <div class="scene evening">
        <div class="ledger">
          <h2>${esc(t('evening.title', { day: day.day }))}</h2>
          <div class="ledger-sub">${esc(t('evening.sub', { seen: r.seen, wrong: r.citations.length, rebooked: r.rebooked, unseen: r.unseen + r.left }))}</div>
          <div class="ledger-lines"></div>
          <div class="ledger-total"></div>
          ${r.citations.length ? `<div class="ledger-cites"><h3>${esc(t('evening.citesTitle'))}</h3>${r.citations.map((c) => `<div class="lc">• ${esc(c.name)}: ${esc(c.reason)} ${c.fine ? `<b>(${c.fine} €)</b>` : `<i>(${esc(t('evening.warning'))})</i>`}${linkRow(linksForTopics(c.topics ?? [], day.day))}</div>`).join('')}</div>` : ''}
        </div>
        <div class="side">
          <div class="family card">
            <h3>${esc(t('evening.home'))}</h3>
            <div class="fam-row"><div class="fam-face"></div><div class="fam-status"></div></div>
            ${r.gifts?.length ? giftsAtHome(r.gifts) : ''}
          </div>
          <div class="resist card">
            <h3>${esc(t('evening.resistance'))}</h3>
            <div class="res-stats"></div>
            ${actions.length ? `<div class="res-actions">${actions.map((a) => `<label class="ra"><input type="checkbox" data-a="${a.id}"> <b>${esc(a.label)}</b>${a.cost ? ` (${a.cost} €)` : ''}<br><small>${esc(a.desc)}</small></label>`).join('')}</div>` : `<p class="muted">${esc(t('evening.noActions'))}</p>`}
          </div>
          ${r.log.length || day.eveningNote ? `<div class="card log"><h3>${esc(t('evening.events'))}</h3>${day.eveningNote ? `<p>${esc(day.eveningNote)}</p>` : ''}${r.log.map((l) => `<p>• ${esc(l)}</p>`).join('')}</div>` : ''}
          ${fresh.length ? `<div class="card real"><h3>${esc(t('evening.realTitle'))}</h3><p class="muted small">${esc(t('evening.realNote'))}</p><ul>${fresh.map((l) => `<li>${link(l)}</li>`).join('')}</ul></div>` : ''}
          ${s.seenConditions.length ? `<button class="btn btn-journal">${esc(t('mh.journalButton', { n: s.seenConditions.length }))}</button>` : ''}
          <button class="btn btn-big btn-sleep">${esc(t('evening.sleep'))}</button>
        </div>
      </div>`);
    root.appendChild(scene);

    const linesEl = scene.querySelector('.ledger-lines')!;
    const totalEl = scene.querySelector('.ledger-total')!;
    const famEl = scene.querySelector('.fam-status')!;
    const faceEl = scene.querySelector('.fam-face')!;
    const resEl = scene.querySelector('.res-stats')!;
    // Telefonis kaardid ükshaaval; vaimse tervise teatmik on õhtu sündmuste juures (viimane leht).
    if (isMobile()) {
      const cards = [...scene.querySelectorAll<HTMLElement>('.ledger, .family, .resist, .log, .real')];
      pager(scene, cards, scene.querySelector<HTMLButtonElement>('.btn-sleep')!, scene.querySelector<HTMLElement>('.btn-journal'));
    }

    function render() {
      const actionCost = actionsCost(actions, chosenActions);
      linesEl.innerHTML =
        `<div class="ll ll-head">${esc(t('evening.savings'))}</div><div class="ll"><span>${esc(t('evening.opening'))}</span><span>${fmtMoney((r.startMoney ?? s.money) + (r.auditFine ?? 0))}</span></div>` +
        (r.auditFine ? `<div class="ll"><span>${esc(t('evening.auditFine'))}</span><span class="neg">${fmtMoney(-r.auditFine)}</span></div>` : '') +
        (r.startMoney !== undefined && s.money !== r.startMoney ? `<div class="ll"><span>${esc(t('evening.duringDay'))}</span><span class="${s.money < r.startMoney ? 'neg' : 'pos'}">${fmtMoney(s.money - r.startMoney)}</span></div>` : '') +
        income.map((l) => `<div class="ll"><span>${esc(l.label)}</span><span class="${l.amount < 0 ? 'neg' : 'pos'}">${fmtMoney(l.amount)}</span></div>`).join('') +
        expenses
          .map(
            (l) =>
              `<div class="ll ${isPaid(l, choice) ? '' : 'off'}"><span>${l.optional ? `<label><input type="checkbox" data-opt="${l.id}" ${isPaid(l, choice) ? 'checked' : ''}> ` : ''}${esc(l.label)}${l.optional ? '</label>' : ''}</span><span class="neg">${fmtMoney(l.amount)}</span></div>`,
          )
          .join('') +
        (actionCost ? `<div class="ll"><span>${esc(t('evening.resistanceCost'))}</span><span class="neg">${fmtMoney(-actionCost)}</span></div>` : '');
      const total = closingBalance(s, books, choice, actionCost);
      totalEl.innerHTML = `<span>${esc(t('evening.closing'))}</span><span class="${total < 0 ? 'neg' : 'pos'}">${fmtMoney(total)}</span>${
        total < BANKRUPT_BELOW ? `<div class="ll-warn">${esc(t('evening.bankruptWarn', { limit: fmtMoney(BANKRUPT_BELOW) }))}</div>` : ''
      }`;
      linesEl.querySelectorAll<HTMLInputElement>('[data-opt]').forEach((cb) =>
        cb.addEventListener('change', () => {
          (choice as unknown as Record<string, boolean>)[cb.dataset.opt!] = cb.checked;
          render();
          // Rida joonistatakse uuesti: klaviatuuri fookus jääb samale märkeruudule.
          linesEl.querySelector<HTMLInputElement>(`[data-opt="${cb.dataset.opt}"]`)?.focus();
        }),
      );
      const f = s.family;
      faceEl.innerHTML = patientSvg(doctorLook(s.doctor), { mood: burnoutMood(s.burnout) });
      faceEl.setAttribute('role', 'img');
      faceEl.setAttribute('aria-label', t('evening.you'));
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

    scene.querySelector('.btn-journal')?.addEventListener('click', () => openJournal(scene, s));

    scene.querySelector('.btn-sleep')!.addEventListener('click', () => {
      const notes = settleEvening(s, day, r, choice, chosenActions);
      persist(s);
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

/** Teatmik: vastuvõtul kohatud vaimse tervise teemad. */
function openJournal(root: HTMLElement, s: GameState) {
  const m = modal(
    root,
    `<div class="mh-card"><h2>${esc(t('mh.journalTitle'))}</h2><p>${esc(t(s.seenConditions.length ? 'mh.journalIntro' : 'mh.journalEmpty'))}</p>
      <ul class="mh-journal">${s.seenConditions.map((id) => `<li><button class="btn btn-small" data-c="${id}">${esc(CONDITIONS[id].title)}</button></li>`).join('')}</ul>
      <button class="btn btn-mh-close">${esc(t('mh.close'))}</button></div>`,
    'rules-modal mh-modal',
  );
  m.box.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) =>
    b.addEventListener('click', () => {
      m.close();
      openConditionCard(root, b.dataset.c as ConditionId, () => openJournal(root, s));
    }),
  );
  m.box.querySelector('.btn-mh-close')!.addEventListener('click', () => m.close());
}

