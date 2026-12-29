import type { Mark } from './marksReport';

/** Märgete server (server/worker.ts, docs/MARKS.md). Tühi: märked jäävad brauserisse ja testija kopeerib need ise. */
export const SERVER: string = import.meta.env.VITE_MARKS_URL ?? 'https://mis-mureks-margid.nullp2ike.workers.dev/';

export type SyncState = 'sent' | 'waiting' | 'refused';

export interface MarksSync {
  /** Need märked lisati, muudeti või kustutati: saada kohe. */
  changed(ids: number[]): void;
  state(): SyncState;
  /** Mitu muudatust on veel saatmata. */
  waiting(): number;
}

export interface SyncOptions {
  server: string;
  code: string;
  marks: () => Mark[];
  game: () => string;
  read: <T>(key: string, empty: T) => T;
  write: (key: string, value: unknown) => void;
  onChange: () => void;
  fetch?: typeof fetch;
}

const PENDING_KEY = 'perearst-palun.margi-saatmata';
const ID_KEY = 'perearst-palun.margi-id';
const RETRY_MS = 60_000;
/** Server võtab korraga kuni 200 märget ja 200 000 tähte. */
const BATCH = 50;

const randomId = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Saadab märked serverisse. Võrguta ootavad need brauseris (ka pärast lehe sulgemist) ja lähevad teele, kui võrk on tagasi. */
export function startSync(o: SyncOptions): MarksSync {
  const send = o.fetch ?? fetch.bind(globalThis);
  let tester = o.read(ID_KEY, '');
  if (!tester) o.write(ID_KEY, (tester = randomId()));
  /** Märke number → mitmes muudatus: saatmise ajal muudetud märge jääb ootele. */
  const pending = new Map(o.read<number[]>(PENDING_KEY, []).map((id) => [id, 0]));
  let busy = false;
  let refused = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const store = () => {
    o.write(PENDING_KEY, [...pending.keys()]);
    o.onChange();
  };

  async function flush(): Promise<void> {
    if (busy || refused || !pending.size) return;
    busy = true;
    clearTimeout(timer);
    let ok = false;
    try {
      const part = [...pending].slice(0, BATCH);
      const now = new Map(o.marks().map((m) => [m.id, m]));
      const res = await send(new URL('marks', o.server), {
        method: 'POST',
        // Lihtne päring (text/plain): brauser ei küsi enne eraldi luba.
        headers: { 'content-type': 'text/plain' },
        body: JSON.stringify({ code: o.code, tester, game: o.game(), marks: part.flatMap(([id]) => now.get(id) ?? []), removed: part.map(([id]) => id).filter((id) => !now.has(id)) }),
        signal: AbortSignal.timeout?.(20_000),
      });
      ok = res.ok;
      if (ok) for (const [id, n] of part) pending.get(id) === n && pending.delete(id);
      // Vale kood või vigane märge: kordamine ei aita, testija kopeerib ise. Rohkete päringute ja serveri vea järel proovib uuesti.
      else refused = res.status >= 400 && res.status < 500 && res.status !== 429;
    } catch {
      /* võrku pole */
    }
    busy = false;
    store();
    if (ok) void flush();
    else if (!refused) timer = setTimeout(() => void flush(), RETRY_MS);
  }

  globalThis.addEventListener?.('online', () => void flush());
  void flush();
  return {
    changed(ids) {
      for (const id of ids) pending.set(id, (pending.get(id) ?? 0) + 1);
      refused = false;
      store();
      void flush();
    },
    state: () => (refused ? 'refused' : pending.size ? 'waiting' : 'sent'),
    waiting: () => pending.size,
  };
}
