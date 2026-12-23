import { ARCS } from '../arcs';
import { ALTERNATES } from '../alternates';
import { allCases } from '../../rules/alternates';
import { dilemmaCalls } from '../dilemmas';
import { parseEcho, toldBy } from '../echo';
import { withStartDates } from '../helpers';
import { messageCase, parseMessageId } from '../messages';
import { nurseNote, parseNoteId } from '../nurse';
import { withReturns } from '../returns';
import { fillerCase, parseFillerId } from '../sameDay';
import type { DayContent, PatientCase } from '../types';
import { day01 } from './day01';
import { day02 } from './day02';
import { day03 } from './day03';
import { day04 } from './day04';
import { day05 } from './day05';
import { day06 } from './day06';
import { day07 } from './day07';
import { day08 } from './day08';
import { day09 } from './day09';
import { day10 } from './day10';
import { day11 } from './day11';
import { day12 } from './day12';
import { day13 } from './day13';
import { day14 } from './day14';
import { day15 } from './day15';
import { day16 } from './day16';
import { day17 } from './day17';
import { day18 } from './day18';
import { day19 } from './day19';
import { day20 } from './day20';
import { day21 } from './day21';
import { day22 } from './day22';
import { day23 } from './day23';
import { day24 } from './day24';
import { day25 } from './day25';
import { day26 } from './day26';
import { day27 } from './day27';
import { day28 } from './day28';
import { day29 } from './day29';
import { day30 } from './day30';

/** Lisab päeva järjekorda ja kõnede hulka korduvate tegelaste lood. */
function withArcs(day: DayContent): DayContent {
  const patients = [...day.patients];
  ARCS.flatMap((a) => a.visits)
    .filter((v) => v.day === day.day)
    .sort((a, b) => (a.slot ?? Infinity) - (b.slot ?? Infinity))
    .forEach((v) => patients.splice(Math.min(v.slot ?? Infinity, patients.length), 0, v));
  const calls = [...day.calls, ...ARCS.flatMap((a) => a.calls ?? []).filter((c) => c.day === day.day), ...dilemmaCalls(day.day)];
  return { ...day, patients, calls, ...(ALTERNATES[day.day]?.length ? { alternates: ALTERNATES[day.day] } : {}) };
}

const RAW = [day01, day02, day03, day04, day05, day06, day07, day08, day09, day10, day11, day12, day13, day14, day15, day16, day17, day18, day19, day20, day21, day22, day23, day24, day25, day26, day27, day28, day29, day30];

// Alates päevast 2 on taotlusel alguskuupäev (vt reegel tagantjärele lehtede kohta).
export const DAYS: DayContent[] = RAW.map(withArcs).map((d) => withReturns(d, (id) => RAW.flatMap((x) => x.patients).find((p) => p.id === id))).map((d) => (d.day >= 2 ? withStartDates(d) : d));

/** Mis päeva juhtum see on. */
export function caseDay(id: string): number | undefined {
  return parseFillerId(id)?.day ?? parseMessageId(id)?.day ?? parseNoteId(id)?.day ?? DAYS.find((d) => allCases(d).some((p) => p.id === id))?.day;
}

/** Juhtum id järgi (nt auditi jaoks salvestatud otsuse juurde). */
export function findCase(id: string): PatientCase | undefined {
  // Tuttav patsient või tuttava soovitatud kirjutaja (src/content/echo.ts).
  const { base, echo } = parseEcho(id);
  if (echo) {
    const who = findCase(echo.caseId);
    const f = parseFillerId(base);
    if (!who) return undefined;
    if (f) return DAYS[f.day - 1] && fillerCase(DAYS[f.day - 1], f.key, { echo, who });
    const letter = findCase(base);
    return letter && toldBy(letter, echo, who, parseMessageId(base)!.day);
  }
  // Vabale ajale tulija pannakse id järgi uuesti kokku (src/content/sameDay.ts).
  const filler = parseFillerId(id);
  if (filler) return DAYS[filler.day - 1] && fillerCase(DAYS[filler.day - 1], filler.key);
  const message = parseMessageId(id);
  if (message) return DAYS[message.day - 1] && messageCase(DAYS[message.day - 1], message.seed, message.index);
  const note = parseNoteId(id);
  if (note) return DAYS[note.day - 1] && nurseNote(DAYS[note.day - 1], note.seed);
  for (const d of DAYS) {
    const c = allCases(d).find((p) => p.id === id);
    if (c) return c;
  }
  return undefined;
}
