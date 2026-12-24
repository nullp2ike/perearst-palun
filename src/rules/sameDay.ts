// Vabad ajad: kui arst jõuab graafikust ette, kutsub Maie korraga sisse nii mitu vaba aega ootavat hommikul helistanut, kui mahub.
// Päeva koormus kasvab nii mängija tempoga: kiire arst saab rohkem patsiente, aeglane ei saa ühtegi lisa.
// Tulijad on src/content/sameDay.ts; laud ja simulaator küsivad `DaySession.offerFreeSlot()` iga patsiendi järel.
import { findCase } from '../content/days';
import { FILLER_PREFIX, fillerCase, fillerKey, fillerKind } from '../content/sameDay';
import type { DayContent, PatientCase } from '../content/types';
import type { GameState } from '../state/gameState';
import { DIFFICULTY, difficultyOf } from './difficulty';
import { fillerModeOn } from './nurse';

export const SAME_DAY = {
  /**
   * Vastuvõtuaeg (mängu-minutites), mis peab jääma iga ootaja ja uue tulija kohta, enne kui Maie kedagi juurde kutsub:
   * arsti tänane keskmine visiit korda `margin`, aga vähemalt `minutes`.
   */
  minutes: 45,
  margin: 1.2,
  /** Maie kutsub juurde alles siis, kui ootesaalis on nii vähe inimesi (ka hiljem tulema lubatud ilma ajata tulijad). */
  waiting: 1,
  /** Arvutitöö päeval: nii palju aega jäetakse iga lahendamata kirja jaoks enne kella nelja (kirjad ei tohi jääda ületunniks). */
  messageMinutes: 18,
  /** Kõige rohkem helistanuid päevas (lisaks päeva enda ootajad, src/content/standby.ts). */
  max: 6,
};

/** Mitu viimast päeva tagasi vaadatakse, et eile kuuldud jutt täna uuesti ei tuleks. */
const RECENT_DAYS = 3;
/** Mitme sama liiki kandidaadi seast valitakse see, kes kordab kõige vähem. */
const CANDIDATES = 40;

const said = (c: PatientCase): string[] => c.lines.map((l) => l.text);
const lastName = (c: PatientCase) => c.name.split(' ').at(-1)!;
const small = (c: PatientCase): string[] => [...(c.followUps ?? []).map((f) => f.answer), c.reply?.[c.correct[0]] ?? ''];

/**
 * Tänased vaba aja ootajad järjekorras. Lühikesel päeval (kuulamise päev) ja rahulikus tempos neid pole. Nimed ei kordu: ei tänaste ega
 * varem nähtud patsientidega. Seeme määrab iga koha liigi; sama liiki kandidaatidest tuleb see, kelle jutt, nimed ja vastused
 * kordavad kõige vähem tänaseid tulijaid ja viimastel päevadel nähtuid.
 */
export function sameDayPool(day: DayContent, s: Pick<GameState, 'seed' | 'flags' | 'difficulty' | 'history'>, today: PatientCase[]): PatientCase[] {
  if (day.dayLength || !DIFFICULTY[difficultyOf(s)].freeSlots) return [];
  const names = new Set([...today.map((p) => p.name), ...s.flags.filter((f) => f.startsWith('nahtud:')).map((f) => f.slice('nahtud:'.length))]);
  const firsts = new Set([...names].map((n) => n.split(' ')[0]));
  const recent = s.history
    .filter((h) => h.day < day.day && h.day >= day.day - RECENT_DAYS && h.caseId.startsWith(FILLER_PREFIX))
    .flatMap((h) => findCase(h.caseId) ?? []);
  const old = new Set(recent.flatMap((c) => [...said(c), ...small(c)]));
  const lines = new Set(today.flatMap(said));
  const lasts = new Set(today.map(lastName));
  const rest = new Set<string>();
  const count = (xs: string[], seen: Set<string>) => xs.filter((x) => seen.has(x)).length;
  const repeats = (c: PatientCase) =>
    1000 * count(said(c), lines) + 100 * count(said(c), old) + 30 * count([c.name.split(' ')[0]], firsts) + 20 * count([lastName(c)], lasts) + 10 * count(small(c), rest) + count(small(c), old);

  const mode = fillerModeOn(day, s);
  const keys = Array.from({ length: 300 }, (_, i) => fillerKey(mode, `${s.seed}.${i}`));
  const out: PatientCase[] = [];
  for (let n = 0; n < SAME_DAY.max; n++) {
    const kind = fillerKind(day, keys[n]);
    let best: { c: PatientCase; cost: number } | undefined;
    let tried = 0;
    for (const key of keys) {
      if (fillerKind(day, key) !== kind) continue;
      const c = fillerCase(day, key);
      if (names.has(c.name)) continue;
      const cost = repeats(c);
      if (!best || cost < best.cost) best = { c, cost };
      if (!cost || ++tried >= CANDIDATES) break;
    }
    if (!best) continue;
    const { c } = best;
    out.push(c);
    names.add(c.name);
    firsts.add(c.name.split(' ')[0]);
    lasts.add(lastName(c));
    for (const x of said(c)) lines.add(x);
    for (const x of small(c)) rest.add(x);
  }
  return out;
}
