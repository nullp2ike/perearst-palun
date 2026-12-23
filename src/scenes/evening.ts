import { DAYS, findCase } from '../content/days';
import { guideLinks, guidesMet } from '../content/guides';
import type { DayContent, Mood, ResistanceAction } from '../content/types';
import { settingsButton } from './sound';
import { familySvg } from '../art/family';
import { childLook, doctorInfo, doctorLook, partnerLook } from '../content/doctor';
import { BANKRUPT_BELOW, type EveningChoice } from '../rules/economy';
import { promiseRule } from '../content/promises';
import { freeHourPromises, promisePending } from '../rules/promises';
import { actionsCost, actionsHours, closingBalance, eveningHours, eveningPlan, isPaid, ledger, realEffect, restFrom, settleEvening, takeEveningNotes, availableActions } from '../rules/evening';
import type { DayResult, Gift } from '../rules/session';
import { giftArt } from '../art/gifts';
import { sfx } from '../audio';
import type { GameState } from '../state/gameState';
import { el, esc, fmtClock, fmtMoney, growCard, isMobile, modal, pager, sourceLink as link } from '../ui';
import { getLocale, t } from '../i18n';
import { canInvest, INVESTMENTS, investmentList, investmentOffers, owned, type InvestmentId } from '../rules/investments';
import { CONDITIONS, type ConditionId } from '../content/mentalHealth';
import { openConditionCard } from './infoCard';
import { linksForTopics, REAL_LIFE, type RealLink } from '../content/realLife';
import { countsAtHearing, hearingOutlook } from '../rules/forecast';
import { maieLeft } from '../rules/maie';
import { perksOf } from '../rules/doctors';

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

/** Mida tegevus näitajatele teeb (lugu edasi viivad lipud jäävad varjatuks). */
const FX = { allies: 'evening.fx.allies', evidence: 'evening.fx.evidence', listSize: 'evening.fx.listSize', burnout: 'evening.fx.burnout', auditRisk: 'evening.fx.auditRisk' } as const;
/** Mida kaart õhtu kohta ütleb (`eveningPlan`); lubatud asja puhul räägib selle eest lubaduse rida. */
const PLAN = { some: 'evening.chooseHint', all: 'evening.chooseAny', tooShort: 'evening.tooShort', invest: 'evening.onlyInvest', none: 'evening.noActions', promised: undefined } as const;
function actionTags(a: ResistanceAction, s: GameState): string {
  const tags = [`<span class="ra-tag ra-time">${esc(a.hours ? t('evening.hoursTag', { n: a.hours }) : t('evening.moneyOnly'))}</span>`];
  if (a.keeps && promisePending(s, a.keeps)) tags.push(`<span class="ra-tag ra-promise">${esc(t(promiseRule(a.keeps).by! > s.day ? 'promise.tag' : 'promise.tagLast'))}</span>`);
  if (countsAtHearing(a)) tags.push(`<span class="ra-tag ra-hearing">${esc(t('evening.hearingTag'))}</span>`);
  if (a.cost) tags.push(`<span class="ra-tag ra-cost">${esc(fmtMoney(-a.cost))}</span>`);
  for (const k of Object.keys(FX) as (keyof typeof FX)[]) {
    const n = realEffect(s, k, a.effects[k] ?? 0);
    if (!n) continue;
    // Läbipõlemise ja auditiriski tõus on halb, teiste näitajate tõus hea.
    const good = k === 'burnout' || k === 'auditRisk' ? n < 0 : n > 0;
    tags.push(`<span class="ra-tag ${good ? 'good' : 'bad'}">${esc(t(FX[k], { n: signed(n) }))}</span>`);
  }
  return `<span class="ra-tags">${tags.join('')}</span>`;
}

/** Investeeringu kasu ja hind arvudega. */
function invText(id: InvestmentId, side: 'pro' | 'con'): string {
  const i = INVESTMENTS[id];
  return t(`inv.${id}.${side}`, { upkeep: i.upkeep ?? 0, coffee: i.coffee ?? 0, auditAt: i.auditAt ?? 0, keep: i.keep ?? 0, talk: i.smallTalk ?? 0 });
}

/** Praksise investeeringud: ostetud lühidalt, siis kõik ülejäänud, ka need, milleks raha veel ei jätku. */
function investCard(s: GameState): string {
  const mine = owned(s);
  const offers = investmentList(s);
  if (!mine.length && !offers.length) return '';
  const pros = (id: InvestmentId) => `<span class="inv-pro">➕ ${esc(invText(id, 'pro'))}</span><span class="inv-con">➖ ${esc(invText(id, 'con'))}</span>`;
  return `<div class="invest card">
    <h3>${esc(t('inv.title'))}</h3>
    ${offers.length ? `<p class="aw-hint">${esc(t('inv.hint'))}</p>` : ''}
    ${mine.map((id) => `<div class="inv-owned"><b>✓ ${esc(t(`inv.${id}.name`))}</b>${id === 'kohvinurk' && maieLeft(s) ? `<span class="inv-con">${esc(t('inv.kohvinurk.left'))}</span>` : pros(id)}</div>`).join('')}
    ${offers.map((id) => `<button type="button" class="ra inv" data-inv="${id}" aria-pressed="false"><b>${esc(t(`inv.${id}.name`))}</b><small>${esc(t(`inv.${id}.desc`))}</small>${pros(id)}<span class="ra-tags"><span class="ra-tag ra-time">${esc(INVESTMENTS[id].hours ? t('evening.hoursTag', { n: INVESTMENTS[id].hours }) : t('evening.moneyOnly'))}</span><span class="ra-tag ra-cost">${esc(fmtMoney(-INVESTMENTS[id].price))}</span><span class="ra-tag inv-no" hidden></span></span></button>`).join('')}
  </div>`;
}

/** Kink õhtul kodu all: mis see oli, kes tõi ja kuidas see arsti stressi (läbipõlemist) mõjutas. Lugu edasi viivaid lippe ei näidata. */
function giftRow(g: Gift): string {
  const fx = g.effects;
  const stress = fx.burnout
    ? `<span class="gift-stress ${fx.burnout < 0 ? 'down' : 'up'}">${esc(t('gift.burnout', { n: signed(fx.burnout) }))}</span>`
    : `<span class="gift-stress">${esc(t('gift.noBurnout'))}</span>`;
  const notes = [fx.auditRisk ? t('gift.auditRisk', { n: fx.auditRisk }) : '', g.habit ? t('gift.habit', { n: g.habit }) : '', fx.money ? t('gift.money', { n: fx.money }) : '', g.seenBy ? t('gift.seenBy', { name: g.seenBy }) : ''].filter(Boolean);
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
    const met = guidesMet(s.history, findCase, day.day);
    r.log.unshift(...takeEveningNotes(s).reverse());
    const books = ledger(s, r, day);
    const { income, expenses } = books;
    const choice: EveningChoice = { kute: true, toit: true, rohud: true };
    const chosenActions = new Set<string>();
    /** Täna õhtul valitud ost (kõige rohkem üks). */
    let invest: InvestmentId | undefined;
    const actions = availableActions(day, s);
    const lastDay = day.day >= DAYS.length;
    const hours = eveningHours(day, s, r);
    // Kuulamine: kas mõni tegevus loeb seal (märk 🏛) ja vahekokkuvõtte õhtul Maie hinnang seisule (postiljoni oma, kui Maie on lahkunud).
    const outlook = hearingOutlook(day.day, s);
    const marked = actions.some(countsAtHearing);
    const freePromises = freeHourPromises(s.day, s);

    const who = s.persona && doctorInfo(s.persona);
    const scene = el(`
      <div class="scene evening">
        <div class="ledger">
          <h2>${esc(t(lastDay ? 'evening.lastTitle' : 'evening.title', { day: day.day }))}</h2>
          <div class="ledger-sub">${esc(t('evening.sub', { seen: r.seen, wrong: r.citations.length, rebooked: r.rebooked, unseen: r.unseen + r.left }))}</div>
          <div class="ledger-lines"></div>
          <div class="ledger-total"></div>
          ${r.citations.length ? `<div class="ledger-cites"><h3>${esc(t('evening.citesTitle'))}</h3>${r.citations.map((c) => `<div class="lc">• ${esc(c.name)}: ${esc(c.reason)} ${c.fine ? `<b>(${c.fine} €)</b>` : `<i>(${esc(t('evening.warning'))})</i>`}${linkRow(linksForTopics(c.topics ?? [], day.day))}</div>`).join('')}</div>` : ''}
        </div>
        <div class="side">
          <div class="family card">
            <h3>${esc(t('evening.home'))}</h3>
            <div class="fam-row"><div class="fam-face"></div><div class="fam-status"></div></div>
            ${who ? `<div class="fam-doctor"><b>${esc(t('doctor.dr', { name: s.doctorName ?? who.name }))}</b> · ${esc(who.title)}<small>➕ ${esc(who.perk)}</small><small>➖ ${esc(who.con)}</small></div>` : ''}
            ${r.gifts?.length ? giftsAtHome(r.gifts) : ''}
          </div>
          <div class="resist card">
            <h3>${esc(t(lastDay ? 'evening.lastAfterWork' : 'evening.afterWork'))}</h3>
            <p class="aw-intro"><span>${esc(t(lastDay ? 'evening.lastHomeAt' : 'evening.homeAt', { time: fmtClock(hours.leftAt) }))}</span>${lastDay ? '' : `${hours.late ? ` <span class="aw-why">${esc(t('evening.lateHours', { n: hours.late }))}</span>` : ''}${hours.clinic ? ` <span class="aw-why">${esc(t('evening.clinicHours', { n: hours.clinic }))}</span>` : ''}`}</p>
            ${lastDay ? '' : `<p class="aw-free">${esc(t('evening.freeTonight', { n: hours.total }))}</p>`}
            ${outlook ? `<p class="aw-outlook ${outlook}">${esc(t(maieLeft(s) ? 'evening.outlook.post' : 'evening.outlook.maie', { text: t(`evening.outlook.${outlook}`) }))}</p>` : ''}
            ${freePromises.map((id) => `<p class="aw-promise">🤝 ${esc(t('promise.freeHour', { text: t(`promise.${id}.meelde`) }))}</p>`).join('')}
            ${actions.length ? `<p class="aw-hint"><span class="aw-plan"></span>${marked ? ` ${esc(t('evening.hearingLegend'))}` : ''}</p><div class="aw-meter"></div><div class="res-actions">${actions.map((a) => `<button type="button" class="ra" data-a="${a.id}" aria-pressed="false"><b>${esc(a.label)}</b><small>${esc(a.desc)}</small>${actionTags(a, s)}</button>`).join('')}</div>` : `<p class="muted aw-plan"></p>`}
            ${lastDay ? '' : '<div class="aw-rest"></div>'}
            <div class="res-stats"></div>
          </div>
          ${investCard(s)}
          ${r.log.length || day.eveningNote ? `<div class="card log"><h3>${esc(t('evening.events'))}</h3>${day.eveningNote ? `<p>${esc(day.eveningNote)}</p>` : ''}${r.log.map((l) => `<p>• ${esc(l)}</p>`).join('')}</div>` : ''}
          ${fresh.length || met.length ? `<div class="card real"><h3>${esc(t('evening.realTitle'))}</h3>${fresh.length ? `<p class="muted small">${esc(t('evening.realNote'))}</p><ul>${fresh.map((l) => `<li>${link(l)}</li>`).join('')}</ul>` : ''}${met.length ? `<p class="muted small">${esc(t('guide.today'))}</p><ul class="real-guides">${met.map(({ guide, names, nhs }) => `<li>${guideLinks(guide, nhs).map(link).join(' · ')} <small>${esc(names.join(', '))}</small></li>`).join('')}</ul>${getLocale() === 'en' ? `<p class="muted small">${esc(t('guide.nhsNote'))}</p>` : ''}` : ''}</div>` : ''}
          ${s.seenConditions.length ? `<button class="btn btn-journal">${esc(t('mh.journalButton', { n: s.seenConditions.length }))}</button>` : ''}
          <button class="btn btn-big btn-sleep">${esc(t(lastDay ? 'evening.toHearing' : 'evening.sleep'))}</button>
        </div>
      </div>`);
    root.appendChild(scene);
    scene.querySelector('.ledger h2')!.append(settingsButton(t('exit.evening'), 'btn-gear-inline'));

    const linesEl = scene.querySelector('.ledger-lines')!;
    const totalEl = scene.querySelector('.ledger-total')!;
    const famEl = scene.querySelector('.fam-status')!;
    const faceEl = scene.querySelector('.fam-face')!;
    const meterEl = scene.querySelector('.aw-meter');
    const restEl = scene.querySelector('.aw-rest');
    const planEl = scene.querySelector('.aw-plan')!;
    // Telefonis kaardid ükshaaval; vaimse tervise teatmik on õhtu sündmuste juures (viimane leht).
    if (isMobile()) {
      const cards = [...scene.querySelectorAll<HTMLElement>('.ledger, .family, .resist, .invest, .log, .real')];
      pager(scene, cards, scene.querySelector<HTMLButtonElement>('.btn-sleep')!, scene.querySelector<HTMLElement>('.btn-journal'));
    }

    function render() {
      const actionCost = actionsCost(actions, chosenActions);
      const before = closingBalance(s, books, choice, actionCost);
      // Kui toit, küte või tasuline tegevus sõi ostu raha ära, jääb ost tegemata: nupp näitab, palju puudu jääb.
      if (invest && canInvest(invest, before, hours.total - actionsHours(actions, chosenActions))) invest = undefined;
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
        (invest ? `<div class="ll"><span>${esc(t('inv.ledger', { name: t(`inv.${invest}.name`) }))}</span><span class="neg">${fmtMoney(-INVESTMENTS[invest].price)}</span></div>` : '') +
        (actionCost ? `<div class="ll"><span>${esc(t('evening.resistanceCost'))}</span><span class="neg">${fmtMoney(-actionCost)}</span></div>` : '');
      const total = before - (invest ? INVESTMENTS[invest].price : 0);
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
      // Perepilt: näod käivad sama seisuga kaasas, mida kõrval olevad read ütlevad.
      const low = f.hungry > 0 || f.cold > 0;
      faceEl.innerHTML = familySvg({
        doctor: { look: doctorLook(s.doctor), mood: burnoutMood(s.burnout) },
        partner: { look: partnerLook(s.doctor), mood: f.childSick ? 'arev' : low ? 'kurb' : 'roomus' },
        child: { look: childLook(s.doctor, f.childSick), mood: f.childSick ? 'haige' : low ? 'kurb' : 'roomus' },
        cold: f.cold > 0,
      });
      faceEl.setAttribute('role', 'img');
      faceEl.setAttribute('aria-label', t('evening.familyPicture'));
      famEl.innerHTML = [
        `<div>${esc(t('evening.partner', { state: f.hungry ? t('evening.hungry') : t('evening.ok') }))}</div>`,
        `<div>${esc(t('evening.child', { state: f.childSick ? t('evening.sick') : f.cold ? t('evening.cold') : t('evening.ok') }))}</div>`,
        `<div>${esc(t('evening.burnout'))} <meter min="0" max="100" low="50" high="80" optimum="0" value="${s.burnout}"></meter> ${s.burnout}%${
          day.day < DAYS.length ? ` <span class="burn-next">${esc(t('evening.burnoutTomorrow', { n: burnoutTomorrow() }))}</span>` : ''
        }</div>`,
      ].join('');
      // Vaba aeg: kui palju jääb, mis enam ei mahu ja kui palju sellest saab puhkus.
      const left = hours.total - actionsHours(actions, chosenActions) - (invest ? INVESTMENTS[invest].hours : 0);
      if (meterEl) meterEl.innerHTML = `<span class="aw-dots" aria-hidden="true">${Array.from({ length: hours.total }, (_, i) => `<i class="${i < left ? 'free' : 'used'}"></i>`).join('')}</span> ${esc(t('evening.hoursLeft', { left, total: hours.total }))}`;
      scene.querySelectorAll<HTMLButtonElement>('.ra[data-inv]').forEach((b) => {
        const id = b.dataset.inv as InvestmentId;
        const on = invest === id;
        // Ühe ostu saab teise vastu vahetada: praeguse valiku aeg on siis jälle vaba.
        const soon = INVESTMENTS[id].from > s.day;
        const no = on ? undefined : soon ? 'varsti' : canInvest(id, before, left + (invest ? INVESTMENTS[invest].hours : 0));
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('on', on);
        b.classList.toggle('nofit', !!no);
        b.disabled = !!no;
        const why = b.querySelector<HTMLElement>('.inv-no')!;
        why.hidden = !no;
        why.textContent = no === 'raha' ? t('inv.short', { n: INVESTMENTS[id].price - before }) : no === 'varsti' ? t('inv.opens', { day: INVESTMENTS[id].from }) : no ? t('evening.noTime') : '';
      });
      scene.querySelectorAll<HTMLButtonElement>('.ra[data-a]').forEach((b) => {
        const a = actions.find((x) => x.id === b.dataset.a)!;
        const on = chosenActions.has(a.id);
        const fits = on || a.hours <= left;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('on', on);
        b.classList.toggle('nofit', !fits);
        b.disabled = !fits;
        b.title = fits ? '' : t('evening.noTime');
      });
      const canBuy = investmentOffers(s).some((id) => !canInvest(id, before, hours.total));
      const plan = PLAN[eveningPlan(actions, hours.total, canBuy, !!freePromises.length)];
      planEl.textContent = lastDay && !actions.length ? t('evening.lastNoActions') : plan ? t(plan) : '';
      scene.querySelectorAll('.aw-promise').forEach((p) => p.classList.toggle('bad', left < 1));
      const rest = restFrom(left);
      if (restEl) {
        restEl.innerHTML = `<div>${esc(rest ? t('evening.restNote', { n: rest }) : t('evening.noRest'))}</div><small>${esc(t('evening.burnoutSum', { now: s.burnout, next: burnoutTomorrow() }))}</small>`;
        restEl.classList.toggle('good', rest > 0);
      }
      return total;
    }
    render();

    scene.querySelectorAll<HTMLButtonElement>('.ra[data-inv]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.inv as InvestmentId;
        invest = invest === id ? undefined : id;
        render();
      }),
    );
    scene.querySelectorAll<HTMLButtonElement>('.ra[data-a]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.a!;
        if (chosenActions.has(id)) chosenActions.delete(id);
        else chosenActions.add(id);
        render();
      }),
    );

    /** Homne hommikune läbipõlemine nende valikutega: sama arveldus seisu koopia peal (tööpäeva väsimus, pere, puhkus). */
    function burnoutTomorrow(): number {
      const copy = structuredClone(s);
      settleEvening(copy, day, r, choice, chosenActions, invest);
      return copy.burnout;
    }

    // Kuni neli arvu: selgitus avaneb puudutusest, et kaardile jääks ruumi valikutele. Tõendid ja liitlased ilmuvad
    // koos esimese tõendi või liitlasega: enne pole mängijal nende nulliga midagi peale hakata.
    const stats: Stat[] = [
      ...(s.evidence ? [[t('evening.evidence'), s.evidence, () => t('evening.evidenceHelp')] as Stat] : []),
      ...(s.allies || s.hadAllies ? [[t('evening.allies'), s.allies, () => t('evening.alliesHelp')] as Stat] : []),
      [t('evening.list'), s.listSize, () => t('evening.listHelp')],
      // Audiitori piir sõltub arstist ja raamatupidajast (ka sellest, kelle palkad täna).
      [t('evening.audit'), `${s.auditRisk}%`, () => (lastDay ? t('evening.auditHelpLast') : t('evening.auditHelp', { n: perksOf(invest ? { ...s, investments: [...owned(s), invest] } : s).auditAt }))],
    ];
    scene.querySelector('.res-stats')!.append(
      ...stats.map(([label, value, help]) => {
        const name = `${label}: ${value}`;
        const b = el<HTMLButtonElement>(`<button type="button" class="rs" aria-haspopup="dialog" aria-label="${esc(name)}"><span>${esc(label)}</span><b>${esc(String(value))}</b><i>i</i></button>`);
        b.addEventListener('click', () => openStat(scene, b, name, help()));
        return b;
      }),
    );

    scene.querySelector('.btn-journal')?.addEventListener('click', () => openJournal(scene, s));

    scene.querySelector('.btn-sleep')!.addEventListener('click', () => {
      sfx('sleep');
      const notes = settleEvening(s, day, r, choice, chosenActions, invest);
      persist(s);
      scene.remove();
      if (notes.length) {
        const n = el(`<div class="scene night"><div class="night-box">${notes.map((x) => `<p>${esc(x)}</p>`).join('')}<button class="btn btn-big">${esc(t(lastDay ? 'evening.toHearing' : 'evening.newDay'))}</button></div></div>`);
        root.appendChild(n);
        growCard(n, n.querySelector<HTMLElement>('.night-box')!, 0.9);
        n.querySelector('button')!.addEventListener('click', () => {
          n.remove();
          resolve();
        });
      } else resolve();
    });
  });
}

/** Õhtune arv kaardi all: nimi, väärtus ja selgitus. */
type Stat = [label: string, value: string | number, help: () => string];

/** Ühe arvu selgitus (tõendid, liitlased, nimistu, auditirisk). Sulgub nupust või kõrvale puudutades. */
function openStat(root: HTMLElement, from: HTMLElement, title: string, help: string) {
  const m = modal(root, `<h2>${esc(title)}</h2><p>${esc(help)}</p><button class="btn btn-big btn-stat-close">${esc(t('desk.close'))}</button>`, 'stat-modal');
  const close = () => {
    m.close();
    from.focus({ preventScroll: true });
  };
  m.box.querySelector('.btn-stat-close')!.addEventListener('click', close);
  m.box.parentElement!.addEventListener('click', (e) => e.target === e.currentTarget && close());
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

