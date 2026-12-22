import type { DayContent, PhoneCall } from '../content/types';
import type { GameState } from '../state/gameState';
import { DaySession } from './session';

/**
 * Päeva keskel salvestamine. `DaySession` sõltub ainult päeva alguse seisust ja arsti tegevustest (juhust päeva sees pole),
 * seepärast salvestatakse päeva alguse seis ja tegevuste nimekiri ning jätkates korratakse tegevused järjest üle.
 * Pooleli patsient jääb laua taha: tema visiidi tegevused (`tail`) kordab laud ise, et ka jutt ja paberid oleksid alles.
 * Ainult pooleli vastuvõetud kõne ei salvestu: jätkates heliseb telefon uuesti.
 */
export type DayAction = [name: string, ...args: (string | number | null)[]];

export interface Midday {
  actions: DayAction[];
  /** Seisu kontrollsumma: kui uus mänguversioon annab samadest tegevustest teise seisu, algab päev uuesti. */
  check?: string;
}

/** Kõik tegevused, mis päeva seisu muudavad (peale `finish`-i). Uus muutev meetod `DaySession`-is lisa siia. */
export const DAY_ACTIONS = [
  'advance', 'openMessage', 'triage', 'reschedule', 'offerFreeSlot', 'takeNoShow', 'next', 'useTool', 'fetchPaperCard', 'translate',
  'askFollowUp', 'askAi', 'persuade', 'takeBribe', 'giftRemark', 'drinkCoffee', 'nurseMeasure', 'askMaie', 'collectEvidence', 'callOut', 'pickUp', 'answer', 'decide',
] as const;
type ActionName = (typeof DAY_ACTIONS)[number];
type Methods = Record<ActionName, (...args: unknown[]) => unknown>;

const digest = (ses: DaySession): string =>
  JSON.stringify([ses.s.money, ses.s.burnout, ses.s.listSize, ses.s.auditRisk, ses.s.budget, ses.s.flags.length, ses.result.seen, ses.result.fines, ses.queue.map((p) => p.id), ses.inbox.map((p) => p.id), ...(ses.current ? [ses.current.id] : [])]);

/** Jätab meelde päeva tegevused. `onSave` kutsutakse iga kord, kui salvestatav seis muutus (mitte iga kella liikumisega). */
export class DayRecorder {
  private readonly actions: DayAction[];
  /** Mitu esimest tegevust läheb salvestusse: kõik peale pooleli kõne. */
  private safe: number;
  private check: string;
  /** Viimane tegevus on ainult kella liikumine: järgmine kella liikumine läheb sama kirje sisse. */
  private ticking = false;
  private onPhone = false;

  constructor(private readonly ses: DaySession, done: DayAction[] = [], private readonly onSave: () => void = () => {}) {
    this.actions = [...done];
    this.safe = this.actions.length;
    this.check = digest(ses);
    const methods = ses as unknown as Methods;
    for (const name of DAY_ACTIONS) {
      const original = methods[name].bind(ses);
      methods[name] = (...args) => {
        const action = this.encode(name, args);
        const out = original(...args);
        this.note(name, action, out);
        return out;
      };
    }
  }

  save(): Midday {
    return { actions: this.actions.slice(0, this.safe), check: this.check };
  }

  private encode(name: ActionName, args: unknown[]): DayAction {
    if (name === 'callOut') return [name, args[0] as string, typeof args[1] === 'number' ? args[1] : args[1] ? this.ses.seenToday.indexOf(args[1] as DaySession['seenToday'][number]) : null];
    // Kõne ise on viimase `pickUp`-i tulemus.
    if (name === 'answer') return [name, args[1] as number];
    return [name, ...args.map((a) => (a as string | number | undefined) ?? null)];
  }

  private note(name: ActionName, action: DayAction, out: unknown): void {
    // Kedagi ei tulnud: selle järgi otsitakse hiljem pooleli visiidi algust.
    if ((name === 'next' || name === 'openMessage') && !out) return;
    // Kell salvestatakse kellaajana, mitte vahena: sajad väikesed liitmised annaksid teise ümardusvea.
    const quiet = name === 'advance' && !(out as unknown[]).length;
    if (name === 'advance') action = ['advance', this.ses.minute];
    if (quiet && this.ticking) this.actions[this.actions.length - 1] = action;
    else this.actions.push(action);
    this.ticking = quiet;
    if (name === 'pickUp') this.onPhone = !!out;
    if (name === 'answer') this.onPhone = false;
    if (this.onPhone) return;
    this.safe = this.actions.length;
    if (quiet) return;
    this.check = digest(this.ses);
    this.onSave();
  }
}

/** Mitmendast tegevusest algab see, mis on laual veel näha: pooleli visiit või viimase otsuse järgne aeg. */
function visibleFrom(ses: DaySession, actions: DayAction[]): number {
  let last = actions.length - 1;
  while (last >= 0 && !['next', 'openMessage', 'decide'].includes(actions[last][0])) last--;
  if (last < 0) return 0;
  if (ses.current) return last;
  // Arst lahkus kõne peale keset visiiti: seda visiiti enam ei näidata.
  return actions[last][0] === 'decide' ? last + 1 : actions.length;
}

/** Kordab tegevused järjest üle (ilma lauata). */
export function replay(ses: DaySession, actions: DayAction[]): void {
  const methods = ses as unknown as Methods;
  let call: PhoneCall | undefined;
  for (const [name, ...args] of actions) {
    if (!(DAY_ACTIONS as readonly string[]).includes(name)) throw new Error(`tundmatu tegevus: ${name}`);
    if (name === 'advance') {
      ses.minute = args[0] as number;
      ses.advance(0);
    } else if (name === 'pickUp') call = ses.pickUp();
    else if (name === 'answer') ses.answer(call!, args[0] as number);
    else if (name === 'callOut') methods.callOut(args[0], args[1] === null ? undefined : args[0] === 'eri' ? args[1] : ses.seenToday[args[1] as number]);
    else methods[name as ActionName](...args.map((a) => a ?? undefined));
  }
}

/**
 * Alustab päeva või jätkab seda `s.midday` järgi. Kui salvestus enam ei klapi (mängu uus versioon), algab päev hommikust.
 * `start` on päeva alguse seis, mille juurde tegevused salvestada. `tail`: viimased tegevused, mis on `ses`-is veel tegemata
 * ja mille laud teeb ise läbi, et need oleksid ka näha.
 */
export function openDay(s: GameState, day: DayContent): { ses: DaySession; start: GameState; done: DayAction[]; tail: DayAction[]; resumed: boolean } {
  const { midday, ...rest } = s;
  delete s.midday;
  const start = structuredClone(rest) as GameState;
  if (midday) {
    try {
      const probe = new DaySession(structuredClone(start), day);
      replay(probe, midday.actions);
      if (midday.check === undefined || midday.check === digest(probe)) {
        const from = visibleFrom(probe, midday.actions);
        const ses = new DaySession(s, day);
        replay(ses, midday.actions.slice(0, from));
        return { ses, start, done: midday.actions, tail: midday.actions.slice(from), resumed: true };
      }
    } catch {
      // Tegevus ei sobi enam selle päeva sisuga.
    }
  }
  return { ses: new DaySession(s, day), start, done: [], tail: [], resumed: false };
}
