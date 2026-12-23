import { ENDINGS } from '../content/endings';
import type { DayLog, GameState } from '../state/gameState';

/**
 * Päev, mille lõpuekraan pakub uuesti proovimiseks: viimane hommik, mil kaotuseni oli veel varu.
 * `least`: viimased päevad jäetakse vahele (seal on kõik juba otsustatud), `back`: kaugemale automaatselt ei minda,
 * mängija saab ise valida ka varasema päeva. `calm`: ajahädas mängija vajab rahulikku tempot varem, kui nimistu
 * on alles suur, muidu kaotab ta selle ikkagi.
 */
export const RETRY = { least: 3, back: 10, fallback: 4, money: 80, burnout: 60, list: 1150, calm: { back: 14, list: 1340 } };

const HAD_ROOM: Record<string, (d: DayLog) => boolean> = {
  pankrot: (d) => d.money >= RETRY.money,
  labipolemine: (d) => d.burnout <= RETRY.burnout,
  nimistu_kadunud: (d) => d.list >= RETRY.list,
};

/** `days`: päevad, mille hommik on alles (kasvavas järjekorras). `calm`: aeg sai otsa (`suggestCalm`). */
export function retryDay(s: Pick<GameState, 'day' | 'log' | 'family'>, ending: string, days: number[], calm = false): number {
  const last = days[days.length - 1];
  // Kuu on läbi (kaotatud hääletus) või lõpetas mängu üksainus vastus: piisab viimasest hommikust.
  if (!ENDINGS[ending]?.early || ending === 'loobusid') return last;
  const end = Math.min(s.day, last);
  const room = calm ? (d: DayLog) => d.list >= RETRY.calm.list && d.money >= RETRY.money : HAD_ROOM[ending];
  const before = (d: number) => s.log?.find((x) => x.day === d - 1);
  let pick: number;
  if (ending === 'pere_lahkus' && s.family.warned) pick = s.family.warned.day - RETRY.least;
  else if (room) pick = [...days].reverse().find((d) => d <= end - RETRY.least && (!before(d) || room(before(d)!))) ?? 1;
  else pick = end - RETRY.fallback;
  pick = Math.max(pick, end - (calm ? RETRY.calm.back : RETRY.back));
  return [...days].reverse().find((d) => d <= pick) ?? days[0];
}
