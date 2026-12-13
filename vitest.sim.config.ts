import { defineConfig } from 'vitest/config';

// `npm run sim`: mängu simulaatori väljund (ei kuulu tavaliste testide hulka).
export default defineConfig({
  test: { include: ['src/sim/*.sim.ts'], silent: false },
});
