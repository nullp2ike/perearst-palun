import type { Diagnosis, Stamp, Tool } from './types';

export const STAMP_LABEL: Record<Stamp, string> = {
  kinnita: 'KINNITA',
  keeldu: 'KEELDU',
  saatekiri: 'SAATEKIRI',
  kiirabi: 'KIIRABI',
};

export const STAMP_MARK: Record<Stamp, string> = {
  kinnita: 'KINNITATUD',
  keeldu: 'KEELATUD',
  saatekiri: 'SUUNATUD',
  kiirabi: '112',
};

export const TOOL_LABEL: Record<Tool, { icon: string; name: string }> = {
  kraadiklaas: { icon: '🌡️', name: 'Kraadiklaas' },
  stetoskoop: { icon: '🩺', name: 'Stetoskoop' },
  vererohk: { icon: '⏱️', name: 'Vererõhumõõtja' },
  spaatel: { icon: '🥄', name: 'Spaatel' },
};

export const DIAGNOSIS_LABEL: Record<Diagnosis, string> = {
  terve: 'Terve (simulant)',
  kulmetus: 'Külmetus',
  gripp: 'Gripp',
  kopsupoletik: 'Kopsupõletik',
  infarkt: 'Infarkti kahtlus',
  pohjus_tundmatu: 'Põhjus selgusetu',
};

/** Ministeeriumi „lihtsustatud diagnostikatabel" (memo, päev 3). */
export const DIAGNOSIS_CHART: { dx: Diagnosis; signs: string; action: string }[] = [
  { dx: 'terve', signs: 'Kõik näidud normis, kaebus „väsimus" või „esmaspäev".', action: 'KEELDU' },
  { dx: 'kulmetus', signs: 'Palavik alla 38 °C, punane kurk, kopsud puhtad.', action: 'KINNITA (leht kuni 3 päeva)' },
  { dx: 'gripp', signs: 'Palavik 38 °C või üle, kopsud puhtad, „nagu rong oleks üle sõitnud".', action: 'KINNITA (leht kuni 7 päeva)' },
  { dx: 'kopsupoletik', signs: 'Palavik + kopsus kahinad/räginad.', action: 'SAATEKIRI (röntgen)' },
  { dx: 'infarkt', signs: 'Valu rinnus, kiirgub kätte, higine, kahvatu.', action: 'KIIRABI' },
  { dx: 'pohjus_tundmatu', signs: 'Pikaajaline kaebus, normaalsed näidud, vajab eriarsti.', action: 'SAATEKIRI' },
];

export const ID_CODE_HELP = [
  'Isikukoodi 1. number: 3 = mees (1900–1999), 4 = naine (1900–1999), 5 = mees (2000–), 6 = naine (2000–).',
  'Numbrid 2–7: sünnikuupäev kujul AAKKPP.',
  'Näide: 38503150123 → mees, sündinud 15.03.1985.',
];
