// Testijate märgete server (Cloudflare Worker + D1 andmebaas). Kirjeldus ja ülesseadmine: docs/MARKS.md.
//
// Avalik (vajab testija koodi):  POST /marks   testija uued, muudetud ja kustutatud märked
// Võtmega (ADMIN_KEY):           GET /marks    märked, mis ootavad parandamist (?all=1: kõik)
//                                POST /done    { items: [[testija, id], …] } parandatud
//                                POST /codes   { code, label } uus kood; GET /codes nimekiri; DELETE /codes?code=…
//                                DELETE /marks?tester=… või ?all=1 (testimine läbi)
//
// Hoidla on avalik: siin ei tohi olla koode ega võtmeid. IP-aadresse ega nimesid ei salvestata.

/** Osa D1 liidesest, mida siin vaja on. */
interface Statement {
  bind(...values: unknown[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface Database {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown>;
}
export interface Env {
  DB: Database;
  ADMIN_KEY?: string;
}

export const LIMITS = { body: 200_000, perRequest: 200, perTester: 1000, testersPerCode: 200, text: 2000, note: 600, short: 200, keys: 12, read: 1000 };

const ORIGINS = [/^https:\/\/nullp2ike\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const REASONS = ['imelik', 'kirjaviga', 'arusaamatu', 'vale', 'muu'];

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS codes (code TEXT PRIMARY KEY, label TEXT NOT NULL, created TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS testers (id TEXT PRIMARY KEY, code TEXT NOT NULL, game TEXT NOT NULL, updated TEXT NOT NULL)',
  `CREATE TABLE IF NOT EXISTS marks (tester TEXT NOT NULL, id INTEGER NOT NULL, text TEXT NOT NULL, keys TEXT NOT NULL, why TEXT NOT NULL, note TEXT NOT NULL,
    lang TEXT NOT NULL, day INTEGER, patient TEXT, place TEXT NOT NULL, created TEXT NOT NULL, updated TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (tester, id))`,
];
const ready = new WeakMap<Database, Promise<unknown>>();
/** Tabelid tekivad esimese päringuga: eraldi sammu andmebaasi loomiseks pole vaja. */
async function prepare(db: Database): Promise<void> {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map((s) => db.prepare(s))));
  try {
    await ready.get(db);
  } catch (e) {
    ready.delete(db);
    throw e;
  }
}

class Refused extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number): string => {
  if (typeof v !== 'string') throw new Refused(400, 'text expected');
  return v.slice(0, max);
};
const whole = (v: unknown, max: number): number => {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > max) throw new Refused(400, 'number expected');
  return v;
};
const list = (v: unknown, max: number): unknown[] => {
  if (!Array.isArray(v) || v.length > max) throw new Refused(400, 'list expected');
  return v;
};

async function body(req: Request): Promise<Record<string, unknown>> {
  if (Number(req.headers.get('content-length') ?? 0) > LIMITS.body) throw new Refused(413, 'too large');
  const raw = await req.text();
  if (raw.length > LIMITS.body) throw new Refused(413, 'too large');
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    throw new Refused(400, 'not JSON');
  }
  if (!isRecord(v)) throw new Refused(400, 'object expected');
  return v;
}

const hash = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
/** Võtit võrreldakse räside järgi ja lõpuni: vastuse aeg ei ütle, mitu tähte oli õige. */
async function mustBeAdmin(req: Request, env: Env): Promise<void> {
  if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 16) throw new Refused(503, 'ADMIN_KEY is not set (at least 16 characters)');
  const [a, b] = await Promise.all([hash(req.headers.get('authorization') ?? ''), hash(`Bearer ${env.ADMIN_KEY}`)]);
  let diff = 0;
  a.forEach((x, i) => (diff |= x ^ b[i]));
  if (diff) throw new Refused(401, 'wrong key');
}

async function saveMarks(req: Request, db: Database): Promise<unknown> {
  const b = await body(req);
  const code = str(b.code, 64);
  const tester = str(b.tester, 64);
  if (!/^[0-9a-f-]{32,36}$/.test(tester)) throw new Refused(400, 'bad tester');
  if (!(await db.prepare('SELECT 1 AS ok FROM codes WHERE code = ?').bind(code).first())) throw new Refused(403, 'unknown code');

  const now = new Date().toISOString();
  const marks = list(b.marks ?? [], LIMITS.perRequest).map((m) => {
    if (!isRecord(m)) throw new Refused(400, 'mark expected');
    const why = str(m.why, 20);
    if (!REASONS.includes(why)) throw new Refused(400, 'bad reason');
    return [
      tester, whole(m.id, 1e6), str(m.text, LIMITS.text), JSON.stringify(list(m.keys, 1e4).slice(0, LIMITS.keys).map((k) => str(k, LIMITS.short))), why, str(m.note, LIMITS.note),
      str(m.lang, 5), m.day === undefined ? null : whole(m.day, 99), m.patient === undefined ? null : str(m.patient, LIMITS.short), str(m.place, LIMITS.short), now, now,
    ];
  });
  const removed = list(b.removed ?? [], LIMITS.perRequest).map((id) => whole(id, 1e6));

  const known = await db.prepare('SELECT code FROM testers WHERE id = ?').bind(tester).first<{ code: string }>();
  if (!known) {
    const n = await db.prepare('SELECT COUNT(*) AS n FROM testers WHERE code = ?').bind(code).first<{ n: number }>();
    if ((n?.n ?? 0) >= LIMITS.testersPerCode) throw new Refused(429, 'too many testers');
  }
  const have = await db.prepare('SELECT COUNT(*) AS n FROM marks WHERE tester = ?').bind(tester).first<{ n: number }>();
  if ((have?.n ?? 0) + marks.length > LIMITS.perTester + LIMITS.perRequest) throw new Refused(429, 'too many marks');

  await db.batch([
    db
      .prepare('INSERT INTO testers (id, code, game, updated) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET code = excluded.code, game = excluded.game, updated = excluded.updated')
      .bind(tester, code, str(b.game ?? '', 4000), now),
    ...marks.map((m) =>
      db
        .prepare(
          // Sama märge teist korda (võrk katkes) ei muuda midagi; muudetud märge tuleb uuesti üle vaadata.
          `INSERT INTO marks (tester, id, text, keys, why, note, lang, day, patient, place, created, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (tester, id) DO UPDATE SET done = CASE WHEN text = excluded.text AND why = excluded.why AND note = excluded.note THEN done ELSE 0 END,
             text = excluded.text, keys = excluded.keys, why = excluded.why, note = excluded.note, lang = excluded.lang, day = excluded.day, patient = excluded.patient, place = excluded.place, updated = excluded.updated`,
        )
        .bind(...m),
    ),
    ...removed.map((id) => db.prepare('DELETE FROM marks WHERE tester = ? AND id = ?').bind(tester, id)),
  ]);
  return { saved: marks.length, removed: removed.length };
}

async function readMarks(url: URL, db: Database): Promise<unknown> {
  const { results } = await db
    .prepare(
      `SELECT m.*, c.label AS "group", t.game FROM marks m JOIN testers t ON t.id = m.tester LEFT JOIN codes c ON c.code = t.code
       ${url.searchParams.has('all') ? '' : 'WHERE m.done = 0'} ORDER BY m.updated LIMIT ${LIMITS.read}`,
    )
    .all<Record<string, unknown>>();
  return { marks: results.map((m) => ({ ...m, keys: JSON.parse(String(m.keys)) as string[] })), more: results.length === LIMITS.read };
}

async function route(req: Request, env: Env): Promise<unknown> {
  const url = new URL(req.url);
  const at = `${req.method} ${url.pathname}`;
  if (at === 'GET /') return { ok: true, service: 'mis-mureks-margid', key: (env.ADMIN_KEY?.length ?? 0) >= 16 };
  const db = env.DB;
  if (at === 'POST /marks') {
    await prepare(db);
    return saveMarks(req, db);
  }
  if (!['GET /marks', 'DELETE /marks', 'POST /done', 'GET /codes', 'POST /codes', 'DELETE /codes'].includes(at)) throw new Refused(404, 'not found');

  await mustBeAdmin(req, env);
  await prepare(db);
  if (at === 'GET /marks') return readMarks(url, db);
  if (at === 'GET /codes') return { codes: (await db.prepare('SELECT * FROM codes ORDER BY created').all()).results };
  if (at === 'POST /done') {
    const items = list((await body(req)).items, LIMITS.read).map((x) => list(x, 2));
    if (items.length) await db.batch(items.map(([tester, id]) => db.prepare('UPDATE marks SET done = 1 WHERE tester = ? AND id = ?').bind(str(tester, 64), whole(id, 1e6))));
    return { done: items.length };
  }
  if (at === 'POST /codes') {
    const b = await body(req);
    const code = str(b.code, 64);
    if (!/^[a-z0-9-]{8,64}$/.test(code)) throw new Refused(400, 'code: 8–64 of a–z, 0–9 and -');
    await db.prepare('INSERT INTO codes (code, label, created) VALUES (?, ?, ?) ON CONFLICT (code) DO UPDATE SET label = excluded.label').bind(code, str(b.label, LIMITS.short), new Date().toISOString()).run();
    return { code };
  }
  if (at === 'DELETE /codes') {
    // Juba saadetud märked jäävad alles, uusi selle koodiga enam ei võeta.
    await db.prepare('DELETE FROM codes WHERE code = ?').bind(str(url.searchParams.get('code'), 64)).run();
    return { deleted: true };
  }
  // DELETE /marks
  const tester = url.searchParams.get('tester');
  if (tester) await db.batch(['marks WHERE tester', 'testers WHERE id'].map((x) => db.prepare(`DELETE FROM ${x} = ?`).bind(tester)));
  else if (url.searchParams.get('all') === '1') await db.batch(['marks', 'testers'].map((x) => db.prepare(`DELETE FROM ${x}`)));
  else throw new Refused(400, 'tester or all=1');
  return { deleted: true };
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const origin = req.headers.get('origin');
    const allowed = !origin || ORIGINS.some((o) => o.test(origin));
    const headers: Record<string, string> = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'Origin' };
    if (origin && allowed) headers['access-control-allow-origin'] = origin;
    const reply = (status: number, value: unknown) => new Response(JSON.stringify(value), { status, headers });
    if (!allowed) return reply(403, { error: 'origin' });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...headers, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    try {
      return reply(200, await route(req, env));
    } catch (e) {
      if (e instanceof Refused) return reply(e.status, { error: e.message });
      console.error(e);
      return reply(500, { error: 'server' });
    }
  },
};
