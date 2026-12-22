// Vastu võetud kink jääb lauale: järgmine patsient märkab seda ja õhtul on näha, mida see tegi.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PatientCase } from '../src/content/types';
import { DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const all = DAYS.flatMap((d) => d.patients);
const giver = all.find((p) => p.id === 'd6-marju')!;
const plain = (id: string) => all.find((p) => p.id === id)!;

const session = (patients: PatientCase[]) => new DaySession(newGame(0), { ...DAYS[5], patients, calls: [] });

describe('kingid laual', () => {
  it('igal kingil on laual pilt ja mõni patsient oskab selle kohta midagi öelda', () => {
    const gifts = all.filter((p) => p.bribe);
    expect(gifts.length).toBeGreaterThan(5);
    for (const p of gifts) {
      expect(p.bribe!.icon, p.id).toBeTruthy();
      expect(p.bribe!.remark, p.id).toBeTruthy();
    }
  });

  it('kink salvestatakse üks kord; järgmine patsient märkab seda, kinkija ise ei räägi', () => {
    const { remote: _kiri, ...other } = plain('d6-tiiu'); // algselt kiri, siin kohal
    const ses = session([giver, other]);
    expect(ses.next()!.patient.id).toBe(giver.id);
    const g = ses.takeBribe()!;
    expect(g).toMatchObject({ item: giver.bribe!.item, from: giver.name, small: true });
    expect(ses.takeBribe()).toBeUndefined();
    expect(ses.result.gifts).toHaveLength(1);
    expect(ses.giftRemark()).toBeUndefined();
    ses.decide(giver.correct[0], giver.diagnosis);
    ses.next();
    expect(ses.giftRemark()).toBe(giver.bribe!.remark);
    expect(ses.result.gifts![0].seenBy).toBe(other.name);
    // Igast kingist räägitakse üks kord.
    expect(ses.giftRemark()).toBeUndefined();
  });

  it('kes ise kingi tõi, teiste kingist ei räägi', () => {
    const ses = session([giver, plain('d6-sirje')]);
    ses.next();
    ses.takeBribe();
    ses.decide(giver.correct[0], giver.diagnosis);
    ses.next();
    expect(ses.giftRemark()).toBeUndefined();
  });

  it('võõrkeelne patsient ja saatjaga laps kingist eesti keeles ei räägi', () => {
    const foreign = all.find((p) => p.language && !p.bribe && !p.ifFlag && !p.walkIn)!;
    const child = all.find((p) => p.companion && !p.bribe && !p.ifFlag && !p.walkIn && !p.language)!;
    for (const other of [foreign, child]) {
      const ses = session([giver, other]);
      ses.next();
      ses.takeBribe();
      ses.decide(giver.correct[0], giver.diagnosis);
      ses.next();
      expect(ses.giftRemark(), other.id).toBeUndefined();
    }
  });

  it('kiirabi vajav patsient kingist ei räägi', () => {
    const urgent = all.find((p) => p.correct.includes('kiirabi') && !p.ifFlag && !p.walkIn)!;
    const ses = session([giver, urgent]);
    ses.next();
    ses.takeBribe();
    ses.decide(giver.correct[0], giver.diagnosis);
    ses.next();
    expect(ses.giftRemark()).toBeUndefined();
  });
});
