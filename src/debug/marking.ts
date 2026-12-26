import type { GameState } from '../state/gameState';

/**
 * Testija tekstide märkimine (debug/marks.ts, laaditakse ainult testija brauseris) ja mäng kohtuvad siin.
 * Mäng ütleb, kus testija on; märkimise ajal (`on`) seisavad laua kell ja filmid.
 */
export const marking: { on: boolean; day?: number; patient?: () => string | undefined; game?: GameState } = { on: false };
