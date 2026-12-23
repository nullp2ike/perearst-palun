// Arsti lubadused: vastus telefonis võib olla lubadus (`promise` valiku juures). Iga lubadust kontrollitakse ja selle
// tagajärg tuleb alati õhtul tagasi: keegi mainib, kas arst pidas sõna. Kontroll: src/rules/promises.ts.
import { t } from '../i18n';
import type { Effects, ResistanceAction } from './types';

/**
 * Mille järgi lubadust kontrollitakse. Päeva lõpus: `leftBy` (töölt läinud hiljemalt sel minutil), `sickNotes` (päevast
 * `from` alates pole valesti kinnitatud töövõimetuslehte), `acute` (täna ei jäänud ükski äge patsient abita), `call`
 * (vastas kõnele, mille juures on `keeps`). Magama minnes: `evidence` (tõendeid on), `free` (vähemalt tund õhtust jäi
 * vabaks), `action` (tegi ära õhtuse tegevuse, mille juures on `keeps`).
 */
export type PromiseCheck =
  | { kind: 'leftBy'; minute: number }
  | { kind: 'sickNotes'; from: number }
  | { kind: 'acute' }
  | { kind: 'call' }
  | { kind: 'evidence' }
  | { kind: 'free' }
  | { kind: 'action' };

interface PromiseRule {
  /** Tähtpäev. Puudub: samal päeval, kui lubadus anti. */
  by?: number;
  check: PromiseCheck;
  kept: Effects;
  broken: Effects;
  /** Õhtune tegevus, mis lubaduse täidab; pakkumisel päevast `from` tähtpäevani. */
  action?: { from: number; hours: number; effects: Effects };
}

// Leida, Kertu ja Triin tulevad kuulamisele ainult siis, kui neile antud sõna peeti
// (src/content/hearing/evidence.ts). Murtud lubadust kolleegile (`sona_murtud`) kasutab MegaKliinik kuulamisel sinu vastu.
export const PROMISES = {
  kai_lasteaed: { by: 1, check: { kind: 'leftBy', minute: 480 }, kept: { burnout: -4, bond: 4 }, broken: { burnout: 6, bond: -6 } },
  tk_lehed: { by: 4, check: { kind: 'sickNotes', from: 3 }, kept: { auditRisk: -3 }, broken: { auditRisk: 4 } },
  juhatus: { by: 5, check: { kind: 'call' }, kept: { burnout: -1 }, broken: { burnout: 1 } },
  leida_toendid: { by: 5, check: { kind: 'evidence' }, kept: { burnout: -2 }, broken: { burnout: 2 } },
  tk_enam: { by: 10, check: { kind: 'sickNotes', from: 7 }, kept: { auditRisk: -5 }, broken: { auditRisk: 8 } },
  leida_puhad: { by: 7, check: { kind: 'acute' }, kept: { burnout: -2 }, broken: { listSize: -5, burnout: 2 } },
  leida_kiri: { by: 13, check: { kind: 'action' }, kept: { burnout: -2 }, broken: { listSize: -4 } },
  mia_roosa: { by: 13, check: { kind: 'free' }, kept: { burnout: -3, bond: 4 }, broken: { burnout: 4, bond: -6 } },
  leida_ohtu: { by: 17, check: { kind: 'action' }, kept: { burnout: -2 }, broken: { burnout: 3, flag: 'sona_murtud' }, action: { from: 16, hours: 2, effects: { listSize: 2, burnout: 3 } } },
  kertu_utlus: { by: 18, check: { kind: 'action' }, kept: { burnout: -2 }, broken: { burnout: 2, flag: 'sona_murtud' }, action: { from: 17, hours: 1, effects: { burnout: 1 } } },
  kai_koor: { by: 18, check: { kind: 'leftBy', minute: 510 }, kept: { burnout: -3, bond: 7 }, broken: { burnout: 4, bond: -8 } },
  hambahaldjas: { by: 22, check: { kind: 'free' }, kept: { burnout: -2, bond: 5 }, broken: { burnout: 3, bond: -6 } },
  mia_lumi: { by: 25, check: { kind: 'action' }, kept: { bond: 3 }, broken: { burnout: 4, bond: -10 } },
  triin_abi: { by: 21, check: { kind: 'call' }, kept: { burnout: -2 }, broken: { burnout: 3, flag: 'sona_murtud' } },
  riskiryhm: { by: 22, check: { kind: 'action' }, kept: {}, broken: { listSize: -5, burnout: 3 }, action: { from: 22, hours: 1, effects: { listSize: 5, burnout: 3 } } },
  agedad: { by: 24, check: { kind: 'acute' }, kept: { burnout: -2 }, broken: { burnout: 3 } },
  ema: { check: { kind: 'free' }, kept: { burnout: -3 }, broken: { burnout: 2 } },
  raamatukogu: { check: { kind: 'free' }, kept: { listSize: 7, burnout: 3 }, broken: { listSize: -3 } },
  juuksur: { check: { kind: 'leftBy', minute: 540 }, kept: { burnout: -5, money: -15 }, broken: { burnout: 2 } },
  kringel: { check: { kind: 'free' }, kept: { burnout: -2, bond: 3 }, broken: { burnout: 3, bond: -3 } },
} satisfies Record<string, PromiseRule>;

export type PromiseId = keyof typeof PROMISES;
export const PROMISE_IDS = Object.keys(PROMISES) as PromiseId[];
/** Lubadused, mille täidab vaba õhtutund (`free`). Meeldetuletus: `promise.<id>.meelde`. */
export const FREE_PROMISES = ['mia_roosa', 'hambahaldjas', 'ema', 'raamatukogu', 'kringel'] as const satisfies PromiseId[];
export type FreePromise = (typeof FREE_PROMISES)[number];
export const promiseRule = (id: PromiseId): PromiseRule => PROMISES[id];

/** Õhtused tegevused, mis on olemas ainult lubaduse pärast. */
const ACTION_TEXT: Partial<Record<PromiseId, { label: string; desc: string }>> = {
  leida_ohtu: { label: t('promise.leida_ohtu.label'), desc: t('promise.leida_ohtu.desc') },
  kertu_utlus: { label: t('promise.kertu_utlus.label'), desc: t('promise.kertu_utlus.desc') },
  riskiryhm: { label: t('promise.riskiryhm.label'), desc: t('promise.riskiryhm.desc') },
};

export const promiseAction = (id: PromiseId): ResistanceAction | undefined => {
  const { action } = promiseRule(id);
  return action && { id: `lubadus-${id}`, ...ACTION_TEXT[id]!, hours: action.hours, effects: action.effects, keeps: id };
};
