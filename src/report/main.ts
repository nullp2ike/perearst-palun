// Story map: an overview of the game's content, generated from the same data the game uses.
import { GUIDES, guidesFor, nhsFor } from '../content/guides';
import { LAW_EN, nhsLink } from '../content/englishLinks';
import { allCases } from '../rules/alternates';
import { EXTRA_CALL_IDS, extraCall } from '../content/outcalls';
import { FREE_PROMISES, PROMISE_IDS, promiseRule, type PromiseId } from '../content/promises';
import { PROMISE_GRACE } from '../rules/promises';
import { DATE_CALL_COST, DATE_CALL_IDS, DATE_CALL_LATE, dateCall, dateCallWho } from '../content/dateCalls';
import { t, type TKey } from '../i18n';
import { HOLIDAYS, holidayText } from '../content/holidays';
import { INVESTMENT_IDS, INVESTMENTS, LAST_INVEST_DAY } from '../rules/investments';
import { EXTRA_MESSAGES, messagesPerDay } from '../content/messages';
import { isStandby, MIN_BOOKED, STANDBY } from '../content/standby';
import { DOCTORS } from '../content/doctor';
import { BASE, PERKS } from '../rules/doctors';
import { REFUSAL_FROM_DAY, REFUSAL_LABEL, refusalReasons, REFUSALS } from '../content/refusals';
import { REFUSAL_RISK } from '../rules/session';
import { fmtClock } from '../ui';
import './report.css';
import { patientSvg } from '../art/patient';
import { ARCS } from '../content/arcs';
import type { Arc } from '../content/arcs/types';
import { caseDay, DAYS, findCase } from '../content/days';
import { ENDINGS } from '../content/endings';
import { endingFilm } from '../scenes/endingFilm';
import { DIAGNOSIS_LABEL, STAMP_LABEL, TOOL_LABEL } from '../content/reference';
import type { Effects, Language, PatientCase, PhoneCall, Stamp } from '../content/types';
import { BOND, COLD } from '../rules/family';
import { RETRY } from '../rules/retry';
import { BANKRUPT_BELOW, BASE_FEE, BURNOUT_LIMIT, LIST_LOST_BELOW, CAPITATION_PER_PATIENT, dailyExpenses, ENDING_RULES, EVENING_HOURS_BURNOUT, FUND, NURSE, QUALITY } from '../rules/economy';
import { citationFine, referralKind, TEST_COST } from '../rules/evaluate';
import { CALM_HINT, DIFFICULTY } from '../rules/difficulty';
import { BACK_IDS, BACK_WRONG } from '../content/resident';
import { DILEMMA_LATER, dilemmaCalls, DILEMMAS } from '../content/dilemmas';
import { ECHO } from '../rules/echo';
import { RETURNS } from '../content/returns';
import { SAME_DAY } from '../rules/sameDay';
import { FILLER_NAMES, LETTER_FROM_DAY } from '../content/sameDay';
import { INVITE_DAYS, isNurseCase, NURSE_CASES, NURSE_FROM_DAY, NURSE_NOTES_CHANCE, NURSE_NOTES_FROM_DAY } from '../content/nurse';
import { NURSE_SHIFT } from '../rules/nurse';
import { CHECKED, CONDITIONS, HELPLINES } from '../content/mentalHealth';
import { AI_BLIND_FLAG, AI_FEE, AI_FROM_DAY, aiRight } from '../rules/ai';
import { EXTRA_MESSAGE_TIME, canInvite, EKONSULT_COST, EKONSULT_FROM_DAY, INBOX_CLOCK_SPEED, INBOX_FROM_DAY, LATE_BURNOUT, remoteCorrect, UNANSWERED_PENALTY, ANSWERED_REWARD, VISITS_END, visitsEnd } from '../rules/inbox';
import { giftArt } from '../art/gifts';
import { isAcute, MAX_WAIT_DAYS, POSTPONE_PENALTY, RESCHEDULE_FROM_DAY, WAITED_TOO_LONG } from '../rules/reschedule';
import { EVENING, FLAG_NOTES } from '../rules/evening';
import { COFFEE_TALKS } from '../content/maie';
import { COFFEE, NURSE_TOOLS, THINK_MINUTES, TRUST, TRUST_EARLY, TRUST_LOW } from '../rules/maie';
import { BOND_START, TRUST_START } from '../state/gameState';
import { isUnclear, CLOCK_SPEED, COST, COUNSEL_FEE, OUT_CALL, DAY_LENGTH, OVER_FUND_SHARE, UNSEEN_PENALTY, WALK_IN_FROM_DAY } from '../rules/session';
import { newGame } from '../state/gameState';
import { CLAIMS, speaker } from '../content/hearing';
import { EVIDENCE, PATIENTS_NEEDED, proofLines, WITNESSES } from '../content/hearing/evidence';
import { HEARING_DAY } from '../rules/hearing';
import { VOTE } from '../rules/vote';
import { countsAtHearing, forecastVote, HEARING_CHECKPOINTS, HEARING_FAR } from '../rules/forecast';
import { TWIST, TWIST_ICON } from '../rules/twist';
import type { Twist } from '../content/types';

/** Erilise päeva reeglid kaardi jaoks (numbrid tulevad reeglitest). */
const TWIST_SUMMARY: Record<Twist, string> = {
  elekter: `power cut until ${fmtClock(TWIST.powerBackAt)}: the health record is down and each patient's paper file takes ${TWIST.paperCard} min to fetch (no insurance check on paper); the room art is dark (dialog, papers and stamps stay bright) and at noon the lights flicker on three times with relay clicks and a hum, and a message says the power is back`,
  ode_haige: `Maie is off sick, an agency nurse covers: no nurse hints, phone interpreter, rescheduling a waiting patient takes ${TWIST.sickRescheduleFactor}× as long, the agency charges ${TWIST.agencyFee} € (own ledger line) and the day adds +${TWIST.sickBurnout} burnout. Her own patients (Lea, Ott) come to the doctor`,
  resident_tagasi: `Ats is back. What he learned on day 11 decides how often he is wrong: ${Object.entries(BACK_WRONG).map(([l, w]) => `${l}: ${w.length} of ${BACK_IDS.length} booked and standby patients`).join('; ')} (oppis = at least ${TWIST.taughtMin} mistakes corrected and more than twice as many as signed; pimesi = more signed than corrected; poolik = the rest). A well-taught Ats also measures patients in the waiting room, so examinations take ${TWIST.residentTools}× the time. Scoring as on day 11; his fate at the end follows the same flag`,
  resident: `trainee doctor Ats has spoken to every visitor and proposes a stamp before you decide; his slips are ones a beginner makes (trusts a clinic printout, forgets to check whose list the patient is on, follows the list rule when a life is at risk). Drop-ins get a coin-flip proposal. Correcting a wrong proposal: ${TWIST.residentCalm} burnout each (up to ${TWIST.residentMax}); signing one: the normal mistake plus +${TWIST.residentRisk} audit risk`,
  kontroll: `Tervisekassa inspector in the room: every visit mistake costs ${TWIST.inspectorFine} € from the first one and adds +${TWIST.inspectorRisk} audit risk; a day without visit mistakes lowers audit risk by ${-TWIST.cleanAudit}. She is drawn in the corner of the room behind the patient (grey suit, glasses, clipboard) and writes after each fined mistake`,
};
import { simulate, STRATEGIES } from '../sim/simulate';
import { AUDIT } from '../rules/audit';
import { briefing } from '../rules/briefing';
import { canMiss, NO_SHOW, REASONS } from '../rules/noShow';
import { moodOf } from '../content/moods';
import { VACCINE_FROM_DAY, WAIT_FLU } from '../rules/vaccine';
import type { CounselTopic } from '../content/types';

const TOPIC: Record<CounselTopic, string> = { vaktsiin: 'flu vaccine', suitsetamine: 'smoking', alkohol: 'alcohol', toitumine: 'eating', liikumine: 'exercise' };

{
  const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const $ = (id: string) => document.getElementById(id)!;
  /** Phone layout: label each cell with its column header. */
  const labelCells = (table: HTMLElement) =>
    table.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => ((td as HTMLElement).dataset.l = table.querySelectorAll('th')[i]?.textContent ?? '')));

/** Õiged keeldumispõhjused (esimene on peamine). */
const refusalNote = (c: PatientCase) => (c.correct.includes('keeldu') ? `<small>why: ${refusalReasons(c).map((r) => esc(REFUSAL_LABEL[r])).join(' / ')}</small>` : '');

const LANGUAGE: Record<Language, string> = { vene: 'Russian', inglise: 'English', ukraina: 'Ukrainian', soome: 'Finnish', lati: 'Latvian', turgi: 'Turkish', prantsuse: 'French', hispaania: 'Spanish', urdu: 'Urdu (no interpreter)', bengali: 'Bengali (no interpreter)', vietnami: 'Vietnamese (no interpreter)' };

  // ---------- Model ----------
  const arcOf = new Map<string, Arc>();
  ARCS.forEach((a) => a.visits.forEach((v) => arcOf.set(v.id, a)));
  const cases: { day: number; slot: number; c: PatientCase; replaces?: PatientCase }[] = DAYS.flatMap((d) => d.patients.map((c, i) => ({ day: d.day, slot: i + 1, c })));
  // Varupatsiendid: mängu seeme valib igal päeval originaali või tema varupatsiendi (rules/alternates.ts).
  const altCases: (typeof cases)[number][] = DAYS.flatMap((d) =>
    (d.alternates ?? []).map((c) => {
      const i = d.patients.findIndex((p) => p.id === c.alternateOf);
      return { day: d.day, slot: i + 1, c, replaces: d.patients[i] };
    }),
  );
  const tableCases = [...cases, ...altCases].sort((a, b) => a.day - b.day || a.slot - b.slot || Number(!!a.replaces) - Number(!!b.replaces));
  const walkIns = cases.filter((x) => x.c.walkIn);
  const hesitant = cases.filter((x) => x.c.hesitant?.topic === 'vaktsiin');
  const counselled = cases.filter((x) => x.c.hesitant && x.c.hesitant.topic !== 'vaktsiin');
  const aiCases = cases.filter((x) => x.c.ai);
  const messages = cases.filter((x) => x.c.remote);
  const mhCases = cases.filter((x) => x.c.condition);
  const aiWrong = aiCases.filter((x) => !aiRight(x.c));
  const vaccineAsks = cases.filter((x) => x.c.vaccine);
  /** Kellele ja mis sõnadega lubadus anti. */
  const promiseSource = (id: PromiseId): string => {
    const all = [...DAYS.flatMap((d) => d.calls).map((c) => ({ who: c.caller, options: c.options })), ...EXTRA_CALL_IDS.map((id) => extraCall(id))];
    const c = all.find((x) => x.options.some((o) => o.promise === id))!;
    return `${c.who}, „${c.options.find((o) => o.promise === id)!.label}"`;
  };
  const calls: { day: number; call: PhoneCall; arc?: Arc }[] = DAYS.flatMap((d) =>
    d.calls.map((call) => ({ day: d.day, call, arc: ARCS.find((a) => a.calls?.includes(call as never)) })),
  );

  type Use = { flag: string; day: number; who: string; how: string; arc?: string };
  const sets: Use[] = [];
  const reads: Use[] = [];
  const set = (e: Effects | undefined, day: number, who: string, how: string, arc?: string) => e?.flag && sets.push({ flag: e.flag, day, who, how, arc });
  for (const { day, c } of [...cases, ...altCases]) {
    const arc = arcOf.get(c.id)?.id;
    set(c.onCorrect, day, c.name, 'correct decision', arc);
    set(c.onWrong, day, c.name, 'wrong decision', arc);
    set(c.onArrive, day, c.name, 'arrives', arc);
    set(c.bribe?.accept, day, c.name, 'bribe accepted', arc);
    Object.entries(c.onStamp ?? {}).forEach(([st, e]) => set(e, day, c.name, `stamp ${STAMP_LABEL[st as Stamp]}`, arc));
    c.discrepancies?.forEach((x) => set(x.onFound, day, c.name, `confesses after the right call (needs ${x.facts.join(' × ')} seen)`, arc));
    if (c.hesitant) set({ flag: c.hesitant.flag }, day, c.name, c.hesitant.topic === 'vaktsiin' ? 'convinced to get the flu vaccine (now, or from the waiting list at the next delivery)' : `counselled about ${TOPIC[c.hesitant.topic]}: wants to try`, arc);
    c.hesitant?.options.forEach((o) => set(o.effects, day, c.name, `${c.hesitant!.topic === 'vaktsiin' ? 'vaccine' : 'counselling'} reply: „${o.text}"`, arc));
    if (c.ai && !aiRight(c)) set({ flag: AI_BLIND_FLAG }, day, c.name, `asked TI-abi and followed its wrong suggestion (${STAMP_LABEL[c.ai.stamp]})`, arc);
    if (c.ifFlag) reads.push({ flag: c.ifFlag, day, who: c.name, how: 'visit appears if set', arc });
    if (c.ifNotFlag) reads.push({ flag: c.ifNotFlag, day, who: c.name, how: 'visit appears unless set', arc });
  }
  for (const { day, call, arc } of calls) {
    call.options.forEach((o) => set(o.effects, day, call.caller, `call: „${o.label}"`, arc?.id));
    set(call.ignore.effects, day, call.caller, 'call ignored', arc?.id);
    if (call.ifFlag) reads.push({ flag: call.ifFlag, day, who: call.caller, how: 'call rings if set', arc: arc?.id });
  }
  DAYS.forEach((d) => d.resistance?.forEach((r) => set(r.effects, d.day, r.label, 'evening action')));
  for (const a of ARCS) {
    a.fates.forEach((f, i) => f.when.forEach((fl) => reads.push({ flag: fl, day: 99, who: a.who, how: `fate ${i + 1}`, arc: a.id })));
    a.notes?.forEach((n) => reads.push({ flag: n.flag, day: 98, who: a.who, how: 'evening note', arc: a.id }));
  }
  FLAG_NOTES.forEach((fl) => reads.push({ flag: fl, day: 98, who: 'Evening', how: 'evening note' }));
  reads.push({ flag: 'isadus_kohver', day: 20, who: 'Evening', how: 'changes Rannar\'s evening note' });
  const allFlags = [...new Set([...sets, ...reads].map((u) => u.flag))];
  const isRead = (fl: string) => reads.some((r) => r.flag === fl);
  const isSet = (fl: string) => sets.some((r) => r.flag === fl);

  // ---------- Small renderers ----------
  const stampChip = (st: Stamp) => `<span class="st st-${st}">${esc(STAMP_LABEL[st])}</span>`;
  const flagChip = (fl: string, kind = '') => {
    const arc = ARCS.find((x) => fl.startsWith(`${x.id}_`));
    const body = arc ? `<span class="pre">${esc(arc.id)}_</span>${esc(fl.slice(arc.id.length + 1))}` : esc(fl);
    return `<span class="fl ${kind}" title="${esc(fl)}">${body}</span>`;
  };
  const plus = (n: number) => `${n < 0 ? '−' : '+'}${Math.abs(n)}`;
  const fx = (e?: Effects) => {
    if (!e) return '';
    const names: Record<string, string> = { money: '€', burnout: 'burnout', listSize: 'list', auditRisk: 'audit', evidence: 'evidence', budget: 'budget', trust: 'Maie trust', bond: 'family bond', nurseWage: 'Maie wage' };
    return Object.entries(e)
      .filter(([k]) => k !== 'flag')
      .map(([k, v]) => k === 'childSick' ? '<span class="neg">Mia ill</span>' : `<span class="${(k === 'burnout' || k === 'auditRisk') === (Number(v) > 0) ? 'neg' : 'pos'}">${esc(names[k] ?? k)} ${Number(v) > 0 ? '+' : '−'}${Math.abs(Number(v))}</span>`)
      .join(' ');
  };
  const face = (c: PatientCase | Arc) => `<span class="face">${patientSvg(c.look, { mood: moodOf(c) })}</span>`;
  const ageLabel = { laps: 'child', teismeline: 'teen', noor: 'young', kesk: 'middle-aged', vana: 'old' };
  const sexLabel = { M: 'man', N: 'woman' };

  // ---------- Header ----------
  const arcVisits = ARCS.reduce((n, a) => n + a.visits.length, 0);
  const oneOff = cases.filter((x) => !arcOf.has(x.c.id)).length;
  const fates = ARCS.reduce((n, a) => n + a.fates.length, 0);
  $('headline').textContent = `${ARCS.length} recurring characters weave through ${DAYS.length} days of ${cases.length} cases, connected by ${allFlags.length} flags`;
  const figs: [number, string][] = [
    [DAYS.length, 'days'],
    [oneOff, 'one-off cases'],
    [altCases.length, 'alternate patients'],
    [arcVisits, 'arc visits'],
    [ARCS.length, 'story arcs'],
    [allFlags.length, 'flags'],
    [calls.length, 'phone calls'],
    [Object.keys(ENDINGS).length, 'endings'],
    [fates, 'possible fates'],
  ];
  $('figs').innerHTML = figs.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('');

  // ---------- Arc swimlanes ----------
  const outcomes = (c: PatientCase) => {
    const rows: string[] = [];
    const line = (how: string, e?: Effects) => e && (e.flag || Object.keys(e).length) && rows.push(`<li><span class="how">${how}</span> ${e.flag ? flagChip(e.flag, 'set') : ''} ${fx(e)}</li>`);
    Object.entries(c.onStamp ?? {}).forEach(([st, e]) => line(stampChip(st as Stamp), e));
    line('correct', c.onCorrect);
    line('wrong', c.onWrong);
    line('arrives', c.onArrive);
    c.discrepancies?.forEach((d) => line('confesses', d.onFound));
    if (c.bribe) line(`bribe: <span class="gift-ic">${giftArt(c.bribe.icon ?? '🎁')}</span> ${esc(c.bribe.item)}${c.bribe.remark ? ` <span class="muted">· next patient: „${esc(c.bribe.remark)}"</span>` : ''}`, c.bribe.accept);
    return rows.length ? `<ul class="out">${rows.join('')}</ul>` : '';
  };
  const fuDots = (c: PatientCase) =>
    c.followUps?.length ? `<span class="fus" title="Follow-up questions: helpful / empty / backfires">${c.followUps.map((f) => `<i class="fu-${f.value === 'abi' ? 'ok' : f.value === 'tühi' ? 'no' : 'bad'}"></i>`).join('')}</span>` : '';
  const fuList = (c: PatientCase) =>
    c.followUps?.length
      ? `<details class="fud"><summary>${fuDots(c)} questions</summary><ul>${c.followUps.map((f) => `<li class="fu-${f.value === 'abi' ? 'ok' : f.value === 'tühi' ? 'no' : 'bad'}"><b>${esc(f.question)}</b> ${esc(f.answer)} ${f.translation ? `<i>(${esc(f.translation)})</i> ` : ''}${fx(f.effects)}</li>`).join('')}</ul></details>`
      : '';
  const visitCard = (c: PatientCase) => {
    const cond = c.ifFlag ? `<div class="cond">if ${flagChip(c.ifFlag, 'read')}</div>` : c.ifNotFlag ? `<div class="cond">unless ${flagChip(c.ifNotFlag, 'read')}</div>` : '';
    return `<article class="visit ${c.ifFlag || c.ifNotFlag ? 'iff' : ''}">
      <div class="vh">${face(c)}<div><b>${esc(c.id)}</b>${c.companion ? `<small>with ${esc(c.companion)}</small>` : ''}${c.language ? `<small>speaks ${LANGUAGE[c.language]}</small>` : ''}</div></div>
      ${cond}
      <p class="want">${esc(c.wants)}</p>
      <div class="correct">${c.correct.map(stampChip).join('')}${c.diagnosis ? `<span class="dx">${esc(DIAGNOSIS_LABEL[c.diagnosis])}</span>` : ''}${refusalNote(c)}</div>
      ${outcomes(c)}
      ${fuList(c)}
    </article>`;
  };
  /** Kõne, mis sõltub sidemest perega. */
  const bondNote = (c: PhoneCall) => (c.minBond || c.belowBond ? ` <span class="muted">if the family bond is ${c.minBond ? `${c.minBond} or more` : `below ${c.belowBond}`}</span>` : '');
  const callCard = (call: PhoneCall): string => `<article class="visit call iff">
      <div class="vh"><span class="face ph">☎</span><div><b>${esc(call.caller)}</b><br><small class="muted">${esc(call.topic)}</small></div></div>
      ${call.ifFlag ? `<div class="cond">if ${flagChip(call.ifFlag, 'read')}</div>` : ''}${bondNote(call)}
      <ul class="out">${call.options.map((o) => `<li><span class="how">„${esc(o.label)}"</span> ${o.effects?.flag ? flagChip(o.effects.flag, 'set') : ''} ${fx(o.effects)}${o.endsDay ? ' <span class="warn">closes the practice for the day</span>' : ''}</li>`).join('')}<li><span class="how">ignored</span> ${fx(call.ignore.effects)}</li></ul>
    </article>`;
  const dayHead = DAYS.map((d) => `<div class="lh">Day ${d.day}<small>${esc(d.weekday)}</small></div>`).join('');
  $('lanes').style.setProperty('--days', String(DAYS.length));
  $('lanes').innerHTML =
    `<div class="lh"></div>${dayHead}<div class="lh">Fates (first match wins)</div>` +
    ARCS.map((a) => {
      const who = `<div class="who">${face(a)}<div><b>${esc(a.who)}</b><small>${sexLabel[a.look.sex]}, ${ageLabel[a.look.age]}</small>${
        a.notes?.length ? `<small class="note">Evening note on ${a.notes.map((n) => flagChip(n.flag, 'read')).join(' ')}</small>` : ''
      }</div></div>`;
      const cells = DAYS.map((d) => {
        const vs = a.visits.filter((v) => v.day === d.day);
        const cs = (a.calls ?? []).filter((c) => c.day === d.day);
        return `<div class="cell">${vs.map(visitCard).join('')}${cs.map(callCard).join('')}</div>`;
      }).join('');
      const fatesHtml = `<ol class="fates">${a.fates
        .map((f) => `<li class="t-${f.tone}"><div>${f.when.map((w) => flagChip(w, 'read')).join(' + ')}</div><p>${esc(f.text)}</p></li>`)
        .join('')}</ol>`;
      return who + cells + `<div class="cell">${fatesHtml}</div>`;
    }).join('');

  // ---------- Flags ----------
  const useList = (us: Use[]) => us.map((u) => `<div><b>${u.day < 90 ? `D${u.day}` : u.day === 98 ? 'Eve' : 'End'}</b> ${esc(u.who)} · <span class="muted">${esc(u.how)}</span></div>`).join('');
  const flagRows = allFlags
    .map((fl) => ({ fl, s: sets.filter((u) => u.flag === fl), r: reads.filter((u) => u.flag === fl) }))
    .sort((a, b) => Math.min(...a.s.map((x) => x.day), 99) - Math.min(...b.s.map((x) => x.day), 99) || a.fl.localeCompare(b.fl));
  $('flagTable').innerHTML =
    '<thead><tr><th>Flag</th><th>Story</th><th>Set by</th><th>Read by</th></tr></thead><tbody>' +
    flagRows
      .map(({ fl, s, r }) => {
        const arc = ARCS.find((a) => fl.startsWith(`${a.id}_`));
        const status = !isSet(fl) ? '<span class="warn">never set</span>' : !isRead(fl) ? '<span class="hook">unused hook</span>' : '';
        return `<tr><td>${flagChip(fl)} ${status}</td><td>${arc ? esc(arc.who) : '<span class="muted">general</span>'}</td><td>${useList(s)}</td><td>${useList(r)}</td></tr>`;
      })
      .join('') +
    '</tbody>';
  labelCells($('flagTable'));

  // ---------- Days ----------
  $('dayCards').innerHTML = DAYS.map((d, i) => {
    const prev = DAYS[i - 1];
    const newStamps = d.stamps.filter((s) => !prev?.stamps.includes(s));
    const newTools = d.tools.filter((t) => !prev?.tools.includes(t));
    const dayCases = cases.filter((x) => x.day === d.day);
    const arcN = dayCases.filter((x) => arcOf.has(x.c.id)).length;
    const unlocks = [
      ...newStamps.map((s) => `stamp ${stampChip(s)}`),
      ...newTools.map((t) => `${esc(TOOL_LABEL[t].name)}`),
      d.digilugu && !prev?.digilugu ? 'Digilugu' : '',
      d.diagnosis && !prev?.diagnosis ? 'Diagnosis' : '',
      d.budget && !prev?.budget ? 'Uuringufond' : '',
    ].filter(Boolean);
    return `<article class="day">
      <h3>Day ${d.day} <small>${esc(d.weekday)} ${esc(d.date.split('-').reverse().join('.'))}</small></h3>
      <p class="paper">${esc(d.newspaper.headline)}</p>
      <h4>Unlocks</h4><p>${unlocks.join(', ') || '—'}</p>
      <h4>Memo</h4><ul>${d.memo.map((m) => `<li>${esc(briefing(m, {}, d))}</li>`).join('')}</ul>
      <h4>Queue</h4>
      <div class="bar"><span class="b1" style="width:${((dayCases.length - arcN) / dayCases.length) * 100}%"></span><span class="b2" style="width:${(arcN / dayCases.length) * 100}%"></span></div>
      <p class="muted">${dayCases.length - arcN} one-off · ${arcN} arc visits (incl. variants) · ${d.rules.length} rules in force</p>
      ${d.day >= INBOX_FROM_DAY ? `<p>📨 Visits until ${fmtClock(visitsEnd(d, d.dayLength ?? DAY_LENGTH))}${visitsEnd(d, d.dayLength ?? DAY_LENGTH) < (d.dayLength ?? DAY_LENGTH) ? ', then computer work' : d.visitsEnd ? '' : ' (short day: messages after visits)'} · ${dayCases.filter((x) => x.c.remote).length} written messages, topped up to ${messagesPerDay(d.day)} from the seed${messagesPerDay(d.day) ? ` + up to ${EXTRA_MESSAGES} extra for a fast doctor` : ''}</p>` : ''}
      ${d.patients.some(isNurseCase) ? `<p>🩹 Comes only when nurse Maie is away: ${d.patients.filter(isNurseCase).map((p) => esc(p.name)).join(', ')}</p>` : ''}
      ${d.patients.some(isStandby) ? `<p>🕐 Called in only when there is time: ${d.patients.filter(isStandby).map((p) => esc(p.name)).join(', ')}</p>` : ''}
      ${d.vaccineDelivery ? `<p>💉 Vaccine delivery: ${d.vaccineDelivery} doses (waiting list first)</p>` : ''}
      ${d.alternates?.length ? `<p>🔀 Alternates (the seed picks one of each pair): ${d.alternates.map((a) => `${esc(a.name)} ⇄ ${esc(d.patients.find((p) => p.id === a.alternateOf)?.name)}`).join(', ')}</p>` : ''}
      ${d.reserve?.length ? `<p>📦 In reserve, not in the game: ${d.reserve.map((c) => `${esc(c.name)} (${esc(c.wants)})`).join(', ')}</p>` : ''}
      ${d.twist ? `<p class="warn">${TWIST_ICON[d.twist]} Special day: ${esc(TWIST_SUMMARY[d.twist])}</p>` : ''}
      <h4>Calls</h4><ul>${d.calls.map((c) => `<li>${esc(c.caller)} <span class="muted">· ${esc(c.topic)}</span>${c.ifFlag ? ` <span class="muted">if</span> ${flagChip(c.ifFlag, 'read')}` : ''}${bondNote(c)}${c.ifIdle ? ' <span class="muted">only if nothing counts for the hearing yet </span>' : ''}${c.options.some((o) => o.ending) ? ' <span class="warn">can end the game</span>' : ''}${c.options.some((o) => o.endsDay) ? ' <span class="warn">can close the practice early</span>' : ''}</li>`).join('') || '<li>—</li>'}</ul>
      ${d.resistance?.length ? `<h4>Evening actions</h4><ul>${d.resistance.map((r) => `<li>${countsAtHearing(r) ? '🏛 ' : ''}${esc(r.label)} (${r.hours} h${r.cost ? `, ${r.cost} €` : ''})</li>`).join('')}</ul>` : ''}
    </article>`;
  }).join('');

  // ---------- Cases ----------
  $('fDay').innerHTML += DAYS.map((d) => `<option value="${d.day}">Day ${d.day}</option>`).join('');
  const mayMiss = (day: number, c: PatientCase) => day >= NO_SHOW.fromDay && canMiss(c);
  const caseRow = ({ day, slot, c, replaces }: (typeof cases)[number]) => {
    const arc = arcOf.get(c.id);
    const cond = [c.ifFlag ? `if ${flagChip(c.ifFlag, 'read')}` : '', c.ifNotFlag ? `unless ${flagChip(c.ifNotFlag, 'read')}` : ''].filter(Boolean).join('<br>');
    const walkIn = c.walkIn ? `<span class="${c.walkIn.sameDay ? 'warn' : 'muted'}">walk-in at ${fmtClock(c.walkIn.atMinute)}: ${c.walkIn.sameDay ? 'acute, must be seen today' : 'not acute, book a time'}</span>` : '';
    const vaccine = c.vaccine
      ? `<span class="muted">free flu vaccine: ${c.correct.includes('kinnita') ? 'uses a dose; if the cabinet is empty, refuse and waitlist' : 'not eligible, a dose given here is wasted'}</span>`
      : '';
    const persuade = c.hesitant
      ? `<span class="warn">${c.hesitant.topic === 'vaktsiin' ? 'refuses the vaccine' : `counselling: ${TOPIC[c.hesitant.topic]}`}:</span> „${esc(c.hesitant.worry)}"<ul>${c.hesitant.options.map((o) => `<li><b>${{ veendunud: 'convinces', arritatud: 'irritates', neutraalne: 'no change' }[o.result]}</b>: „${esc(o.text)}"</li>`).join('')}</ul>`
      : '';
    const ai = c.ai
      ? `<span class="${aiRight(c) ? 'muted' : 'warn'}">TI-abi suggests ${STAMP_LABEL[c.ai.stamp]}${c.ai.diagnosis ? ` · ${DIAGNOSIS_LABEL[c.ai.diagnosis]}` : ''}: ${aiRight(c) ? 'right' : 'wrong'}</span>`
      : '';
    const r = c.remote;
    const msg = r
      ? `<span class="${remoteCorrect(c).includes('kiirabi') ? 'warn' : 'muted'}">📨 ${{ padi: 'PADI message', epost: 'plain e-mail', ekonsult: 'e-konsult reply', ode: 'Nurse Maie’s record' }[r.channel ?? 'padi']}${r.atMinute ? ` at ${fmtClock(r.atMinute)}` : ''}: answer ${remoteCorrect(c).map((x) => (x === 'vastuvott' ? 'invite in' : STAMP_LABEL[x])).join(' / ')}${remoteCorrect(c).includes('vastuvott') ? ` (in person: ${c.correct.map((x) => STAMP_LABEL[x]).join(' / ')})` : canInvite(c) ? '; inviting in is allowed' : '; cannot be invited'}</span>`
      : '';
    const ekons = c.correct.includes('ekonsult') || r?.correct?.includes('ekonsult') ? `<span class="muted">e-konsult: ${EKONSULT_COST} € from the uuringufond</span>` : '';
    const dayDate = DAYS.find((d) => d.day === day)!.date;
    const canWait = !c.walkIn && !isAcute(c, dayDate) ? '<span class="muted">can wait: gets a new time if not seen</span>' : '';
    const mh = c.condition ? `<span class="muted">📘 info card: ${esc(CONDITIONS[c.condition].title)}</span>` : '';
    const alt = replaces ? `<span class="muted">🔀 alternate for ${esc(replaces.name)}: each game's seed picks one of the two (about half the games each)</span>` : '';
    const note = [alt, cond, msg, ekons, mh, walkIn, r ? '' : canWait, vaccine, persuade, ai].filter(Boolean).join('<br>') || (mayMiss(day, c) ? '<span class="muted">may not show up</span>' : '');
    const checks = [
      c.discrepancies?.length ? `${c.discrepancies.length} lie${c.discrepancies.length > 1 ? 's' : ''} (confessed after the right call)` : '',
      c.exam ? Object.keys(c.exam).map((t) => TOOL_LABEL[t as keyof typeof TOOL_LABEL].icon).join('') : '',
      c.bribe ? 'bribe' : '',
    ].filter(Boolean).join(' · ');
    return `<tr class="${cond ? 'iff' : ''}"><td>D${day} · ${slot}${replaces ? ' 🔀' : ''}</td><td><div class="pc">${face(c)}<div><b>${esc(c.name)}</b><small>${sexLabel[c.look.sex]}, ${ageLabel[c.look.age]}${c.language ? `, speaks ${LANGUAGE[c.language]}` : ''}</small></div></div></td><td>${arc ? esc(arc.who) : ''}</td><td>${esc(c.wants)}</td><td>${c.correct.map(stampChip).join('')}${c.correct.includes('saatekiri') ? `<small>${{ uuring: 'test, from the fund', eriarst: 'specialist, free', vaimne: 'mental health nurse / psychologist, free' }[referralKind(c)]}</small>` : ''}${c.diagnosis ? `<br><span class="dx">${esc(DIAGNOSIS_LABEL[c.diagnosis])}</span>` : ''}${refusalNote(c)}</td><td>${checks}</td><td>${fuList(c)}</td><td>${note}</td><td>${outcomes(c)}</td></tr>`;
  };
  const renderCases = () => {
    const day = ($('fDay') as HTMLSelectElement).value;
    const q = ($('fText') as HTMLInputElement).value.trim().toLowerCase();
    const onlyArc = ($('fArc') as HTMLInputElement).checked;
    const onlyCond = ($('fCond') as HTMLInputElement).checked;
    const rows = tableCases.filter(
      (x) =>
        (!day || x.day === Number(day)) &&
        (!onlyArc || arcOf.has(x.c.id)) &&
        (!onlyCond || x.c.ifFlag || x.c.ifNotFlag) &&
        (!q || JSON.stringify(x.c).toLowerCase().includes(q)),
    );
    $('caseTable').innerHTML = `<thead><tr><th>Day · slot</th><th>Patient</th><th>Story</th><th>Wants</th><th>Correct</th><th>Checks</th><th>Follow-ups</th><th>Condition</th><th>Consequences</th></tr></thead><tbody>${rows.map(caseRow).join('')}</tbody>`;
    $('fCount').textContent = `${rows.length} of ${tableCases.length}`;
    labelCells($('caseTable'));
  };
  ['fDay', 'fText', 'fArc', 'fCond'].forEach((id) => $(id).addEventListener('input', renderCases));
  renderCases();

  // ---------- Endings ----------
  const callEndings = calls.flatMap(({ day, call }) => call.options.filter((o) => o.ending).map((o) => ({ ending: o.ending!, how: `Day ${day} call from ${call.caller}: „${o.label}"${o.effects?.money ? ` (+${o.effects.money} €)` : ''}` })));
  $('endTable').innerHTML =
    '<thead><tr><th>Ending</th><th>Trigger</th><th>Text</th><th>Film (shown before the card)</th></tr></thead><tbody>' +
    Object.entries(ENDINGS)
      .map(([id, e]) => {
        const rule = ENDING_RULES.find((r) => r.ending === id);
        const trig = rule ? `${esc(rule.stat)} ${esc(rule.test)}` : callEndings.filter((c) => c.ending === id).map((c) => esc(c.how)).join('<br>') || (id === 'jatkub' ? `Survive all ${DAYS.length} days` : id === 'litsents' ? `Tervisekassa audit: ${AUDIT.revokeAt} violation points (${AUDIT.revokeAtRepeat} on a repeat audit)` : id.startsWith('piirang') ? `Riigikogu vote on day ${HEARING_DAY}: ${id === 'piirang_kaob' ? 'restriction lifted' : id.endsWith('labipolenud') ? 'kept, burnout ≥ 80' : 'kept'}` : '');
        // Film: põhivariandi kaadrite tekstid; lipuga variandid eraldi, kui need filmi muudavad.
        const shots = (flags: string[]) => `<ol>${endingFilm(id, flags).map((f) => `<li>${esc(f.caption)}</li>`).join('')}</ol>`;
        const film = shots([]) + (e.variants ?? []).map((v) => `<details><summary>${flagChip(v.flag, 'read')}</summary>${shots([v.flag])}</details>`).join('');
        return `<tr><td><b class="${e.good ? 'pos' : 'neg'}">${esc(e.title)}</b><br><code>${esc(id)}</code>${e.early ? '<br><span class="muted">early: no character fates</span>' : ''}</td><td>${trig}</td><td>${esc(e.text)}</td><td>${film}</td></tr>`;
      })
      .join('') +
    '</tbody>';
  labelCells($('endTable'));

  // ---------- Holidays ----------
  $('holidayTable').innerHTML =
    '<thead><tr><th>Film</th><th>Picture</th><th>Shown when</th><th>Text</th></tr></thead><tbody>' +
    HOLIDAYS.flatMap((h) =>
      h.shots.flatMap((shot, i) =>
        shot.variants.map((v) => `<tr><td><b>${esc(t(`holiday.${h.id}.label` as TKey))}</b><br><span class="muted">before day ${h.before}</span></td><td>${i + 1} · <code>${esc(shot.id)}.${esc(v.id)}</code></td><td>${esc(v.why)}</td><td>${esc(holidayText(h, shot, v))}</td></tr>`),
      ),
    ).join('') +
    '</tbody>';
  labelCells($('holidayTable'));

  // ---------- Hearing ----------
  const evTitle = (id: string) => EVIDENCE.find((e) => e.id === id)?.title ?? id;
  const witName = (id: string) => WITNESSES.find((w) => w.id === id)?.name ?? id;
  $('hearTable').innerHTML =
    '<thead><tr><th>Speaker</th><th>Claim</th><th>Answered by</th><th>Votes</th><th>Condition</th></tr></thead><tbody>' +
    CLAIMS.map((c) => {
      const by = [...c.refutedBy.map((id) => `📄 ${esc(evTitle(id))}`), ...c.witnesses.map((id) => `🙋 ${esc(witName(id))}`)].join('<br>') || '<span class="muted">nothing</span>';
      const cond = [c.ifFlag ? flagChip(c.ifFlag, 'need') : '', c.ifAuditRisk !== undefined ? `audit risk ≥ ${c.ifAuditRisk}` : ''].join(' ') || 'always';
      const costs = c.attack || c.counter;
      const kind = c.attack ? '<b class="neg">Attack:</b> ' : c.counter ? '<b class="neg">MegaKliinik counter-move:</b> ' : '';
      return `<tr><td>${esc(speaker(c.speaker).name)}</td><td>${kind}<b>${esc(c.label)}</b><br><small>${esc(c.text)}</small></td><td>${by}</td><td><b class="${costs ? 'neg' : 'pos'}">${costs ? `−${c.swing} if not countered` : `+${c.swing} if refuted`}</b></td><td>${c.counter ? 'always, at the end' : cond}</td></tr>`;
    }).join('') +
    '</tbody>';
  labelCells($('hearTable'));
  const ALLY_LOST: Record<string, string> = {
    leida: 'Lost if she sells her list or if a promise to her is broken; covering her Saturday clinic (day 5) makes up for one broken promise',
    maie: `She offers only if her trust is at least ${TRUST_EARLY}`,
    triin: 'Lost if you don\'t answer her call on day 21',
  };
  /** Read, mis väite ümber lükkavad (kõigi patsientide paberitelt, kes selle tõendi toovad). */
  const keyLines = (from: string) => {
    const docs = DAYS.flatMap((d) => allCases(d)).flatMap((c) => c.documents).filter((d) => d.evidence && `toend:${d.evidenceId}` === from);
    return [...new Set(docs.flatMap((d) => proofLines(d).map((i) => `${d.fields[i].label}: ${d.fields[i].value}`)))].join(' / ');
  };
  // Mitu häält annaks veatu kuulamine valitud päevade järel kahe näidismängija seisu peal.
  const POLL_DAYS = [1, 5, 10, 15, 20, 25, DAYS.length];
  const POLL_PLAYERS: [string, string][] = [['Flawless, no evening actions', 'perfect, careful (30'], ['Flawless, every evening action', 'perfect, activist']];
  const pollByDay = (name: string) => {
    const st = STRATEGIES.find((x) => x.name.startsWith(name))!;
    return POLL_DAYS.map((d) => `day ${d}: ${forecastVote(simulate(st, 1, { days: d - 1, audits: false }).state).against}`).join(' · ');
  };
  $('voteMech').innerHTML = [
    ['Evidence (each document goes into the folder once)', EVIDENCE.map((e) => [e.title, `from ${e.from}${e.proof ? `. MegaKliinik claims: „${e.proof.claim}" Key line: ${keyLines(e.from)}` : ''}`] as [string, string])],
    ['Allies (named people; each speaks once as a witness)', WITNESSES.map((w) => [w.name, `${w.need ? `${PATIENTS_NEEDED}+ patients with a good fate (not Mia); answers with its own lines, naming the patients` : `${w.needed ?? 1} of: ${w.steps.join(', ')}`}${ALLY_LOST[w.id] ? `. ${ALLY_LOST[w.id]}` : ''}`] as [string, string])],
    ['Paper or person?', [
      ['Either', CLAIMS.filter((c) => c.refutedBy.length && c.witnesses.length).map((c) => c.label).join(' · ')],
      ['Only a paper', CLAIMS.filter((c) => c.refutedBy.length && !c.witnesses.length).map((c) => c.label).join(' · ')],
      ['Only a person', CLAIMS.filter((c) => !c.refutedBy.length && c.witnesses.length).map((c) => c.label).join(' · ')],
      ['Nothing helps (the game says so and locks the cards)', CLAIMS.filter((c) => !c.refutedBy.length && !c.witnesses.length).map((c) => c.label).join(' · ')],
    ]],
    [`Vote (${VOTE.seats} seats, ${VOTE.majority} keeps the restriction)`, [
      ['Starting votes to keep (party lines)', String(VOTE.baseAgainst)],
      ['Oligarch\'s party', `${VOTE.donorSeats} seats always vote to lift (the oligarch is the party's main donor), so at most ${VOTE.seats - VOTE.donorSeats} votes can be won`],
      ['MegaKliinik lobbying', `−${VOTE.lobby}, before the first claim`],
      ['MegaKliinik counter-moves', `${CLAIMS.filter((c) => c.counter).length} closing claims for everyone; −${[...new Set(CLAIMS.filter((c) => c.counter).map((c) => c.swing))].join('/')} each if not countered with evidence or a witness`],
      ['Weak evidence', 'copied with the wrong line underlined: half of the claim\'s votes, rounded down; against a counter-move it saves only that half. The desk doesn\'t say if the line was right, the evening log does'],
      ['Wrong evidence or witness', `−${VOTE.perWrong} each`],
      ['Evidence sent to the press', `+${VOTE.media}; Kertu's second article +${VOTE.media2}`],
      ['Speech prepared', `+${VOTE.speech}`],
      ['Evidence folder sorted (day 25)', `+${VOTE.folder}`],
      ['Practice record (read by the chair before the first claim)', 'the lines below; already in the count when the debate starts'],
      ['· List size', `±1 per ${VOTE.listStep} patients against MegaKliinik's forecast of ${VOTE.listBase}, at most ±${VOTE.listMax}`],
      ['· Correct decisions (whole game)', VOTE.accuracy.map(([min, v]) => `${Math.round(min * 100)}%+: +${v}`).join(' · ')],
      ['· Sent by ambulance in time', `+1 per ${VOTE.emergencyStep} correct ambulance decisions at the desk, at most +${VOTE.emergencyMax}`],
      ['· Prevention', `+1 per ${VOTE.preventionStep} vaccinated or counselled patients (whole game), at most +${VOTE.preventionMax}`],
      ['· Audit risk', `−1 per ${VOTE.auditStep} points`],
      ['Hearing day', String(HEARING_DAY)],
    ] as [string, string][]],
    ['Live vote count in the hearing', [
      ['Shows', `Votes to keep against votes to lift, a bar with the majority line (${VOTE.majority}) and how many are missing; on screen from the first claim`],
      ['Changes', 'After each answer, with the reason: a refuted claim, wrong evidence or a wrong witness, an attack or counter-move left unanswered'],
      ['Final vote', 'Equals the last count'],
      ...POLL_PLAYERS.map(([label, name]) => [`${label}: votes a flawless hearing would give after day N`, pollByDay(name)] as [string, string]),
    ] as [string, string][]],
  ].map(([h, rows]) => `<div><h3>${esc(h)}</h3><dl>${(rows as [string, string][]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>`).join('');

  // ---------- Mechanics ----------
  const s0 = newGame();
  const expenses = dailyExpenses(s0);
  const mech: [string, [string, string][]][] = [
    ['Starting state', [['Money', `${s0.money} €`], ['Burnout', `${s0.burnout} / 100`], ['List size', `${s0.listSize} patients`], ['Audit risk', `${s0.auditRisk} / 100`], ['Referral budget', `${s0.budget} €`], ['Flu vaccine doses', `${s0.vaccines} (first delivery on day ${VACCINE_FROM_DAY})`]]],
    ['Daily income', [['Capitation', `${CAPITATION_PER_PATIENT} € × list (${Math.round(s0.listSize * CAPITATION_PER_PATIENT)} € at start)`], ['Base fee', `${BASE_FEE} € a day`], ['Visits', 'no fee: patients don\'t pay and Tervisekassa pays per list, not per visit'], ['Epidemic pay', DAYS.filter((d) => d.epidemicPay).map((d) => `day ${d.day}: ${d.epidemicPay} €`).join(', ')], ['Quality bonus', `on the last working day of each month (days ${DAYS.filter((d, i) => !DAYS[i + 1] || DAYS[i + 1].date.slice(0, 7) !== d.date.slice(0, 7)).map((d) => d.day).join(' and ')}): up to ${QUALITY.max} € by share of right decisions (nothing below ${QUALITY.minShare * 100}%), +${QUALITY.perPrevention} € per vaccination or convinced counselling, ${QUALITY.perViolation} € per waiting-time violation`], ['Test referral', `${TEST_COST} € from the uuringufond (X-ray, MRI, lab work); past the fund the practice pays ${OVER_FUND_SHARE * 100}% itself, no audit risk`], ['Specialist referral', 'free to the practice: Tervisekassa pays the specialist'], ['E-konsult', `${EKONSULT_COST} € from the uuringufond (from day ${EKONSULT_FROM_DAY}); a rejected one costs nothing`], ['Uuringufond', `${s0.budget} € in December; from January ${FUND.base} € a month at ${FUND.perList} patients, scaled by list size at each new month`]]],
    ['Daily expenses', expenses.map((l) => [l.label, `${Math.abs(l.amount)} €${l.optional ? ' (optional)' : ''}`] as [string, string])],
    ['Clock', [['Workday', `08:00–${String(8 + DAY_LENGTH / 60).padStart(2, '0')}:00 (${DAY_LENGTH} game min)`], ['Speed', `${CLOCK_SPEED} game min per real second ≈ ${Math.round(DAY_LENGTH / CLOCK_SPEED / 60)} real min. Calm pace (chosen with the doctor's look): ×${DIFFICULTY.rahulik.clock} at the desk and in the inbox ≈ ${Math.round(DAY_LENGTH / (CLOCK_SPEED * DIFFICULTY.rahulik.clock) / 60)} real min`], ['Out of time', `a Normal game that ends in ${CALM_HINT.endings.join(', ')} with ≥ ${CALM_HINT.perDay} patients a day (≥ ${CALM_HINT.min} in all) left without care offers to continue from an earlier day on Calm`], ['Question / tool / evidence / call', `${COST.question} / ${COST.tool} / ${COST.evidence} / ${COST.phone} game min`], ['Follow-up question', `${BASE.followUpMinutes} game min, ${BASE.followUps} of 3 per patient`], ['Translation help', `${COST.translate} game min (Maie: Russian and Finnish, her grandchild: English), ${COST.translatePhone} by phone line for other languages or if Maie left. Urdu, Bengali, Vietnamese: the call finds no interpreter, so the examination and papers decide; if they are not enough and it is not urgent, refuse and rebook`], ['Rapid tests', `${COST.rapidTest} game min. Strep (from day 16): "Angiin" needs a positive test. Flu (from day 21): "Gripp" needs a positive test, a sick note does not`], ['Unseen patient', 'see Waiting times'], ['Doctor\'s own calls', `tap the phone when it isn\'t ringing; each contact once a day. Nurse: who is waiting, and from day ${INBOX_FROM_DAY} how many PADI messages (${OUT_CALL.nurseCost} game min). Partner Kai on odd days, child Mia on even days (both when there is trouble at home), a new line every time: burnout ${OUT_CALL.homeRelief} each (${OUT_CALL.homeCost} game min), but +${OUT_CALL.homeWorry} if the family is hungry, cold or Mia is sick. A patient helped today (correct call, not refused or sent by ambulance): list +${OUT_CALL.patientList} (${OUT_CALL.patientCost} game min). The simulator never calls`]]],
    ['After work (evening actions)', [
      ['Free time', `${EVENING.hours} h if you leave by 16:00; each started hour past 16:00 takes one away (the first ${PROMISE_GRACE} min don't count), at least ${EVENING.minHours} h is left`],
      ['Evening clinic', `with evening hours open (day 11 action), Tuesday and Thursday evenings have ${EVENING.clinicHours} h less: you leave work at ${fmtClock(EVENING.clinicEnd)}. The hairdresser (17:00) and the library (20:00) don't come up on those days`],
      ['Family picture', 'the Kodu (home) card shows the doctor, partner Kai and child Mia on the sofa. The doctor\'s face follows burnout; Kai\'s and Mia\'s faces and words show trouble first (hungry, cold, Mia sick, a suitcase in the hall), then what happened today (you came, you missed it, you were late, Mia is waiting because you promised), then the bond with the family. Unticking heating or food shows at once. A rested doctor doesn\'t grin next to a sad child. Kai\'s look depends on the doctor chosen at the start; Mia has the doctor\'s hair and skin'],
      ['Actions', 'each takes 0–3 h (0 = money only); actions that no longer fit are disabled. Tags show time, cost and which ally it brings closer, and effects on evidence, list, burnout and audit risk (what really happens: burnout and audit risk stop at 0); story flags stay hidden. The hint says „Kõike ei jõua" only when the hours don\'t fit; with no actions it points to the investments, if something can be bought'],
      ['Saturday work', `${DAYS.flatMap((d) => (d.resistance ?? []).filter((a) => a.saturday).map((a) => `day ${d.day}: ${a.label}`)).join(' · ')}. Tonight\'s hours are for preparing; the weekend note then says you worked on Saturday`],
      ['Promised free hour', `${FREE_PROMISES.map((id) => t(`promise.${id}.meelde`)).join(' ')} The card reminds you to keep 1 h free that evening`],
      ['Reload', 'a finished workday is saved with its evening: reloading the page reopens the same evening instead of replaying the day'],
      ['🏛 Counts at the hearing', 'tag on every action that wins an ally, produces hearing evidence or a witness, or sets a vote flag (press, Kertu\'s second article, speech, folder); the hint line explains the mark. Marked with 🏛 in the day list'],
      ['Kertu\'s reminder', 'day 10: journalist Kertu phones only if the doctor has not yet chosen a single 🏛 evening action (allies from phone calls don\'t count). She explains that desk work doesn\'t reach the Riigikogu and points at the 🏛 actions; asking her for help takes 2 burnout off. The first 🏛 action sets the flag ohtu_kuulamisele'],
      ['Maie on the hearing', `on the evenings of days ${HEARING_CHECKPOINTS.join(', ')} nurse Maie (the postman, if she has left) says how the hearing looks, without numbers, from the same tally as the vote (a flawless hearing on that evening\'s state): far (more than ${HEARING_FAR} below ${VOTE.majority}; with 2+ allies and no evidence she says the folder is empty), close, or majority reached`],
      ['Rest', `unused hours are rest: burnout −1 per ${EVENING.restHoursPerPoint} h, applied after the ending check`],
      ['Card', '"Pärast tööd": when you left work, free hours, a meter, what the unused hours take off burnout, and one-line explanations of Tõendid and Liitlased (each only once the doctor has had some), Nimistu and Auditirisk (with this doctor\'s own audit limit)'],
    ]],
    ['Bond with the family', [
      ['What', `hidden number 0–100 (starts at ${BOND_START}), never shown: the player sees it in Kai\'s and Mia\'s faces and words on the Kodu card and in what they do`],
      ['Everyday life', `an evening with at least ${BOND.homeHours} free hours ${plus(BOND.home)} and phoning home ${plus(BOND.call)}, but only up to ${BOND.ease}: a close family takes real moments. Every hour filled with other things ${plus(BOND.busy)} · each hour of overtime ${plus(BOND.late)} · no heating ${plus(BOND.cold)} · no dinner ${plus(BOND.hungry)} · Mia sick without medicine ${plus(BOND.sick)}`],
      ['Moments', DAYS.flatMap((d) => [
        ...d.calls.filter((c) => c.options.some((o) => o.effects?.bond || o.promise) && (c.ignore.effects?.bond ?? 0) < 0).map((c) => `day ${d.day}: ${c.topic}`),
        ...(d.resistance ?? []).filter((a) => a.effects.bond).map((a) => `day ${d.day} evening: ${a.label} (${plus(a.effects.bond!)})`),
      ]).join(' · ')],
      [`Close (${BOND.levels[2]}+)`, `Kai takes over the bills and the laundry: burnout ${plus(BOND.calm)} every evening, ${plus(BOND.rest.close)} more rest per weekend day off, and when there is less than ${BOND.tight} € in the evening Kai buys the food. If you go to Mia\'s winter show on day 25, Kai finishes the evidence folder that night`],
      [`Distant (below ${BOND.levels[1]})`, `from day 13 Kai no longer calls you at work: the evening log says what you missed. Phoning home doesn\'t calm you, and a weekend day off rests ${-BOND.rest.distant} less. Mia still calls herself (days 22 and 30)`],
      [`Suitcase (below ${BOND.levels[0]})`, `Kai puts a suitcase in the hall and says what would help. If nothing gets better in ${BOND.patience} working days, they move out (ending „${ENDINGS.pere_lahkus.title}"); any improvement gives another ${BOND.patience} days`],
      ['Cold house', `a cold evening costs burnout ${plus(COLD.burnout)} at once and the house needs two warm evenings to recover: leaving the heating off every other evening makes Mia ill too`],
      ['Day 25', `Mia\'s winter show takes 3 h and the evidence folder 2 h: both don\'t fit into the evening`],
      ['The end', 'the last evening sets one of the flags kodu_hea, kodu_tavaline and kodu_nork, which decide Kai\'s fate and, when the bond is close or distant, Mia\'s'],
    ]],
    ['Gifts', [
      ['On the desk', 'an accepted gift stays on the desk among the papers for the rest of the day (its icon); it can be dragged, and tapping a gift or a paper brings it to the front'],
      ['Seen', 'the next in-person patient remarks on each gift once; not the giver, anyone bringing a gift themselves, a foreign-language patient, a child with a companion, an emergency or a crisis patient. Text only, no effect'],
      ['Evening', 'the Kodu (home) card lists today\'s gifts: who brought each, its effect on burnout, and the total; also audit risk or money, and whether it was small thanks (allowed) or a bribe the audit can find'],
    ]],
    ['Waiting times', [
      ['Rule', 'Tervisekassa: an acute problem is seen the same day, anything else within 5 working days'],
      ['Acute', 'derived from the case: sick note, fever, emergency, an acute diagnosis, a date in the papers from the last 10 days (30-day and 48-hour rules); a case can override it'],
      ['When visits end', `(${fmtClock(VISITS_END)} from day ${INBOX_FROM_DAY}, 16:00 before that; 15:00 on epidemic days) non-acute patients still waiting get a new time and come first next working day, same case. Acute ones left unseen: citation, list ${UNSEEN_PENALTY}, a violation`],
      ['Waiting room list', `from day ${RESCHEDULE_FROM_DAY}: send a waiting patient home with a new time (${COST.triage} game min). Acute: citation, list ${UNSEEN_PENALTY}, a violation`],
      ['Postponed again', `list ${POSTPONE_PENALTY} each time`],
      ['Waited too long', `over ${MAX_WAIT_DAYS} working days: leaves the list (${WAITED_TOO_LONG.listSize}), complains (audit risk +${WAITED_TOO_LONG.auditRisk}), a violation. Also when the same person's next visit is already on today's list (recurring characters): the old visit ends the same way, so nobody comes twice in a day`],
      ['Cases that can wait', `${cases.filter((x) => !x.c.walkIn && !isAcute(x.c, DAYS.find((d) => d.day === x.day)!.date)).length} of ${cases.filter((x) => !x.c.walkIn).length} booked cases`],
    ]],
    ['Tervisekassa audit', [
      ['When', `next working morning after the evening audit risk reaches ${BASE.auditAt} (${Object.entries(PERKS).flatMap(([id, p]) => (p.auditAt ? [`${t(`doctor.${id as keyof typeof PERKS}.title`)}: ${p.auditAt}`] : [])).join(', ')}; the accountant adds ${INVESTMENTS.raamatupidaja.auditAt}). The day 6 memo, the handbook rule and the evening card show this doctor's own limit`],
      ['Depth', AUDIT.depth.map(([min, n]) => `${n} findings at risk ≥ ${min}`).join(', ')],
      ['Looks at', 'bribes, ambulance calls, wrong sick notes or referrals (not wrong refusals; overspending the uuringufond is not a violation)'],
      ['Answers', `justify with the right exam/record → dropped; admit → ${AUDIT.fineAdmit} € (bribe ${AUDIT.fineBribe} € plus the gift's money paid back); false justification → ${AUDIT.fineFalse} €`],
      ['Points', `admit ${AUDIT.points.admitted}, false ${AUDIT.points.false}; bribe ${AUDIT.points.bribeFirst} the first time an audit finds one (a warning), ${AUDIT.points.bribe} after that; licence revoked at ${AUDIT.revokeAt} (${AUDIT.revokeAtRepeat} on a repeat audit)`],
      ['Bribe habit', `each bribe already taken adds +${AUDIT.bribeHabit} audit risk to the next one (small thank-yous don't count); bribes the auditor didn't get to stay open for the next audit`],
      ['After', `audit risk drops to ${AUDIT.resetTo}; flags auditeeritud + audit_puhas / audit_leiti`],
    ]],
    ['No-shows', [
      ['When', `from day ${NO_SHOW.fromDay}, ${NO_SHOW.chance}% of days, at most one patient a day`],
      ['Cost', `${NO_SHOW.wait} game min of waiting`],
      ['Who', `${cases.filter((x) => mayMiss(x.day, x.c)).length} of ${cases.length} cases; never story characters, emergencies, or anyone with evidence or a bribe`],
      ['Fixed per game', 'picked from the save\'s seed, so a reload changes nothing'],
      ...REASONS.filter((x) => x.effects).map((x) => [Object.entries(x.effects!).map(([k, v]) => `${k === 'listSize' ? 'List' : 'Burnout'} ${Number(v) < 0 ? '−' : '+'}${Math.abs(Number(v))}`).join(', '), `„${x.text}"`] as [string, string]),
      ['No effect', `${REASONS.filter((x) => !x.effects).length} other reasons`],
    ]],
    ['Reasons for refusing', [
      ['When', 'after every REFUSE, right or wrong (asking only after a right one would give the answer away). Not asked when an entitled patient goes on the vaccine waiting list'],
      ['Choices', (Object.keys(REFUSAL_FROM_DAY) as (keyof typeof REFUSAL_FROM_DAY)[]).map((r) => `${REFUSAL_LABEL[r]} (from day ${REFUSAL_FROM_DAY[r]})`).join(' · ')],
      ['Wrong reason', `the refusal still counts as correct, no fine, audit risk +${REFUSAL_RISK}; the evening events explain the right reason`],
      ['Several right answers', `${Object.values(REFUSALS).filter((x) => x.length > 1).length} of ${Object.keys(REFUSALS).length} refusals accept more than one reason`],
    ]],
    ['Doctors', [
      ['Choice', 'at the start of a new game, with the pace. Each doctor has one strength and one weakness; the player can change the name. The name is on the desk sign, in Maie\'s first greeting and on the evening home card, with the strength and weakness'],
      ...DOCTORS.map((d) => [`${d.name}, ${d.title}`, `+ ${d.perk} − ${d.con} ${d.unlock ? `🔒 ${d.unlock}` : 'Open from the start.'}`] as [string, string]),
      ['Unlocking', 'read from the endings the browser remembers, so earlier games count too; only the 90% condition needs a new game. Tester games unlock nothing, but the tester panel can start with any doctor'],
    ]],
    ['Treatment guides after each patient', [
      ['When', 'once the decision is made, the conversation ends with a link to the real guide (ravijuhend.ee), an official or hospital page, or the law for certificates; the evening lists the day\'s guides and the handbook all met so far. Never before the decision. In the English version the NHS page comes first with the Estonian one beside it, and certificates open the official English translation of the law. Depression has its own mental health card instead; allergies have no page'],
      ...Object.values(GUIDES).map((g) => [g.label, `${DAYS.flatMap((d) => allCases(d)).filter((c) => guidesFor(c).some((x) => x.id === g.id)).map((c) => c.name).join(', ')} · ${g.url} · English: ${LAW_EN[g.id] ?? ([...new Set(DAYS.flatMap((d) => allCases(d)).filter((c) => guidesFor(c).some((x) => x.id === g.id)).flatMap((c) => nhsFor(c, g.id)))].map((x) => nhsLink(x).url).join(', ') || 'none')}`] as [string, string]),
    ]],
    ['Unclear patients', [
      ['What', 'what they say, their papers and the examination leave it open; two of the three answers settle it. All three questions can be asked, each at the usual time cost'],
      ...DAYS.flatMap((d) => allCases(d).filter(isUnclear).map((c) => [`Day ${d.day}, ${c.name}`, `„${c.lines[0].text}" → ${c.followUps!.filter((f) => f.key).map((f) => `${f.question} ${f.answer}`).join(' / ')} → ${c.correct.join(' / ')}`] as [string, string])),
    ]],
    ['Doctor\'s own calls: someone else', [
      ['When', 'every even day one more person can be called, in an order of its own in each game; nobody comes twice. The player picks one of two answers'],
      ...EXTRA_CALL_IDS.map((id) => { const c = extraCall(id); return [c.who, c.options.map((o) => `${o.label} (${o.min} min${Object.entries(o.effects).map(([k, v]) => `, ${k} ${Number(v) > 0 ? '+' : ''}${v}`).join('')})`).join(' / ')] as [string, string]; }),
    ]],
    ['Doctor\'s own calls: dates to remember', [
      ['When', `someone mentions a date in the evening. From the next day their number is on the phone, with no reminder and no label. The call only counts on the right day; up to ${DATE_CALL_LATE} days later it helps less, before that nothing happens (${DATE_CALL_COST.early} min). A forgotten call comes back as an evening note`],
      ...DATE_CALL_IDS.map((id) => { const c = dateCall(id); const fx = (e: object = {}) => Object.entries(e).map(([k, v]) => `${k} ${Number(v) > 0 ? '+' : ''}${v}`).join(', '); return [dateCallWho(id), `hint on day ${c.hint}, call on day ${c.day}${c.ifFlag ? ` (only with ${c.ifFlag})` : ''}. On the day: ${fx(c.effects)}; late: ${fx(c.late)}. ${t(`kp.${id}.hint`)} → ${t(`kp.${id}.day`)}`] as [string, string]; }),
    ]],
    ['Promises', [
      ['What', `some answers on the phone are promises. Every one is checked, and that evening or night someone says whether it was kept (🤝) or broken (💔). Being up to ${PROMISE_GRACE} min late still counts as on time. The simulated players do the promised evening actions first`],
      ...PROMISE_IDS.map((id) => {
        const r = promiseRule(id);
        const c = r.check;
        const how = { leftBy: `leave work by ${fmtClock('minute' in c ? c.minute : 0)}`, sickNotes: `no wrongly approved sick note from day ${'from' in c ? c.from : 0}`, acute: 'nobody acutely ill left without help that day', call: 'answer the promised call', evidence: 'at least 1 piece of evidence', free: 'at least 1 evening hour left free', action: `choose the evening action marked 🤝${r.action ? ` (from day ${r.action.from}, ${r.action.hours} h)` : ''}` }[c.kind];
        const fx = (e: object) => Object.entries(e).map(([k, v]) => `${k} ${Number(v) > 0 ? '+' : ''}${v}`).join(', ') || 'no extra effect';
        return [r.by ? `By day ${r.by}: ${promiseSource(id)}` : `Same day: ${promiseSource(id)}`, `${how}. Kept: ${fx(r.kept)}. ${t(`promise.${id}.peetud`)} Broken: ${fx(r.broken)}. ${t(`promise.${id}.murtud`)}`] as [string, string];
      }),
    ]],
    ['Investments in the practice', [
      ['When', `in the evening, from day ${Math.min(...INVESTMENT_IDS.map((id) => INVESTMENTS[id].from))} to day ${LAST_INVEST_DAY}: one purchase an evening from the savings. The coffee corner isn\'t offered once Maie has left. The card shows every one still missing, with how many euros are short or the day it opens. Not possible if the closing balance would go below 0 € or the evening has too few free hours. It works from the next day and can't be sold`],
      ['Choice', 'every purchase has a lasting benefit and a lasting cost (money each day, time or pace). Buying everything as early as possible costs an imperfect player the safety margin: they go bankrupt more often'],
      ...INVESTMENT_IDS.map((id) => { const i = INVESTMENTS[id]; const v = { upkeep: i.upkeep ?? 0, coffee: i.coffee ?? 0, auditAt: i.auditAt ?? 0, keep: i.keep ?? 0, talk: i.smallTalk ?? 0 }; return [`${t(`inv.${id}.name`)}`, `from day ${i.from}, ${i.price} €${i.hours ? `, ${i.hours} h that evening` : ''}. + ${t(`inv.${id}.pro`, v)}. − ${t(`inv.${id}.con`, v)}`] as [string, string]; }),
    ]],
    ['Shuffled patients', [
      ['What', `${altCases.length} alternate patients, one or two on each day from day 2 except day ${DAYS.find((d) => d.day > 1 && !d.alternates?.length)?.day ?? '—'} (no side characters there)`],
      ['Swap', 'each alternate mirrors one side character of the same day: same correct stamp and diagnosis, same rules and tools, a different person and story'],
      ['Pick', 'the save\'s seed picks the original or the alternate, about half the games each, fixed per game, so a reload changes nothing'],
      ['Never swapped', 'story characters, walk-ins, messages, bribes, emergencies (except with another emergency), anyone with evidence or flags'],
    ]],
    ['A hard choice every week', DILEMMAS.map((d) => {
      const c = dilemmaCalls(d.day)[0];
      return [`D${d.day} ${fmtClock(d.atMinute)}`, `${c.topic} ${c.options.map((o, i) => `${o.label}: ${Object.entries(d.effects[i]).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(', ')}`).join(' · ')}. No fine or mistake; the evening ${DILEMMA_LATER} days later tells what happened to both sides.`] as [string, string];
    })],
    ['Patients who remember you', [
      ['Mistakes come back', RETURNS.map((r) => `${findCase(r.of)!.name}: D${caseDay(r.of)} ${r.after.map((s) => STAMP_LABEL[s]).join(' or ')} → D${r.day} ${STAMP_LABEL[r.correct]}`).join('; ')],
      ['Familiar faces', `on even days one everyday patient seen at least ${ECHO.after} days ago returns with a new sick-note request, half the time genuinely ill. They mention last time: helped, rightly refused, wrongly refused or let off too easily (their mood says nothing about today's right answer). They get the first free slot, or a booked one on days ${Object.keys(ECHO.booked).join(', ')}, when one ordinary patient waits for a free slot instead. A right decision for someone who left disappointed: +3 patients; refusing an ill patient a second time: −10.`],
      ['Word of mouth', 'on odd days one PADI writer has heard about you from a patient you have seen: praise, a warning, or a tip that you sign anything.'],
      ['No label', 'neither Maie nor the desk says that someone has been before: remembering is up to the player.'],
    ]],
    ['Free slots (same-day callers)', [
      ['When', `the doctor is ahead of schedule: at most ${SAME_DAY.waiting} patient(s) left in the waiting room and enough consulting time for everyone waiting plus each newcomer, at the doctor's own pace today (average minutes per patient so far × ${SAME_DAY.margin}, at least ${SAME_DAY.minutes} game min each). On inbox days ${SAME_DAY.messageMinutes} game min per open message must also fit before 16:00. Nurse Maie then calls in, all at once, as many of those who phoned that morning as fit`],
      ['Standby patients', `${STANDBY.size} routine patients (marked 🕐 in the day list) have no fixed time: Maie calls them in first, before anyone who phoned that morning. If there is no time they get a later one, with no penalty and no repeat visit. On a day with fewer than ${MIN_BOOKED} other visits they are booked as usual`],
      ['How many', `besides the standby patients, up to ${SAME_DAY.max} a day; none on Calm pace or on the short hearing day. A slow doctor gets none`],
      ['Who', `routine sick-note visits assembled from the save's seed (${FILLER_NAMES.N.length + FILLER_NAMES.M.length} first names, ${FILLER_NAMES.last.length} surnames; no person twice within a game, no line twice in a day). About half are APPROVE (list +1), half REFUSE; who phones depends on nurse Maie`],
      [`Days 1–${NURSE_FROM_DAY - 1}`, 'half genuinely ill (APPROVE, viral infection), a quarter asking for a relative\'s note (REFUSE), a quarter with a reason that isn\'t an illness (REFUSE)'],
      ['Maie at work', `a third ill people Maie sends on (APPROVE; those she examined bring her readings, so there is no need to measure again), a sixth back from hospital with a valid discharge letter (APPROVE), a sixth whose letter has expired (REFUSE), a sixth a relative's note, a sixth no illness (REFUSE). Letters from day ${LETTER_FROM_DAY}`],
      ['Maie away', 'three in five are ordinary colds who ask where Maie is'],
      ['Left waiting', 'anyone still waiting for a free slot at the end of the day gets a later time from Maie: no citation, not rebooked, no list loss'],
    ]],
    ['Nurse Maie\'s own appointments', [
      ['Why', 'in Estonia the family nurse sees colds, stomach bugs, blood pressure checks and vaccinations independently and involves the doctor when something worries her'],
      [`Days 1–${NURSE_FROM_DAY - 1}`, 'Maie sends everyone to the doctor so the new doctor gets to know the list. Malle (day 1), the evening notes of days 1 and 3, and the rule, memo and call of day 4 explain how it normally works'],
      ['Only when she is away', `${[...NURSE_CASES].map((id) => `D${caseDay(id)} ${findCase(id)!.name}`).join(', ')}: ordinary colds (🩹 in the day list). While Maie works, she sees them and the evening log names them`],
      ['Maie sick (day 14)', 'her regulars Lea and Ott come to the doctor and ask for her; the same-day callers are mostly colds'],
      ['Maie gone to MegaKliinik', `at least ${NURSE_SHIFT.colds} cold a day is booked with the doctor, and the same-day callers are mostly colds. If she comes back (day 27), she takes them again`],
      ['What she is worth', `she sees ${NURSE_SHIFT.min}–${NURSE_SHIFT.min + NURSE_SHIFT.spread} people a day herself: list +${NURSE_SHIFT.list} for every day she holds appointments. The evening log mentions it on day ${NURSE_FROM_DAY}, every third day and whenever it names someone`],
      ['Her records in PADI', `from day ${NURSE_NOTES_FROM_DAY}, on about half the days (${NURSE_NOTES_CHANCE.other}–${NURSE_NOTES_CHANCE.visit}%), one message is Maie's record of a patient she saw. It arrives after visits. Approve the sick note, or invite the patient in: fever for more than 3 days, a cough for more than a week, or crackles (an X-ray referral is also right). A high fever on day 2 is fine to approve. Maie's text never says which: the record does`],
      ['Invited in', `they come the next morning, so these records come only on days ${[...INVITE_DAYS].join(', ')}, before a lighter day; crackles once per game. Catching one: trust +${TRUST.heeded}`],
    ]],
    ['Walk-ins', [
      ['When', `from day ${WALK_IN_FROM_DAY}; they reach the waiting room at a set time (${walkIns.length} in the month)`],
      ['Decision', `before the next patient is called, the nurse tells what they came with; deciding takes ${COST.triage} game min`],
      ['See today', 'they are called next, ahead of the booked patients, and play as a normal case'],
      ['Book a time', 'right for anything not acute: they come back first thing next working day as a booked patient. For an acute illness or an emergency it is a citation and a violation, plus the case\'s own effects'],
      ['Left waiting', 'anyone still undecided when the day ends is handled like any other waiting patient (see Waiting times)'],
      ...walkIns.map(({ day, c }) => [`D${day} ${fmtClock(c.walkIn!.atMinute)}`, `${c.name}: ${c.walkIn!.sameDay ? 'acute' : 'not acute'}${c.walkIn!.onBooked ? ` (booked: ${Object.entries(c.walkIn!.onBooked).map(([k, v]) => `${k} ${v}`).join(', ')})` : ''}`] as [string, string]),
    ]],
    ['Flu vaccine shortage', [
      ['Who gets it free', `60 or older, pregnant, a child up to 7, or a serious illness on the national list in the health record (rule from day ${VACCINE_FROM_DAY})`],
      ['Stock', `shown in the top bar; deliveries ${DAYS.filter((d) => d.vaccineDelivery).map((d) => `day ${d.day}: ${d.vaccineDelivery}`).join(', ')} doses. In the real 2026/27 season the delivery was late and came in batches, with a special delivery in foreign-language packaging; the game moves the dates`],
      ['Approve', 'uses a dose. Given to someone not eligible, it is wrong and the dose is wasted'],
      ['Empty cabinet', 'refusing is right for an eligible patient: they go on the waiting list and get a dose first at the next delivery. Approving is a citation'],
      ['Waiting has a price', `once per game, on a delivery morning, the first person on the waiting list without a story flag caught the flu overnight: hospital, off the list, family moves to MegaKliinik (list ${WAIT_FLU.listSize}). A player who doesn't buy on day 14 loses Ilse Varik this way`],
      ['Bought doses', 'doses from a call (MegaApteek, day 14: 5 for 100 €) go to the waiting list at once; the rest stay in the cabinet. The hearing still brings it up (vaktsiin_megalt)'],
      ['Requests', `${vaccineAsks.length} vaccine requests (${vaccineAsks.filter((x) => x.c.correct.includes('kinnita')).length} eligible)`],
      ['Hesitant patients', `${hesitant.length} risk-group patients come for something else. Offering the vaccine takes ${COST.persuade} game min; they say what they fear and you pick one of three replies: one convinces, one irritates (list −3), one changes nothing. Unconvinced, they come back with flu during the epidemic`],
      ['MegaApteek', 'day 14 call: buy 5 doses for 100 € (a hearing attack), refuse, or ask where the doses came from (hearing evidence)'],
    ]],
    ['Lifestyle counselling', [
      ['What', 'some patients who came for something else can be counselled about smoking, alcohol, eating or exercise (rule and memo on day 10). Tervisekassa really pays family doctors for brief tobacco and alcohol counselling'],
      ['Cost', `${COST.counsel} game min; Tervisekassa pays ${COUNSEL_FEE} € whatever the outcome (a separately billed service). A convinced patient counts toward the quality bonus`],
      ['Replies', 'the patient states an objection; one reply follows motivational interviewing (asks, listens, agrees a small step) and convinces, one lectures, scares or threatens and irritates (list −3), one is an empty phrase and changes nothing'],
      ['Convinced', 'sets a flag; an evening note shows how they are doing: Allan and Kalev the same day, Urve, Mattias and Tiia on the next working day'],
      ...counselled.map(({ day, c }) => [`D${day}`, `${c.name}: ${TOPIC[c.hesitant!.topic]}`] as [string, string]),
    ]],
    ['Computer work (PADI, e-konsult)', [
      ['When', `from day ${INBOX_FROM_DAY}: visits until ${fmtClock(VISITS_END)}, then the doors close and the rest of the day is at the computer. Epidemic days ${DAYS.filter((d) => d.visitsEnd).map((d) => d.day).join(', ')}: visits until 15:00, then messages`],
      ['Everyday messages', `the save's seed tops each day up to a set number: ${[6, 9, 16, 21, 26].map((n) => `${messagesPerDay(n)} from day ${n}`).join(', ')}. In every 14 messages: 5 renewals in order, 2 for a medicine that isn't in the health record (REFUSE), a Tramadol renewal before 30 days (REFUSE) and one after (APPROVE), a relative's renewal with a valid (APPROVE) and an expired authorisation (REFUSE; from day 8), a cough that wants antibiotics (invite in), an emergency (AMBULANCE) and a plain e-mail asking for someone's data (REFUSE; from day 13). Same-kind texts don't repeat until all are used`],
      ['Extra messages', `a doctor who has emptied the inbox gets one more at a time, up to ${EXTRA_MESSAGES} a day, while at least ${EXTRA_MESSAGE_TIME} game min are left. Not on Calm. An unopened extra costs nothing`],
      ['Inbox', `${messages.length} messages in the month (${messages.filter((x) => x.c.remote!.atMinute).length} arrive during the day). Patients write through PADI (the family-medicine digital platform): renewals, sick-leave requests, photos, questions. Reading is quicker than a visit: the clock runs at ${INBOX_CLOCK_SPEED} game min per real second instead of ${CLOCK_SPEED}`],
      ['Opening', 'the 📨 button opens a message between patients (an urgent one should not wait until visits end); after the last patient the next-button opens them in order'],
      ['Answer', 'the same stamps as at the desk, judged by the message\'s own right answer; no exam tools. A wrong answer is a citation without a fine'],
      ['Invite in', 'asks the patient to come tomorrow as a booked visit, decided then with exams. Right for what needs an exam (sore throat for antibiotics); allowed for anything not acute, but it takes tomorrow\'s visit time. Not allowed for an emergency or an unverified e-mail'],
      ['Answered correctly', `list +${ANSWERED_REWARD} each (the patient didn't have to come in and tells others); no money. An invitation gives nothing`],
      ['Unanswered at the end', `comes in person next working day (list ${UNANSWERED_PENALTY}). An emergency message left unanswered: citation, list ${UNSEEN_PENALTY}, a violation`],
      ['Overtime', `the workday ends at 16:00; each message opened after that adds ${LATE_BURNOUT} burnout. Going home leaves the rest for tomorrow`],
      ['E-konsult', `from day ${EKONSULT_FROM_DAY}: a non-acute question to a specialist through the health information system, with the needed tests in the digilugu (thyroid: TSH and fT4). ${EKONSULT_COST} € (Tervisekassa service 3039). Missing tests → refer for the test first. The specialist answers a few days later: advice, or takes the patient over`],
      ['Plain e-mail', 'the sender cannot be identified: no health data by e-mail → refuse'],
      ...messages.map(({ day, c }) => [`D${day}${c.remote!.atMinute ? ` ${fmtClock(c.remote!.atMinute)}` : ''}`, `${c.name}: ${remoteCorrect(c).map((x) => (x === 'vastuvott' ? 'invite in' : STAMP_LABEL[x])).join(' / ')}`] as [string, string]),
    ]],
    ['TI-abi (AI assistant)', [
      ['What', `from day ${AI_FROM_DAY}: a Tervisekassa pilot. A button at the desk asks TI-abi; it reads the papers and the digilugu only. Each query costs the practice ${AI_FEE} € (an expense line in the evening). It cannot see, hear or measure the patient. Estonia really plans AI in primary care; responsibility stays with the doctor`],
      ['Cost', `${COST.ai} game min, once per patient`],
      ['Answer', `a suggestion on ${aiCases.length} cases: right on ${aiCases.length - aiWrong.length}, confidently wrong on ${aiWrong.length} (the papers miss what only an exam shows). Other cases: a summary of the papers and digilugu, no suggestion`],
      ['Following a wrong suggestion', `the stamp is judged as usual, and the pilot log gets the flag ${AI_BLIND_FLAG}: an evening note and a hearing attack`],
      ['Simulator', 'an 80%-right player who checks the AI (uses only suggestions that pass their own exam) survives more often than without it; one who follows it blindly much less often'],
      ['MegaKliinik', 'MegaDoc TI with an unqualified "health assistant" (Tanel Lindmäe, 2-week course) who confirms its decisions without a doctor: his arc, two hearing documents and a witness'],
      ...aiWrong.map(({ day, c }) => [`D${day} wrong`, `${c.name}: suggests ${STAMP_LABEL[c.ai!.stamp]}, right is ${c.correct.map((x) => STAMP_LABEL[x]).join(' / ')}`] as [string, string]),
    ]],
    ['Trust with Nurse Maie', [
      ['What', `hidden number 0–100 (starts at ${TRUST_START}), never shown as a meter: the player sees it in her morning greeting, a biscuit by the cup and the help she offers. Nothing when she is away (day 14, or after she leaves)`],
      ['Coffee break', `once a day from ${fmtClock(COFFEE.from)} while the desk is free, ${COFFEE.minutes} game min. ${COFFEE_TALKS.length} talks in two parts: she tells something; from ${COFFEE.recallAfter} days later the doctor can show they remembered`],
      ['Replies', `telling: good ${plus(TRUST.tell.hea)}, neutral ${plus(TRUST.tell.neutraalne)}, brushed off ${plus(TRUST.tell.halb)} · remembering: right ${plus(TRUST.recall.hea)}, neutral ${plus(TRUST.recall.neutraalne)}, mixed up ${plus(TRUST.recall.halb)}`],
      ['Work', `right decision on a patient she warned about ${plus(TRUST.heeded)} · nobody left waiting ${plus(TRUST.cleanDay)} · each acute patient left without help ${plus(TRUST.unseen)} (at most ${plus(TRUST.unseenMax)} a day) · bribe ${plus(TRUST.bribe)} · some calls and evening actions`],
      [`Colleague (${TRUST.levels[0]}+)`, `tells what she noticed in the waiting room about ${cases.filter((x) => x.c.maieHint).length} patients: true, never the answer`],
      [`Partner (${TRUST.levels[1]}+)`, `once a day measures one thing herself, no time cost: ${NURSE_TOOLS.map((x) => TOOL_LABEL[x].name).join(', ')}`],
      [`Friend (${TRUST.levels[2]}+)`, `once a day „Maie, mis sa arvad?" (${THINK_MINUTES} min): points to the paper, record, exam or question worth a second look, or to the rules`],
      ['MegaKliinik\'s offer', `trust ${TRUST_EARLY}+: she tells a day early (day 16) and stays for ${NURSE.raisedFriend} € a day · otherwise day 17: ${NURSE.raised} € · below ${TRUST_LOW}: ${NURSE.raisedStranger} €. Refusing on day 17 or ignoring her loses her (and her help) from the next day; if she comes back (day 27 call), she starts on day 28 for ${NURSE.base} €`],
      ...COFFEE_TALKS.map((x) => [`Talk: ${x.id} (day ${x.from}+${x.recallFrom ? `, recall ${x.recallFrom}+` : ''})`, `${x.tell.text} → ${x.recall.options.find((o) => o.result === 'hea')!.text}`] as [string, string]),
    ]],
    ['Mental health (📘 Teatmik)', [
      ['When', 'from day 26 (memo and rules): EST-Q, sick leave for depression or burnout, emergency for suicidal thoughts or psychosis, and a free referral to a mental health nurse or psychologist when no sick leave is needed'],
      ['Info card', 'after the decision (never before: it would give the answer away), a 📘 button opens a card on the condition: what it is, signs, where to get help, links to real sources and the help lines. The clock stops while it is open'],
      ['Teatmik', 'every condition met goes into the evening 📘 Teatmik, which can be reread. The ending screen shows 116 123, 116 111, 112 and peaasi.ee'],
      ['Sources', `Peaasi.ee topic pages, Terviseportaal (mental health specialists), Palun abi, Lasteabi, MTÜ Elu Dementsusega; numbers checked ${CHECKED}`],
      ['Help lines', HELPLINES.map((h) => `${h.number} ${h.name} (${h.hours})`).join(' · ')],
      ...mhCases.map(({ day, c }) => [`D${day}`, `${c.name}: ${CONDITIONS[c.condition!].title}`] as [string, string]),
    ]],
    ['Ending screen', [['Try again', `the main button after a loss. Suggests the last morning, at least ${RETRY.least} and at most ${RETRY.back} days back, that still had room: money ≥ ${RETRY.money} €, burnout ≤ ${RETRY.burnout} or list ≥ ${RETRY.list}, depending on the ending. When time ran out (Calm is offered): list ≥ ${RETRY.calm.list}, up to ${RETRY.calm.back} days back. Family left: ${RETRY.least} days before the suitcase. Lost vote or a signed waiver: the last morning. Any other saved day can be picked too`], ['Your month', `three small charts on one day axis: money, burnout and patient list at the end of each evening (GameState.log), each with its game-over line (money < ${BANKRUPT_BELOW} €, burnout ${BURNOUT_LIMIT}, list < ${LIST_LOST_BELOW}). Special days and audit mornings are marked; tap or arrow keys show a day's numbers.`], ['Costliest mistakes', 'the 3 wrong decisions that cost most: lost list + 2 × burnout + audit risk + money lost ÷ 2, +8 if it set a story flag, +10 for a bribe (onWrong plus the stamp\'s onStamp). Shown with the day, the patient and the wrong-reason text, and numbered on the chart']]],
    ['Special days', DAYS.filter((d) => d.twist).map((d) => [`${TWIST_ICON[d.twist!]} Day ${d.day}`, TWIST_SUMMARY[d.twist!]] as [string, string])],
    ['Mistakes', [['Citations', `first ${DIFFICULTY.tavaline.freeWarnings} per day (Calm pace: ${DIFFICULTY.rahulik.freeWarnings}): warning; then ${citationFine(DIFFICULTY.tavaline.freeWarnings)} € each; none on the inspector day (wrong answers to messages: warning only, not counted). The slip says how many free warnings are left today`], ['Burnout', `+4 every day, +${NURSE.agencyBurnout} with an agency nurse, +${EVENING_HOURS_BURNOUT} with evening hours; more from hunger and a sick child`]]],
  ];
  $('mech').innerHTML = mech.map(([h, rows]) => `<div><h3>${esc(h)}</h3><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>`).join('');

  // ---------- Cast ----------
  const groups: [string, (a: Arc) => boolean][] = [
    ['Women', (a) => a.look.sex === 'N'],
    ['Men', (a) => a.look.sex === 'M'],
    ['Children', (a) => a.look.age === 'laps'],
    ['Teens', (a) => a.look.age === 'teismeline'],
    ['Young adults', (a) => a.look.age === 'noor'],
    ['Middle-aged', (a) => a.look.age === 'kesk'],
    ['Old', (a) => a.look.age === 'vana'],
  ];
  $('castBars').innerHTML = groups
    .map(([label, f]) => {
      const who = ARCS.filter(f);
      return `<div class="cr"><span>${label}</span><div class="bar"><span class="b2" style="width:${(who.length / ARCS.length) * 100}%"></span></div><b>${who.length}</b><small>${who.map((a) => esc(a.who.split(' ')[0])).join(', ')}</small></div>`;
    })
    .join('');
}
