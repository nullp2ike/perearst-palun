import { describe, expect, it } from 'vitest';
import { AGENCY_NURSE_VOICE, babble, callerName, hush, MAIE_VOICE, MAX_SYLLABLES, syllables, voiceFor } from '../src/audio/voice';
import { SPEAKERS } from '../src/content/hearing';
import { DAYS } from '../src/content/days/index';
import { moodOf } from '../src/content/moods';

const patients = DAYS.flatMap((d) => d.patients);

describe('patsientide hääled', () => {
  it('iga inimene kõlab veidi erinevalt, sama inimene igal visiidil samamoodi', () => {
    const byName = new Map(patients.map((p) => [p.name, p]));
    const key = (name: string) => {
      const v = voiceFor(name, byName.get(name)!.look);
      return `${v.wave}|${v.hz.toFixed(1)}|${v.syl.toFixed(4)}|${v.formant.toFixed(3)}`;
    };
    const keys = [...byName.keys()].map(key);
    expect(new Set(keys).size).toBe(keys.length);
    // Korduv patsient (nt Villem 3. ja 10. päeval) saab sama hääle.
    for (const p of patients) expect(voiceFor(p.name, p.look)).toEqual(voiceFor(p.name, byName.get(p.name)!.look));
  });

  it('laps on kõrgema häälega kui vanamees, naised kõrgemad kui mehed', () => {
    const kid = voiceFor('Test', { age: 'laps', sex: 'M' });
    const old = voiceFor('Test', { age: 'vana', sex: 'M' });
    expect(kid.hz).toBeGreaterThan(old.hz * 2);
    expect(old.wobble).toBeGreaterThan(0);
    expect(voiceFor('Test', { age: 'kesk', sex: 'N' }).hz).toBeGreaterThan(voiceFor('Test', { age: 'kesk', sex: 'M' }).hz * 1.4);
  });

  it('meeleolu muudab häält nagu nägu: kurb aeglasem ja madalam, vihane kiirem', () => {
    const look = { age: 'kesk', sex: 'N' } as const;
    const calm = voiceFor('Test', look, 'rahulik');
    expect(voiceFor('Test', look, 'kurb').syl).toBeGreaterThan(calm.syl);
    expect(voiceFor('Test', look, 'kurb').hz).toBeLessThan(calm.hz);
    expect(voiceFor('Test', look, 'vihane').syl).toBeLessThan(calm.syl);
    expect(voiceFor('Test', look, 'roomus').hz).toBeGreaterThan(calm.hz);
    // Iga patsiendi saabumise meeleolu annab hääle (ükski ei kuku läbi).
    for (const p of patients) expect(voiceFor(p.name, p.look, moodOf(p)).hz).toBeGreaterThan(60);
  });

  it('silbid tulevad täishäälikutest, pikk jutt lõigatakse, küsimus tõuseb', () => {
    const v = voiceFor('Test', { age: 'kesk', sex: 'M' });
    expect(syllables('Tere!', v)).toHaveLength(2);
    expect(syllables('Kas see on tõsine?', v).at(-1)!.semi).toBeGreaterThan(v.swing);
    expect(syllables('Ma olen väsinud.', v).at(-1)!.semi).toBeLessThan(0);
    expect(syllables('a '.repeat(100), v)).toHaveLength(MAX_SYLLABLES);
    expect(syllables('Здравствуйте, доктор.', v).length).toBeGreaterThan(3);
    expect(syllables('…', v)).toEqual([]);
    const s = syllables('Tere, doktor.', v);
    // Koma järel on paus.
    expect(s[2].at - s[1].at).toBeGreaterThan(s[1].dur * 1.5);
  });

  it('Maie, asendusõde ja kuulamise kõnelejad räägivad igaüks oma häälega', () => {
    expect(MAIE_VOICE()).toEqual(voiceFor('Maie', { age: 'kesk', sex: 'N' }));
    expect(AGENCY_NURSE_VOICE()).not.toEqual(MAIE_VOICE());
    const keys = SPEAKERS.map((sp) => JSON.stringify(voiceFor(sp.name, sp.look)));
    expect(new Set(keys).size).toBe(SPEAKERS.length);
  });

  it('helistaja hääl tuleb eesnimest', () => {
    expect(callerName('Kai (kodu)')).toBe('Kai');
    expect(callerName('Kai (home)')).toBe('Kai');
    expect(callerName('Kertu Ploom, Lõuna Kaja')).toBe('Kertu');
    expect(callerName('Kertu (ajakirjanik)')).toBe('Kertu');
    expect(callerName('Õde Maie (koputab uksele)')).toBe('Maie');
    expect(callerName('Dr Leida (family doctor in the next municipality)')).toBe('Leida');
  });

  it('ilma helita ei tee midagi', () => {
    expect(() => {
      babble('Tere!', voiceFor('Test'));
      hush();
    }).not.toThrow();
  });
});
