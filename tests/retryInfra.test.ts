// Avaldamise kordamine: ainult taristu vead, päris vigu mitte kunagi (.github/scripts/retry-infra.mjs).
import { describe, expect, it } from 'vitest';
import deploy from '../.github/workflows/deploy.yml?raw';
// @ts-expect-error skriptil pole tüüpe
import { isInfra, REAL_STEPS } from '../.github/scripts/retry-infra.mjs';

const job = (...failed: string[]) => ({ steps: [{ name: 'Set up job', conclusion: 'success' }, ...failed.map((name) => ({ name, conclusion: 'failure' }))] });

describe('avaldamise kordamine', () => {
  it('testi, ehituse ja paigutuse viga on päris viga', () => {
    for (const name of REAL_STEPS as string[]) {
      expect(isInfra(job(name)), name).toBe(false);
      expect(deploy, `deploy.yml-is on samm „${name}"`).toContain(`- name: ${name}\n`);
    }
  });

  it('masina, võrgu ja brauseri paigalduse viga on taristu', () => {
    expect(isInfra(job('Run actions/checkout@v7'))).toBe(true);
    expect(isInfra(job('Install browser'))).toBe(true);
    expect(isInfra(job('Install packages'), 'npm error code ECONNRESET')).toBe(true);
    // Masin kadus töö ajal: ükski samm pole punane.
    expect(isInfra({ steps: [{ name: 'Layout checks', conclusion: null }] })).toBe(true);
  });

  it('lukufail, mis package.json-iga ei klapi, on päris viga', () => {
    expect(deploy).toContain('- name: Install packages\n');
    expect(isInfra(job('Install packages'), 'npm error code EUSAGE')).toBe(false);
  });
});
