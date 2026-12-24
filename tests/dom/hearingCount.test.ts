// @vitest-environment happy-dom
// Häältelugeja kuulamise ajal: algab kuulamise-eelsest seisust, muutub pärast iga vastust ja lõpeb sama arvuga,
// mis hääletusel.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '../../src/i18n';
import { bestAnswer } from '../../src/rules/forecast';
import { HearingSession, type Answer } from '../../src/rules/hearing';
import { recordLines, tallyVote, VOTE, voteReasons } from '../../src/rules/vote';
import { gratefulPatients, patientNames, PATIENTS_NEEDED } from '../../src/content/hearing/evidence';
import { CLAIMS, unanswerable } from '../../src/content/hearing';
import { runHearing } from '../../src/scenes/hearing';
import { simulate, STRATEGIES } from '../../src/sim/simulate';
import type { GameState } from '../../src/state/gameState';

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
const state = (): GameState => simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!).hearingState;
const count = () => Number($('.hr-c-n')!.textContent);
const delta = () => $('.hr-reply .hr-delta')!.textContent!.replace(/\s+/g, ' ').trim();
const before = (s: GameState) => tallyVote({ ...s, hearingAnswers: undefined }, { outcomes: [], wrong: 0 });

function start(s: GameState) {
  void runHearing(root, s);
  $<HTMLButtonElement>('.hr-start')!.click();
  // Esimees loeb ette praksise andmed; arutelu algab nupust.
  if ($('.hr-record')) $<HTMLButtonElement>('.hr-next')!.click();
}

/** Vajutab vastuse nuppu nagu mängija. */
function give(a: Answer) {
  const sel = a.kind === 'silent' ? '.hr-silent' : a.kind === 'evidence' ? `[data-ev="${a.id}"]` : `[data-w="${a.id}"]`;
  const b = $<HTMLButtonElement>(sel);
  expect(b, sel).not.toBeNull();
  b!.click();
  vi.advanceTimersByTime(500); // vale vastuse järel on lühike lukk
}

describe('häältelugeja kuulamisel', () => {
  it('algab kuulamise-eelsest seisust: hääled mõlemal poolel, riba enamuse joonega ja palju puudu on', () => {
    const s = state();
    const v = before(s);
    start(s);
    expect(count()).toBe(v.against);
    expect($('.hr-c-lift b')!.textContent).toBe(String(VOTE.seats - v.against));
    expect($('.hr-c-need')!.style.left).toBe(`${((100 * VOTE.majority) / VOTE.seats).toFixed(2)}%`);
    expect($('.hr-c-fill')!.style.width).toBe(`${((100 * v.against) / VOTE.seats).toFixed(2)}%`);
    expect($('.hr-c-say')!.textContent).toBe(
      v.against < VOTE.majority ? t('hearing.count.short', { need: VOTE.majority, n: VOTE.majority - v.against }) : t('hearing.count.enough', { need: VOTE.majority }),
    );
    // Juba reeglite kaardi taga on loendur paigas ja kaart ütleb, et see muutub.
    expect($('.hr-rules-vote')).toBeNull();
    $<HTMLButtonElement>('.hr-help')!.click();
    expect($('.hr-rules-vote')!.textContent).toContain(t('hearing.rule.count'));
  });

  it('õige vastus lisab väite hääled ja näitab põhjust', () => {
    const s = state();
    const start0 = before(s).against;
    start(s);
    const ses = new HearingSession(s);
    const c = ses.current!;
    const a = bestAnswer(ses);
    expect(c.attack).toBeFalsy();
    expect(a.kind).not.toBe('silent');
    give(a);
    expect(count()).toBe(start0 + c.swing);
    expect(delta()).toBe(`+${c.swing} ${t('vote.claim', { label: c.label })}`);
    expect($('.hr-delta')!.classList.contains('up')).toBe(true);
  });

  it('vale vastus võtab VOTE.perWrong häält; vaikimine tavalise väite peale ei muuda midagi', () => {
    const s = state();
    const start0 = before(s).against;
    start(s);
    const ses = new HearingSession(s);
    const wrong = ses.evidence.find((e) => !ses.current!.refutedBy.includes(e.id))!;
    give({ kind: 'evidence', id: wrong.id });
    expect(count()).toBe(start0 - VOTE.perWrong);
    expect(delta()).toBe(`−${VOTE.perWrong} ${t('hearing.count.wrong')}`);
    give({ kind: 'silent' });
    expect(count()).toBe(start0 - VOTE.perWrong);
    expect(delta()).toBe(`±0 ${t('hearing.count.none')}`);
  });

  it('vale tunnistaja võtab samuti VOTE.perWrong häält, rida ütleb „Vale tunnistaja" ja hääletus loeb tõendid ja tunnistajad eraldi', () => {
    const s = state();
    const start0 = before(s).against;
    start(s);
    const ses = new HearingSession(s);
    const w = ses.availableWitnesses().find((x) => !ses.current!.witnesses.includes(x.id))!;
    expect(w).toBeDefined();
    give({ kind: 'witness', id: w.id });
    expect(count()).toBe(start0 - VOTE.perWrong);
    expect(delta()).toBe(`−${VOTE.perWrong} ${t('hearing.count.wrongWitness')}`);
    const ev = ses.evidence.find((e) => !ses.current!.refutedBy.includes(e.id))!;
    give({ kind: 'evidence', id: ev.id });
    expect(delta()).toBe(`−${VOTE.perWrong} ${t('hearing.count.wrong')}`);
    const lines = (wrong: number, wrongWitness: number) => tallyVote(s, { outcomes: [], wrong, wrongWitness }).lines.map((l) => [l.key, l.reason, l.votes]);
    expect(lines(3, 1)).toContainEqual(['wrongEvidence', t('vote.credibility', { n: 2 }), -2 * VOTE.perWrong]);
    expect(lines(3, 1)).toContainEqual(['wrongWitness', t('hearing.count.wrongWitness'), -VOTE.perWrong]);
    expect(lines(3, 2)).toContainEqual(['wrongEvidence', t('hearing.count.wrong'), -VOTE.perWrong]);
    expect(lines(3, 2)).toContainEqual(['wrongWitness', t('vote.wrongWitness', { n: 2 }), -2 * VOTE.perWrong]);
  });

  it('viimane seis on sama, mis hääletuse tulemus (ka vigade ja vastamata rünnakutega)', () => {
    const s = state();
    start(s);
    const ses = new HearingSession(s);
    let i = 0;
    let lost = 0;
    while (!ses.done) {
      const c = ses.current!;
      // Iga kolmas väide: kõigepealt vale tõend, rünnakud jäetakse vastamata.
      const wrong = ses.evidence.find((e) => !c.refutedBy.includes(e.id));
      if (i++ % 3 === 0 && wrong) {
        ses.present({ kind: 'evidence', id: wrong.id });
        give({ kind: 'evidence', id: wrong.id });
      }
      // Rünnak ja MegaKliiniku vastukäik võtavad vastamata jäädes hääli; tõrjutuna jääb seis samaks.
      const costs = !!(c.attack || c.counter);
      const a: Answer = c.attack ? { kind: 'silent' } : bestAnswer(ses);
      const was = count();
      ses.present(a);
      give(a);
      expect(count(), c.id).toBe(tallyVote(s, ses.result()).against);
      if (costs && a.kind === 'silent') {
        lost += c.swing;
        expect(delta()).toBe(`−${c.swing} ${t(c.counter ? 'vote.counterLost' : 'vote.attackLost', { label: c.label })}`);
      } else if (costs) {
        expect(count() - was).toBe(0);
        expect(delta()).toContain(t('hearing.count.counterHeld'));
      } else expect(count() - was).toBe(a.kind === 'silent' ? 0 : c.swing);
      $<HTMLButtonElement>('.hr-next')!.click();
    }
    expect(lost).toBeGreaterThan(0);
    const last = tallyVote(s, ses.result()).against;
    expect(root.querySelectorAll('.seats .seat.keep').length).toBe(last);
    expect(root.querySelectorAll('.seats .seat.lift.donor').length).toBe(VOTE.donorSeats);
    expect($('.vote-lines')).not.toBeNull();
  });

  it('pooleli kuulamine (leht laaditi uuesti) näitab sama seisu', () => {
    const s = state();
    start(s);
    const ses = new HearingSession(s);
    const wrong = ses.evidence.find((e) => !ses.current!.refutedBy.includes(e.id))!;
    give({ kind: 'evidence', id: wrong.id });
    give(bestAnswer(ses));
    $<HTMLButtonElement>('.hr-next')!.click();
    const shown = count();
    root.innerHTML = '';
    start(structuredClone(s));
    expect(count()).toBe(shown);
    expect(count()).toBe(tallyVote(s, new HearingSession(s).result()).against);
  });
});

describe('praksise andmed ja rõdul istuvad patsiendid', () => {
  it('esimees loeb enne arutelu ette praksise andmed; need on häältelugejas juba sees', () => {
    const s = state();
    void runHearing(root, s);
    $<HTMLButtonElement>('.hr-start')!.click();
    const lines = recordLines(s);
    expect(lines.length).toBeGreaterThan(0);
    const shown = [...root.querySelectorAll('.hr-record .hr-delta')].map((d) => d.textContent!.replace(/\s+/g, ' ').trim());
    expect(shown).toEqual(lines.map((l) => `${l.votes > 0 ? '+' : '−'}${Math.abs(l.votes)} ${l.reason}`));
    expect($('.hr-speech p')!.textContent).toContain(t('hearing.record.forecast', { n: VOTE.listBase }));
    expect(count()).toBe(before(s).against);
    expect($('.hr-next')!.textContent).toBe(t('hearing.record.start'));
    $<HTMLButtonElement>('.hr-next')!.click();
    expect($('.hr-record')).toBeNull();
    expect($('.hr-speech p')!.textContent).toBe(new HearingSession(s).current!.text);
  });

  it('pooleli kuulamisel andmeid uuesti ette ei loeta', () => {
    const s = state();
    s.hearingAnswers = [{ kind: 'silent' }];
    void runHearing(root, s);
    $<HTMLButtonElement>('.hr-start')!.click();
    expect($('.hr-record')).toBeNull();
  });

  it('hea lõpuga patsiendid on tunnistaja: näod kaardil ja oma lugu väite juures', () => {
    const s = state();
    expect(gratefulPatients(s).length).toBeGreaterThanOrEqual(PATIENTS_NEEDED);
    start(s);
    const card = $('[data-w="patsiendid"]')!;
    expect(card.querySelectorAll('.hr-faces i').length).toBe(Math.min(6, gratefulPatients(s).length));
    const ses = new HearingSession(s);
    // Vasta kõigele vaikides, kuni tuleb väide, millele patsiendid sobivad.
    while (!ses.current!.witnesses.includes('patsiendid')) {
      ses.present({ kind: 'silent' });
      give({ kind: 'silent' });
      $<HTMLButtonElement>('.hr-next')!.click();
    }
    const c = ses.current!;
    give({ kind: 'witness', id: 'patsiendid' });
    const line = $('.hr-line')!;
    expect(line.classList.contains('narrated')).toBe(true);
    expect(line.textContent).toContain(patientNames(s));
    expect(line.textContent).not.toContain(c.onRefuted);
  });

  it('väide, millele keegi ei saa vastata: mäng ütleb seda ja kaardid on lukus, tunnistajad jäävad alles', () => {
    const s = state();
    const none = CLAIMS.filter(unanswerable);
    s.flags = [...s.flags.filter((f) => !none.some((c) => c.ifNotFlag === f)), ...none.map((c) => c.ifFlag!)];
    start(s);
    const cards = () => [...root.querySelectorAll<HTMLButtonElement>('.hr-card')];
    const seen: string[] = [];
    const ses = new HearingSession(s);
    while (!ses.done) {
      const c = ses.current!;
      const hopeless = unanswerable(c);
      expect(!!$('.hr-nothing'), c.id).toBe(hopeless);
      expect($('.hr-silent')!.textContent, c.id).toBe(t(hopeless ? 'hearing.hearOut' : 'hearing.silent'));
      if (hopeless) {
        seen.push(c.id);
        const witnesses = root.querySelectorAll('[data-w]').length;
        expect(witnesses).toBe(ses.availableWitnesses().length);
        expect(cards().every((b) => b.disabled), c.id).toBe(true);
      } else expect(cards().some((b) => !b.disabled), c.id).toBe(true);
      ses.present({ kind: 'silent' });
      give({ kind: 'silent' });
      $<HTMLButtonElement>('.hr-next')!.click();
    }
    expect(seen).toEqual(none.map((c) => c.id));
  });

  it('liiga vähe hea lõpuga patsiente: rõdu on tühi', () => {
    const s = { ...state(), flags: [] };
    expect(new HearingSession(s).availableWitnesses().map((w) => w.id)).not.toContain('patsiendid');
  });
});

describe('telefonis', () => {
  beforeEach(() => root.classList.add('mobile'));

  it('puudutus ainult avab tõendi, „Esita tõend" esitab selle', () => {
    const s = state();
    start(s);
    const was = count();
    const ses = new HearingSession(s);
    const wrong = ses.evidence.find((e) => !ses.current!.refutedBy.includes(e.id))!;
    const present = $<HTMLButtonElement>('.hr-present')!;
    expect(present.disabled).toBe(true);
    const card = () => $<HTMLButtonElement>(`[data-ev="${wrong.id}"]`)!;
    card().click();
    expect(card().classList.contains('picked')).toBe(true);
    expect(count()).toBe(was);
    expect(present.disabled).toBe(false);
    // Teine puudutus sulgeb rea.
    card().click();
    expect(present.disabled).toBe(true);
    card().click();
    present.click();
    expect(count()).toBe(was - VOTE.perWrong);
    expect(card().disabled).toBe(true);
    expect(present.disabled).toBe(true);
  });

  it('tunnistajad on oma lehel; pärast vastust on „Järgmine" hetkeks lukus', () => {
    const s = state();
    start(s);
    const [ev, wit] = [...root.querySelectorAll<HTMLButtonElement>('.hr-tab')];
    expect(ev.getAttribute('aria-selected')).toBe('true');
    $<HTMLButtonElement>('.hr-ev .hr-card')!.click();
    wit.click();
    // Lehe vahetus võtab valiku maha: tõendit ei saa kogemata tunnistaja asemel esitada.
    expect($<HTMLButtonElement>('.hr-present')!.disabled).toBe(true);
    expect($('.hr-present')!.textContent).toBe(t('hearing.callWitness'));
    expect(wit.textContent).toContain(`(${new HearingSession(s).availableWitnesses().length})`);
    $<HTMLButtonElement>('.hr-silent')!.click();
    const next = $<HTMLButtonElement>('.hr-next')!;
    expect(next.disabled).toBe(true);
    vi.advanceTimersByTime(500);
    expect(next.disabled).toBe(false);
  });
});

describe('hääletuse kokkuvõte', () => {
  const line = (key: string, votes: number) => ({ key, reason: key, votes });
  const lines = [line('base', 30), line('lobby', -13), line('a', 5), line('b', -2), line('c', -5), line('d', 3), line('e', 6), line('f', -1)];
  const tally = (kept: boolean) => ({ against: 0, for: 0, kept, lines });

  it('näitab kolme suurimat mõjutajat tulemuse suunas, ilma lähteseisu ja lobitööta', () => {
    expect(voteReasons(tally(true)).map((l) => l.key)).toEqual(['e', 'a', 'd']);
    expect(voteReasons(tally(false)).map((l) => l.key)).toEqual(['c', 'b', 'f']);
    expect(voteReasons({ ...tally(false), lines: lines.slice(0, 5) }).map((l) => l.key)).toEqual(['c', 'b', 'a']);
  });

  it('nupp avab kogu arvestuse, mille summa on hääletuse tulemus', () => {
    const s = state();
    start(s);
    const ses = new HearingSession(s);
    while (!ses.done) {
      ses.present({ kind: 'silent' });
      give({ kind: 'silent' });
      $<HTMLButtonElement>('.hr-next')!.click();
    }
    const v = tallyVote(s, ses.result());
    expect(root.querySelectorAll('.vl').length).toBe(3);
    $<HTMLButtonElement>('.vote-all')!.click();
    const votes = [...root.querySelectorAll('.vl b')].map((b) => Number(b.textContent!.replace('−', '-')));
    expect(votes.length).toBe(v.lines.length);
    expect(votes.reduce((a, b) => a + b, 0)).toBe(v.against);
    $<HTMLButtonElement>('.vote-all')!.click();
    expect(root.querySelectorAll('.vl').length).toBe(3);
  });
});
