// Testimisel leitud vead (detsember 2026), teine osa: tõendid, hoiatused, varajane lahkumine, lõpud, kuulamine.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { ENDINGS } from '../src/content/endings';
import { CLAIMS } from '../src/content/hearing';
import type { Stamp } from '../src/content/types';
import { DaySession } from '../src/rules/session';
import { t } from '../src/i18n';
import { newGame } from '../src/state/gameState';

const STAMPS: Stamp[] = ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'];

describe('tõend kaustas ainult üks kord', () => {
  it('sama tõendit ei saa kaks korda kopeerida', () => {
    const s = { ...newGame(1), day: 14 };
    const ses = new DaySession(s, DAYS[13]);
    const ev = s.evidence;
    expect(ses.hasEvidence('megaapp')).toBe(false);
    ses.collectEvidence('MegaApp', 'megaapp', 3);
    const minute = ses.minute;
    ses.collectEvidence('MegaApp', 'megaapp', 3);
    expect(ses.hasEvidence('megaapp')).toBe(true);
    expect(s.evidence).toBe(ev + 1);
    expect(ses.minute).toBe(minute);
  });
});

describe('hoiatuse silt', () => {
  it('ütleb, mitu tasuta hoiatust täna veel alles on', () => {
    const s = { ...newGame(1), day: 1 };
    const ses = new DaySession(s, DAYS[0]);
    const cites = [];
    while (cites.length < 3) {
      const v = ses.next();
      if (!v) break;
      const wrong = STAMPS.find((x) => !v.patient.correct.includes(x))!;
      const r = ses.decide(wrong, v.patient.diagnosis);
      if (r.citation) cites.push(r.citation);
    }
    expect(cites.map((c) => [c.fine, c.warningsLeft])).toEqual([
      [0, 1],
      [0, 0],
      [20, undefined],
    ]);
  });
});

describe('varajane lahkumine', () => {
  it('päev 3: Kai kõne teeb Mia haigeks, mida ka vastad', () => {
    for (const i of [0, 1]) {
      const s = { ...newGame(1), day: 3 };
      const ses = new DaySession(s, DAYS[2]);
      ses.answer(DAYS[2].calls![0], i);
      expect(s.family.childSick).toBe(true);
    }
    expect(DAYS[2].calls![0].ignore.effects?.childSick).toBe(true);
  });

  it('tühja ootesaali korral ei räägi logi koju läinud ootajatest', () => {
    const s = { ...newGame(1), day: 3 };
    const ses = new DaySession(s, DAYS[2]);
    (ses as unknown as { queue: unknown[] }).queue.length = 0;
    ses.answer(DAYS[2].calls![0], 0);
    expect(ses.result.log).toContain(t('desk.leftEarlyEmptyLog'));
    expect(ses.result.log).not.toContain(t('desk.leftEarlyLog'));
  });

  it('täis ootesaaliga on tavaline logirida', () => {
    const s = { ...newGame(1), day: 3 };
    const ses = new DaySession(s, DAYS[2]);
    ses.answer(DAYS[2].calls![0], 0);
    expect(ses.result.log).toContain(t('desk.leftEarlyLog'));
  });
});

describe('lõpud', () => {
  it('MegaKliiniku väljaostmine maksab lubatud summa', () => {
    const offers = DAYS.flatMap((d) => (d.calls ?? []).flatMap((c) => c.options.filter((o) => o.ending === 'loobusid')));
    expect(offers.length).toBeGreaterThan(0);
    for (const o of offers) expect(o.effects?.money).toBeGreaterThan(0);
  });

  it('kuu enne lõppu katkenud mängul tegelaste saatusi ei näidata', () => {
    const early = Object.entries(ENDINGS)
      .filter(([, e]) => e.early)
      .map(([id]) => id)
      .sort();
    expect(early).toEqual(['labipolemine', 'litsents', 'loobusid', 'nimistu_kadunud', 'pankrot', 'pere_lahkus']);
  });
});

describe('kuulamine', () => {
  it('jutustatud väited on märgitud, et neid ei näidataks kõneleja sõnadena', () => {
    const narrated = CLAIMS.filter((c) => c.narrated).map((c) => c.id);
    expect(narrated).toContain('kinkekaart');
    expect(narrated).toContain('ymbrik');
    expect(narrated).toContain('sona');
    expect(narrated.length).toBe(17);
  });
});
