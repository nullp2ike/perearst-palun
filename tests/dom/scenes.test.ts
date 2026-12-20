// @vitest-environment happy-dom
// Mängib päevi läbi päris laua- ja õhtustseeniga (nupud, vahendid, tunnistused, telefon), ilma brauserita.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DAYS } from '../../src/content/days';
import type { DayContent, PatientCase } from '../../src/content/types';
import { checkEnding } from '../../src/rules/economy';
import { voteEnding } from '../../src/rules/vote';
import { allCases, withAllAlternates } from '../../src/rules/alternates';
import type { DayResult, WalkInChoice } from '../../src/rules/session';
import { runDesk } from '../../src/scenes/desk';
import { runEvening } from '../../src/scenes/evening';
import { runHearing } from '../../src/scenes/hearing';
import { runAudit } from '../../src/scenes/audit';
import { AUDIT } from '../../src/rules/audit';
import { simulateHearing } from '../../src/sim/simulate';
import { bestPersuasion, prudentCall, rightTriage, simulate, STRATEGIES } from '../../src/sim/simulate';
import { vaccineCase } from '../../src/rules/vaccine';
import { LATE_BURNOUT, remoteView } from '../../src/rules/inbox';
import { clearSave, load, newGame, save, SAVE_KEY, type GameState } from '../../src/state/gameState';
import { t } from '../../src/i18n';

let root: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
  document.body.innerHTML = '<div id="stage"></div>';
  root = document.getElementById('stage')!;
});
afterEach(() => {
  vi.useRealTimers();
});

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector(sel) as T | null;
const wait = (ms: number) => vi.advanceTimersByTime(ms);
const dialogText = () => $('.dialog')!.textContent ?? '';
const fact = (key: string) => root.querySelector<HTMLElement>(`.fact[data-fact="${CSS.escape(key)}"]`);

/** Vastab helisevale telefonile nagu simulaatori veatu mängija (`prudentCall`). */
function answerPhone(day: DayContent): boolean {
  const phone = $('.phone');
  if (!phone?.classList.contains('ringing')) return false;
  phone.click();
  const head = $('.call-head')!.textContent ?? '';
  const call = day.calls.find((c) => head.includes(c.caller));
  expect(call, `tundmatu helistaja: ${head}`).toBeTruthy();
  const pick = prudentCall(call!);
  const opts = [...root.querySelectorAll<HTMLButtonElement>('.call-opts [data-i]')];
  expect(opts.length).toBe(call!.options.length);
  opts[pick].click();
  $('.btn-hang')!.click();
  return true;
}

/** Leiab, kes praegu laua taga istub (nimesildi järgi). */
function seated(day: DayContent, seen: Set<PatientCase>, s: GameState): PatientCase {
  const plate = $('.nameplate')!.textContent ?? '';
  // Eile uue aja saanud patsient tuleb teiselt päevalt.
  const c =
    allCases(day).find((p) => !seen.has(p) && plate.includes(p.name) && (!p.ifFlag || s.flags.includes(p.ifFlag)) && (!p.ifNotFlag || !s.flags.includes(p.ifNotFlag))) ??
    DAYS.flatMap((d) => allCases(d)).find((p) => !seen.has(p) && plate.includes(p.name) && plate.includes(t('reschedule.badge')));
  expect(c, `nimesilt „${plate}" ei vasta ühelegi patsiendile`).toBeTruthy();
  return c!;
}

function useTools(day: DayContent, c: PatientCase) {
  for (const tool of day.tools) {
    if (!c.exam?.[tool]) continue;
    const btn = $(`.tool[data-tool="${tool}"]`)!;
    btn.click();
    expect(dialogText(), `${c.id}: ${tool} tulemus`).toContain(c.exam[tool]!.result);
  }
}

function translate(c: PatientCase) {
  const btn = $('.btn-translate');
  expect(!!btn, `${c.id}: tõlkenupp`).toBe(!!c.language);
  if (!btn) return;
  expect($('.dialog')!.lastElementChild, `${c.id}: tõlkenupp on vestluse lõpus`).toBe(btn);
  expect($('.dialog')!.classList.contains('translated')).toBe(false);
  btn.click();
  expect($('.btn-translate')).toBeNull();
  expect($('.dialog')!.classList.contains('translated')).toBe(true);
  for (const l of c.lines) if (l.translation) expect(dialogText()).toContain(l.translation);
}

/** Vastuolud, mille mõlemad faktid on enne otsust ekraanil (uuringu tulemus ainult siis, kui vahendit kasutati). */
const visibleDiscrepancies = (c: PatientCase) => (c.discrepancies ?? []).filter((d) => d.facts.every((k) => fact(k)));

function askBestFollowUp(c: PatientCase) {
  const i = c.followUps?.findIndex((f) => f.value === 'abi') ?? -1;
  const buttons = root.querySelectorAll<HTMLButtonElement>('.followups .fu');
  expect(buttons.length, `${c.id}: lisaküsimuste nupud`).toBe(c.followUps?.length ?? 0);
  if (i < 0) return;
  buttons[i].click();
  expect(dialogText()).toContain(c.followUps![i].answer);
  expect($('.followups')!.classList.contains('hidden'), 'pärast küsimust peidetakse ülejäänud').toBe(true);
}

/** Templi järel küsib laud diagnoosi ainult haige inimese otsusel (mitte keeldumisel, e-konsultatsioonil ega paberil). */
function pickDx(day: DayContent, c: PatientCase, choice: string) {
  const picker = $('.dx-modal');
  const needed = !!(day.diagnosis && c.diagnosis && choice !== 'keeldu' && choice !== 'ekonsult');
  expect(!!picker, `${c.id}: diagnoosi valik pärast templit ${choice}`).toBe(needed);
  expect($('.dx-pick[data-dx="terve"]'), 'tervet ei saa kinnitava otsuse juurde valida').toBeNull();
  if (picker) $<HTMLButtonElement>(`.dx-pick[data-dx="${c.diagnosis}"]`)!.click();
}

function stamp(day: DayContent, c: PatientCase, choice = c.correct[0]) {
  const btn = $<HTMLButtonElement>(`.stamp-${choice}`);
  expect(btn, `${c.id}: tempel ${choice} puudub päeval ${day.day}`).toBeTruthy();
  const confess = choice && c.correct.includes(choice) ? visibleDiscrepancies(c) : [];
  btn!.click();
  pickDx(day, c, choice);
  // Õige otsuse järel ütleb arst nähtud vastuolu välja ja patsient tunnistab.
  for (const d of confess) {
    expect(dialogText(), `${c.id}: vastuolu ${d.facts.join(' × ')} küsimus`).toContain(d.question);
    expect(dialogText(), `${c.id}: vastuolu ${d.facts.join(' × ')} tunnistus`).toContain(d.answer);
  }
  wait(1700 + confess.length * 1800);
}

/** Vaktsiini kartvale patsiendile: pakub vaktsiini ja vastab murele veenvalt (nagu simulaatori veatu mängija). */
function persuadeBest(c: PatientCase) {
  const offer = $<HTMLButtonElement>('.vaccine-offer .btn-offer');
  expect(!!offer, `${c.id}: vaktsiini pakkumise nupp`).toBe(!!c.hesitant);
  if (!c.hesitant) return;
  offer!.click();
  expect(dialogText()).toContain(c.hesitant.worry);
  const i = bestPersuasion(c.hesitant);
  root.querySelectorAll<HTMLButtonElement>('.vaccine-offer .vo')[i].click();
  expect(dialogText()).toContain(c.hesitant.options[i].reply);
  expect($('.vaccine-offer')!.classList.contains('hidden')).toBe(true);
}

/** Mängib päeva veatult läbi päris lauaga. */
/** Ilma ajata tulija: õe aken avaneb järgmise kutsumise asemel. Vastab `choose` järgi. */
function triageWalkIn(day: DayContent, choose: (c: PatientCase) => WalkInChoice): boolean {
  const box = $('.walkin-modal');
  if (!box) return false;
  const head = box.querySelector('.call-head')!.textContent ?? '';
  const c = day.patients.find((p) => p.walkIn && head.includes(p.name));
  expect(c, `tundmatu ilma ajata tulija: ${head}`).toBeTruthy();
  expect(box.textContent).toContain(c!.walkIn!.triage);
  const choice = choose(c!);
  box.querySelector<HTMLButtonElement>(`[data-c="${choice}"]`)!.click();
  if (choice === 'aeg') {
    expect(box.textContent).toContain(c!.walkIn!.bookedReply);
    box.querySelector<HTMLButtonElement>('.btn-walkin-close')!.click();
  }
  expect($('.walkin-modal')).toBeNull();
  return true;
}

/** Päeva jooksul saabunud kiri: hoolikas arst avab selle patsientide vahel postkastist (nagu simulaator). */
function openArrivedMessage(): boolean {
  const next = $<HTMLButtonElement>('.btn-next');
  const box = $<HTMLButtonElement>('.tb-inbox-item');
  if (!next || next.disabled || next.textContent !== t('desk.next') || !box || box.hasAttribute('disabled')) return false;
  box.click();
  const rows = [...root.querySelectorAll('.wr-list li')];
  const i = rows.findIndex((r) => r.querySelector('.badge-return'));
  if (i < 0) {
    root.querySelector<HTMLButtonElement>('.rules-modal .btn-close')!.click();
    return false;
  }
  rows[i].querySelector<HTMLButtonElement>('[data-i]')!.click();
  return true;
}

async function playDesk(
  s: GameState,
  day: DayContent,
  onPatient?: (c: PatientCase) => void,
  onNoShow?: () => void,
  triage: (c: PatientCase) => WalkInChoice = () => 'vastu',
): Promise<DayResult> {
  const done = runDesk(root, s, day, () => 1);
  const seen = new Set<PatientCase>();
  for (let guard = 0; guard < 60; guard++) {
    wait(50);
    if (answerPhone(day)) continue;
    const next = $<HTMLButtonElement>('.btn-next');
    if (!next) break; // laud on suletud
    if (next.disabled) continue;
    if (!openArrivedMessage()) {
      next.click();
      wait(50);
      if (triageWalkIn(day, triage)) continue;
    }
    if ($('.nameplate')?.textContent?.includes('ei ilmunud kohale') && $<HTMLButtonElement>('.btn-next')!.disabled) {
      onNoShow?.();
      wait(1250); // õde selgitab, siis saab järgmise kutsuda
      expect($<HTMLButtonElement>('.btn-next')!.disabled).toBe(false);
      expect(dialogText()).toMatch(/Õde Maie:|Asendusõde:/);
      continue;
    }
    if (!$('.nameplate') || $('.portrait')!.innerHTML === '') continue; // päeva lõpp: kõne või lahkumine
    wait(1800);
    const c = seated(day, seen, s);
    seen.add(c);
    const message = !!root.querySelector('.at-computer');
    expect(message, `${c.id}: kiri või visiit`).toBe(!!c.remote && !$('.nameplate')!.textContent!.includes(t('reschedule.badge')));
    translate(c);
    if (!message) useTools(day, c);
    askBestFollowUp(c);
    if (!message) persuadeBest(c);
    onPatient?.(c);
    if (message) {
      const view = remoteView(c);
      if (view.correct[0] === 'vastuvott') {
        $<HTMLButtonElement>('.btn-invite')!.click();
        wait(1700);
      } else stamp(day, view);
      expect(root.querySelector('.at-computer'), `${c.id}: pärast vastust on arvuti kinni`).toBeNull();
      continue;
    }
    // Tühja vaktsiinikapi korral on õige otsus ootenimekiri.
    stamp(day, vaccineCase(c, s));
  }
  return done;
}

async function playEvening(s: GameState, day: DayContent, r: DayResult) {
  const done = runEvening(root, s, day, r);
  $('.btn-sleep')!.click();
  root.querySelector<HTMLButtonElement>('.night-box button')?.click();
  await done;
}

describe('lauastseen', () => {
  // Iga päev mängitakse läbi ilma lippudeta ja iga lipuga, millest mõni tänane visiit sõltub,
  // nii et iga patsient (ka tingimuslik variant) käib vähemalt korra laua taga.
  it.each(DAYS.map((d) => [d.day, d] as const))('päev %i: iga patsient, vahend, tunnistus ja lisaküsimus töötab', async (_n, day) => {
    const flagSets = [[], ...new Set(day.patients.flatMap((p) => (p.ifFlag ? [p.ifFlag] : [])))].map((f) => (Array.isArray(f) ? f : [f]));
    const visited = new Set<string>();
    for (const flags of flagSets) {
      document.body.innerHTML = '<div id="stage"></div>';
      root = document.getElementById('stage')!;
      const s = newGame();
      s.day = day.day;
      s.flags.push(...flags);
      const r = await playDesk(s, day, (c) => visited.add(c.id));
      expect(r.citations, `lipud [${flags}]: veatu mängu korral pole trahve`).toEqual([]);
      expect(r.unseen).toBe(0);
    }
    // Varupatsiendid: päev veel kord, iga varupatsient oma algse juhtumi asemel.
    if (day.alternates?.length) {
      document.body.innerHTML = '<div id="stage"></div>';
      root = document.getElementById('stage')!;
      const s = newGame();
      s.day = day.day;
      const r = await playDesk(s, withAllAlternates(day), (c) => visited.add(c.id));
      expect(r.citations, 'varupatsientidega veatu mängu korral pole trahve').toEqual([]);
      expect(r.unseen).toBe(0);
    }
    expect([...visited].sort()).toEqual(allCases(day).map((p) => p.id).sort());
    // Päev mängitakse läbi mitu korda (iga lipuga); GitHubi masinas võtab päev 5 üle 5 s.
  }, 30_000);

  it('päev 3: „Lähen kohe" sulgeb vastuvõtu ja ootajad jäävad vastu võtmata', async () => {
    const s = newGame();
    s.day = 3;
    const day = DAYS[2];
    const call = day.calls.find((c) => c.options.some((o) => o.endsDay))!;
    const done = runDesk(root, s, day, () => 1);
    $('.btn-next')!.click();
    wait(1900);
    const waiting = day.patients.length; // laua taga istuja + ootesaal
    // Kell jookseb, kuni Kai helistab (mängu-minut 220 ≈ 138 reaalset sekundit).
    for (let i = 0; i < 300 && !$('.phone')!.classList.contains('ringing'); i++) wait(1000);
    expect($('.phone')!.classList.contains('ringing'), 'Kai kõne peaks helisema').toBe(true);
    $('.phone')!.click();
    expect($('.call-head')!.textContent).toContain(call.caller);
    root.querySelectorAll<HTMLButtonElement>('.call-opts [data-i]')[call.options.findIndex((o) => o.endsDay)].click();
    $('.btn-hang')!.click();
    expect($('.portrait')!.innerHTML).toBe('');
    expect(dialogText()).toContain('Ukse panen ise lukku');
    expect($('.btn-next')!.textContent).toMatch(/lõpeta päev/);
    $('.btn-next')!.click();
    const r = await done;
    expect(r.seen).toBe(0);
    expect(r.unseen).toBe(waiting);
    expect(s.flags).toContain('mia_toodud');
  });

  it('altkäemaksu ei saa võtta pärast templit (patsient on juba lahkumas)', () => {
    const s = newGame();
    s.day = 4;
    const day = DAYS[3];
    runDesk(root, s, day, () => 1);
    const seen = new Set<PatientCase>();
    for (let i = 0; i < day.patients.length; i++) {
      $('.btn-next')!.click();
      wait(1900);
      const c = seated(day, seen, s);
      seen.add(c);
      if (!c.bribe) {
        stamp(day, c);
        continue;
      }
      $<HTMLButtonElement>(`.stamp-${c.correct[0]}`)!.click();
      pickDx(day, c, c.correct[0]);
      const before = JSON.stringify({ m: s.money, a: s.auditRisk, b: s.burnout, f: s.flags });
      wait(300); // kaart on veel laual
      $<HTMLButtonElement>('.btn-take')?.click();
      expect(JSON.stringify({ m: s.money, a: s.auditRisk, b: s.burnout, f: s.flags })).toBe(before);
      expect(root.textContent).not.toContain('Võetud');
      return;
    }
    throw new Error('päeval 4 pole altkäemaksuga patsienti');
  });

  it('digilugu näitab ravikindlustust; kindlustuseta patsiendil punaselt PUUDUB', () => {
    const s = newGame();
    s.day = 4;
    const day = DAYS[3];
    runDesk(root, s, day, () => 1);
    const seen = new Set<PatientCase>();
    for (let i = 0; i < day.patients.length; i++) {
      $('.btn-next')!.click();
      wait(1900);
      const c = seated(day, seen, s);
      seen.add(c);
      const ins = $('.dl-ins')!;
      if (c.uninsuredSince) {
        expect(ins.textContent).toMatch(/PUUDUB/);
        expect(ins.classList.contains('dl-ins-no')).toBe(true);
        return;
      }
      expect(ins.textContent).toBe('Ravikindlustus: kehtib');
      stamp(day, c);
    }
    throw new Error('päeval 4 pole kindlustuseta patsienti');
  });

  it('audit: põhjendab õige otsuse, tunnistab vea; kokkuvõte ja olek klapivad', async () => {
    const s = newGame();
    s.auditRisk = 80;
    s.history = [
      { day: 9, caseId: 'd9-valve', stamp: 'kiirabi', correct: true, overBudget: false, bribe: false },
      { day: 3, caseId: 'd3-anu', stamp: 'kinnita', correct: false, overBudget: false, bribe: false },
    ];
    const money = s.money;
    const saved: { answers?: unknown[]; audits: number }[] = [];
    const done = runAudit(root, s, (st) => saved.push({ answers: st.auditAnswers && [...st.auditAnswers], audits: st.audits }));
    $<HTMLButtonElement>('.au-start')!.click();
    expect($('.hr-progress')!.textContent).toContain('1/2');
    expect($('.hr-speech')!.textContent).toContain('Valve');
    const real = [...root.querySelectorAll<HTMLButtonElement>('.au-opt')].find((b) => b.textContent!.includes('süda kiire, ebaregulaarne'))!;
    real.click();
    expect($('.hr-reply')!.classList.contains('ok')).toBe(true);
    $<HTMLButtonElement>('.hr-next')!.click();
    $<HTMLButtonElement>('.au-admit')!.click();
    expect($('.hr-reply')!.classList.contains('bad')).toBe(true);
    $<HTMLButtonElement>('.hr-next')!.click();
    expect($('.au-summary')!.textContent).toContain(`${AUDIT.fineAdmit} €`);
    // Iga vastus ja tulemus salvestati enne „Jätka" vajutamist: uuesti laadimine ei kordaks auditit.
    expect(saved).toEqual([
      { answers: [expect.any(Number)], audits: 0 },
      { answers: [expect.any(Number), 'admit'], audits: 0 },
      { answers: undefined, audits: 1 },
    ]);
    $<HTMLButtonElement>('.au-continue')!.click();
    const r = await done;
    expect(r.revoked).toBe(false);
    expect(s.money).toBe(money - AUDIT.fineAdmit);
    expect(s.auditRisk).toBe(AUDIT.resetTo);
  });

  it('kuulamine: kaartidega vastates näitab hääletus sama tulemust kui simulaator', async () => {
    const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!).state;
    const done = runHearing(root, s);
    $<HTMLButtonElement>('.hr-start')!.click();
    $<HTMLButtonElement>('.hr-next')!.click(); // praksise andmed → arutelu
    for (let guard = 0; guard < 20 && $('.hr-speech'); guard++) {
      const text = $('.hr-speech p')!.textContent!;
      const { CLAIMS } = await import('../../src/content/hearing');
      const c = CLAIMS.find((x) => x.text === text)!;
      const ev = c.refutedBy.map((id) => $<HTMLButtonElement>(`[data-ev="${id}"]:not(:disabled)`)).find(Boolean);
      const wit = c.witnesses.map((id) => $<HTMLButtonElement>(`[data-w="${id}"]:not(:disabled)`)).find(Boolean);
      (ev ?? wit ?? $<HTMLButtonElement>('.hr-silent')!).click();
      const next = $<HTMLButtonElement>('.hr-next')!;
      expect(next.classList.contains('hidden')).toBe(false);
      const last = next.textContent!.includes('Hääletusele');
      next.click();
      if (last) break;
    }
    const expected = simulateHearing(s, 'best').vote;
    expect($('.vote-result')!.textContent).toContain(String(expected.against));
    expect(root.querySelectorAll('.seat.keep').length).toBe(expected.against);
    $<HTMLButtonElement>('.vote-continue')!.click();
    // Aktivist hoiab piirangu alles (kas läbipõlenult või mitte, sõltub tema väsimusest mängu lõpus).
    expect(expected.kept).toBe(true);
    expect(await done).toBe(voteEnding(s, expected));
  });

  it('kuulamine: vale tõend jätab väite alles ja keelab selle kaardi', () => {
    const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!).state;
    runHearing(root, s);
    $<HTMLButtonElement>('.hr-start')!.click();
    $<HTMLButtonElement>('.hr-next')!.click(); // praksise andmed → arutelu
    const text = $('.hr-speech p')!.textContent!;
    const wrong = [...root.querySelectorAll<HTMLButtonElement>('[data-ev]')].find((b) => b.dataset.ev !== 'mrt')!;
    wrong.click();
    expect($('.hr-wrong')).not.toBeNull();
    expect($('.hr-speech p')!.textContent).toBe(text);
    expect(wrong.isConnected ? wrong.disabled : root.querySelector<HTMLButtonElement>(`[data-ev="${wrong.dataset.ev}"]`)!.disabled).toBe(true);
  });

  it('vale tempel annab hoiatuse lehe', async () => {
    const s = newGame();
    const day = DAYS[0];
    runDesk(root, s, day, () => 1);
    $('.btn-next')!.click();
    wait(1900);
    const c = seated(day, new Set(), s);
    stamp(day, c, c.correct[0] === 'kinnita' ? 'keeldu' : 'kinnita');
    expect($('.citation')?.textContent).toContain(c.wrongReason);
    expect(s.stats.wrong).toBe(1);
  });

  it('solvav lisaküsimus vähendab nimistut ja annab teate', () => {
    const s = newGame();
    const day = DAYS[0];
    runDesk(root, s, day, () => 1);
    $('.btn-next')!.click();
    wait(1900);
    const c = seated(day, new Set(), s);
    const i = c.followUps!.findIndex((f) => (f.effects?.listSize ?? 0) < 0);
    expect(i, `${c.id} peaks olema solvav küsimus (päeva 1 esimene patsient)`).toBeGreaterThanOrEqual(0);
    root.querySelectorAll<HTMLButtonElement>('.fu')[i].click();
    expect(s.listSize).toBe(1400 + c.followUps![i].effects!.listSize!);
    expect($('.flash-bad')).toBeTruthy();
  });
});

describe('õhtustseen', () => {
  it('viimane õhtu viib kuulamisele, mitte uude päeva', () => {
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 240 };
    const last = DAYS[DAYS.length - 1];
    const s = { ...newGame(), day: last.day };
    runEvening(root, s, last, r);
    expect($('h2')!.textContent).toContain(t('evening.lastTitle', { day: last.day }));
    expect($('.btn-sleep')!.textContent).toBe(t('evening.toHearing'));
    expect($('.burn-next')).toBeNull();
    root.innerHTML = '';
    runEvening(root, { ...newGame(), day: 5 }, DAYS[4], r);
    expect($('.btn-sleep')!.textContent).toBe(t('evening.sleep'));
    expect($('.burn-next')).toBeTruthy();
  });
  it('kodu kaardil on perepilt: kolm nägu, külmas toas jäälilled', () => {
    const s = newGame();
    const day = DAYS[0];
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
    runEvening(root, s, day, r);
    const art = $('.fam-face .family-art')!;
    expect(art, 'perepilt').toBeTruthy();
    expect(art.querySelectorAll(':scope > svg').length, 'arst, Kai ja Mia').toBe(3);
    expect($('.fam-face')!.getAttribute('aria-label')).toBe('Sina, Kai ja Mia kodus');
    const warm = art.outerHTML;
    root.innerHTML = '';
    s.family = { hungry: 0, cold: 1, childSick: true };
    runEvening(root, s, day, r);
    expect($('.fam-face .family-art')!.outerHTML, 'külm ja haige laps muudavad pilti').not.toBe(warm);
    expect($('.fam-face .family-art')!.outerHTML).toContain('#eaf4fb');
  });
  it('kuulamise vihjed: 🏛 märk loevatel tegevustel ja Maie vahekokkuvõte ainult vahekokkuvõtte õhtul', async () => {
    const { countsAtHearing, HEARING_CHECKPOINTS } = await import('../../src/rules/forecast');
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
    // Päev 4: Dr. Kuuse lugu ja selts loevad kuulamisel.
    const s = newGame();
    s.day = 4;
    runEvening(root, s, DAYS[3], r);
    const buttons = [...root.querySelectorAll<HTMLElement>('.ra')];
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) {
      const a = DAYS[3].resistance!.find((x) => x.id === b.dataset.a)!;
      expect(!!b.querySelector('.ra-hearing'), a.id).toBe(countsAtHearing(a));
    }
    expect($('.aw-hint')!.textContent).toContain('🏛 märgiga tegevused loevad Riigikogu kuulamisel.');
    expect($('.aw-outlook')).toBeNull();
    // Vahekokkuvõtte õhtul räägib Maie; ilma liitlaste ja tõenditeta on seis kaugel.
    root.innerHTML = '';
    const d = HEARING_CHECKPOINTS[0];
    const late = newGame();
    late.day = d;
    runEvening(root, late, DAYS[d - 1], r);
    expect($('.aw-outlook.far')!.textContent).toMatch(/^Maie: „Postkontoris/);
  });

  it('pärast tööd: tunnid näha, valik võtab aega ja mis ei mahu, on keelatud', () => {
    const s = newGame();
    const day = DAYS.find((d) => d.day === 15)!;
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 + 45 };
    runEvening(root, s, day, r);
    expect($('.resist h3')!.textContent).toBe('Pärast tööd');
    expect($('.aw-intro')!.textContent).toContain('16:45');
    expect($('.aw-intro')!.textContent).toContain('3 h');
    expect($('.res-stats')!.textContent).toContain('Kolleegid');
    const sat = $<HTMLButtonElement>('[data-a="d15-laupaev"]')!;
    const cinema = $<HTMLButtonElement>('[data-a="d15-kino"]')!;
    expect(sat.textContent).toContain('⏱ 3 h');
    sat.click();
    expect(sat.getAttribute('aria-pressed')).toBe('true');
    expect(cinema.disabled).toBe(true);
    expect($('.aw-meter')!.textContent).toContain('0 h / 3 h');
    sat.click();
    expect(cinema.disabled).toBe(false);
    expect($('.aw-rest')!.textContent).toContain('−1');
  });

  it('vastu võetud kink on õhtul oma kaardil koos mõjuga', () => {
    const s = newGame();
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 1, log: [],
      gifts: [{ item: 'Vana Tallinna kinkekarp', icon: '🍾', from: 'Ülo Saar', small: false, effects: { auditRisk: 12, burnout: -3 }, seenBy: 'Tiiu Kask' },
        { item: 'Villased sokid', icon: '🧦', from: 'Sirje Laur', small: true, effects: { burnout: -3 } }] };
    runEvening(root, s, DAYS[5], r);
    const card = $('.family .fam-gifts')!.textContent!;
    expect(card).toContain('Vana Tallinna kinkekarp');
    expect(card).toContain('Auditirisk +12');
    expect(card).toContain('Läbipõlemine −3');
    expect(card).toContain('Tiiu Kask nägi');
    expect(card).toContain('Kingid kokku: läbipõlemine −6');
  });

  it('vea all on päriselu juhise link ja päeva uued juhised on eraldi kaardil', () => {
    const s = newGame();
    const day = DAYS[0];
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [{ name: 'X', reason: 'Y', fine: 0, topics: ['tvl'] }], unseen: 0, rebooked: 0, left: 0, seen: 1, log: [] };
    runEvening(root, s, day, r);
    const links = [...root.querySelectorAll<HTMLAnchorElement>('.lc-links a')];
    expect(links.length).toBeGreaterThan(0);
    expect(links[0].href).toContain('tervisekassa.ee');
    expect(links[0].target).toBe('_blank');
    expect(root.querySelector('.card.real a')).toBeTruthy();
  });

  it('arveldus: valikud muudavad lõppsaldot ja magama minek salvestab selle', async () => {
    const s = newGame();
    const day = DAYS[0];
    const r: DayResult = { serviceFees: 0, fines: 20, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [] };
    const done = runEvening(root, s, day, r);
    const total = () => Number(($('.ledger-total')!.textContent ?? '').replace(/[^\d−-]/g, '').replace('−', '-'));
    const before = total();
    const food = $<HTMLInputElement>('[data-opt="toit"]')!;
    food.checked = false;
    food.dispatchEvent(new Event('change'));
    expect(total()).toBe(before + 12);
    $('.btn-sleep')!.click();
    expect(s.money).toBe(before + 12);
    expect(s.family.hungry).toBe(1);
    root.querySelector<HTMLButtonElement>('.night-box button')?.click();
    await done;
  });

  it('õhtu tulemus salvestatakse magama minnes, enne ööekraani sulgemist', async () => {
    const s = newGame();
    const day = DAYS[0];
    const r: DayResult = { serviceFees: 0, fines: 20, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [] };
    const persisted: number[] = [];
    const done = runEvening(root, s, day, r, (st) => persisted.push(st.money));
    const money = s.money;
    $('.btn-sleep')!.click();
    expect(persisted).toEqual([s.money]);
    expect(s.money).not.toBe(money);
    root.querySelector<HTMLButtonElement>('.night-box button')?.click();
    await done;
    expect(persisted).toHaveLength(1);
  });
});

describe('arvutitöö', () => {
  it('pärast kella nelja: kirja avamine väsitab, „mine koju" jätab ülejäänud homseks', async () => {
    const base = DAYS[10];
    const [aime, merike] = ['d11-aime', 'd11-merike'].map((id) => base.patients.find((p) => p.id === id)!);
    const day: DayContent = { ...base, dayLength: 60, calls: [], patients: [aime, merike] };
    const s = newGame();
    s.day = day.day;
    const done = runDesk(root, s, day, () => 1);
    wait(100);
    expect($('.btn-next')!.textContent).toBe(t('inbox.next', { n: 2 }));
    expect($('.btn-home')!.classList.contains('hidden')).toBe(true);
    wait(125_000); // arvutis liigub kell aeglasemalt: 60 mängu-minutit ≈ 120 s
    expect($('.tb-clock')!.classList.contains('overtime')).toBe(true);
    expect($('.btn-home')!.classList.contains('hidden')).toBe(false);
    expect($('.btn-next')!.textContent).toBe(t('inbox.nextLate', { n: 2, b: LATE_BURNOUT }));
    const burnout = s.burnout;
    $('.btn-next')!.click();
    wait(1500);
    expect(s.burnout).toBe(burnout + LATE_BURNOUT);
    expect(dialogText()).toContain(t('inbox.lateNote', { b: LATE_BURNOUT }));
    expect($('.nameplate')!.textContent).toContain(aime.name);
    stamp(day, remoteView(aime));
    $('.btn-home')!.click();
    const r = await done;
    expect(r.answered).toBe(1);
    expect(r.late).toBe(1);
    expect(r.unanswered).toBe(1);
    expect(s.rebooked.map((x) => x.caseId)).toEqual([merike.id]);
  });
});

describe('vaimse tervise teatmik', () => {
  it('pärast otsust saab haiguse kohta lugeda; teatmik jääb õhtuks alles', async () => {
    const base = DAYS[26];
    const annika = base.patients.find((p) => p.id === 'd27-annika')!;
    const day: DayContent = { ...base, calls: [], patients: [annika] };
    const s = newGame();
    s.day = day.day;
    const done = runDesk(root, s, day, () => 1);
    wait(100);
    $('.btn-next')!.click();
    wait(1500);
    expect($('.mh-slip'), 'enne otsust ei reedeta').toBeNull();
    stamp(day, annika);
    expect(s.seenConditions).toEqual(['sunnitusjargne']);
    $('.btn-mh')!.click();
    const card = $('.mh-modal')!;
    expect(card.textContent).toContain(t('mh.sunnitusjargne.title'));
    expect(card.textContent).toContain('116 123');
    const links = [...card.querySelectorAll<HTMLAnchorElement>('.mh-links a')];
    expect(links.map((a) => a.href)).toContain('https://peaasi.ee/sunnitusjargne-depressioon/');
    for (const a of links) {
      expect(a.target).toBe('_blank');
      expect(a.rel).toContain('noopener');
    }
    card.querySelector<HTMLButtonElement>('.btn-mh-close')!.click();
    expect($('.mh-modal')).toBeNull();
    $('.btn-home')?.click();
    const r = await done;
    const eve = runEvening(root, s, day, r);
    $('.btn-journal')!.click();
    $('.mh-journal [data-c="sunnitusjargne"]')!.click();
    expect($('.mh-modal')!.textContent).toContain(t('mh.sunnitusjargne.what'));
    $('.btn-mh-close')!.click();
    $('.btn-mh-close')!.click();
    $('.btn-sleep')!.click();
    root.querySelector<HTMLButtonElement>('.night-box button')?.click();
    await eve;
  });
});

describe('terve mäng', () => {
  it('päris stseenidega veatu läbimäng annab sama tulemuse kui simulaatori kiire veatu mängija', async () => {
    const s = newGame(1); // sama seeme mis simulaatoril: samad patsiendid jäävad tulemata
    let missing = 0;
    for (let i = 0; i < DAYS.length; i++) {
      s.day = i + 1;
      const r = await playDesk(s, DAYS[i], undefined, () => missing++, rightTriage);
      await playEvening(s, DAYS[i], r);
      expect(checkEnding(s)).toBeUndefined();
    }
    expect(missing).toBeGreaterThan(0);
    const sim = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, fast'))!).state;
    const pick = (g: GameState) => ({ money: g.money, burnout: g.burnout, list: g.listSize, audit: g.auditRisk, budget: g.budget, evidence: g.evidence, allies: g.allies, stats: g.stats, flags: [...g.flags].sort(), vaccines: g.vaccines, waiting: g.vaccineWaiting });
    expect(pick(s)).toEqual(pick(sim));
  }, 30_000); // 30 päeva läbimäng: CI masinas üle vaikimisi 5 s
});

describe('salvestus', () => {
  it('salvestab, laeb ja kustutab mänguseisu', () => {
    const s = newGame();
    s.day = 3;
    s.flags.push('hilda_solvatud');
    save(s);
    expect(load()).toEqual(s);
    clearSave();
    expect(load()).toBeNull();
  });

  it('seemneta vana salvestus saab ühe seemne, mis jääb samaks ka järgmistel laadimistel', () => {
    const { seed: _, ...old } = newGame();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...old, day: 7 }));
    const first = load()!;
    expect(first.day).toBe(7);
    expect(first.seed).toBeGreaterThan(0);
    expect(load()!.seed).toBe(first.seed);
    expect(load()!.seed).toBe(first.seed);
    clearSave();
  });
});

describe('ilma ajata tulija', () => {
  it('ägeda haigestumisega tulijale aja andmine annab trahvikviitungi; vahele võetu kannab märki', async () => {
    const day = DAYS.find((d) => d.patients.some((p) => p.walkIn?.sameDay))!;
    const acute = day.patients.find((p) => p.walkIn?.sameDay)!;
    const s = newGame();
    s.day = day.day;
    const r = await playDesk(s, day, undefined, undefined, (c) => (c === acute ? 'aeg' : 'vastu'));
    expect(r.citations.map((c) => c.name)).toEqual([acute.name]);
    expect(r.citations[0].reason).toBe(acute.walkIn!.wrongReason);

    document.body.innerHTML = '<div id="stage"></div>';
    root = document.getElementById('stage')!;
    const s2 = newGame();
    s2.day = day.day;
    let badge = false;
    await playDesk(s2, day, (c) => {
      if (c === acute) badge = !!$('.nameplate .badge-walkin');
    });
    expect(badge).toBe(true);
  });
});

describe('kuulamise reeglid', () => {
  const start = () => {
    const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!).hearingState;
    void runHearing(root, s);
    return s;
  };

  it('enne kuulamist on reeglite kaart: vastamise viisid, vea hind, rünnak ja hääletuse arvud', async () => {
    const { VOTE } = await import('../../src/rules/vote');
    const { HearingSession } = await import('../../src/rules/hearing');
    const s = start();
    const ses = new HearingSession(s);
    const card = $('.hr-intro .card')!;
    expect(card.querySelectorAll('.hr-rules li').length).toBe(6);
    const counters = ses.claims.filter((c) => c.counter);
    expect(counters.length).toBeGreaterThan(0);
    expect(card.querySelector('.hr-rule-counter')!.textContent).toContain(`${counters.length} väidet`);
    const text = card.textContent!;
    // Arvud tulevad reeglitest, mitte tekstist.
    expect(card.querySelector('.hr-rule-wrong')!.textContent).toContain(`${VOTE.perWrong} häält`);
    for (const n of [VOTE.seats, VOTE.majority, VOTE.baseAgainst, VOTE.lobby]) expect(card.querySelector('.hr-rules-vote')!.textContent).toContain(String(n));
    const swings = ses.claims.filter((c) => !c.attack && !c.counter).map((c) => c.swing);
    expect(text).toContain(`${Math.min(...swings)}–${Math.max(...swings)} häält`);
    expect(card.querySelector('.hr-have')!.textContent).toBe(`Väiteid: ${ses.claims.length} · Tõendeid: ${ses.evidence.length} · Tunnistajaid: ${ses.availableWitnesses().length}`);
    // Ükski {muutuja} ei jäänud asendamata.
    expect(text).not.toMatch(/[{}]/);
    expect($('.hr-start')!.textContent).toBe('Alusta kuulamist');
  });

  it('„Reeglid" avab kaardi kuulamise ajal uuesti ega muuda kuulamise seisu', () => {
    const s = start();
    $<HTMLButtonElement>('.hr-start')!.click();
    expect($('.hr-intro')).toBeNull();
    const claim = $('.hr-speech p')!.textContent;
    $<HTMLButtonElement>('.hr-help')!.click();
    // Teine klõps ei ava teist kaarti.
    $<HTMLButtonElement>('.hr-help')!.click();
    expect(root.querySelectorAll('.hr-intro').length).toBe(1);
    expect($('.hr-intro .hr-start')!.textContent).toBe('Tagasi kuulamisele');
    expect($('.hr-intro .hr-rules')).not.toBeNull();
    $<HTMLButtonElement>('.hr-intro .hr-start')!.click();
    expect($('.hr-intro')).toBeNull();
    expect($('.hr-speech p')!.textContent).toBe(claim);
    expect(s.hearingAnswers ?? []).toEqual([]);
  });
});
