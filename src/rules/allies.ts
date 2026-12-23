// Liitlased: nimega inimesed, kes tulevad kuulamisele sinu eest rääkima (src/content/hearing/evidence.ts).
import { WITNESSES, type Witness } from '../content/hearing/evidence';
import type { ResistanceAction } from '../content/types';
import { localeTag, t } from '../i18n';
import type { GameState } from '../state/gameState';

const stepsDone = (w: Witness, s: Pick<GameState, 'flags'>) => w.steps.filter((f) => s.flags.includes(f)).length;

/** Lipud, mis selle liitlase kindlasti sinu poole toovad (eelseaded ja testid). */
export const winningSteps = (w: Witness): string[] => w.steps.slice(0, w.needed ?? 1);

export const isAlly = (w: Witness, s: GameState): boolean => !w.lost?.(s) && (w.need ? w.need(s) : stepsDone(w, s) >= (w.needed ?? 1));
/** Kes tuleb praeguse seisuga kuulamisele sinu eest rääkima. */
export const alliesOf = (s: GameState): Witness[] => WITNESSES.filter((w) => isAlly(w, s));

/** Mida see tegevus liitlase võitmiseks teeb: seatud lipp või täidetud lubadus. */
const stepOf = (a: ResistanceAction) => [a.effects.flag, a.keeps && `lubadus:${a.keeps}:peetud`];

/** Liitlane, kellele see õhtune tegevus lähemale viib. Seisuga `s` ainult siis, kui ta pole veel sinu poolel ega kaotatud. */
export function allyStep(a: ResistanceAction, s?: GameState): { ally: Witness; n: number; needed: number } | undefined {
  const ally = WITNESSES.find((w) => w.steps.some((f) => stepOf(a).includes(f)));
  if (!ally || (s && (isAlly(ally, s) || ally.lost?.(s)))) return undefined;
  return { ally, n: (s ? stepsDone(ally, s) : 0) + 1, needed: ally.needed ?? 1 };
}

/** Tuttavad, kes võivad veel sinu poolele tulla, ja mis neile loeb. */
export function hopefuls(s: GameState): { ally: Witness; way: string }[] {
  return WITNESSES.flatMap((w) => {
    const { hope } = w;
    if (!hope || isAlly(w, s) || w.lost?.(s) || s.day > hope.until || (hope.met && !s.flags.includes(hope.met))) return [];
    return [{ ally: w, way: hope.way(stepsDone(w, s), w.needed ?? 1) }];
  });
}

/** Kelle toetuse arst kaotas (nt sõna jäi pidamata). */
export const lostAllies = (s: GameState): Witness[] => WITNESSES.filter((w) => w.lost?.(s));

/** Sellest päevast räägitakse patsientidest, kes Toompeale sõidavad: varem võib nende lugude seis veel muutuda. */
const PATIENTS_FROM = 28;

/** Täna juurde tulnud liitlased: üks öine rida kõigi kohta. */
export function newAllyNotes(s: GameState): string[] {
  const joined = alliesOf(s).filter((w) => !s.flags.includes(`liitlane:${w.id}`) && !(w.need && s.day < PATIENTS_FROM));
  if (!joined.length) return [];
  s.flags.push(...joined.map((w) => `liitlane:${w.id}`));
  return [t('evening.newAlly', { names: new Intl.ListFormat(localeTag(), { type: 'conjunction' }).format(joined.map((w) => w.name)) })];
}
