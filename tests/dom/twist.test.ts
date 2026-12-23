// @vitest-environment happy-dom
// Erilised päevad laual ja hommikuses teates.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DAYS } from '../../src/content/days';
import type { DayContent } from '../../src/content/types';
import { runDesk } from '../../src/scenes/desk';
import { runMorning } from '../../src/scenes/morning';
import { CLOCK_SPEED, COST } from '../../src/rules/session';
import { TWIST } from '../../src/rules/twist';
import { newGame } from '../../src/state/gameState';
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
const dayOf = (tw: string) => DAYS.find((d) => d.twist === tw)!;
const quiet = (d: DayContent): DayContent => ({ ...d, calls: [], patients: d.patients.filter((p) => !p.walkIn && !p.remote) });

describe('erilised päevad', () => {
  it.each(['elekter', 'ode_haige', 'kontroll', 'resident', 'resident_tagasi'])('hommikune teade selgitab päeva (%s)', (tw) => {
    const d = dayOf(tw);
    void runMorning(root, d, {});
    const box = $('.memo-twist')!;
    expect(box.textContent).toContain(t(`twist.${tw}.title` as 'twist.elekter.title'));
    expect(box.classList.contains(`tw-${tw}`)).toBe(true);
  });

  it('erilise päeva märgi puudutus ütleb, mis päev see on (telefonis on märgil ainult ikoon)', () => {
    const d = quiet(dayOf('ode_haige'));
    runDesk(root, { ...newGame(), day: d.day }, d, () => 1);
    $('.tb-twist')!.click();
    expect($('.dialog')!.textContent).toContain(t('twist.ode_haige.badge'));
  });

  it('tavapäeval erilise päeva kasti ega märki pole', () => {
    const d = DAYS.find((x) => x.day === 13)!;
    void runMorning(root, d, {});
    expect($('.memo-twist')).toBeNull();
    root.innerHTML = '';
    runDesk(root, newGame(), d, () => 1);
    expect($('.tb-twist')).toBeNull();
  });

  it('elektrikatkestus: digilugu on maas, paberkaardi saab tuua, kell 12 tuleb elekter tagasi', () => {
    const d = quiet(dayOf('elekter'));
    const s = newGame();
    s.day = d.day;
    runDesk(root, s, d, () => 1);
    expect($('.desk-scene')!.classList.contains('power-out')).toBe(true);
    expect($('.tb-twist')!.textContent).toContain('⚡');
    $('.btn-next')!.click();
    wait(1900);
    expect($('.dl-power')).toBeTruthy();
    expect($('.dl-row')).toBeNull();
    $('.dl-paper')!.click();
    expect($('.dl-q')!.textContent).toContain(t('desk.dlPaper', { name: '' }).trim());
    expect($('.dl-paper')).toBeNull();
    expect($('.dl-ins')!.textContent).toBe(t('desk.dlPaperIns'));
    // Kell jookseb keskpäevani (laual istuja ootab otsust).
    wait(((TWIST.powerBackAt + 5) / CLOCK_SPEED) * 1000);
    expect($('.desk-scene')!.classList.contains('power-out')).toBe(false);
    expect($('.desk-scene')!.classList.contains('power-flicker')).toBe(false);
    expect($('.tb-twist')).toBeNull();
    expect($('.dialog')!.textContent).toContain(t('twist.elekter.back'));
    expect($('.dl-q')!.textContent).not.toContain(t('desk.dlPaper', { name: '' }).trim());
  });

  it('Maie haige: õde on asendusõde ja uue aja andmine võtab kaks korda kauem', () => {
    const d = dayOf('ode_haige');
    const s = newGame();
    s.day = d.day;
    runDesk(root, s, d, () => 1);
    expect($('.tb-twist')!.textContent).toContain('🤒');
    $<HTMLButtonElement>('.btn-waiting')!.click();
    expect(root.textContent).toContain(t('reschedule.intro', { min: COST.triage * TWIST.sickRescheduleFactor }));
  });

  it('kontrollija: viga toob kohe trahvi ja kontrollija märkuse', () => {
    const d = quiet(dayOf('kontroll'));
    const s = newGame();
    s.day = d.day;
    runDesk(root, s, d, () => 1);
    expect($('.tb-twist')!.textContent).toContain('🕵️');
    expect($('.window .inspector')).toBeTruthy();
    expect($('.inspector')!.classList.contains('writing')).toBe(false);
    $('.btn-next')!.click();
    wait(1900);
    const name = $('.nameplate')!.textContent!;
    const c = d.patients.find((p) => name.includes(p.name))!;
    const wrong = c.correct.includes('kinnita') ? 'keeldu' : 'kinnita';
    $<HTMLButtonElement>(`.stamp-${wrong}`)!.click();
    root.querySelector<HTMLButtonElement>('.dx-pick')?.click();
    wait(1700);
    expect($('.citation')?.textContent).toContain(`${TWIST.inspectorFine}`);
    expect($('.dialog')!.textContent).toContain(t('twist.kontroll.noted'));
    expect($('.inspector')!.classList.contains('writing')).toBe(true);
  });

  it('kontrollija istub toas ainult kontrollipäeval', () => {
    for (const d of DAYS.filter((x) => x.twist !== 'kontroll')) {
      root.innerHTML = '';
      const s = newGame();
      s.day = d.day;
      runDesk(root, s, d, () => 1);
      expect($('.inspector:not(.trainee)'), `päev ${d.day}`).toBeNull();
    }
  });

  it('resident Ats istub toas ainult oma päeval ja ütleb oma ettepaneku', () => {
    for (const d of [dayOf('resident'), dayOf('kontroll')]) {
      root.innerHTML = '';
      runDesk(root, { ...newGame(), day: d.day }, quiet(d), () => 1);
      expect(!!$('.trainee'), `päev ${d.day}`).toBe(d.twist === 'resident');
    }
    root.innerHTML = '';
    const d = dayOf('resident');
    runDesk(root, { ...newGame(), day: d.day }, { ...quiet(d), patients: d.patients.filter((p) => p.id === 'd11-sulo') }, () => 1);
    $('.btn-next')!.click();
    wait(5000);
    expect($('.line-resident')!.textContent).toContain(t('resident.d11-sulo'));
    $('.stamp-saatekiri')!.click();
    wait(3000);
    expect($('.dialog')!.textContent).toContain(t('twist.resident.overruled'));
  });

  it('elekter tagasi: tuled vilguvad, sein jääb hämaraks viimase süttimiseni', () => {
    const d = quiet(dayOf('elekter'));
    const s = newGame();
    s.day = d.day;
    runDesk(root, s, d, () => 1);
    // Kell jõuab keskpäeva: elektri tagasituleku sündmus.
    const step = 50;
    let t0 = 0;
    while (!$('.desk-scene')!.classList.contains('power-flicker') && t0 < ((TWIST.powerBackAt + 30) / CLOCK_SPEED) * 1000) {
      wait(step);
      t0 += step;
    }
    expect($('.desk-scene')!.classList.contains('power-flicker')).toBe(true);
    expect($('.desk-scene')!.classList.contains('power-out')).toBe(true);
    wait(500);
    expect($('.desk-scene')!.classList.contains('power-out')).toBe(false);
    wait(1000);
    expect($('.desk-scene')!.classList.contains('power-flicker')).toBe(false);
  });
});
