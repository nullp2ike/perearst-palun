import { defineConfig } from 'vitest/config';

// `npm run test:layout`: paigutuse kontroll päris brauseris (Chromium, Playwright). Ei kuulu `npm test` hulka,
// sest vajab brauserit; CI käivitab selle enne avaldamist eraldi sammuna.
export default defineConfig({
  test: { include: ['tests/layout/*.layout.ts'], environment: 'node', testTimeout: 600_000, hookTimeout: 120_000, maxConcurrency: 4 },
});
