import { defineConfig } from 'vitest/config';

// Suhtelised teed, et build töötaks ka alamkaustas (nt artefaktina).
// Tasakaalutestid simuleerivad sadu mänge ja DOM-testid terveid päevi: GitHubi aeglasemas masinas ei piisa vaikimisi 5 s-st.
export default defineConfig({ base: './', test: { testTimeout: 30_000 } });
