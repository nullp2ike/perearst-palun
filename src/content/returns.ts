// Vale otsus tuleb tagasi: patsient, kes jäi abita või sai asjata ravimi või uuringu, on mõne päeva pärast uuesti ukse taga
// ja nüüd on mure teine. Tuleb ainult siis, kui mängija ise nii otsustas (lipp `jalg:<nimi>` esimese visiidi templist).
// Maie ega laud ei ütle, et ta on varem käinud: seda peab mängija ise mäletama.
import { t, type TKey } from '../i18n';
import { referralRequest, rxRequest } from './helpers';
import { STREP_POSITIVE } from './reference';
import type { Diagnosis, Document, PatientCase, Stamp, Tool } from './types';

interface Return {
  key: string;
  /** Esimene visiit ja vale otsus, mille järel ta tagasi tuleb. */
  of: string;
  after: Stamp[];
  day: number;
  correct: Stamp;
  diagnosis?: Diagnosis;
  referral?: PatientCase['referral'];
  exam: Tool[];
  /** Milline paber tal kaasas on. */
  request: 'ravim' | 'saatekiri';
  /** Digiloo sissekanne esimesest visiidist. */
  record?: { date: string; fact: string };
  pale?: true;
  /** Palavikku pole, aga ta peab saama abi samal päeval (või, `false`, võib oodata). */
  acute?: boolean;
}

export const RETURNS: Return[] = [
  { key: 'rein', of: 'd4-rein', after: ['kinnita', 'keeldu'], day: 7, correct: 'saatekiri', diagnosis: 'kopsupoletik', exam: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel'], request: 'ravim', pale: true },
  { key: 'moonika', of: 'd10-moonika', after: ['saatekiri'], day: 13, correct: 'keeldu', exam: ['kraadiklaas', 'stetoskoop', 'vererohk', 'nagemine'], request: 'saatekiri', record: { date: '2027-01-05', fact: 'dl.mrt' }, acute: false },
  { key: 'silver', of: 'd11-silver', after: ['kinnita'], day: 15, correct: 'saatekiri', diagnosis: 'pohjus_tundmatu', referral: 'uuring', exam: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel'], request: 'ravim' },
  { key: 'tiina', of: 'd16-tiina', after: ['keeldu'], day: 19, correct: 'kiirabi', diagnosis: 'pohjus_tundmatu', exam: ['kraadiklaas', 'stetoskoop', 'spaatel'], request: 'ravim', pale: true },
  { key: 'koit', of: 'd17-koit', after: ['kinnita'], day: 20, correct: 'saatekiri', diagnosis: 'pohjus_tundmatu', referral: 'eriarst', exam: ['kraadiklaas', 'stetoskoop', 'vererohk'], request: 'ravim', record: { date: '2027-01-12', fact: 'dl.retsept' }, acute: true },
  { key: 'uno', of: 'd21-uno', after: ['kinnita', 'keeldu'], day: 24, correct: 'kiirabi', diagnosis: 'pohjus_tundmatu', exam: ['kraadiklaas', 'stetoskoop', 'vererohk', 'pulsoks'], request: 'ravim', record: { date: '2027-01-14', fact: 'dl.hb' }, pale: true },
  { key: 'urmet', of: 'd22-urmet', after: ['kinnita'], day: 25, correct: 'keeldu', exam: ['kraadiklaas', 'stetoskoop', 'spaatel', 'pulsoks'], request: 'ravim', acute: true },
  { key: 'helmut', of: 'd24-helmut', after: ['keeldu'], day: 27, correct: 'kiirabi', diagnosis: 'pohjus_tundmatu', exam: ['kraadiklaas', 'stetoskoop', 'vererohk', 'pulsoks'], request: 'ravim', pale: true },
];

export const returnFlag = (r: Pick<Return, 'key'>) => `jalg:${r.key}`;
const FACT: Partial<Record<Tool, string>> = { kraadiklaas: 'exam.temp', stetoskoop: 'exam.kops', vererohk: 'exam.rr', spaatel: 'exam.kurk', pulsoks: 'exam.spo2' };

/** Teine visiit: nimi, nägu ja ID-kaart on samad mis esimesel. */
function returnCase(r: Return, first: PatientCase): PatientCase {
  const x = (k: string) => t(`jalg.${r.key}.${k}` as TKey);
  const paper: Document = r.request === 'ravim' ? rxRequest(first.name, x('paper'), x('reason')) : referralRequest(first.name, x('paper'), x('reason'));
  return {
    id: `d${r.day}-${r.key}-tagasi`,
    name: first.name,
    look: { ...first.look, pale: r.pale },
    recurring: true,
    ...(r.acute === undefined ? {} : { acute: r.acute }),
    ifFlag: returnFlag(r),
    lines: [{ text: x('line.0') }, { text: x('line.1') }],
    wants: x('wants'),
    documents: [first.documents[0], paper],
    ...(r.record ? { digilugu: [{ date: r.record.date, text: x('record'), fact: r.record.fact }] } : {}),
    exam: { ...Object.fromEntries(r.exam.map((tool) => [tool, { result: x(`exam.${tool}`), ...(FACT[tool] ? { fact: FACT[tool] } : {}) }])), ...(r.key === 'tiina' ? { streptotest: STREP_POSITIVE } : {}) },
    correct: [r.correct],
    ...(r.diagnosis ? { diagnosis: r.diagnosis } : {}),
    ...(r.referral ? { referral: r.referral } : {}),
    followUps: [0, 1, 2].map((i) => ({ question: x(`fu.${i}.q`), answer: x(`fu.${i}.a`), value: i < 2 ? ('abi' as const) : ('tühi' as const) })),
    wrongReason: x('wrong'),
    // Teine kord õigesti: usaldus tuleb osalt tagasi.
    onCorrect: { listSize: 4 },
    onWrong: { listSize: -12, burnout: 4 },
    reply: { [r.correct]: x('reply.hea'), kinnita: x('reply.kinnita') },
  };
}

/** Lisab päevale tagasitulijad ja esimesele visiidile lipu, mis nad toob. `find` leiab esimese visiidi. */
export function withReturns<D extends { day: number; patients: PatientCase[] }>(day: D, find: (id: string) => PatientCase | undefined): D {
  const patients = day.patients.map((p) => {
    const r = RETURNS.find((x) => x.of === p.id);
    return r ? { ...p, onStamp: { ...p.onStamp, ...Object.fromEntries(r.after.map((st) => [st, { ...p.onStamp?.[st], flag: returnFlag(r) }])) } } : p;
  });
  for (const r of RETURNS.filter((x) => x.day === day.day)) patients.splice(2, 0, returnCase(r, find(r.of)!));
  return { ...day, patients };
}
