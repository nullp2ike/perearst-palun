import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { ENDINGS } from '../src/content/endings';
import { FATES, resolveFates } from '../src/content/fates';
import { t } from '../src/i18n';
import { applyFamily, applyRest, checkEnding, dailyExpenses, REST_PER_DAY_OFF } from '../src/rules/economy';
import { availableActions, settleEvening, takeEveningNotes } from '../src/rules/evening';
import { BOND, bondLevel, COLD, homeFaces, HOME_FLAGS, isCold, KAI_CALLS, kaiBuysFood, nudgeBond, settleHome } from '../src/rules/family';
import { promisePending } from '../src/rules/promises';
import { DaySession, OUT_CALL, type DayResult } from '../src/rules/session';
import { BOND_START, newGame, type GameState } from '../src/state/gameState';

const game = (patch: Partial<GameState> = {}): GameState => Object.assign(newGame(1), patch);
const result = (patch: Partial<DayResult> = {}): DayResult => ({ serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480, ...patch });
const pay = { kute: true, toit: true, rohud: true };
const [weak, ok, close] = [BOND.levels[0] + 5, BOND.levels[1] + 5, BOND.levels[2] + 5];
const evening = { late: 0, free: 4, together: false, last: false };
/** Täna helistavad: ainult päeva enda kõned (kutsuja nimega). */
const callers = (day: number, bond: number) => (new DaySession(game({ day, bond }), DAYS[day - 1]) as unknown as { calls: { caller: string }[] }).calls.map((c) => c.caller).filter((c) => /^(Kai|Mia)/.test(c));

describe('side perega', () => {
  it('argipäev hoiab sidet, aga lähedaseks teevad ainult päris hetked', () => {
    const s = game();
    for (let i = 0; i < 40; i++) settleHome(s, evening);
    expect(s.bond).toBe(BOND.ease);
    expect(bondLevel(s)).toBe(2);
    nudgeBond(s, 5);
    expect(s.bond).toBe(BOND.ease);
  });

  it('ületunnid ja täis õhtud kulutavad sidet, õhtu koos perega mitte', () => {
    const after = (e: Partial<typeof evening>) => { const s = game(); settleHome(s, { ...evening, ...e }); return s.bond - BOND_START; };
    expect(after({})).toBe(BOND.home);
    expect(after({ free: 1 })).toBe(0);
    expect(after({ free: 0 })).toBe(BOND.busy);
    expect(after({ late: 2, free: 2 })).toBe(2 * BOND.late + BOND.home);
    expect(after({ free: 0, together: true })).toBe(0);
  });

  it('kõned koju tõstavad sidet; kauge Kai vastab lühidalt ja rahu sellest ei tule', () => {
    const phone = (bond: number) => {
      const s = game({ day: 5, bond, burnout: 30 });
      const reply = new DaySession(s, { ...DAYS[4], calls: [] }).callOut('kai')!;
      return { reply, bond: s.bond - bond, burnout: s.burnout - 30 };
    };
    expect(phone(ok)).toMatchObject({ bond: BOND.call, burnout: OUT_CALL.homeRelief });
    const cool = phone(weak);
    expect(cool).toMatchObject({ bond: BOND.call, burnout: 0 });
    expect([0, 1, 2].map((i) => t(`outcall.kaiCool.${i}` as 'outcall.kaiCool.0'))).toContain(cool.reply);
    expect(phone(ok).reply).not.toBe(cool.reply);
  });

  it('nõrga sideme korral Kai ei helista; õhtul on näha, millest ilma jäid; Mia helistab ikka', () => {
    expect(callers(18, KAI_CALLS)).toEqual(['Kai (kodu)']);
    expect(callers(18, KAI_CALLS - 1)).toEqual([]);
    const s = game({ day: 18, bond: KAI_CALLS - 1 });
    expect(new DaySession(s, DAYS[17]).finish().log.map((l) => l.text)).toContain(t('d18.calls.1.silent'));
    expect(new DaySession(game({ day: 18, bond: ok }), DAYS[17]).finish().log.map((l) => l.text)).not.toContain(t('d18.calls.1.silent'));
    expect(callers(22, 0)).toEqual(['Mia (Kai telefonist)']);
    expect([callers(30, ok), callers(30, weak)]).toEqual([['Kai'], ['Mia (Kai telefonist)']]);
    // Esimesed kolm kõnet tulevad alati: nende ajal pole veel midagi katki.
    for (const d of [1, 3, 8]) expect(callers(d, 0), `päev ${d}`).toContain('Kai (kodu)');
  });

  it('lähedane Kai võtab õhtul väsimust maha ja ostab toidu, kui raha on otsas', () => {
    const rich = game({ bond: close, money: 500 });
    const poor = game({ bond: close, money: BOND.tight - 1 });
    expect([kaiBuysFood(rich), kaiBuysFood(poor), kaiBuysFood(game({ bond: ok, money: 0 }))]).toEqual([false, true, false]);
    expect(dailyExpenses(poor).find((l) => l.id === 'toit')).toMatchObject({ amount: 0, label: t('ledger.foodKai') });
    // Kes tasuta toidu juures „toit" maha võtab, ei jäta peret nälga.
    settleEvening(poor, DAYS[3], result(), { ...pay, toit: false }, new Set());
    expect(poor.family.hungry).toBe(0);
    const tired = (bond: number) => { const s = game({ bond, burnout: 50 }); settleHome(s, evening); return s.burnout; };
    expect(tired(close) - tired(ok)).toBe(BOND.calm);
  });

  it('nädalavahetus puhkab lähedase perega rohkem ja kaugega vähem; pühad ja töine laupäev on kõigile samad', () => {
    const rest = (bond: number, next: string, flags: string[] = []) => { const s = game({ bond, burnout: 90, flags }); const note = applyRest(s, '2027-01-08', next); return { n: 90 - s.burnout, note }; };
    expect(rest(ok, '2027-01-11')).toEqual({ n: 2 * REST_PER_DAY_OFF, note: t('family.rest', { n: 2 }) });
    expect(rest(close, '2027-01-11')).toEqual({ n: 2 * (REST_PER_DAY_OFF + BOND.rest.close), note: t('family.restClose', { n: 2 }) });
    expect(rest(weak, '2027-01-11')).toEqual({ n: 2 * (REST_PER_DAY_OFF + BOND.rest.distant), note: t('family.restDistant', { n: 2 }) });
    expect(rest(weak, '2027-01-12').n).toBe(3 * REST_PER_DAY_OFF);
    // Haige Mia ei seisa ukse taga valves.
    expect(applyRest(game({ bond: close, family: { hungry: 0, cold: 0, childSick: true } }), '2027-01-08', '2027-01-11')).toBe(t('family.rest', { n: 2 }));
    expect(rest(close, '2027-01-11', ['laupaev_tool']).note).toBe(t('family.restWorked', { n: 2 }));
  });

  it('Kai hoiatab ette, ootab ja läheb alles siis, kui midagi ei parane', () => {
    const start = () => { const s = game({ bond: BOND.levels[0] - 1, day: 10 }); expect(settleHome(s, { ...evening, free: 1 })).toEqual([t('family.warn')]); return s; };
    const nights = (s: GameState, n: number, e: Partial<typeof evening>) => Array.from({ length: n }, () => { s.day++; return settleHome(s, { ...evening, ...e }); }).flat();
    const gone = start();
    expect(nights(gone, BOND.patience - 1, { free: 1 })).toEqual([]);
    expect(checkEnding(gone)).toBeUndefined();
    nights(gone, 1, { free: 1 });
    expect(checkEnding(gone)).toBe('pere_lahkus');
    // Tavalised õhtud kodus on piisavad: kohver läheb tagasi.
    const saved = start();
    expect(nights(saved, BOND.patience, {})).toEqual([t('family.warnOver')]);
    expect(checkEnding(saved)).toBeUndefined();
    expect(saved.family.warned).toBeUndefined();
    // Paraneb, aga vähe: Kai annab aega juurde.
    const slow = Object.assign(start(), { bond: 2 });
    slow.family.warned!.bond = 2;
    expect(nights(slow, BOND.patience, {})).toEqual([t('family.warnWaits')]);
    expect(checkEnding(slow)).toBeUndefined();
  });

  it('muutusest räägitakse üks kord: piiri peal kõikuv side ei tee igal ööl uut teadet', () => {
    const s = game({ bond: close });
    expect(settleHome(s, evening)).toEqual([t('family.close')]);
    for (const bond of [69, 70, 68, 71]) { s.bond = bond; expect(settleHome(s, { ...evening, free: 1 }), String(bond)).toEqual([]); }
    s.bond = 60;
    expect(settleHome(s, { ...evening, free: 1 })).toEqual([t('family.lessClose')]);
    s.bond = weak;
    expect(settleHome(s, { ...evening, free: 1 })).toEqual([t('family.distant')]);
    s.bond = 45;
    expect(settleHome(s, { ...evening, free: 1 })).toEqual([t('family.better')]);
  });
});

describe('külm maja', () => {
  const nights = (pattern: string) => {
    const s = game();
    for (const c of pattern) applyFamily(s, { ...pay, kute: c === 'k' });
    return s;
  };
  it('üle ühe õhtu kütmata jätmine teeb Mia haigeks, üks külm õhtu mitte', () => {
    expect(nights('-k').family).toMatchObject({ cold: COLD.evening - COLD.warm, childSick: false });
    expect(nights('-kk').family.cold).toBe(0);
    expect(nights('-k-').family.childSick).toBe(true);
    expect(nights('--').family.childSick).toBe(true);
    expect(nights('-kk-').family.childSick).toBe(false);
    expect(isCold(nights('-').family)).toBe(true);
  });
  it('iga külm õhtu maksab kohe: väsimus ja side perega', () => {
    const [warm, cold] = [nights('k'), nights('-')];
    expect(cold.burnout - warm.burnout).toBe(COLD.burnout);
    expect(cold.bond - warm.bond).toBe(BOND.cold);
  });
});

describe('kodu kaart', () => {
  const faces = (s: GameState, bond = 0, late = 0, choice = pay) => { const f = homeFaces(s, choice, { bond, late }); return [f.kai.text, f.mia.text]; };
  it('räägib sellest, mis täna juhtus', () => {
    expect(faces(game())).toEqual(['evening.ok', 'evening.ok']);
    expect(faces(game({ day: 8, flags: ['mia_pidu_puudus'] }), -8)).toEqual(['evening.kai.let', 'evening.mia.missed']);
    expect(faces(game({ day: 8, flags: ['mia_pidu_kaisid'] }), 8)).toEqual(['evening.kai.thanks', 'evening.mia.proud']);
    // Järgmisel õhtul on eilne möödas.
    expect(faces(game({ day: 9, flags: ['mia_pidu_puudus'] }))).toEqual(['evening.ok', 'evening.ok']);
    expect(faces(game(), 0, 3)[0]).toBe('evening.kai.late');
    expect(faces(game({ day: 22, flags: ['lubadus:hambahaldjas'] }))[1]).toBe('evening.mia.waits');
    expect(faces(game({ day: 23, flags: ['lubadus:hambahaldjas', 'lubadus:hambahaldjas:peetud'] }))[1]).toBe('evening.ok');
  });
  it('näitab sidet ja muresid; linnukese mahavõtmine on kohe näha', () => {
    expect(faces(game({ bond: weak }))).toEqual(['evening.kai.distant', 'evening.mia.distant']);
    expect(faces(game({ bond: close }))).toEqual(['evening.kai.close', 'evening.mia.close']);
    expect(faces(game(), 0, 0, { ...pay, kute: false })).toEqual(['evening.cold', 'evening.cold']);
    expect(faces(game(), 0, 0, { ...pay, toit: false })).toEqual(['evening.hungry', 'evening.hungry']);
    expect(faces(game({ family: { hungry: 0, cold: 0, childSick: true } }))).toEqual(['evening.kai.worried', 'evening.sick']);
    expect(faces(game({ family: { hungry: 0, cold: 1, childSick: false } }))).toEqual(['evening.ok', 'evening.mia.chilly']);
    expect(faces(game({ bond: 5, family: { hungry: 0, cold: 0, childSick: false, warned: { day: 1, bond: 5 } } }))[0]).toBe('evening.kai.suitcase');
  });
});

describe('talvepidu ja tõendite kaust (päev 25)', () => {
  const day = DAYS[24];
  const night = (s: GameState, ids: string[], leftAt = 480) => settleEvening(s, day, result({ leftAt }), pay, new Set(ids));
  it('mõlemaks õhtust ei jätku', () => {
    const s = game({ day: 25 });
    const hours = (id: string) => availableActions(day, s).find((a) => a.id === id)!.hours;
    expect(hours('d25-lumi') + hours('d25-kaust')).toBeGreaterThan(4);
    night(s, ['d25-kaust', 'd25-lumi']);
    expect(s.flags).toContain('kaust_korras');
    expect(s.flags).not.toContain('mia_lumi_kaisid');
  });
  it('lubadus, kutse ilma lubaduseta ja minemata jätmine: igal on oma öine rida, aga ainult üks', () => {
    const story = [t('promise.mia_lumi.peetud'), t('promise.mia_lumi.murtud'), t('d25.resistance.lumi.missed')];
    const lines = (flags: string[], ids: string[]) => { const s = game({ day: 25, flags }); const n = night(s, ids); return { told: n.flatMap((l) => story.filter((x) => l.includes(x))), bond: s.bond - BOND_START, pending: promisePending(s, 'mia_lumi') }; };
    const kept = lines(['lubadus:mia_lumi'], ['d25-lumi']);
    const broken = lines(['lubadus:mia_lumi'], []);
    const came = lines([], ['d25-lumi']);
    const missed = lines([], []);
    expect([kept, broken, came, missed].map((x) => x.told)).toEqual([[story[0]], [story[1]], [story[0]], [story[2]]]);
    expect([kept, broken].some((x) => x.pending)).toBe(false);
    expect(kept.bond).toBeGreaterThan(came.bond);
    expect(came.bond).toBeGreaterThan(0);
    expect(broken.bond).toBeLessThan(missed.bond);
    expect(missed.bond).toBeLessThan(0);
  });
  it('kes tuli peole, selle kausta paneb lähedane Kai ise kokku', () => {
    const at = (bond: number, ids: string[]) => { const s = game({ day: 25, bond }); const notes = night(s, ids); return s.flags.includes('kaust_korras') && notes.includes(t('family.folder')); };
    expect(at(close, ['d25-lumi'])).toBe(true);
    expect(at(BOND_START - 5, ['d25-lumi'])).toBe(false);
    expect(at(close + 15, [])).toBe(false);
  });
  it('hilja lahkudes peole ei jõua', () => {
    const s = game({ day: 25, flags: ['lubadus:mia_lumi'] });
    expect(night(s, ['d25-lumi'], 480 + 90).some((l) => l.includes(t('promise.mia_lumi.murtud')))).toBe(true);
  });
});

describe('Kai ja Mia lõpus', () => {
  const last = (bond: number, flags: string[] = []) => { const s = game({ day: 30, bond, flags }); settleEvening(s, DAYS[29], result(), pay, new Set()); return resolveFates(s.flags).filter((f) => ['kai', 'mia'].includes(f.fate.id)).map((f) => f.outcome.text); };
  it('viimane õhtu paneb kirja, kuidas kodus on', () => {
    expect(last(close)).toEqual([t('fate.mia.hea'), t('fate.kai.hea')]);
    expect(last(close, ['mia_lumi_kaisid'])).toEqual([t('fate.mia.lumi'), t('fate.kai.hea')]);
    expect(last(weak, ['mia_toodud'])).toEqual([t('fate.mia.nork'), t('fate.kai.nork')]);
    expect(last(ok, ['mia_ema'])).toEqual([t('fate.mia.ema'), t('fate.kai.tavaline')]);
  });
  it('iga sideme tasemel on Kail oma saatus ja varajase lõpu järel saatusi ei näidata', () => {
    const kai = FATES.find((f) => f.id === 'kai')!;
    expect(new Set(HOME_FLAGS.map((f) => kai.outcomes.findIndex((o) => o.when.includes(f)))).size).toBe(3);
    expect(ENDINGS.pere_lahkus.early).toBe(true);
  });
  it('soe õhtune märkus ei räägi kaugest Kaist valet', () => {
    const note = (bond: number) => takeEveningNotes(game({ day: 28, bond, flags: ['kone_valmis'] }))[0];
    expect(note(ok)).toBe(t('flagNote.kone_valmis'));
    expect(note(weak)).toBe(t('flagNote.kone_valmis.kauge'));
  });
});
