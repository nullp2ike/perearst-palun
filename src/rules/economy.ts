import type { GameState } from '../state/gameState';

/** Pearaha päeva kohta ühe nimistupatsiendi eest (lihtsustatud, satiiriline). */
export const CAPITATION_PER_PATIENT = 0.06;

export interface LedgerLine {
  id: string;
  label: string;
  amount: number; // + tulu, - kulu
  optional?: boolean;
}

export function dailyIncome(s: GameState, visitFees: number, fines: number): LedgerLine[] {
  const lines: LedgerLine[] = [
    { id: 'pearaha', label: `Pearaha (${s.listSize} patsienti)`, amount: Math.round(s.listSize * CAPITATION_PER_PATIENT) },
    { id: 'visiidid', label: 'Visiiditasud', amount: visitFees },
  ];
  if (fines > 0) lines.push({ id: 'trahvid', label: 'Tervisekassa trahvid', amount: -fines });
  return lines;
}

export function dailyExpenses(s: GameState): LedgerLine[] {
  const lines: LedgerLine[] = [
    { id: 'laen', label: 'Pangalaen (praksise sisustus)', amount: -45 },
    { id: 'rent', label: 'Ruumide üür', amount: -20 },
    { id: 'ode', label: 'Õde Maie palk', amount: -25 },
    { id: 'kute', label: 'Küte', amount: -10, optional: true },
    { id: 'toit', label: 'Toit', amount: -12, optional: true },
  ];
  if (s.family.childSick) lines.push({ id: 'rohud', label: 'Lapse rohud', amount: -15, optional: true });
  return lines;
}

export interface EveningChoice {
  kute: boolean;
  toit: boolean;
  rohud: boolean;
}

/** Rakendab õhtused valikud perele ja läbipõlemisele. Tagastab kirjelduse. */
export function applyFamily(s: GameState, ch: EveningChoice): string[] {
  const notes: string[] = [];
  const f = s.family;
  if (ch.toit) f.hungry = 0;
  else {
    f.hungry++;
    s.burnout = Math.min(100, s.burnout + 8);
    notes.push(f.hungry > 1 ? 'Pere on mitu päeva näljas.' : 'Pere on näljas.');
  }
  if (ch.kute) f.cold = 0;
  else {
    f.cold++;
    notes.push('Kodus on külm.');
    if (f.cold >= 2 && !f.childSick) {
      f.childSick = true;
      notes.push('Laps jäi külmas majas haigeks.');
    }
  }
  if (f.childSick) {
    if (ch.rohud) {
      f.childSick = false;
      notes.push('Laps sai rohtu ja paraneb.');
    } else {
      s.burnout = Math.min(100, s.burnout + 10);
      notes.push('Laps on haige. Sa muretsed.');
    }
  }
  // Iga tööpäev väsitab
  s.burnout = Math.min(100, s.burnout + 4);
  return notes;
}

export function checkEnding(s: GameState): string | undefined {
  if (s.pendingEnding) return s.pendingEnding;
  if (s.burnout >= 100) return 'labipolemine';
  if (s.auditRisk >= 100) return 'litsents';
  if (s.money < -60) return 'pankrot';
  if (s.family.hungry >= 3) return 'pere_lahkus';
  if (s.listSize < 900) return 'nimistu_kadunud';
  return undefined;
}
