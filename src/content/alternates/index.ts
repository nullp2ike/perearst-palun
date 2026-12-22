// Varupatsiendid päevade kaupa. Igaüks asendab sama päeva kõrvaltegelast (`alternateOf`): sama õige tempel ja
// diagnoos, sama päeva reeglid ja vahendid, aga teine inimene ja teine lugu. Vt `src/rules/alternates.ts`.
import type { PatientCase } from '../types';
import { EARLY } from './early';
import { MID } from './mid';
import { LATE } from './late';
import { FOREIGN } from './foreign';

const ALL = [EARLY, MID, LATE, FOREIGN];

export const ALTERNATES: Record<number, PatientCase[]> = Object.fromEntries(
  [...new Set(ALL.flatMap((x) => Object.keys(x)))].map((day) => [day, ALL.flatMap((x) => x[Number(day)] ?? [])]),
);
