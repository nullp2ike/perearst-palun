// Kes varasematest patsientidest täna meelde tuleb (sisu: src/content/echo.ts). Valik sõltub ainult seemnest ja otsustest,
// nii et pooleli päev ja salvestuse jätkamine toovad samad inimesed.
import { DAYS, findCase } from '../content/days';
import { MOODS, moodOf, parseEcho, toldBy, type Echo } from '../content/echo';
import { dailyMessages, extraMessages, parseMessageId } from '../content/messages';
import { fillerCase, fillerKey } from '../content/sameDay';
import type { DayContent, PatientCase } from '../content/types';
import type { GameState } from '../state/gameState';
import { allCases } from './alternates';
import { hash } from './hash';
import { fillerModeOn, todaysNote } from './nurse';

export const ECHO = {
  /** Nii mitu päeva peab eelmisest visiidist möödas olema. */
  after: 3,
  /** Vabale ajale tuleb tuttav igal nii mitmendal päeval, kirjas mainitakse tuttavat samuti. */
  every: 2,
  /** Neil päevadel on tuttaval kindel aeg, et ka rahulik lugeja teda kohtaks; tema asemel ootab vaba aega see tavaline patsient. */
  booked: { 8: 'd8-priit', 12: 'd12-rein', 16: 'd16-kerli', 20: 'd20-aino' } as Readonly<Record<number, string>>,
};

type Memory = Pick<GameState, 'seed' | 'history' | 'flags'>;

let once: Set<string> | undefined;
/** Nimed, kes on kogu sisus ainult korra (ei ole loo tegelased ega tule ise tagasi). */
function oneOffs(): Set<string> {
  if (once) return once;
  const count = new Map<string, number>();
  for (const d of DAYS) for (const c of allCases(d)) count.set(c.name, (count.get(c.name) ?? 0) + 1);
  return (once = new Set([...count].filter(([, n]) => n === 1).map(([name]) => name)));
}

/** Vahetas nimistut või on juba teise arsti nimistus: tagasi ei tule. */
const ELSEWHERE = new Set(['d15-aivar', 'd24-rasmus']);

/** Tavaline tööealine patsient, kes käis ise kohal ja kelle jutt sai ühe visiidiga läbi. */
export function canReturn(c: PatientCase): boolean {
  return (
    oneOffs().has(c.name) && !ELSEWHERE.has(c.id) && !parseEcho(c.id).echo && !c.hesitant && !Object.values(c.onStamp ?? {}).some((e) => e?.flag) && !c.recurring && !c.ifFlag && !c.remote && !c.language && !c.companion && !c.uninsuredSince && !c.dlSubject && !c.bribe && !c.condition && !c.discrepancies?.length &&
    (c.look.age === 'noor' || c.look.age === 'kesk') && c.documents[0]?.kind === 'id' && c.documents[0].fields.some((f) => f.value === c.name) && !c.correct.includes('kiirabi') && c.diagnosis !== 'kopsupoletik'
  );
}

/** Patsiendid, keda võib täna meenutada, seemne järgi segatud. Keda on juba meenutatud, seda enam mitte. */
function remembered(s: Memory, day: number, today: Set<string>): { echo: Echo; who: PatientCase }[] {
  if (!s.seed) return [];
  const used = new Set(s.history.flatMap((h) => parseEcho(h.caseId).echo?.caseId ?? []));
  return s.history
    .filter((h) => h.day <= day - ECHO.after && h.stamp !== 'kiirabi' && !h.interrupted && !used.has(h.caseId))
    .flatMap((h) => {
      const who = findCase(h.caseId);
      return who && !today.has(who.name) && canReturn(who) ? [{ echo: { mood: moodOf(h), caseId: h.caseId }, who }] : [];
    })
    .sort((a, b) => hash(`${s.seed}:${day}:kaja:${a.who.id}`) - hash(`${s.seed}:${day}:kaja:${b.who.id}`));
}

/** Tänase vaba aja tuttav (või mitte keegi). */
export function returningCaller(day: DayContent, s: Memory, today: PatientCase[]): PatientCase | undefined {
  if (day.dayLength || day.day % ECHO.every) return undefined;
  const who = remembered(s, day.day, new Set(today.map((p) => p.name)))[0];
  return who && fillerCase(day, fillerKey(fillerModeOn(day, s), `${s.seed}.kaja`), who);
}

/** Päeva kirjad: igapäevased ja mõnel päeval ühe asemel õde Maie märkmed. */
export function todaysMessages(day: DayContent, s: Memory): PatientCase[] {
  const out = patientMessages(day, s);
  const note = todaysNote(day, s);
  if (!note) return out;
  // Hommikused kirjad jäävad: Maie märkmed tulevad päeva jooksul saabuva kirja asemel.
  const at = out.map((c, i) => (c.remote!.atMinute ? i : -1)).filter((i) => i >= 0).at(-1);
  return at === undefined ? [...out, note] : out.map((c, i) => (i === at ? note : c));
}

/** Ülepäeviti on ühe kirjutaja tuttav juba arsti juures käinud. */
function patientMessages(day: DayContent, s: Memory): PatientCase[] {
  const out = dailyMessages(day, s.seed);
  // Äge oht ega e-posti teel tulnud võõras andmesoov ei alga jutuga naabrist.
  const i = out.findIndex((c) => !c.correct.includes('kiirabi') && c.remote!.channel !== 'epost');
  if (i < 0 || day.day % ECHO.every === 0) return out;
  const who = remembered(s, day.day, new Set(day.patients.map((p) => p.name)))[0];
  if (who) out[i] = toldBy(out[i], who.echo, who.who, parseMessageId(out[i].id)!.day);
  return out;
}

/** Paigutuse kontrollile: iga suhtumise pikima jutuga tuttav ja pikim kiri, mis algab jutuga tuttavast. */
export function echoSamples(day: DayContent): PatientCase[] {
  const size = (c: PatientCase) => JSON.stringify([c.lines, c.remote?.text, c.documents, c.reply]).length;
  const longest = (xs: PatientCase[]) => xs.reduce((a, b) => (size(b) > size(a) ? b : a));
  const whos = DAYS.flatMap((d) => allCases(d)).filter(canReturn);
  return MOODS.flatMap((mood) => [
    longest(whos.flatMap((who) => [0, 1, 2].map((i) => fillerCase(day, fillerKey('maie', `${i}.kaja`), { echo: { mood, caseId: who.id }, who })))),
    longest([1, 2, 3, 4, 5, 6].flatMap((seed) => extraMessages(day, seed).filter((c) => c.lines.length && c.remote!.channel !== 'epost').flatMap((c) => [0, 1].map((v) => toldBy(c, { mood, caseId: 'd4-kristel' }, findCase('d4-kristel')!, v))))),
  ]);
}
