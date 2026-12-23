// Mänguloogika teise läbivaatuse vead: iga test kukub ilma paranduseta.
import { describe, expect, it } from 'vitest';
import { DAYS, findCase } from '../src/content/days';
import { EXTRA_CALL_IDS, extraCall, HOME_LINES, miaLine, todaysExtraCall } from '../src/content/outcalls';
import { RETURNS } from '../src/content/returns';
import type { PatientCase } from '../src/content/types';
import { allCases } from '../src/rules/alternates';
import { CLAIMS } from '../src/content/hearing';
import { EVIDENCE, proofLines } from '../src/content/hearing/evidence';
import { hearingOutlook } from '../src/rules/forecast';
import { todaysCoffee } from '../src/rules/maie';
import { acuteReason, isAcute, rebookedCases } from '../src/rules/reschedule';
import { DaySession } from '../src/rules/session';
import { t } from '../src/i18n';
import { applyEffects, newGame, type GameState } from '../src/state/gameState';

const dayNo = (n: number) => DAYS.find((d) => d.day === n)!;
const at = (day: number, over: Partial<GameState> = {}): GameState => ({ ...newGame(0), day, ...over });
const everyone: [string, PatientCase][] = DAYS.flatMap((d) => allCases(d).map((c): [string, PatientCase] => [d.date, c]));
const temp = (c: PatientCase) => parseFloat((c.exam?.kraadiklaas?.result ?? '').replace(',', '.'));

describe('kes võib oodata', () => {
  it('normaalne temperatuur ei ole palavik', () => {
    const wrong = everyone.filter(([date, c]) => acuteReason(c, date) === 'palavik' && !(temp(c) >= 37.5)).map(([, c]) => c.id);
    expect(wrong).toEqual([]);
    // Kauaaegne vaev, tõend ja soov „igaks juhuks" võivad oodata, ka siis, kui kraadiklaas näitab numbrit.
    for (const id of ['d11-sulo', 'd15-kaie', 'd17-koit', 'd20-eve', 'd25-olavi', 'alt27-liisa']) expect(isAcute(findCase(id)!, '2027-01-28'), id).toBe(false);
  });

  it('palavik on kiire ka siis, kui juhtumi lahendus sellest ei sõltu; äge mure ilma palavikuta on ikka kiire', () => {
    const c = findCase('d17-koit')!;
    expect(isAcute({ ...c, exam: { kraadiklaas: { result: '38,4 °C' } } }, dayNo(17).date)).toBe(true);
    for (const id of ['d16-helin', 'd16-arvi', 'd19-veiko', 'd21-uno', 'd23-onne', 'd27-mairi', 'd29-silja', 'd20-koit-tagasi', 'd25-urmet-tagasi']) expect(isAcute(findCase(id)!, '2027-01-28'), id).toBe(true);
  });

  it('Lea küsib haige Maie kohta: ta ei saa tulla alles järgmisel päeval, kui Maie on tagasi', () => {
    expect(isAcute(findCase('d14-lea')!, dayNo(14).date)).toBe(true);
  });

  it('tagasi tulija digiloo sissekanne on hilisem kui esimene visiit, ka siis, kui see lükkus edasi', () => {
    const { record, day, of } = RETURNS.find((r) => r.key === 'moonika')!;
    expect(isAcute(findCase(of)!, dayNo(10).date)).toBe(false);
    expect(record!.date > dayNo(11).date && record!.date < dayNo(day).date).toBe(true);
  });
});

describe('kirja peale kutsutud patsient', () => {
  const letter = () => {
    const s = at(6);
    const ses = new DaySession(s, dayNo(6));
    ses.queue.length = 0;
    ses.openMessage(ses.inbox.findIndex((m) => m.id === 'd6-tiiu'));
    return { s, ses };
  };

  it('ei jäänud ootama: Maie ei ütle, et ta jäi ootesaali', () => {
    const { s, ses } = letter();
    ses.decide('vastuvott');
    expect(s.rebooked).toEqual([{ caseId: 'd6-tiiu', since: 6, invited: true }]);
    const next = new DaySession(s, dayNo(7));
    const tiiu = next.queue.find((p) => p.id === 'd6-tiiu')!;
    expect(next.waitedDays(tiiu)).toBe(1);
    expect(next.leftWaiting(tiiu)).toBe(false);
    // Vastamata kiri: ta jäi tõesti ootama.
    s.rebooked = [{ caseId: 'd6-tiiu', since: 6 }];
    expect(new DaySession(s, dayNo(7)).leftWaiting(tiiu)).toBe(true);
    expect(rebookedCases(at(7, { rebooked: [{ caseId: 'd6-tiiu', since: 6 }] }), dayNo(7))[0].invited).toBe(false);
  });

  it('sama paberit ei saa kaks korda tõendiks kopeerida', () => {
    const { s, ses } = letter();
    const paper = ses.current!.documents.find((d) => d.evidence)!;
    ses.collectEvidence(paper.title, paper.evidenceId!, 1);
    ses.decide('vastuvott');
    const next = new DaySession(s, dayNo(7));
    next.queue.unshift(...next.queue.splice(next.queue.findIndex((p) => p.id === 'd6-tiiu'), 1));
    const again = next.next()!.patient.documents.find((d) => d.evidence)!;
    expect(next.hasEvidence(again.evidenceId)).toBe(true);
    next.collectEvidence(again.title, again.evidenceId!, 1);
    expect(s.evidence).toBe(1);
    expect(everyone.flatMap(([, c]) => c.documents.filter((d) => d.evidence && !d.evidenceId).map(() => c.id))).toEqual([]);
  });
});

describe('Maie on haige või lahkunud', () => {
  it('lisakõne vastuses teeb asja ära asendusõde ja Maie usaldus ei muutu', () => {
    let withMaie = 0;
    for (const id of EXTRA_CALL_IDS) {
      const [here, away] = [extraCall(id), extraCall(id, true)];
      for (const i of [0, 1]) {
        const text = `${away.options[i].label} ${away.options[i].reply}`;
        expect(text, id).not.toMatch(/Maie|\{/);
        expect(away.options[i].effects.trust, id).toBeUndefined();
        if (/Maie/.test(here.options[i].label + here.options[i].reply)) withMaie++;
        expect(here.options[i].label + here.options[i].reply, id).not.toMatch(/\{/);
      }
    }
    expect(withMaie).toBeGreaterThan(3);
  });

  it('päeval 14 ja pärast lahkumist tuleb telefoni asendusõe tekst', () => {
    for (let seed = 1; seed < 30; seed++) {
      expect(new DaySession(at(14, { seed }), dayNo(14)).extraCall).toEqual(todaysExtraCall(14, seed, true));
      expect(new DaySession(at(22, { seed, flags: ['maie_lahkus'] }), dayNo(22)).extraCall).toEqual(todaysExtraCall(22, seed, true));
      expect(new DaySession(at(12, { seed }), dayNo(12)).extraCall).toEqual(todaysExtraCall(12, seed));
    }
  });

  it('Mia jutt ja lahkumise lugu ei räägi inimestest, keda enam ei ole', () => {
    for (let day = 18; day < 18 + 2 * HOME_LINES; day += 2) if (day < 28) expect(miaLine(day)).not.toMatch(/Maie/);
    expect(t('flagNote.maie_lahkus')).not.toMatch(/Hilda/);
  });

  it('pärast tema 12. jaanuari ei tule digiloo sissekandeid õde Maie nimega', () => {
    const late = everyone.flatMap(([, c]) => (c.digilugu ?? []).filter((e) => e.date > '2027-01-12' && /Maie/.test(e.text)).map(() => c.id));
    expect(late).toEqual([]);
  });

  it('tööaastapäeva jutt ei tule enam pärast tööaastapäeva', () => {
    const told = Object.fromEntries(['filtrid', 'koor', 'lapselaps'].map((id) => [id, { day: 3, recalled: true as const }]));
    expect(todaysCoffee({ coffee: told }, 16)!.talk.id).toBe('kringel');
    expect(todaysCoffee({ coffee: told }, 17)!.talk.id).not.toBe('kringel');
  });
});

describe('kuulamise ettevalmistus', () => {
  it('liitlasi ei saa olla alla nulli', () => {
    const s = at(5);
    applyEffects(s, { allies: -1 });
    expect(s.allies).toBe(0);
    applyEffects(s, { allies: 2 });
    applyEffects(s, { allies: -1 });
    expect(s.allies).toBe(1);
  });

  it('Maie ei ütle, et kaust on tühi, kui tõend tuli kõnest või õhtust', () => {
    const s = at(12, { allies: 3 });
    expect(hearingOutlook(12, s)).toBe('papers');
    expect(hearingOutlook(12, { ...s, flags: ['mega_info'] })).not.toBe('papers');
  });
});

describe('kopeeritud paber', () => {
  it('iga paber, mille saab tõendiks kopeerida, on kuulamisel kaustas ja lükkab mõne väite ümber', () => {
    for (const [, c] of everyone) for (const d of c.documents.filter((x) => x.evidence)) {
      const item = EVIDENCE.find((e) => e.from === `toend:${d.evidenceId}`);
      expect(item, `${c.id}: ${d.title}`).toBeDefined();
      expect(CLAIMS.some((x) => x.refutedBy.includes(item!.id)), item!.id).toBe(true);
      // Mängija joonib alla rea: õigeid ja valesid ridu peab olema mõlemaid ja väide peab olema kirjas.
      const lines = proofLines(d);
      expect(item!.proof?.claim, item!.id).toBeTruthy();
      expect(lines.length, item!.id).toBeGreaterThan(0);
      expect(lines.length, item!.id).toBeLessThan(d.fields.length);
      expect(lines.every((i) => d.fields[i]), item!.id).toBe(true);
    }
  });
});

describe('lood', () => {
  it('Jaanuse teine leht: vale tempel, mis lehte ei anna, ei too lugu teisest lehest', () => {
    const [first, later] = ['d4-jaanus-a', 'd6-jaanus'].map((id) => findCase(id)!);
    for (const stamp of ['saatekiri', 'kiirabi'] as const) expect(first.onStamp?.[stamp]?.flag, stamp).toBe(later.ifNotFlag);
    expect(first.onStamp?.kinnita?.flag).not.toBe(later.ifNotFlag);
  });

  it('MegaKliiniku filiaali nimistusse ei saanud keegi enne, kui see 4. jaanuaril avati', () => {
    const merilin = findCase('alt11-merilin')!;
    expect(merilin.digilugu!.find((e) => e.fact === 'dl.nimistu')).toMatchObject({ date: dayNo(11).date, text: expect.stringContaining('04.01.2027') });
    for (const id of ['d25-maarja', 'alt25-anette']) {
      const dates = findCase(id)!.documents.flatMap((d) => d.fields).flatMap((f) => (/^\d\d\.\d\d\.202[67]$/.test(f.value) ? [f.value.split('.').reverse().join('-')] : []));
      for (const d of dates) expect(d >= '2027-01-04' || d < '2026-12-01', `${id} ${d}`).toBe(true);
    }
  });
});
