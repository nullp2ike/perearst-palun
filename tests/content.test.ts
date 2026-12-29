import { PROMISE_IDS, promiseRule } from '../src/content/promises';
import { describe, expect, it } from 'vitest';
import { EKONSULT_FROM_DAY, INBOX_FROM_DAY, remoteCorrect } from '../src/rules/inbox';
import { DAYS } from '../src/content/days';
import { ENDINGS, endingText } from '../src/content/endings';
import { CLAIMS } from '../src/content/hearing';
import { AI_BLIND_FLAG } from '../src/rules/ai';
import { FLAG_NOTES } from '../src/rules/evening';
import { EVIDENCE, WITNESSES } from '../src/content/hearing/evidence';
import type { DayContent, PatientCase } from '../src/content/types';
import { parseIdCode } from '../src/rules/idCode';
import { allCases } from '../src/rules/alternates';

function factsOf(c: PatientCase): Set<string> {
  const f = new Set<string>(['kuupaev', 'patient.look']);
  c.lines.forEach((l) => l.fact && f.add(l.fact));
  c.documents.forEach((d) => {
    if (d.photo) f.add('id.foto');
    d.fields.forEach((x) => x.fact && f.add(x.fact));
  });
  c.digilugu?.forEach((e) => e.fact && f.add(e.fact));
  if (c.digilugu) f.add('kindlustus'); // digiloo päis näitab alati ravikindlustust
  Object.values(c.exam ?? {}).forEach((e) => e?.fact && f.add(e.fact));
  c.followUps?.forEach((q) => q.fact && f.add(q.fact));
  return f;
}

function parseDmy(s: string): Date {
  const [d, m, y] = s.split('.').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

// Varupatsiendid käivad samade kontrollide alt läbi.
const all: [DayContent, PatientCase][] = DAYS.flatMap((d) => allCases(d).map((p) => [d, p] as [DayContent, PatientCase]));

describe('sisu valideerimine', () => {
  it('päevad on järjest ja reeglid kasvavad', () => {
    DAYS.forEach((d, i) => {
      expect(d.day).toBe(i + 1);
      if (i > 0) expect(d.rules.length).toBeGreaterThan(DAYS[i - 1].rules.length);
    });
  });

  it('kiri, millest võib saada visiit (kutsutud või vastamata), on visiidil oma jutuga, mitte kirja tekstiga', () => {
    // Vastamata kiri (v.a kiirabi juhtum) ja kutsutud patsient tulevad järgmisel päeval vastuvõtule. Ilma ridadeta
    // loeks patsient ette oma kirja või eriarsti e-konsultatsiooni vastuse.
    const silent = all.filter(([, p]) => p.remote && !remoteCorrect(p).includes('kiirabi') && !p.lines.length).map(([, p]) => p.id);
    expect(silent).toEqual([]);
  });

  it('terve (simulant) on alati KEELDU: diagnoosivalikus pärast kinnitavat templit tervet pole', () => {
    for (const d of DAYS) for (const c of allCases(d)) if (c.diagnosis === 'terve') expect(c.correct, c.id).toEqual(['keeldu']);
  });

  it('patsiendi ID-d on unikaalsed', () => {
    const ids = all.map(([, p]) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(all.map(([d, p]) => [p.id, d, p] as const))('%s: andmed on kooskõlas päeva reeglitega', (_id, d, p) => {
    // Õige tempel peab päeval saadaval olema
    p.correct.forEach((st) => expect(d.stamps).toContain(st));
    p.remote?.correct?.filter((st) => st !== 'vastuvott').forEach((st) => expect(d.stamps).toContain(st));
    if (p.remote) expect(d.day, 'kirjad alates PADI päevast').toBeGreaterThanOrEqual(INBOX_FROM_DAY);
    if (p.correct.includes('ekonsult') || p.remote?.correct?.includes('ekonsult')) expect(d.day).toBeGreaterThanOrEqual(EKONSULT_FROM_DAY);
    // Diagnoos peab olema päeva valikus
    if (d.diagnosis && p.diagnosis && d.diagnoses) expect(d.diagnoses).toContain(p.diagnosis);
    // Uurimise tulemused ainult päeval olemasolevate vahenditega
    Object.keys(p.exam ?? {}).forEach((t) => expect(d.tools).toContain(t));
    // Vastuolud viitavad olemasolevatele faktidele
    const facts = factsOf(p);
    if (p.uninsuredSince) expect(d.digilugu, 'ravikindlustust näeb ainult digiloos').toBe(true);
    p.discrepancies?.forEach((x) => x.facts.forEach((k) => expect(facts, `fakt ${k}`).toContain(k)));

    // Ainult kirjana tulnud patsient (PADI-sse logitakse ID-kaardiga) ei pea ID-kaarti näitama
    const id = p.documents.find((x) => x.kind === 'id');
    if (!id && p.remote && !p.followUps) return;
    expect(id, 'ID-kaart puudub').toBeDefined();
    const code = id!.fields.find((f) => f.fact === 'id.kood')!.value;
    const parsed = parseIdCode(code);
    expect(parsed?.checksumOk).toBe(true);

    // Isikukoodi sugu vastab alati välimusele: soo kontrollimine ei ole arsti töö (vt docs/CONTENT.md)
    expect(parsed!.sex).toBe(p.look.sex);

    // Aegunud ID-kaart → keeldumine peab olema õige otsus
    const expires = parseDmy(id!.fields.find((f) => f.fact === 'id.kehtiv')!.value);
    if (expires < new Date(d.date + 'T00:00:00Z')) expect(p.correct).toContain('keeldu');

    // Haige inimese otsus (töövõimetus- või hooldusleht, saatekiri, kiirabi…) vajab diagnoosi; tõend, retsepti
    // pikendus ja muu paber ei ole haigus ja diagnoosi ei küsi.
    const sickLeave = p.documents.some((x) => /töövõimetus|hooldus/i.test(x.title));
    const illness = p.correct.some((s) => s !== 'keeldu' && (sickLeave || s !== 'kinnita'));
    if (d.diagnosis && illness) expect(p.diagnosis, 'diagnoos puudub').toBeDefined();
  });

  it('telefoni lõpud viitavad olemasolevatele lõppudele', () => {
    DAYS.flatMap((d) => d.calls)
      .flatMap((c) => c.options)
      .forEach((o) => o.ending && expect(ENDINGS[o.ending]).toBeDefined());
  });
});

// ---------- Korduvad patsiendid ja saatused ----------
import { FATES, resolveFates } from '../src/content/fates';
import type { Effects } from '../src/content/types';
import { HOME_FLAGS } from '../src/rules/family';

function settableFlags(): Map<string, string[]> {
  // lipp → kust seda saab seada (diagnostika jaoks)
  const m = new Map<string, string[]>();
  const add = (e: Effects | undefined, src: string) => {
    if (e?.flag) m.set(e.flag, [...(m.get(e.flag) ?? []), src]);
  };
  HOME_FLAGS.forEach((flag) => add({ flag }, 'viimane õhtu')); // src/rules/family.ts settleHome
  Object.values(TAUGHT_FLAG).forEach((flag) => add({ flag }, 'resident Ats')); // päev 11 (src/rules/session.ts closeTwist)
  for (const d of DAYS) {
    for (const p of allCases(d)) {
      add(p.onCorrect, p.id);
      add(p.onWrong, p.id);
      add(p.onArrive, p.id);
      add(p.bribe?.accept, p.id);
      Object.entries(p.onStamp ?? {}).forEach(([st, e]) => add(e, `${p.id}:${st}`));
      p.discrepancies?.forEach((x) => add(x.onFound, p.id));
      // Vaktsiini pakkumine: veendunud patsient saab lipu (kohe või ootenimekirjast), ärritunu oma mõju.
      if (p.hesitant) {
        add({ flag: p.hesitant.flag }, p.id);
        p.hesitant.options.forEach((o) => add(o.effects, p.id));
      }
    }
    d.calls.forEach((c) => {
      c.options.forEach((o) => add(o.effects, 'call'));
      add(c.ignore.effects, 'call');
    });
    d.resistance?.forEach((r) => add(r.effects, 'resistance'));
  }
  // Lubadused: tulemuse lipp ja selle mõju.
  for (const id of PROMISE_IDS) {
    add({ flag: `lubadus:${id}:peetud` }, 'promise');
    add({ flag: `lubadus:${id}:murtud` }, 'promise');
    add(promiseRule(id).kept, 'promise');
    add(promiseRule(id).broken, 'promise');
  }
  return m;
}

describe('korduvad patsiendid', () => {
  const flags = settableFlags();

  it('iga haru tingimus on mängus saavutatav', () => {
    DAYS.forEach((d) =>
      d.patients.forEach((p) => {
        [p.ifFlag, p.ifNotFlag].forEach((f) => f && expect(flags.has(f), `${p.id}: lippu ${f} ei sea miski`).toBe(true));
        // haru peab sõltuma varasemast päevast
        if (p.ifFlag) {
          const srcDays = flags.get(p.ifFlag)!.map((src) => DAYS.find((x) => x.patients.some((q) => src.startsWith(q.id)))?.day ?? 0);
          expect(Math.min(...srcDays), `${p.id} sõltub sama või hilisema päeva otsusest`).toBeLessThan(d.day);
        }
      }),
    );
  });

  it('iga saatuse tingimus on saavutatav', () => {
    FATES.forEach((f) => f.outcomes.forEach((o) => o.when.forEach((fl) => expect(flags.has(fl), `${f.who}: ${fl}`).toBe(true))));
  });

  it('sama tegelase variandid samal päeval välistavad üksteist', () => {
    const stampSource = (fl: string) => flags.get(fl)?.find((s) => s.includes(':'))?.split(':')[0];
    for (const d of DAYS) {
      const byName = new Map<string, PatientCase[]>();
      d.patients.forEach((p) => byName.set(p.name, [...(byName.get(p.name) ?? []), p]));
      for (const [name, cases] of byName) {
        for (let i = 0; i < cases.length; i++)
          for (let j = i + 1; j < cases.length; j++) {
            const a = cases[i];
            const b = cases[j];
            const exclusive =
              (a.ifFlag && a.ifFlag === b.ifNotFlag) ||
              (b.ifFlag && b.ifFlag === a.ifNotFlag) ||
              (a.ifFlag && b.ifFlag && a.ifFlag !== b.ifFlag && stampSource(a.ifFlag) !== undefined && stampSource(a.ifFlag) === stampSource(b.ifFlag));
            expect(exclusive, `${name} päeval ${d.day}: ${a.id} ja ${b.id} võivad mõlemad ilmuda`).toBeTruthy();
          }
      }
    }
  });

  it('saatus valib esimese sobiva tulemuse', () => {
    const r = resolveFates(['hilda_suunatud', 'hilda_solvatud', 'urmas_paastetud']);
    expect(r.find((x) => x.fate.who === 'Hilda Tamm')?.outcome.text).toMatch(/kaks rohuta päeva/i);
    expect(r.find((x) => x.fate.who === 'Urmas Kivi')?.outcome.tone).toBe('good');
    expect(r.find((x) => x.fate.who === 'Endel Mets')).toBeUndefined();
  });
});

// ---------- Lood (arcs) ----------
import { TAUGHT_FLAG } from '../src/content/resident';
import { DILEMMA_NOTES } from '../src/content/dilemmas';
import { ARCS } from '../src/content/arcs';

describe('lood', () => {
  it('lugude id-d on unikaalsed ja visiidid on õigel päeval', () => {
    expect(new Set(ARCS.map((a) => a.id)).size).toBe(ARCS.length);
    for (const a of ARCS)
      for (const v of a.visits) {
        expect(v.id.startsWith(`d${v.day}-`), `${v.id} peaks algama d${v.day}-`).toBe(true);
        expect(DAYS[v.day - 1].patients, `${v.id} puudub päeva ${v.day} järjekorrast`).toContain(v);
      }
  });

  it('iga loo lipp algab loo id-ga', () => {
    const flags = settableFlags();
    for (const a of ARCS) {
      const used = [...a.visits.flatMap((v) => [v.ifFlag, v.ifNotFlag]), ...a.fates.flatMap((f) => f.when), ...(a.notes ?? []).map((n) => n.flag)];
      for (const f of used) if (f && flags.get(f)?.some((src) => a.visits.some((v) => src.startsWith(v.id)))) expect(f.startsWith(`${a.id}_`), f).toBe(true);
    }
  });

  it('soo tasakaal: korduvate tegelaste seas on mehi ja naisi võrdselt (±1), üks laps ja üks teismeline', () => {
    const looks = ARCS.map((a) => a.look);
    const women = looks.filter((l) => l.sex === 'N').length;
    expect(Math.abs(women - (looks.length - women))).toBeLessThanOrEqual(1);
    expect(looks.filter((l) => l.age === 'laps').length).toBeGreaterThanOrEqual(1);
    expect(looks.filter((l) => l.age === 'teismeline').length).toBeGreaterThanOrEqual(1);
  });
});

describe('lisaküsimused', () => {
  const all = DAYS.flatMap(allCases);
  it('igal patsiendil on täpselt kolm lisaküsimust (ainult kirjana tulnul võib neid mitte olla)', () => {
    for (const p of all) {
      if (p.remote && !p.followUps) continue;
      expect(p.followUps?.length, `${p.id}: lisaküsimusi`).toBe(3);
    }
  });
  it('halval küsimusel on tagajärg, heal ja tühjal mitte', () => {
    for (const p of all)
      for (const f of p.followUps ?? []) {
        if (f.value === 'halb') expect(f.effects, `${p.id}: „${f.question}" vajab mõju`).toBeTruthy();
        else expect(f.effects, `${p.id}: „${f.question}" on ${f.value}, aga tal on mõju`).toBeUndefined();
      }
  });
  it('mõnel patsiendil on kõik küsimused kasulikud, mõnel mitte ükski', () => {
    const useful = all.map((p) => (p.followUps ?? []).filter((f) => f.value === 'abi').length);
    expect(useful.filter((n) => n === 3).length).toBeGreaterThanOrEqual(3);
    expect(useful.filter((n) => n === 0).length).toBeGreaterThanOrEqual(3);
  });
});

describe('vaktsiinid', () => {
  const all = DAYS.flatMap((d) => allCases(d).map((p) => ({ d, p })));
  it('vaktsiini kartval patsiendil on üks veenev, üks ärritav ja üks neutraalne vastus', () => {
    const hesitant = all.filter(({ p }) => p.hesitant);
    expect(hesitant.length).toBeGreaterThanOrEqual(3);
    for (const { p } of hesitant) {
      const results = p.hesitant!.options.map((o) => o.result).sort();
      expect(results, p.id).toEqual(['arritatud', 'neutraalne', 'veendunud']);
      for (const o of p.hesitant!.options) expect(!!o.effects, `${p.id}: „${o.text}"`).toBe(o.result === 'arritatud');
    }
    // Veenev vastus ei ole alati samal kohal.
    expect(new Set(hesitant.map(({ p }) => p.hesitant!.options.findIndex((o) => o.result === 'veendunud'))).size).toBeGreaterThan(1);
  });
  it('vaktsiinijuhtumid on vaktsiinipäevadel ja tarned tulevad pärast esimest', () => {
    for (const { d, p } of all) if (p.vaccine || p.hesitant?.topic === 'vaktsiin') expect(d.day, p.id).toBeGreaterThanOrEqual(12);
    expect(DAYS[11].vaccineDelivery, 'päeva 12 esimene tarne').toBeGreaterThan(0);
    for (const d of DAYS) if (d.vaccineDelivery) expect(d.day).toBeGreaterThanOrEqual(12);
  });
  it('iga tasuta vaktsiini soov on märgitud (diagnoos „Ennetus")', () => {
    for (const { p } of all) if (p.diagnosis === 'ennetus' && p.correct.includes('kinnita')) expect(p.vaccine, p.id).toBe(true);
  });
});

describe('lõputekst', () => {
  it('kaalumisele jäänud MegaKliiniku pakkumine muudab „jätkub" teksti', () => {
    expect(endingText(ENDINGS.jatkub, [])).toMatch(/sa ei loobu/);
    expect(endingText(ENDINGS.jatkub, ['loobumine_kaalumisel'])).toMatch(/pakkumine, millele sa ei vastanudki/);
  });

  it('Helju 5. päeva visiit sõltub 1. päeva lehest', () => {
    const d5 = DAYS[4].patients.filter((p) => p.name === 'Helju Rebane');
    expect(d5.map((p) => p.ifFlag ?? `!${p.ifNotFlag}`).sort()).toEqual(['!helju_leht', 'helju_leht']);
  });
});

describe('kuulamine', () => {
  // Kõik lipud, mida sisu kuskil seab (juhtumid, kõned, õhtused tegevused, tõendite kopeerimine).
  const setFlags = new Set<string>();
  const addFx = (e?: { flag?: string }) => e?.flag && setFlags.add(e.flag);
  for (const d of DAYS) {
    for (const p of d.patients) {
      [p.onCorrect, p.onWrong, p.onArrive, p.bribe?.accept, ...Object.values(p.onStamp ?? {}), ...(p.followUps ?? []).map((f) => f.effects), ...(p.discrepancies ?? []).map((x) => x.onFound)].forEach(addFx);
      p.documents.forEach((doc) => doc.evidenceId && setFlags.add(`toend:${doc.evidenceId}`));
    }
    for (const c of d.calls) [...c.options.map((o) => o.effects), c.ignore.effects].forEach(addFx);
    d.resistance?.forEach((a) => addFx(a.effects));
  }
  // Auditi seatud lipud (src/rules/audit.ts applyAudit).
  ['auditeeritud', 'audit_puhas', 'audit_leiti', 'audit_altkaemaks'].forEach((f) => setFlags.add(f));
  // TI-abi vale soovituse järgimine (src/rules/session.ts decide).
  setFlags.add(AI_BLIND_FLAG);
  // Lubaduste tagajärjed (src/content/promises.ts).
  PROMISE_IDS.forEach((id) => addFx(promiseRule(id).broken));

  it('iga tõendi ja tunnistaja lipp on sisus kuskil saadaval', () => {
    for (const x of EVIDENCE) expect(setFlags, `${x.id}: ${x.from}`).toContain(x.from);
    // Tunnistaja (liitlane) tuleb sisu lippudest või peetud lubadusest; tingimusega tunnistaja (rõdul istuvad patsiendid) ei tule lipust.
    const promises = PROMISE_IDS.map((id) => `lubadus:${id}:peetud`);
    for (const w of WITNESSES) {
      expect(w.steps.length, w.id).toBeGreaterThanOrEqual(w.need ? 0 : (w.needed ?? 1));
      for (const f of w.steps) expect([...setFlags, ...promises], `${w.id}: ${f}`).toContain(f);
    }
  });

  it('väited viitavad olemasolevatele tõenditele ja tunnistajatele; tavalise väite saab ümber lükata', () => {
    const ev = new Set(EVIDENCE.map((e) => e.id));
    const wit = new Set(WITNESSES.map((w) => w.id));
    for (const c of CLAIMS) {
      c.refutedBy.forEach((id) => expect(ev, `${c.id}: ${id}`).toContain(id));
      c.witnesses.forEach((id) => expect(wit, `${c.id}: ${id}`).toContain(id));
      if (!c.attack) expect(c.refutedBy.length + c.witnesses.length, c.id).toBeGreaterThan(0);
      if (c.attack) expect(c.refutedBy, `${c.id}: rünnakut ei lükata tõendiga ümber`).toEqual([]);
      if (c.ifFlag) expect(setFlags, `${c.id}: ${c.ifFlag}`).toContain(c.ifFlag);
      if (c.orFlag) expect(setFlags, `${c.id}: ${c.orFlag}`).toContain(c.orFlag);
      // MegaKliiniku vastukäik tuleb kõigile ja on tõrjutav nii tõendi kui ka tunnistajaga.
      if (c.counter) {
        expect(c.attack, c.id).toBeFalsy();
        expect([c.ifFlag, c.ifNotFlag, c.ifAuditRisk, c.orFlag].filter((x) => x !== undefined), c.id).toEqual([]);
        expect(c.refutedBy.length * c.witnesses.length, c.id).toBeGreaterThan(0);
      }
    }
    // Vastukäigud on kuulamise viimased väited.
    const firstCounter = CLAIMS.findIndex((c) => c.counter);
    expect(firstCounter).toBeGreaterThan(0);
    expect(CLAIMS.slice(firstCounter).every((c) => c.counter)).toBe(true);
  });
});

describe('lipud', () => {
  it('iga lipp, mida sisu seab, viib kuhugi (märge, juhtum, kõne, tegevus, kuulamine, lõpp või saatus)', () => {
    const set = new Map<string, string>();
    const addFx = (where: string, e?: { flag?: string }) => e?.flag && set.set(e.flag, where);
    for (const d of DAYS) {
      for (const p of d.patients) {
        [p.onCorrect, p.onWrong, p.onArrive, p.bribe?.accept, ...Object.values(p.onStamp ?? {}), ...(p.followUps ?? []).map((f) => f.effects), ...(p.discrepancies ?? []).map((x) => x.onFound), ...(p.hesitant?.options ?? []).map((o) => o.effects), p.hesitant && { flag: p.hesitant.flag }].forEach((e) => addFx(p.id, e || undefined));
        p.documents.forEach((doc) => doc.evidenceId && set.set(`toend:${doc.evidenceId}`, p.id));
      }
      for (const c of d.calls) [...c.options.map((o) => o.effects), c.ignore.effects].forEach((e) => addFx(`päev ${d.day} kõne ${c.caller}`, e));
      d.resistance?.forEach((a) => addFx(`päev ${d.day} õhtu ${a.id}`, a.effects));
    }
    // Auditi seatud lipud (src/rules/audit.ts applyAudit).
    ['auditeeritud', 'audit_puhas', 'audit_leiti', 'audit_altkaemaks'].forEach((f) => set.set(f, 'audit'));

    const read = new Set<string>([
      'toendid_ajakirjanikule', // rules/vote.ts: ajakirjandus
      ...FLAG_NOTES,
      ...DILEMMA_NOTES.map((n) => n.flag), // tagajärg mõne päeva pärast õhtul
      ...ARCS.flatMap((a) => (a.notes ?? []).map((n) => n.flag)),
      ...FATES.flatMap((f) => f.outcomes.flatMap((o) => o.when)),
      ...Object.values(ENDINGS).flatMap((e) => (e.variants ?? []).map((v) => v.flag)),
      ...CLAIMS.flatMap((c) => [c.ifFlag, c.orFlag]),
      ...EVIDENCE.map((x) => x.from),
      ...WITNESSES.flatMap((w) => w.steps),
      'joulud_kodus', 'kaardid_saadetud', // content/holidays.ts: pühade filmid
      'isadus_kohver', // rules/evening.ts: kes kohvri ära andis, kannab mähkmeid kaenla all
      'leida_laupaev', // content/hearing/evidence.ts: Leida annab ühe murtud lubaduse andeks
      ...DAYS.flatMap((d) => [
        ...d.patients.flatMap((p) => [p.ifFlag, p.ifNotFlag]),
        ...d.calls.flatMap((c) => [(c as { ifFlag?: string }).ifFlag, (c as { ifNotFlag?: string }).ifNotFlag]),
        ...(d.resistance ?? []).map((a) => a.ifFlag),
      ]),
    ].filter((f): f is string => !!f));
    const dead = [...set].filter(([f]) => !read.has(f)).map(([f, where]) => `${f} (${where})`);
    expect(dead).toEqual([]);
  });
});
