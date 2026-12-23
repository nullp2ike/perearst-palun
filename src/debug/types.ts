/** Testija valikud uue mängu ekraanil (vt debug/panel.ts, debug/build.ts). Kerge fail: laaditakse kohe. */
export type DebugMode = 'day' | 'hearing' | 'ending';

export const DEBUG_STATS = ['money', 'burnout', 'auditRisk', 'listSize', 'budget', 'evidence', 'allies', 'vaccines', 'trust', 'bond'] as const;
export type DebugStat = (typeof DEBUG_STATS)[number];

export interface DebugStart {
  kind: 'debug';
  /** day: alusta päevast `day` · hearing: kohe Riigikogu kuulamine · ending: näita lõpuekraani. */
  mode: DebugMode;
  day: number;
  /** Simulaatori mängustiil, millega mängitakse läbi päevad enne alguspäeva (src/sim/simulate.ts STRATEGIES). */
  strategy: string;
  /** Juhuslike sündmuste seeme (puuduvad patsiendid jms). */
  seed: number;
  /** Alguspäeva hommikul tuleb Tervisekassa audit. */
  audit: boolean;
  /** Mäng salvestatakse (asendab olemasoleva salvestuse) — „Jätka" töötab ka pärast lehe uuesti laadimist. */
  save: boolean;
  ending?: string;
  /** Arst (rules/doctors.ts), ka lukus olev; puudub = ilma tugevuste ja nõrkusteta. */
  doctor?: string;
  /** Päeva kõne (alates 1-st), mis heliseb kohe laua avamisel; puudub = kõned tulevad oma ajal. */
  call?: number;
  /** Näitajad, mis kirjutatakse üle (tühi = simulatsiooni väärtus). */
  set: Partial<Record<DebugStat, number>>;
  addFlags: string[];
  removeFlags: string[];
}
