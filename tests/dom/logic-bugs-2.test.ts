// @vitest-environment happy-dom
// Teise loogika läbivaatuse vead, mis paistsid ekraanil: audit, lõpukaart, rahulik tempo ja lõppude kogu.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { recordEnding, unlockedDoctors } from '../../src/collection';
import { runAudit } from '../../src/scenes/audit';
import { load, newGame, SAVE_KEY, saveSnapshot, type GameState } from '../../src/state/gameState';
import { t } from '../../src/i18n';

const at = (day: number, over: Partial<GameState> = {}): GameState => ({ ...newGame(1), day, ...over });
const root = () => document.getElementById('stage')!;
const click = (sel: string) => root().querySelector<HTMLButtonElement>(sel)!.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<div id="safe-top"></div><div id="safe-probe"></div><div id="stage"></div><div id="rotate"></div>';
});

describe('Tervisekassa audit', () => {
  const intro = (s: GameState) => {
    root().innerHTML = '';
    void runAudit(root(), s);
    return root().querySelector('.hr-intro')!.textContent;
  };

  it('päeval 14 on Maie haige: kohvi ta ei too', () => {
    expect(intro(at(13))).toContain(t('audit.intro'));
    expect(intro(at(14))).toContain(t('audit.introAgency'));
    expect(intro(at(20, { flags: ['maie_lahkus'] }))).toContain(t('audit.introAgency'));
  });

  it('kokkuvõtte nupp saadab tööle ainult siis, kui tööpäev tuleb', () => {
    const button = (s: GameState) => {
      intro(s);
      click('.au-start');
      return root().querySelector('.au-continue')!.textContent;
    };
    expect(button(at(12))).toBe(t('audit.continue'));
    // Mäng on läbi: pankrot või kuulamine on juba olnud.
    expect(button(at(12, { money: -100_000 }))).toBe(t('audit.revokedContinue'));
    expect(button(at(30, { hearingEnding: 'piirang_jaab' }))).toBe(t('audit.revokedContinue'));
  });
});

describe('lõppude kogu', () => {
  it('kuu lõpuni jõudnud arst avaneb ka siis, kui viimane audit võttis pärast kuulamist loa', () => {
    recordEnding('litsents', [], { correct: 95, seen: 100 });
    expect(unlockedDoctors()).not.toContain('valve');
    expect(unlockedDoctors()).not.toContain('audiitor');
    expect(recordEnding('litsents', [], { correct: 95, seen: 100 }, true).doctors).toEqual(expect.arrayContaining(['valve', 'audiitor']));
  });
});

describe('mängu lõpp päris põhitsüklis', () => {
  /** Avab mängu salvestusest ja vajutab „Jätka". */
  const resume = async (s: GameState) => {
    localStorage.setItem('perearst-palun-lang', 'et');
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    vi.resetModules();
    await import('../../src/main');
    await vi.waitFor(() => expect(root().querySelector('.btn-cont')).not.toBeNull());
    click('.btn-cont');
    await vi.waitFor(() => expect(root().querySelector('.ending-stats')).not.toBeNull());
  };

  it('pärast kuulamist uuesti laaditud lõpukaart näitab 30 päeva, mitte 31', async () => {
    await resume(at(31, { shownEnding: 'piirang_jaab', hearingEnding: 'piirang_jaab' }));
    expect(root().querySelector('.ending-stats')!.innerHTML).toContain(t('ending.days', { n: 30 }));
  });

  it('valitud rahulik tempo jääb kehtima ka varasema päeva hommikus', async () => {
    saveSnapshot(at(3));
    await resume(at(5, { shownEnding: 'pankrot', difficulty: 'rahulik' }));
    click('.btn-retry');
    click('.btn-resume-go');
    await vi.waitFor(() => expect(load()?.day).toBe(3));
    expect(load()!.difficulty).toBe('rahulik');
  });
});
