// Ühised abilised stseenitestidele: mängivad päevi läbi päris laua- ja õhtustseeniga (nupud, vahendid, tunnistused, telefon), ilma brauserita.
// Testid on jagatud mitmeks failiks, et Vitest jooksutaks neid paralleelselt.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DAYS } from '../../src/content/days';
import type { DayContent, PatientCase } from '../../src/content/types';
import { refusalChoices, refusalReasons } from '../../src/content/refusals';
import { NO_INTERPRETER } from '../../src/content/helpers';
import { allCases, alternateDays, todaysCases } from '../../src/rules/alternates';
import { sameDayPool } from '../../src/rules/sameDay';
import { extraMessages } from '../../src/content/messages';
import { returningCaller, todaysMessages } from '../../src/rules/echo';
import { nurseTriage } from '../../src/rules/nurse';
import { isNurseCase } from '../../src/content/nurse';
import { FILLER_PREFIX } from '../../src/content/sameDay';
import { isUnclear, type DayResult, type WalkInChoice } from '../../src/rules/session';
import { runDesk } from '../../src/scenes/desk';
import { runEvening } from '../../src/scenes/evening';
import { bestPersuasion, prudentCall } from '../../src/sim/simulate';
import { vaccineCase } from '../../src/rules/vaccine';
import { remoteView } from '../../src/rules/inbox';
import { newGame, type GameState } from '../../src/state/gameState';
import { t } from '../../src/i18n';

export let root: HTMLElement;

/** Tühi lava uue stseeni jaoks. */
export function resetStage() {
  document.body.innerHTML = '<div id="stage"></div>';
  root = document.getElementById('stage')!;
}

/** Võltskell ja puhas lava iga testi ette. */
export function useStage() {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
    resetStage();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
}

export const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector(sel) as T | null;
export const wait = (ms: number) => vi.advanceTimersByTime(ms);
export const dialogText = () => $('.dialog')!.textContent ?? '';
export const fact = (key: string) => root.querySelector<HTMLElement>(`.fact[data-fact="${CSS.escape(key)}"]`);

/** Vastab helisevale telefonile nagu simulaatori veatu mängija (`prudentCall`). */
export function answerPhone(day: DayContent): boolean {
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

/** Päeva vabale ajale tulijad (src/rules/sameDay.ts), nagu laud nad päeva alguses valib. Kutsu enne `runDesk`-i. */
export function sameDayOf(day: DayContent, s: GameState): PatientCase[] {
  const today = nurseTriage(day, s, todaysCases(day, s.seed)).here.filter((p) => (!p.ifFlag || s.flags.includes(p.ifFlag)) && (!p.ifNotFlag || !s.flags.includes(p.ifNotFlag)));
  const messages = [...todaysMessages(day, s), ...extraMessages(day, s.seed)];
  const known = returningCaller(day, s, today);
  return [...messages, ...(known ? [known] : []), ...sameDayPool(day, { seed: s.seed, flags: [...s.flags], difficulty: s.difficulty, history: [...s.history] }, [...today, ...todaysMessages(day, s), ...(known ? [known] : [])])];
}

/** Eilsed kirjasaatjad, kes kutsuti vastuvõtule: algsed juhtumid. */
const rebookedMessages = (s: GameState) => DAYS.flatMap((d) => [...todaysMessages(d, s), ...extraMessages(d, s.seed)]);

/** Leiab, kes praegu laua taga istub (nimesildi järgi). `extra`: päeva vabale ajale tulijad. */
export function seated(day: DayContent, seen: Set<PatientCase>, s: GameState, extra: PatientCase[] = []): PatientCase {
  const plate = $('.nameplate')!.textContent ?? '';
  // Eile uue aja saanud patsient tuleb teiselt päevalt.
  const c =
    allCases(day).find((p) => !seen.has(p) && plate.includes(p.name) && (!p.ifFlag || s.flags.includes(p.ifFlag)) && (!p.ifNotFlag || !s.flags.includes(p.ifNotFlag))) ??
    extra.find((p) => !seen.has(p) && plate.includes(p.name)) ??
    [...DAYS.flatMap((d) => allCases(d)), ...rebookedMessages(s)].find((p) => !seen.has(p) && plate.includes(p.name) && plate.includes(t('reschedule.badge')));
  expect(c, `nimesilt „${plate}" ei vasta ühelegi patsiendile`).toBeTruthy();
  return c!;
}

export function useTools(day: DayContent, c: PatientCase) {
  for (const tool of day.tools) {
    if (!c.exam?.[tool]) continue;
    const btn = $(`.tool[data-tool="${tool}"]`)!;
    btn.click();
    expect(dialogText(), `${c.id}: ${tool} tulemus`).toContain(c.exam[tool]!.result);
  }
}

export function translate(c: PatientCase) {
  const btn = $('.btn-translate');
  expect(!!btn, `${c.id}: tõlkenupp`).toBe(!!c.language);
  if (!btn) return;
  expect($('.dialog')!.lastElementChild, `${c.id}: tõlkenupp on vestluse lõpus`).toBe(btn);
  expect($('.dialog')!.classList.contains('translated')).toBe(false);
  btn.click();
  expect($('.btn-translate')).toBeNull();
  if (NO_INTERPRETER.includes(c.language!)) {
    // Tõlki ei ole: tähendust ei näidata kuskil.
    expect(dialogText()).toContain(t('desk.translated.puudub'));
    for (const l of c.lines) expect(dialogText()).not.toContain(l.translation!);
    return;
  }
  expect($('.dialog')!.classList.contains('translated')).toBe(true);
  for (const l of c.lines) if (l.translation) expect(dialogText()).toContain(l.translation);
}

/** Vastuolud, mille mõlemad faktid on enne otsust ekraanil (uuringu tulemus ainult siis, kui vahendit kasutati). */
export const visibleDiscrepancies = (c: PatientCase) => (c.discrepancies ?? []).filter((d) => d.facts.every((k) => fact(k)));

export function askBestFollowUp(c: PatientCase) {
  const i = c.followUps?.findIndex((f) => f.value === 'abi') ?? -1;
  const buttons = root.querySelectorAll<HTMLButtonElement>('.followups .fu');
  expect(buttons.length, `${c.id}: lisaküsimuste nupud`).toBe(c.followUps?.length ?? 0);
  if (i < 0) return;
  buttons[i].click();
  expect(dialogText()).toContain(c.followUps![i].answer);
  // Ebamäärase juhtumi puhul saab küsida edasi, muidu ühe küsimuse.
  expect($('.followups')!.classList.contains('hidden'), 'pärast küsimust peidetakse ülejäänud').toBe(!isUnclear(c));
}

/** Templi järel küsib laud diagnoosi ainult haige inimese otsusel (mitte keeldumisel, e-konsultatsioonil ega paberil). */
export function pickDx(day: DayContent, c: PatientCase, choice: string) {
  if (choice === 'keeldu') {
    // Põhjust küsitakse iga keeldumise järel, välja arvatud vaktsiini ootenimekiri.
    const reasons = [...root.querySelectorAll<HTMLButtonElement>('.dx-refusal .dx-pick')];
    if (c.vaccine && !reasons.length) return;
    expect(reasons.map((b) => b.dataset.dx), `${c.id}: keeldumise põhjused`).toEqual(refusalChoices(day.day));
    const right = refusalReasons(c)[0] ?? 'terve';
    reasons.find((b) => b.dataset.dx === right)!.click();
    return;
  }
  const picker = $('.dx-modal');
  const needed = !!(day.diagnosis && c.diagnosis && choice !== 'keeldu' && choice !== 'ekonsult');
  expect(!!picker, `${c.id}: diagnoosi valik pärast templit ${choice}`).toBe(needed);
  expect($('.dx-pick[data-dx="terve"]'), 'tervet ei saa kinnitava otsuse juurde valida').toBeNull();
  if (picker) $<HTMLButtonElement>(`.dx-pick[data-dx="${c.diagnosis}"]`)!.click();
}

export function stamp(day: DayContent, c: PatientCase, choice = c.correct[0]) {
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
export function persuadeBest(c: PatientCase) {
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
export function triageWalkIn(day: DayContent, choose: (c: PatientCase) => WalkInChoice): boolean {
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
export function openArrivedMessage(): boolean {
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

export async function playDesk(
  s: GameState,
  day: DayContent,
  onPatient?: (c: PatientCase) => void,
  onNoShow?: () => void,
  triage: (c: PatientCase) => WalkInChoice = () => 'vastu',
): Promise<DayResult> {
  const extra = sameDayOf(day, s);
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
    const c = seated(day, seen, s, extra);
    seen.add(c);
    // Et patsient on varem käinud, peab mängija ise mäletama.
    expect($('.nameplate .badge-return'), `${c.id}: sildita`).toBeNull();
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

export async function playEvening(s: GameState, day: DayContent, r: DayResult) {
  const done = runEvening(root, s, day, r);
  // Nagu simulaator: lubatud õhtused asjad tehakse ära.
  root.querySelectorAll('.ra-promise').forEach((tag) => tag.closest<HTMLButtonElement>('.ra:not(:disabled)')?.click());
  $('.btn-sleep')!.click();
  root.querySelector<HTMLButtonElement>('.night-box button')?.click();
  await done;
}

/** Iga antud päev veatult läbi päris lauaga: iga patsient, vahend, tunnistus ja lisaküsimus. */
export function describeDays(days: DayContent[]) {
  describe('lauastseen', () => {
    // Iga päev mängitakse läbi ilma lippudeta ja iga lipuga, millest mõni tänane visiit sõltub,
    // nii et iga patsient (ka tingimuslik variant) käib vähemalt korra laua taga.
    it.each(days.map((d) => [d.day, d] as const))('päev %i: iga patsient, vahend, tunnistus ja lisaküsimus töötab', async (_n, day) => {
      // Lihtsad külmetused jõuavad arstini ainult siis, kui õde Maiet pole (src/rules/nurse.ts).
      const away = day.patients.some(isNurseCase) ? ['maie_lahkus'] : [];
      const flagSets = [[], ...away, ...new Set(day.patients.flatMap((p) => (p.ifFlag ? [p.ifFlag] : [])))].map((f) => (Array.isArray(f) ? f : [f]));
      const visited = new Set<string>();
      for (const flags of flagSets) {
        resetStage();
        const s = newGame();
        s.day = day.day;
        s.flags.push(...flags);
        const r = await playDesk(s, day, (c) => visited.add(c.id));
        expect(r.citations, `lipud [${flags}]: veatu mängu korral pole trahve`).toEqual([]);
        expect(r.unseen).toBe(0);
      }
      // Varupatsiendid: päev veel kord, iga varupatsient oma algse juhtumi asemel.
      for (const other of alternateDays(day)) {
        resetStage();
        const s = newGame();
        s.day = day.day;
        s.flags.push(...away);
        const r = await playDesk(s, other, (c) => visited.add(c.id));
        expect(r.citations, 'varupatsientidega veatu mängu korral pole trahve').toEqual([]);
        expect(r.unseen).toBe(0);
      }
      // Vabale ajale tulijad (kiire mängija jõuab graafikust ette) on peale päeva enda patsientide.
      expect([...visited].filter((id) => !id.startsWith(FILLER_PREFIX)).sort()).toEqual(allCases(day).map((p) => p.id).sort());
      // Päev mängitakse läbi mitu korda (iga lipuga); GitHubi masinas võtab päev 5 üle 5 s.
    }, 30_000);
  });
}
