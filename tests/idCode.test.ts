import { describe, expect, it } from 'vitest';
import { ageOn, checksum, makeIdCode, parseIdCode } from '../src/rules/idCode';

describe('isikukood', () => {
  it('arvutab kontrollnumbri tuntud näite järgi', () => {
    // Avalik näidis: 37605030299 (mees, 03.05.1976)
    expect(checksum('3760503029')).toBe(9);
    expect(parseIdCode('37605030299')?.checksumOk).toBe(true);
  });

  it('parsib soo ja sünnikuupäeva', () => {
    const p = parseIdCode('49403136526')!;
    expect(p.sex).toBe('N');
    expect(p.birthDate.toISOString().slice(0, 10)).toBe('1994-03-13');
  });

  it('2000. aastate koodid algavad 5/6-ga', () => {
    expect(makeIdCode('M', '2010-04-03')[0]).toBe('5');
    expect(makeIdCode('N', '2001-01-01')[0]).toBe('6');
  });

  it('makeIdCode ja parseIdCode on vastastikku kooskõlas', () => {
    for (const [sex, date] of [
      ['M', '1944-04-12'],
      ['N', '1998-12-01'],
      ['M', '2010-04-03'],
    ] as const) {
      const p = parseIdCode(makeIdCode(sex, date, 42))!;
      expect(p.sex).toBe(sex);
      expect(p.checksumOk).toBe(true);
      expect(p.birthDate.toISOString().slice(0, 10)).toBe(date);
    }
  });

  it('lükkab tagasi vigase kuupäeva ja vormingu', () => {
    expect(parseIdCode('39902300000')).toBeNull(); // 30. veebruar
    expect(parseIdCode('123')).toBeNull();
  });

  it('arvutab vanuse', () => {
    const b = new Date(Date.UTC(2010, 3, 3));
    expect(ageOn(b, new Date(Date.UTC(2026, 11, 15)))).toBe(16);
  });
});
