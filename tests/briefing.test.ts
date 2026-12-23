// Hommikused teated, käsiraamatu reeglid ja diagnostikatabel räägivad sama juttu, mida mäng teeb.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { chartOn, DIAGNOSIS_LABEL, STAMP_LABEL } from '../src/content/reference';
import type { DayContent, PatientCase } from '../src/content/types';
import { et } from '../src/i18n/et';
import { en } from '../src/i18n/en';
import { allCases } from '../src/rules/alternates';
import { briefing } from '../src/rules/briefing';
import { DOCTOR_IDS } from '../src/rules/doctors';
import { referralKind } from '../src/rules/evaluate';
import { visitsEnd } from '../src/rules/inbox';
import { DaySession } from '../src/rules/session';
import { newGame, type GameState } from '../src/state/gameState';

const day = (n: number) => DAYS[n - 1];
const quiet = (d: DayContent): DayContent => ({ ...d, calls: [], patients: d.patients.filter((p) => !p.walkIn && !p.remote && !p.ifFlag && !p.ifNotFlag) });
const memo = (n: number, s: Partial<GameState>) => day(n).memo.map((m) => briefing(m, s, day(n))).join('\n');
const rules = (n: number, s: Partial<GameState> = {}) => day(n).rules.map((r) => briefing(r, s, day(n)));
const cases: { c: PatientCase; d: DayContent }[] = DAYS.flatMap((d) => allCases(d).map((c) => ({ c, d })));

describe('teated ja reeglid selle mängija arvudega', () => {
  it.each([undefined, ...DOCTOR_IDS])('küsimused, hoiatused ja kiirtesti aeg on samad mis mängus (%s)', (persona) => {
    for (const difficulty of ['tavaline', 'rahulik'] as const)
      for (const investments of [[], ['aparaat']] as GameState['investments'][]) {
        const s: GameState = { ...newGame(1), persona, difficulty, investments, day: 3 };
        const ses = new DaySession(s, quiet(day(3)));
        const first = memo(1, s);
        ses.next();
        expect(first).toContain(ses.followUpsLeft === 2 ? 'esitada kaks lisaküsimust' : 'esitada ühe lisaküsimuse');
        for (const n of [16, 21]) expect(memo(n, s)).toContain(`${ses.toolMinutes('kiirtest')} minutit`);
        expect(ses.toolMinutes('streptotest')).toBe(ses.toolMinutes('kiirtest'));
        // Kõik valesti: nii mitu hoiatust, kui esimese päeva teade lubas, ja siis trahv.
        const wrong: number[] = [];
        for (let c = ses.current; c; c = ses.next() ? ses.current : null) {
          const stamp = c.correct.includes('keeldu') ? 'kinnita' : 'keeldu';
          const r = ses.decide(stamp, 'viirus');
          if (r?.citation) wrong.push(r.citation.fine);
        }
        const words = ['', 'saate ühe hoiatuse', 'saate kaks hoiatust', 'saate kolm hoiatust'];
        expect(wrong.some((f) => f > 0)).toBe(true);
        expect(first).toContain(words[wrong.filter((f) => !f).length]);
      }
  });

  it('kui Maiet tööl ei ole, ei luba käsiraamat tema vastuvõttu ega märkmeid', () => {
    const about = (n: number, flags: string[]) => rules(n, { flags }).filter((r) => r.includes('Õde Maie'));
    expect(about(20, []).join()).toContain('võtab külmetused');
    for (const [n, flags] of [[20, ['maie_lahkus']], [14, []]] as [number, string[]][]) {
      expect(about(n, flags).join()).not.toContain('võtab külmetused');
      expect(about(n, flags)).toHaveLength(2);
      for (const r of about(n, flags)) expect(r).toContain('praegu tööl ei ole');
    }
    expect(about(24, ['maie_lahkus', 'maie_tagasi']).join()).toContain('võtab külmetused');
  });

  it('ükski kohatäide ei jää täitmata, kummaski keeles pole teateid ega reegleid võõra kohatäitega', () => {
    for (const d of DAYS) for (const text of [...d.memo, ...d.rules]) expect(briefing(text, {}, d)).not.toMatch(/[{}]/);
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const [k, v] of Object.entries(et)) if (/^d\d+\.(memo|rules)\./.test(k)) expect(marks(en[k as keyof typeof en] ?? ''), k).toBe(marks(v));
  });
});

describe('reeglid, mis jäävad käsiraamatusse kuu lõpuni', () => {
  it('ei ütle „täna", „homme" ega „uus vahend" (välja arvatud viimase päeva reegel)', () => {
    for (const r of rules(29)) expect(r).not.toMatch(/\b(täna|tänasest|homme)\b|^Uus (vahend|erand)/i);
  });

  it('nimetavad diagnoosi nii, nagu see nupul kirjas on', () => {
    const labels = Object.values(DIAGNOSIS_LABEL);
    const texts = [...DAYS.flatMap((d) => [...d.memo, ...rules(d.day)]), ...cases.map(({ c }) => c.wrongReason)];
    for (const x of texts) {
      for (const [, name] of x.matchAll(/diagnoo(?:s|siga|sist|sivalik) „([^"]+)"/g)) expect(labels.some((l) => l.startsWith(name)), x).toBe(true);
      expect(x).not.toMatch(/Põhjus teadmata/);
    }
  });

  it('silmaarsti saatekiri vöötohatise korral ja „saatekirja pole vaja" ei räägi teineteisele vastu', () => {
    expect(rules(29).find((r) => r.includes('silmaarsti ja nahaarsti'))).toContain('vöötohatis silma juures');
  });

  it('SCORE2 reegel ütleb iga protsendi kohta, mida teha, ja patsientide õige tempel järgib seda', () => {
    // [alates, kuni, mida teha]: alla 5%, 5–9%, 10% või üle
    const bands = (rule: string): [number, number, string][] => {
      const parts = rule.split(/(?:Alla|Below) (\d+)% → |(\d+)–(\d+)% → |(\d+)% (?:või üle|or more) → /);
      return [1, 2, 3].map((i) => {
        const [below, from, to, above, text] = parts.slice(i * 5 - 4, i * 5 + 1);
        return below ? [0, +below - 1, text] : from ? [+from, +to, text] : [+above, 100, text];
      });
    };
    for (const [dict, no, yes] of [[et, 'KEELDU', 'KINNITA'], [en, 'REFUSE', 'APPROVE']] as const) {
      const [low, middle, high] = bands((dict as Record<string, string>)['d7.rules.5']);
      expect([low[0], middle[0], high[0], high[1]]).toEqual([0, low[1] + 1, middle[1] + 1, 100]);
      expect([low, middle, high].map((b) => [b[2].includes(no), b[2].includes(yes)])).toEqual([[true, false], [true, true], [false, true]]);
    }
    const scored = cases.flatMap(({ c }) => (c.digilugu ?? []).flatMap((e) => {
      const m = e.text.match(/SCORE2.*?(\d+)%/);
      return m ? [{ c, risk: +m[1] }] : [];
    }));
    // Igas vahemikus on vähemalt üks patsient, muidu loeb mängija reeglit, mida vaja ei lähe
    for (const [a, b] of bands(et['d7.rules.5'])) expect(scored.some(({ risk }) => risk >= a && risk <= b), `${a}–${b}%`).toBe(true);
    for (const { c, risk } of scored) {
      const text = bands(et['d7.rules.5']).find(([a, b]) => risk >= a && risk <= b)![2];
      expect(c.correct.some((s) => text.includes(STAMP_LABEL[s])), c.id).toBe(true);
    }
  });

  it('juhi tervisetõend: vererõhu piir sõltub kategooriast ja veokijuhte on kummalgi pool piiri', () => {
    const limits = (key: string) => (et as Record<string, string>)[key].match(/alla (\d+)\/(\d+)/)!.slice(1).map(Number);
    const limit = { B: limits('d7.rules.1'), C: limits('d15.rules.1') };
    const drivers = cases.flatMap(({ c }) => {
      const category = c.documents.flatMap((d) => ('fields' in d ? d.fields : [])).find((f) => /\.kategooria$/.test(f.fact ?? ''))?.value[0];
      const [, high, low] = c.exam?.vererohk?.result.match(/(\d+)\/(\d+)/) ?? [];
      return (category === 'B' || category === 'C') && high ? [{ c, category, fits: +high < limit[category][0] && +low < limit[category][1] }] : [];
    });
    for (const id of ['d15-jaak', 'd24-helle']) expect(drivers.map((x) => x.c.id)).toContain(id);
    for (const { c, fits } of drivers) if (!fits) expect(c.correct, c.id).toEqual(['keeldu']);
    for (const category of ['B', 'C']) for (const fits of [true, false]) expect(drivers.some((x) => x.category === category && x.fits === fits), `${category} ${fits}`).toBe(true);
  });

  it('verevedeldaja: insuldiriski skoor 0, 1 ja 2 või rohkem on kõik olemas ning õige tempel järgib reeglit', () => {
    const scored = cases.flatMap(({ c }) => {
      const record = (c.digilugu ?? []).map((e) => e.text).join('\n');
      const m = record.match(/CHA₂DS₂-VA (\d+) punkt/);
      return m ? [{ c, score: +m[1], fibrillation: /virvendusarütmia/.test(record), bleeding: /verejooks/.test(record) }] : [];
    });
    for (const group of [[0], [1], [2, 3, 4, 5]]) expect(scored.some((x) => group.includes(x.score)), group.join()).toBe(true);
    for (const { c, score, fibrillation, bleeding } of scored) expect(c.correct, c.id).toEqual([fibrillation && (score >= 2 || (score === 1 && !bleeding)) ? 'kinnita' : 'keeldu']);
  });

  it('piiriga reegel ütleb, mida teha mõlemal pool piiri', () => {
    // [reegel, mis otsused peavad kirjas olema, juhtumid, mis varem jäid vastuseta]
    const rows: [string, (keyof typeof STAMP_LABEL)[], RegExp, RegExp][] = [
      ['d11.rules.3', ['saatekiri', 'kiirabi'], /on verd|üle 7 päeva/, /Blood in the stool|more than 7 days/],
      ['d11.rules.4', ['kinnita', 'keeldu'], /Kerge sõltuvus/, /Mild dependence/],
      ['d12.rules.5', ['kinnita', 'keeldu'], /on alla selle/, /below that/],
      ['d12.rules.6', ['kinnita', 'keeldu'], /Skoor on 1 .*Skoor on 0/, /score of 1 .*score of 0/],
      ['d15.rules.3', ['kinnita', 'keeldu', 'kiirabi'], /kriis/, /crisis/],
      ['d16.rules.2', ['kinnita', 'keeldu', 'kiirabi'], /Suu ei avane/, /mouth won’t open/],
      ['d16.rules.4', ['kinnita', 'saatekiri'], /alla 18/, /under 18/],
      ['d18.rules.3', ['kinnita', 'keeldu'], /3 päevaga/, /after 3 days/],
      ['d18.rules.4', ['kiirabi', 'saatekiri', 'ekonsult'], /Muidu enne vereanalüüs/, /Otherwise blood tests first/],
      ['d19.rules.2', ['kinnita', 'keeldu', 'saatekiri'], /Hiljem/, /Later than that/],
      ['d20.rules.2', ['kinnita', 'kiirabi'], /segaduses/, /confused/],
      ['d21.rules.4', ['kinnita', 'saatekiri', 'kiirabi'], /Kõigil teistel täiskasvanutel/, /All other adults/],
      ['d22.rules.1', ['kiirabi'], /92–94%/, /92–94%/],
      ['d22.rules.3', ['saatekiri', 'keeldu'], /Muidu/, /Otherwise/],
      ['d23.rules.4', ['kinnita', 'keeldu'], /Kõrge vererõhk, varasem veresoonetromb/, /High blood pressure, an earlier blood clot/],
      ['d26.rules.4', ['saatekiri', 'keeldu', 'kiirabi'], /3 punkti või rohkem/, /3 points or more/],
      ['d27.rules.3', ['kinnita', 'keeldu'], /kriim ei veritse/, /scratch that doesn’t bleed/],
    ];
    for (const [key, stamps, inEt, inEn] of rows) {
      const texts = [et, en].map((dict) => (dict as Record<string, string>)[key]);
      expect(texts[0], key).toMatch(inEt);
      expect(texts[1], key).toMatch(inEn);
      for (const s of stamps) texts.forEach((x, i) => expect(x, key).toContain(([et, en][i] as Record<string, string>)[`ref.stamp.${s}`]));
    }
  });

  it('kes vale otsuse järel haigemana tagasi tuleb, selle märk ja õige tempel on käsiraamatus kirjas', () => {
    const signs: [string, RegExp][] = [
      ['d15-silver-tagasi', /Väljaheites on verd/],
      ['d19-tiina-tagasi', /Suu ei avane/],
      ['d24-uno-tagasi', /Must väljaheide ja madal vererõhk/],
      ['d27-helmut-tagasi', /segaduses või vererõhk on madal/],
    ];
    for (const [id, sign] of signs) {
      const { c, d } = cases.find((x) => x.c.id === id)!;
      const rule = rules(d.day).find((r) => sign.test(r)) ?? '';
      expect(c.correct.some((s) => rule.slice(rule.search(sign)).includes(STAMP_LABEL[s])), id).toBe(true);
    }
  });

  it('kes ütleb, et ta ei saa neelata, vajab kiirabi (muidu on neelata valus)', () => {
    const cannot = cases.filter(({ c }) => /neelata ei saa|ei saa (isegi vett )?neelata/i.test([c.remote?.text ?? '', ...c.lines.map((l) => l.text)].join(' ')));
    expect(cannot.filter(({ c }) => !c.correct.includes('kiirabi')).map(({ c }) => c.id)).toEqual([]);
  });

  it('eriarsti juurde saadetav uuring ei näi uuringufondi uuringuna', () => {
    for (const id of ['d17-koit', 'd21-uno']) expect(referralKind(cases.find(({ c }) => c.id === id)!.c)).toBe('eriarst');
    expect(rules(21).filter((r) => /unearsti juurde|gastroenteroloogile/.test(r))).toHaveLength(2);
  });
});

describe('diagnostikatabel', () => {
  it('iga tabelis oleva diagnoosiga õige tempel on selle päeva tabelireas kirjas', () => {
    const missing = cases
      .filter(({ c, d }) => c.diagnosis && d.diagnosis && !c.correct.includes('keeldu'))
      .flatMap(({ c, d }) => {
        const row = chartOn(d).find((r) => r.dx === c.diagnosis);
        return row && c.correct.some((s) => row.action.includes(STAMP_LABEL[s])) ? [] : [`${c.id}: ${c.correct.join('/')} · ${c.diagnosis} · ${row?.action ?? 'rida puudub'}`];
      });
    expect(missing).toEqual([]);
  });
});

describe('lubatud raha ja kellaajad', () => {
  it('tervisetõendi 15 € tuleb ka siis, kui tõendit ei anta (teise nimistu patsienti ei vaadata läbi)', () => {
    const certificates = cases.filter(({ c, d }) => d.day >= 18 && /^(relvaloa|toidukäitleja) tervisetõend/.test(c.wants) && !/nimistus ja ägedat/.test(c.wrongReason));
    expect(certificates.length).toBeGreaterThan(10);
    expect(certificates.filter(({ c }) => c.onCorrect?.money !== 15).map(({ c }) => c.id)).toEqual([]);
  });

  it('kus arvutitööks aega ei ole, ütlevad seda ka teade ja reegel', () => {
    for (const d of DAYS.filter((x) => x.day >= 6)) {
      const none = visitsEnd(d, d.dayLength ?? 480) >= (d.dayLength ?? 480);
      expect(none, `päev ${d.day}`).toBe(d.day === 30);
    }
    expect(memo(30, {})).toContain('eraldi arvutitööd ei ole');
    expect(rules(30).at(-1)).toContain('patsientide vahel');
  });
});
