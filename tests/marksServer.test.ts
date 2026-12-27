// Märgete server (server/worker.ts) päris SQLite'i peal ja mängu saatmine (src/debug/marksSync.ts) selle vastu.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker, { LIMITS, type Database, type Env } from '../server/worker';
import type { Mark } from '../src/debug/marksReport';
import { startSync } from '../src/debug/marksSync';

/** D1 liides Node'i SQLite'i peal. */
function database(): Database {
  interface Sql { prepare(q: string): { get(...v: unknown[]): unknown; all(...v: unknown[]): unknown[]; run(...v: unknown[]): unknown }; exec(q: string): void }
  const { DatabaseSync } = (process as unknown as { getBuiltinModule(n: string): { DatabaseSync: new (p: string) => Sql } }).getBuiltinModule('node:sqlite');
  const sql = new DatabaseSync(':memory:');
  type S = ReturnType<Database['prepare']>;
  const prepare = (q: string, v: unknown[] = []): S => ({
    bind: (...x) => prepare(q, x),
    first: async <T>() => (sql.prepare(q).get(...v) ?? null) as T | null,
    all: async <T>() => ({ results: sql.prepare(q).all(...v) as T[] }),
    run: async () => sql.prepare(q).run(...v),
  });
  return {
    prepare: (q) => prepare(q),
    batch: async (all) => {
      sql.exec('BEGIN');
      try {
        for (const s of all) await s.run();
        sql.exec('COMMIT');
      } catch (e) {
        sql.exec('ROLLBACK');
        throw e;
      }
    },
  };
}

const KEY = 'proovivoti-proovivoti';
const TESTER = '0123456789abcdef0123456789abcdef';
let env: Env;
const call = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
  const res = await worker.fetch(new Request(`https://margid.test${path}`, { method, headers, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) }), env);
  return { status: res.status, headers: res.headers, json: (await res.json()) as Record<string, unknown> };
};
const admin = (method: string, path: string, body?: unknown) => call(method, path, body, { authorization: `Bearer ${KEY}` });
const waiting = async () => (await admin('GET', '/marks')).json.marks as (Mark & { tester: string; group: string; game: string; done: number })[];
const mark = (id: number, over: Partial<Mark> = {}): Mark => ({ id, text: `Tekst ${id}`, keys: ['a.b'], why: 'imelik', note: '', lang: 'et', day: 3, patient: 'd3-villem', place: 'scene', ...over });

beforeEach(async () => {
  env = { DB: database(), ADMIN_KEY: KEY };
  expect((await admin('POST', '/codes', { code: 'arstid-27', label: 'Arstid' })).status).toBe(200);
});

describe('märgete server', () => {
  const send = (over: Record<string, unknown> = {}) => call('POST', '/marks', { code: 'arstid-27', tester: TESTER, game: 'day 3', marks: [mark(1)], ...over });

  it('ilma õige koodita ei salvesta ja ilma võtmeta ei näita midagi', async () => {
    expect((await send({ code: 'vale-kood' })).status).toBe(403);
    expect((await send()).status).toBe(200);
    for (const [m, p] of [['GET', '/marks'], ['DELETE', '/marks?all=1'], ['POST', '/done'], ['GET', '/codes'], ['POST', '/codes'], ['DELETE', '/codes?code=arstid-27']] as const) {
      expect((await call(m, p, m === 'POST' ? {} : undefined)).status, `${m} ${p}`).toBe(401);
      expect((await call(m, p, m === 'POST' ? {} : undefined, { authorization: 'Bearer proovivoti' })).status, `${m} ${p}`).toBe(401);
    }
    expect(await waiting()).toHaveLength(1);
  });

  it('seadmata või lühikese võtmega ei pääse keegi lugema', async () => {
    for (const key of [undefined, '', 'luhike']) {
      env.ADMIN_KEY = key;
      expect((await call('GET', '/marks', undefined, { authorization: `Bearer ${key ?? ''}` })).status).toBe(503);
    }
  });

  it('sama märge kaks korda on üks märge; parandatud märge kaob nimekirjast ja muudetud tuleb tagasi', async () => {
    await send();
    await send();
    expect(await waiting()).toMatchObject([{ id: 1, text: 'Tekst 1', keys: ['a.b'], group: 'Arstid', game: 'day 3', patient: 'd3-villem' }]);
    await admin('POST', '/done', { items: [[TESTER, 1]] });
    await send();
    expect(await waiting()).toEqual([]);
    await send({ marks: [mark(1, { note: 'ikka imelik' })] });
    expect(await waiting()).toMatchObject([{ note: 'ikka imelik' }]);
  });

  it('testija kustutab ainult enda märkeid', async () => {
    const other = TESTER.replace('0', 'f');
    await send();
    await send({ tester: other });
    await send({ marks: [], removed: [1] });
    expect((await waiting()).map((m) => m.tester)).toEqual([other]);
  });

  it('keeldub vigasest ja liiga suurest', async () => {
    const bad: Record<string, unknown>[] = [{ tester: 'x' }, { marks: 'x' }, { marks: [{ ...mark(1), why: 'x' }] }, { marks: [{ ...mark(1), id: 1.5 }] }, { marks: [{ ...mark(1), text: 5 }] }, { marks: Array.from({ length: LIMITS.perRequest + 1 }, (_, i) => mark(i)) }];
    for (const b of bad) expect((await send(b)).status, JSON.stringify(b).slice(0, 60)).toBe(400);
    expect((await call('POST', '/marks', 'x'.repeat(LIMITS.body + 1))).status).toBe(413);
    expect((await call('POST', '/marks', '{')).status).toBe(400);
    expect(await waiting()).toEqual([]);
    await send({ marks: [mark(1, { text: 'x'.repeat(9000) })] });
    expect((await waiting())[0].text).toHaveLength(LIMITS.text);
  });

  it('võtab vastu ainult mängu lehelt', async () => {
    const from = (origin: string) => call('POST', '/marks', { code: 'arstid-27', tester: TESTER, marks: [] }, { origin });
    const ok = await from('https://nullp2ike.github.io');
    expect([ok.status, ok.headers.get('access-control-allow-origin')]).toEqual([200, 'https://nullp2ike.github.io']);
    const no = await from('https://nullp2ike.github.io.evil.example');
    expect([no.status, no.headers.get('access-control-allow-origin')]).toEqual([403, null]);
  });

  it('kood kinni: vanad märked jäävad, uusi ei võeta; testimise lõpus kustub kõik', async () => {
    await send();
    await admin('DELETE', '/codes?code=arstid-27');
    expect((await send({ marks: [mark(2)] })).status).toBe(403);
    expect(await waiting()).toHaveLength(1);
    expect((await admin('DELETE', '/marks')).status).toBe(400);
    await admin('DELETE', '/marks?all=1');
    expect(await waiting()).toEqual([]);
  });
});

describe('mängu saatmine', () => {
  let marks: Mark[];
  let kept: Map<string, string>;
  let online: boolean;
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    marks = [];
    kept = new Map();
    online = true;
  });
  afterEach(() => vi.useRealTimers());
  const start = (code = 'arstid-27') =>
    startSync({
      server: 'https://margid.test', code, marks: () => marks, game: () => 'day 4', onChange: () => {},
      read: <T>(k: string, empty: T) => (kept.has(k) ? (JSON.parse(kept.get(k)!) as T) : empty),
      write: (k, v) => void kept.set(k, JSON.stringify(v)),
      fetch: async (url, init) => {
        if (!online) throw new TypeError('võrku pole');
        return worker.fetch(new Request(url as URL, init), env);
      },
    });
  const settle = async (s: { state(): string }, want: string) => vi.waitFor(() => expect(s.state()).toBe(want));

  it('saadab lisatud, muudetud ja kustutatud märke', async () => {
    const s = start();
    marks = [mark(1), mark(2)];
    s.changed([1, 2]);
    await settle(s, 'sent');
    expect((await waiting()).map((m) => m.id).sort()).toEqual([1, 2]);
    marks = [mark(1, { note: 'parem' })];
    s.changed([1, 2]);
    await settle(s, 'sent');
    expect(await waiting()).toMatchObject([{ id: 1, note: 'parem', game: 'day 4' }]);
  });

  it('võrguta jääb märge ootele ka pärast lehe sulgemist ja läheb hiljem teele sama testija alt', async () => {
    const s = start();
    marks = [mark(1)];
    s.changed([1]);
    await settle(s, 'sent');
    online = false;
    marks.push(mark(2));
    s.changed([2]);
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(1));
    expect([s.state(), s.waiting()]).toEqual(['waiting', 1]);
    online = true;
    const again = start();
    await settle(again, 'sent');
    const all = await waiting();
    expect(all.map((m) => m.id).sort()).toEqual([1, 2]);
    expect(new Set(all.map((m) => m.tester)).size).toBe(1);
  });

  it('võrgu tagasi tulles proovib ise uuesti', async () => {
    const s = start();
    online = false;
    marks = [mark(1)];
    s.changed([1]);
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(1));
    online = true;
    vi.advanceTimersByTime(60_000);
    await settle(s, 'sent');
    expect(await waiting()).toHaveLength(1);
  });

  it('saatmise ajal muudetud märge läheb uuesti', async () => {
    const s = start();
    marks = [mark(1)];
    s.changed([1]);
    marks = [mark(1, { note: 'uus' })];
    s.changed([1]);
    await settle(s, 'sent');
    expect(await waiting()).toMatchObject([{ note: 'uus' }]);
  });

  it('palju märkeid läheb mitmes jaos', async () => {
    const s = start();
    marks = Array.from({ length: 130 }, (_, i) => mark(i + 1));
    s.changed(marks.map((m) => m.id));
    await settle(s, 'sent');
    expect(await waiting()).toHaveLength(130);
  });

  it('vale kood: ütleb, et server keeldus, ega proovi lõputult', async () => {
    const s = start('vale-kood');
    marks = [mark(1)];
    s.changed([1]);
    await settle(s, 'refused');
    expect(vi.getTimerCount()).toBe(0);
    expect(s.waiting()).toBe(1);
  });
});
