// Avaldamise kordamine: ainult taristu vead, päris vigu mitte kunagi (.github/scripts/retry-infra.mjs).
import { describe, expect, it } from 'vitest';
import deploy from '../.github/workflows/deploy.yml?raw';
import checks from '../.github/workflows/checks.yml?raw';
import lock from '../package-lock.json?raw';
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

  it('masina, võrgu ja brauseripildi laadimise viga on taristu', () => {
    expect(isInfra(job('Run actions/checkout@v7'))).toBe(true);
    expect(isInfra(job('Initialize containers'))).toBe(true);
    expect(isInfra(job('Install packages'), 'npm error code ECONNRESET')).toBe(true);
    // Masin kadus töö ajal: ükski samm pole punane.
    expect(isInfra({ steps: [{ name: 'Layout checks', conclusion: null }] })).toBe(true);
  });

  it('lukufail, mis package.json-iga ei klapi, on päris viga', () => {
    expect(deploy).toContain('- name: Install packages\n');
    expect(isInfra(job('Install packages'), 'npm error code EUSAGE')).toBe(false);
  });

  it('brauseripildi versioon klapib lukufaili playwright\'iga', () => {
    const version = JSON.parse(lock).packages['node_modules/playwright'].version;
    const images = [...(deploy + checks).matchAll(/image: (.+)/g)].map((m) => m[1]);
    expect(images).toEqual(Array(3).fill(`mcr.microsoft.com/playwright:v${version}-resolute`));
  });
});
