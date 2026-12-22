// Kordab ebaõnnestunud avaldamise töid ainult siis, kui põhjus oli taristus (masin, võrk, paketiallikas, GitHub Pages).
// Päris viga (test, ehitus, paigutuse kontroll) jääb punaseks: see tuleb parandada, mitte korrata.
import { pathToFileURL } from 'node:url';

/** Sammud, mille viga on alati päris viga. Nimed peavad vastama deploy.yml-ile (tests/retryInfra.test.ts kontrollib). */
export const REAL_STEPS = ['Unit tests', 'Build', 'Smoke test', 'Layout checks'];
/** `npm ci` viga on päris, kui package.json ja lukufail ei klapi; võrgu viga on taristu. */
const LOCKFILE = /npm error code (EUSAGE|ERESOLVE|ETARGET|EINTEGRITY)/;
export const MAX_ATTEMPTS = 3;

/** Kas töö kukkus taristu tõttu? Kui ükski samm pole punane, kadus masin töö ajal ära. */
export function isInfra(job, log = '') {
  const failed = (job.steps ?? []).filter((s) => s.conclusion === 'failure').map((s) => s.name);
  if (failed.some((n) => REAL_STEPS.includes(n))) return false;
  return !(failed.includes('Install packages') && LOCKFILE.test(log));
}

async function main() {
  const { GITHUB_REPOSITORY: repo, GH_TOKEN: token, RUN_ID: id } = process.env;
  const api = async (path, method = 'GET') => {
    const res = await fetch(`https://api.github.com/repos/${repo}/${path}`, { method, headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
    return res;
  };
  const run = await (await api(`actions/runs/${id}`)).json();
  if (run.run_attempt >= MAX_ATTEMPTS) return console.log(`Katse ${run.run_attempt}/${MAX_ATTEMPTS}: rohkem ei korda.`);
  // Vahepeal on peale tulnud uuem muudatus: vana kordamine katkestaks uue avaldamise.
  const head = (await (await api(`commits/${run.head_branch}`)).json()).sha;
  if (head !== run.head_sha) return console.log('Harul on uuem muudatus: vana avaldamist ei korda.');
  const { jobs } = await (await api(`actions/runs/${id}/jobs?filter=latest&per_page=100`)).json();
  const failed = jobs.filter((j) => j.conclusion === 'failure');
  let retry = failed.length > 0;
  for (const j of failed) {
    const log = await api(`actions/jobs/${j.id}/logs`).then((r) => r.text(), () => '');
    const infra = isInfra(j, log);
    console.log(`${infra ? 'taristu' : 'PÄRIS VIGA'}: ${j.name}`);
    // Kui on ka päris viga, tuleb parandus niikuinii uue avaldamisega.
    retry &&= infra;
  }
  if (!retry) return console.log('Ei korda.');
  await api(`actions/runs/${id}/rerun-failed-jobs`, 'POST');
  console.log(`Kordan ebaõnnestunud töid (katse ${run.run_attempt + 1}/${MAX_ATTEMPTS}).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
