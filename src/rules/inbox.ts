// Perearsti päev jaguneb: vastuvõtt ja arvutitöö (PADI kirjad, e-konsultatsioonid). Vt docs/CONTENT.md „Arvutitöö".
import type { DayContent, PatientCase, Stamp } from '../content/types';

/** Päevast 6 (esmaspäev, PADI avaneb): vastuvõtt lõpeb kell 14 ja siis algab arvutitöö. */
export const INBOX_FROM_DAY = 6;
/** E-konsultatsioon eriarstile on templiribal päevast 13. */
export const EKONSULT_FROM_DAY = 13;
/** Vastuvõtu lõpp (mängu-minut, 0 = 08:00): 14:00. */
export const VISITS_END = 360;
/**
 * Kirja lugemine on kiirem kui vastuvõtt (pole tervitamist, riietumist ega uste vahet): arvutis liigub kell aeglasemalt.
 * Mängu-minuteid reaalajas sekundis (vastuvõtul `CLOCK_SPEED`).
 */
export const INBOX_CLOCK_SPEED = 0.5;
/** Iga kiri, mille arst avab pärast kella nelja: läbipõlemine kasvab. */
export const LATE_BURNOUT = 1;
/** Nii palju aega (mängu-minutit) peab kella neljani olema, et tühja postkasti tuleks veel üks lisakiri. */
export const EXTRA_MESSAGE_TIME = 35;
/** Vastamata kiri: patsient tuleb järgmisel tööpäeval ise kohale, on pahane ja räägib sellest teistelegi. */
export const UNANSWERED_PENALTY = -3;
/**
 * Õigesti kaugelt lahendatud kiri: patsient ei pidanud kohale tulema ja räägib sellest teistele (nimistu, mitte raha).
 * Kutse vastuvõtule seda ei anna.
 */
export const ANSWERED_REWARD = 1;
/** E-konsultatsiooni hind uuringufondist (Tervisekassa teenus 3039, 2023: 27,46 €). Tagasi lükatud e-konsultatsiooni eest ei maksta. */
export const EKONSULT_COST = 27;

/** Tänase vastuvõtu lõpp mängu-minutites. Arvutitööta päeval kogu päev. */
export function visitsEnd(day: DayContent, dayLength: number): number {
  return Math.min(dayLength, day.visitsEnd ?? (day.day >= INBOX_FROM_DAY ? VISITS_END : dayLength));
}

/** Õiged vastused kirja peale. */
export function remoteCorrect(c: PatientCase): Stamp[] {
  return c.remote?.correct ?? c.correct;
}

/**
 * Kas vastuvõtule kutsumine on lubatud: kiri, mille mure pole äge oht. Kutsutu tuleb homme ja siis otsustab arst
 * tavaliste reeglite järgi (see võtab homme aega, kuigi kirja oleks saanud vahel ka kaugelt lahendada).
 */
export function canInvite(c: PatientCase): boolean {
  const r = c.remote;
  if (!r) return false;
  if (r.noInvite) return remoteCorrect(c).includes('vastuvott');
  return remoteCorrect(c).includes('vastuvott') || !remoteCorrect(c).includes('kiirabi');
}

/** Kirja vaade otsustamiseks: kirjale kehtivad õiged vastused ja põhjendus; läbivaatust pole. */
export function remoteView(c: PatientCase): PatientCase {
  const r = c.remote!;
  return {
    ...c,
    correct: remoteCorrect(c),
    wrongReason: r.wrongReason ?? c.wrongReason,
    reply: r.reply ?? c.reply,
    // Õe märkmetes on diagnoos juba kirjas: arst ainult kinnitab.
    ...(r.channel === 'ode' ? { diagnosis: undefined } : {}),
    exam: undefined,
    auditTool: undefined,
    lines: [{ text: r.text }],
  };
}

/** Vastuvõtul (kutsutud või vastamata kiri): kiri on nüüd tavaline visiit; ridadeta kirja tekst on tema jutt. */
export function inPersonView(c: PatientCase): PatientCase {
  if (!c.remote) return c;
  return { ...c, remote: undefined, lines: c.lines.length ? c.lines : [{ text: c.remote.text }] };
}
