// Ilm ja valgus kabineti akna taga (src/content/weather.ts, src/rules/sun.ts, src/art/weather.ts).
import { describe, expect, it } from 'vitest';
import { lightVars, weatherView } from '../src/art/weather';
import { DAYS } from '../src/content/days';
import { WEATHER, weatherAt } from '../src/content/weather';
import { et } from '../src/i18n/et';
import { lightAt, sunAt } from '../src/rules/sun';

/** Kell (minutid kella 8-st), mil päike tõuseb või loojub. */
const crossing = (date: string, from: number, to: number) => {
  for (let m = from; m < to; m++) if (sunAt(date, m).elevation > -0.8 !== sunAt(date, m + 1).elevation > -0.8) return m;
  return undefined;
};

describe('ilm akna taga', () => {
  it('igal päeval on ilm ja järjestikused päevad ei näe välja ühesugused', () => {
    expect(Object.keys(WEATHER).map(Number)).toEqual(DAYS.map((d) => d.day));
    for (let d = 2; d <= DAYS.length; d++) expect(JSON.stringify(WEATHER[d]), `päev ${d}`).not.toBe(JSON.stringify(WEATHER[d - 1]));
  });

  it('ajalehe ilmateade ja aken räägivad sama juttu', () => {
    /** Mida ajaleht samaks päevaks lubab ja mida aken peab näitama. Teade nädalavahetuse või homse kohta aknast ei paista. */
    const says: [RegExp, (d: number) => boolean][] = [
      [/lörtsi/, (d) => WEATHER[d].fall === 'lörts'],
      [/lund ei tule/, (d) => ![WEATHER[d].fall, WEATHER[d].later?.fall].some((x) => x === 'lumi' || x === 'tuisk')],
      [/lumi tuli/, (d) => !WEATHER[d].thin && !!WEATHER[d].fall],
      [/: lumi\./, (d) => WEATHER[d].fall === 'lumi'],
      [/: sula/, (d) => !!WEATHER[d].drip],
      [/: külm ja niiske/, (d) => WEATHER[d].sky === 'udu'],
      [/: külm\./, (d) => !!WEATHER[d].frost],
      [/: külm, aga päikseline/, (d) => WEATHER[d].sky === 'selge' && !!WEATHER[d].frost],
      [/: tuuline/, (d) => !!WEATHER[d].wind],
      [/: selge, külm ja tuuline/, (d) => WEATHER[d].sky === 'selge' && !!WEATHER[d].frost && !!WEATHER[d].wind],
      [/nädalavahetus|: homme/, () => true],
    ];
    let n = 0;
    for (const [key, text] of Object.entries(et)) {
      const day = /^d(\d+)\.newspaper\.side/.exec(key)?.[1];
      if (!day || !/^Ilm(ateade)?:/.test(text)) continue;
      const rules = says.filter(([re]) => re.test(text));
      expect(rules.length, `${key}: uus ilmateade, lisa siia reegel: ${text}`).toBeGreaterThan(0);
      for (const [, ok] of rules) expect(ok(Number(day)), `${key}: ${text}`).toBe(true);
      n++;
    }
    expect(n).toBeGreaterThan(12);
  });

  it('päeva jooksul muutuv ilm muutub õigel minutil ja jääb siis samaks', () => {
    expect(weatherAt(9, 0).fall).toBe('tuisk');
    expect(weatherAt(9, 269).fall).toBe('tuisk');
    expect(weatherAt(9, 270).fall).toBe('lumi');
    expect(weatherAt(9, 270)).toBe(weatherAt(9, 600));
  });

  it('joonis: sadu, päike ja tähed ainult siis, kui ilm seda lubab', () => {
    for (const d of DAYS)
      for (const minute of [0, 420]) {
        const w = weatherAt(d.day, minute);
        const view = weatherView(w);
        expect(view.includes('cw-fall '), `päev ${d.day}`).toBe(!!w.fall);
        expect(view.includes('cw-sun')).toBe(w.sky === 'selge');
        expect(view.includes('cw-stars')).toBe(w.sky === 'selge');
        expect(view).not.toMatch(/NaN|undefined/);
      }
  });
});

describe('valgus akna taga', () => {
  it('tõuseb ja loojub nagu Lõuna-Eestis talvel', () => {
    // 21. detsember: umbes 8.55–15.25; 29. jaanuar: umbes 8.20–16.25.
    expect(Math.abs(crossing('2026-12-21', 0, 240)! - 55)).toBeLessThan(12);
    expect(Math.abs(crossing('2026-12-21', 240, 600)! - 445)).toBeLessThan(12);
    expect(Math.abs(crossing('2027-01-29', 0, 240)! - 20)).toBeLessThan(12);
    expect(Math.abs(crossing('2027-01-29', 240, 600)! - 505)).toBeLessThan(12);
  });

  it('kell kaheksa on pime, lõunal valge ja pärast tööpäeva jälle pime', () => {
    for (const d of DAYS) {
      expect(lightAt(d.date, 0).night, `päev ${d.day}`).toBeGreaterThan(0.25);
      expect(lightAt(d.date, 240).night, `päev ${d.day}`).toBe(0);
      expect(lightAt(d.date, 660).night, `päev ${d.day}`).toBe(1);
    }
  });

  it('päike liigub vasakult (idast) paremale ja on kõige kõrgemal lõunal', () => {
    const at = (m: number) => Object.fromEntries(Object.entries(lightVars('2027-01-26', m)).map(([k, v]) => [k, parseFloat(v)]));
    expect(at(60)['--sun-x']).toBeLessThan(at(240)['--sun-x']);
    expect(at(240)['--sun-x']).toBeLessThan(at(420)['--sun-x']);
    expect(at(255)['--sun-y']).toBeLessThan(at(60)['--sun-y']);
    expect(at(255)['--sun-y']).toBeLessThan(at(450)['--sun-y']);
  });
});
