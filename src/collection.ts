// Lõppude kogu: millised lõpud ja tegelaste saatused mängija on oma mängudes näinud (brauseris, üle mängude).
// Tiitli „🏆 Lõpud" aken näitab avatud ja veel avamata lõppe: põhjus mängida kuu uuesti teistmoodi läbi.
// Loeb ainult päris mänge: eelvaated (?kuulamine, ?paev) ja testija valikud ei ava midagi.
import { ENDINGS } from './content/endings';
import { FATES, resolveFates, type Fate, type FateOutcome } from './content/fates';

import { DOCTORS } from './content/doctor';
import { ACCURATE, type DoctorId } from './rules/doctors';

const KEY = 'perearst-palun.collection';

export interface Collection {
  /** Nähtud lõppude id-d (`ENDINGS` võtmed). */
  endings: string[];
  /** Nähtud saatused: `fateKey`. */
  fates: string[];
  /** Mõni mäng jõudis kuu lõpuni ja vähemalt `ACCURATE` otsustest olid õiged. */
  accurate?: true;
  /** Mõni mäng jõudis kuu lõpuni ja kuulamisele (ka siis, kui viimane audit võttis pärast seda loa). */
  month?: true;
}

/** Lõpud, mida kogus loetakse. `jatkub` on ainult lühema demo lõpp (päris mängus järgneb kuulamine). */
export const COLLECTIBLE_ENDINGS = Object.keys(ENDINGS).filter((id) => id !== 'jatkub');

/** Saatuse püsiv tunnus: tegelase id ja tingimuseks olevad lipud (ei sõltu tekstist ega keelest). */
export const fateKey = (fate: Fate, outcome: FateOutcome): string => `${fate.id}:${outcome.when.join('+')}`;

export function loadCollection(): Collection {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Collection>;
    return {
      endings: Array.isArray(raw.endings) ? raw.endings.filter((x) => typeof x === 'string') : [],
      fates: Array.isArray(raw.fates) ? raw.fates.filter((x) => typeof x === 'string') : [],
      ...(raw.accurate === true ? { accurate: true as const } : {}),
      ...(raw.month === true ? { month: true as const } : {}),
    };
  } catch {
    return { endings: [], fates: [] };
  }
}

/** Valitavad arstid. Enamik tingimusi loetakse nähtud lõppudest, nii et ka varem mängitud mängud avavad neid. */
export function unlockedDoctors(c = loadCollection()): DoctorId[] {
  const seen = c.endings.map((id) => ENDINGS[id]).filter(Boolean);
  const open: Partial<Record<DoctorId, boolean>> = {
    keeled: seen.length > 0,
    valve: !!c.month || seen.some((e) => !e.early),
    audiitor: !!c.accurate,
    kohalik: seen.some((e) => e.good),
  };
  return DOCTORS.filter((d) => !d.unlock || open[d.id]).map((d) => d.id);
}

/** Mida lõpp kogusse lisas; `doctors` puudub, kui ühtegi arsti ei avanenud. */
export interface Found {
  ending: boolean;
  fates: number;
  doctors?: DoctorId[];
}

/**
 * Mäng jõudis lõppu `id`: lõpp ja (kui arst jäi praksisesse) tegelaste saatused lähevad kogusse. Tagastab uued.
 * `heard`: kuulamine on peetud, seega kuu on läbi ka siis, kui viimane audit võttis arstilt loa.
 */
export function recordEnding(id: string, flags: string[], stats?: { correct: number; seen: number }, heard = false): Found {
  const c = loadCollection();
  const before = unlockedDoctors(c);
  const e = ENDINGS[id];
  const newEnding = !!e && COLLECTIBLE_ENDINGS.includes(id) && !c.endings.includes(id);
  if (newEnding) c.endings.push(id);
  let fates = 0;
  if (e?.early && heard) c.month = true;
  if (e && (heard || !e.early)) {
    if (stats?.seen && stats.correct / stats.seen >= ACCURATE) c.accurate = true;
  }
  // Varajase lõpu järel saatusi ei näidata (vt runEnding): neid ei loeta ka kogusse.
  if (e && !e.early) {
    for (const { fate, outcome } of resolveFates(flags)) {
      const k = fateKey(fate, outcome);
      if (!c.fates.includes(k)) {
        c.fates.push(k);
        fates++;
      }
    }
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* privaatrežiim: kogu kehtib selle seansi lõpuni */
  }
  const doctors = unlockedDoctors(c).filter((d) => !before.includes(d));
  return { ending: newEnding, fates, ...(doctors.length ? { doctors } : {}) };
}

/** Kogu suurus tiitli nupule ja aknale. */
export function collectionCounts(c = loadCollection()) {
  const known = new Set(FATES.flatMap((f) => f.outcomes.map((o) => fateKey(f, o))));
  return {
    endings: c.endings.filter((id) => COLLECTIBLE_ENDINGS.includes(id)).length,
    endingsTotal: COLLECTIBLE_ENDINGS.length,
    fates: c.fates.filter((k) => known.has(k)).length,
    fatesTotal: known.size,
  };
}
