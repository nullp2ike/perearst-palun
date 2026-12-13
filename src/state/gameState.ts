import type { Effects } from '../content/types';

export interface FamilyState {
  hungry: number; // päevi järjest söömata
  cold: number;
  childSick: boolean;
  childMedsGiven: boolean;
}

export interface GameState {
  day: number;
  money: number;
  burnout: number; // 0..100
  listSize: number; // nimistu suurus
  auditRisk: number; // 0..100
  evidence: number;
  allies: number;
  budget: number; // Tervisekassa kuu-eelarve uuringuteks/saatekirjadeks (€)
  flags: string[];
  family: FamilyState;
  pendingEnding?: string;
  stats: { correct: number; wrong: number; seen: number };
}

export const SAVE_KEY = 'perearst-palun-save-v2';

export function newGame(): GameState {
  return {
    day: 1,
    money: 120,
    burnout: 10,
    listSize: 1400,
    auditRisk: 0,
    evidence: 0,
    allies: 0,
    budget: 180,
    flags: [],
    family: { hungry: 0, cold: 0, childSick: false, childMedsGiven: false },
    stats: { correct: 0, wrong: 0, seen: 0 },
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function applyEffects(s: GameState, e: Effects | undefined): void {
  if (!e) return;
  if (e.money) s.money += e.money;
  if (e.burnout) s.burnout = clamp(s.burnout + e.burnout, 0, 100);
  if (e.listSize) s.listSize = Math.max(0, s.listSize + e.listSize);
  if (e.auditRisk) s.auditRisk = clamp(s.auditRisk + e.auditRisk, 0, 100);
  if (e.evidence) s.evidence += e.evidence;
  if (e.allies) s.allies += e.allies;
  if (e.budget) s.budget += e.budget;
  if (e.flag && !s.flags.includes(e.flag)) s.flags.push(e.flag);
}

export function save(s: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    /* privaatrežiim vms */
  }
}

export function load(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? (JSON.parse(raw) as GameState) : null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}
