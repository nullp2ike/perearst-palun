// Sisu vead, mida käsitsi ülevaatus on korduvalt leidnud ja mida saab masinaga kontrollida:
//  1) paberiasi loeb ägedaks ainult sellepärast, et paberil on värske kuupäev;
//  2) loo lipp „see anti välja" seatakse iga vale templiga, kuigi välja annab ainult KINNITA;
//  3) kuulamise tõendi kirjeldus ei klapi dokumendiga, millest tõend saadi.
// Iga kontrolli veateade ütleb, mida juhtumis muuta. Erandite nimekirjad on siin failis koos põhjusega.
import { describe, expect, it, vi } from 'vitest';
import { DAYS } from '../src/content/days';
import { allCases } from '../src/rules/alternates';
import type { DayContent, PatientCase } from '../src/content/types';
import { acuteReason } from '../src/rules/reschedule';

const all: [DayContent, PatientCase][] = DAYS.flatMap((d) => allCases(d).map((p) => [d, p] as [DayContent, PatientCase]));

describe('kas mure on äge', () => {
  it('kuupäev paberites üksi ei otsusta: selline juhtum ütleb `acute` ise', () => {
    // Värske kuupäev digiloos või paberil teeb juhtumi vaikimisi ägedaks (uue ajaga võiks õige otsus olla teine).
    // Nii said ägedaks ka tõendid ja retsepti pikendused: uue aja andmine tõi trahvi. Otsusta juhtumis:
    // `acute: true`, kui patsient ei saa oodata või õige otsus sõltub kuupäevast; muidu `acute: false`.
    const undecided = all.filter(([d, c]) => acuteReason(c, d.date) === 'kuupaev').map(([d, c]) => `päev ${d.day} ${c.id} (${c.wants})`);
    expect(undecided, 'lisa juhtumile `acute: true` või `acute: false`').toEqual([]);
  });

  it('juhtum, mille õige otsus on KIIRABI, ei saa olla märgitud ootavaks', () => {
    const wrong = all.filter(([, c]) => c.acute === false && (c.correct.includes('kiirabi') || c.remote?.correct?.includes('kiirabi'))).map(([, c]) => c.id);
    expect(wrong).toEqual([]);
  });

  it('ilma ajata tulija kiireloomulisuse otsustab õe hinnang, mitte `acute`', () => {
    // `acute` on ülimuslik: koos `walkIn`-iga võiks see õe hinnangule (sameDay) vastu rääkida.
    expect(all.filter(([, c]) => c.walkIn && c.acute !== undefined).map(([, c]) => c.id)).toEqual([]);
  });
});

describe('lipud ja templid', () => {
  /**
   * Juhtumid, kus õige on KEELDU ja vea lipp käib siiski iga vale templi kohta. Lisa siia ainult siis, kui lipp
   * tähendab „patsient ei saanud õiget asja" (kehtib iga vale templi puhul), mitte „soovitu anti välja".
   */
  const ANY_WRONG_STAMP: Record<string, string> = {
    'd13-raivo': 'võltsitud avaldus jääb jõusse iga templiga peale KEELDU (lipp: Raivo viidi üle)',
  };

  it('kui õige on KEELDU, on vea lipp seotud templiga (onStamp), mitte iga vale templiga (onWrong)', () => {
    // Patsient küsib midagi, mida ta ei tohi saada. „Anti välja" on tõsi ainult KINNITA puhul; SAATEKIRI, KIIRABI ja
    // E-KONSULT on samuti valed, aga lehte ega retsepti need ei anna. Pane lipp kohta `onStamp: { kinnita: { flag } }`.
    const loose = all.filter(([, c]) => c.correct.length === 1 && c.correct[0] === 'keeldu' && c.onWrong?.flag).map(([, c]) => c.id);
    expect(loose.filter((id) => !(id in ANY_WRONG_STAMP)), 'vii lipp onWrong → onStamp.kinnita (või lisa erand põhjusega)').toEqual([]);
    expect(Object.keys(ANY_WRONG_STAMP).filter((id) => !loose.includes(id)), 'erand, mida enam vaja pole').toEqual([]);
  });

  it('templi mõju (onStamp) ja vastus (reply) on templil, mis mängus olemas on', () => {
    const known = new Set(DAYS.flatMap((d) => d.stamps));
    const bad = all.flatMap(([, c]) => [...Object.keys(c.onStamp ?? {}), ...Object.keys(c.reply ?? {})].filter((st) => !known.has(st as never)).map((st) => `${c.id}: ${st}`));
    expect(bad).toEqual([]);
  });
});

/** Arvud tekstis (koma ja punkt on sama; „12–14" on kaks arvu). */
const numbers = (s: string) => [...s.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => m[0].replace(',', '.'));
/** Lühikesed jutumärkides tsitaadid (kuni neli sõna): need peavad dokumendis sõna-sõnalt olemas olema. */
const shortQuotes = (s: string) =>
  [...s.matchAll(/[„“]([^„“”"]+)[“”"]/g)]
    .map((m) => m[1].trim())
    .filter((q) => q.split(/\s+/).length <= 4);
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ');

interface Source {
  patient: string;
  /** Dokument, mille kopeerimine tõendi annab. */
  doc: string;
  /** Kõik, mida mängija selle patsiendi juures näeb (paberid, jutt, digilugu, läbivaatus). */
  seen: string;
}

/**
 * Mis tõendi kirjelduses ei klapi allikatega. `collective`: tõend on mitme patsiendi paberite kogum, kirjeldus
 * räägib kogumist (iga väide peab olema vähemalt ühes allikas, mitte igas).
 */
function mismatches(desc: string, sources: Source[], patients: string[], collective: boolean): string[] {
  const out: string[] = [];
  const holds = (test: (s: Source) => boolean) => (collective ? sources.some(test) : sources.every(test));
  for (const n of numbers(desc)) {
    const inText = (s: Source) => numbers(s.seen).includes(n);
    // Kokku arvutatud summa (nt arve kogusumma) on lubatud, kui see on dokumendi eurosummade summa.
    const isTotal = (s: Source) => {
      const euros = [...s.doc.matchAll(/(\d+(?:[.,]\d+)?)\s*€|€\s*(\d+(?:[.,]\d+)?)/g)].map((m) => Number((m[1] ?? m[2]).replace(',', '.')));
      return euros.length > 1 && Math.abs(euros.reduce((a, b) => a + b, 0) - Number(n)) < 0.005;
    };
    if (!holds((s) => inText(s) || isTotal(s))) out.push(`arv ${n} puudub allikast`);
  }
  for (const q of shortQuotes(desc)) if (!holds((s) => norm(s.seen).includes(norm(q)))) out.push(`tsitaat „${q}" puudub allikast`);
  // Nimeline kirjeldus: tõendi peab saama ainult selle patsiendi paberist.
  for (const name of patients) {
    const [first, ...rest] = name.split(' ');
    const last = rest[rest.length - 1] ?? '';
    if (last.length < 3 || !desc.includes(`${first} ${last.slice(0, 3)}`)) continue;
    const others = [...new Set(sources.map((s) => s.patient).filter((p) => p !== name))];
    if (others.length) out.push(`kirjeldus nimetab patsienti ${name}, aga tõendi saab ka patsiendilt ${others.join(', ')}`);
  }
  return out;
}

describe('kuulamise tõendid', () => {
  /** Tõendid, mis on mitme patsiendi paberite kogum (kirjeldus räägib kõigist korraga). */
  const COLLECTIVE: Record<string, string> = {
    megaapp: 'kuue sama päeva patsiendi MegaÄpi väljatrükid; kirjeldus võtab kokku kolm neist',
  };

  async function load(lang: string) {
    vi.resetModules();
    (await import('../src/i18n')).setLocale(lang);
    const { DAYS: days } = await import('../src/content/days');
    const { EVIDENCE } = await import('../src/content/hearing/evidence');
    const patients = [...new Set(days.flatMap((d) => d.patients.map((p) => p.name)))];
    const items = EVIDENCE.map((e) => ({
      ...e,
      sources: days.flatMap((d) =>
        d.patients.flatMap((c) =>
          c.documents
            .filter((doc) => doc.evidenceId === e.id)
            .map((doc): Source & { copyable: boolean; id: string } => ({
              id: c.id,
              patient: c.name,
              doc: JSON.stringify(doc),
              seen: JSON.stringify([c.documents, c.lines, c.digilugu, c.exam, c.followUps]),
              copyable: !!doc.evidence,
            })),
        ),
      ),
    }));
    return { items, patients };
  }

  it.each(['et', 'en'])('kirjeldus klapib dokumendiga, millest tõend saadakse (%s)', async (lang) => {
    const { items, patients } = await load(lang);
    const problems = items.flatMap((e) => mismatches(e.desc, e.sources, patients, e.id in COLLECTIVE).map((m) => `${e.id}: ${m}`));
    (await import('../src/i18n')).setLocale('et');
    expect(problems).toEqual([]);
    // Kontroll ei tohi olla tühi: dokumendist saadavaid tõendeid on mängus mitu.
    expect(items.filter((e) => e.sources.length).length).toBeGreaterThan(8);
  });

  it('dokumendi, mis annab tõendi, saab kopeerida', async () => {
    const { items } = await load('et');
    expect(items.flatMap((e) => e.sources.filter((s) => !s.copyable).map((s) => `${e.id}: ${s.id}`))).toEqual([]);
  });

  it('kontroll leiab vea: ühe patsiendi allkiri kirjelduses, kui tõendi saab ka teise patsiendi avaldusest', async () => {
    // Nii oli võltsitud avalduse tõendiga: kirjeldus ütles „allkiri E. Rand", aga tõendi sai ka Raivo avaldusest.
    const { items, patients } = await load('et');
    const forged = items.find((e) => e.id === 'voltsavaldus')!;
    expect(new Set(forged.sources.map((s) => s.patient)).size).toBeGreaterThan(1);
    expect(mismatches('Vale isikukood, allkiri „E. Rand".', forged.sources, patients, false)).toEqual(['tsitaat „E. Rand" puudub allikast']);
    expect(mismatches('Elmar Ranna avaldus: vale isikukood.', forged.sources, patients, false)[0]).toContain('nimetab patsienti Elmar Rand');
    expect(mismatches('Agendi tasu 99 € avalduse eest.', forged.sources, patients, false)).toEqual(['arv 99 puudub allikast']);
  });
});
