// Gripivaktsiini puudus: riskirühma doose tuleb hilinenud partiidena, kapp võib olla tühi.
// Päris 2026/27 hooajal tuli tarne hiljaks ja osade kaupa (oktoober, november, jaanuar);
// detsembris lõppesid riskirühma varud ja eritarne tuli võõrkeelsetes pakendites. Mängus on ajajoon nihutatud.
import type { DayContent, PatientCase } from '../content/types';
import { t } from '../i18n';
import { addPrevention, type GameState } from '../state/gameState';

/** Vaktsiinid (ja doosid ülaribal) alates sellest päevast. */
export const VACCINE_FROM_DAY = 12;

/** Patsient küsib tasuta vaktsiini ja reegli järgi kuulub talle (riskirühm). */
export const eligible = (p: PatientCase) => !!p.vaccine && p.correct.includes('kinnita');

/**
 * Juhtum nii, nagu see täna laua taha jõuab: kui riskirühma patsient tuleb vaktsiinile ja kapp on tühi,
 * on õige otsus KEELDU (ootenimekiri). Muidu sama juhtum.
 */
export function vaccineCase(p: PatientCase, s: GameState): PatientCase {
  if (!eligible(p) || s.vaccines > 0) return p;
  return {
    ...p,
    correct: ['keeldu'],
    wrongReason: t('vaccine.emptyWrong', { name: p.name }),
    reply: { ...p.reply, keeldu: t('vaccine.waitReply') },
  };
}

export interface Delivery {
  doses: number;
  /** Ootenimekirjast vaktsineeritud (nimed). */
  served: string[];
}

/** Hommikune tarne: doosid kappi, ootenimekiri saab esimesena. Iga päeva tarne tuleb ainult üks kord. */
export function deliver(s: GameState, day: DayContent): Delivery | undefined {
  const doses = day.vaccineDelivery;
  const key = `tarne:${day.day}`;
  if (!doses || s.flags.includes(key)) return undefined;
  s.flags.push(key);
  s.vaccines += doses;
  const served: string[] = [];
  while (s.vaccines > 0 && s.vaccineWaiting.length) {
    const w = s.vaccineWaiting.shift()!;
    s.vaccines--;
    served.push(w.name);
    // Ootenimekirjas on ainult riskirühm (ja veendunud kõhkleja): see on ennetus nagu laua taga antud doos.
    addPrevention(s);
    if (w.flag && !s.flags.includes(w.flag)) s.flags.push(w.flag);
  }
  return { doses, served };
}
