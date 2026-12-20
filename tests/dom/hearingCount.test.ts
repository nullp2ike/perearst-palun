// @vitest-environment happy-dom
// Häältelugeja kuulamise ajal: algab kuulamise-eelsest seisust, muutub pärast iga vastust ja lõpeb sama arvuga,
// mis hääletusel.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '../../src/i18n';
import { bestAnswer } from '../../src/rules/forecast';
import { HearingSession, type Answer } from '../../src/rules/hearing';
import { tallyVote, VOTE } from '../../src/rules/vote';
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
    expect(root.querySelectorAll('.seat.keep').length).toBe(last);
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
