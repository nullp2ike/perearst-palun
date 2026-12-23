// @vitest-environment happy-dom
// Iga päeva hommikune seis jääb alles: mängu lõpus saab valida, millisest päevast uuesti proovida.
import { beforeEach, describe, expect, it } from 'vitest';
import { clearSnapshots, newGame, restoreSnapshot, saveSnapshot, snapshotDays } from '../../src/state/gameState';
import { runEnding } from '../../src/scenes/title';

const at = (day: number, money: number) => ({ ...newGame(1), day, money });

describe('päevade hommikused seisud', () => {
  beforeEach(() => clearSnapshots());

  it('jätkamine taastab päeva hommiku ja unustab hilisemad päevad', () => {
    saveSnapshot(at(1, 100));
    saveSnapshot(at(2, 200));
    saveSnapshot(at(3, 300));
    expect(snapshotDays()).toEqual([1, 2, 3]);
    const s = restoreSnapshot(2)!;
    expect(s.day).toBe(2);
    expect(s.money).toBe(200);
    expect(snapshotDays()).toEqual([1, 2]);
  });

  it('päeva esimene hommik jääb alles (ka auditi vastusteta); uus mäng kustutab kõik', () => {
    saveSnapshot({ ...at(1, 100), auditAnswers: ['admit'] });
    // Lehe uuesti laadimine auditi keskel: seisus on juba vastused, hommikut see üle ei kirjuta.
    saveSnapshot({ ...at(1, 150), auditAnswers: ['admit', 'admit'] });
    const s = restoreSnapshot(1)!;
    expect(s.money).toBe(100);
    expect(s.auditAnswers).toBeUndefined();
    clearSnapshots();
    expect(snapshotDays()).toEqual([]);
    expect(restoreSnapshot(1)).toBeNull();
  });

  it('lõpuekraan pakub päevi ja tagastab valitud päeva', async () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    const done = runEnding(root, 'pankrot', at(5, -900), [1, 2, 3, 4, 5]);
    root.querySelector<HTMLButtonElement>('.btn-retry')!.click();
    const buttons = root.querySelectorAll<HTMLButtonElement>('.resume-day');
    expect(buttons).toHaveLength(5);
    buttons[2].click();
    expect([...buttons].map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true', 'false', 'false']);
    root.querySelector<HTMLButtonElement>('.btn-resume-go')!.click();
    expect(await done).toEqual({ day: 3, calm: false });
  });

  it('ilma koopiateta lõpuekraanil päevi ei pakuta', async () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    const done = runEnding(root, 'pankrot', at(5, -900));
    expect(root.querySelector('.btn-retry')).toBeNull();
    root.querySelector<HTMLButtonElement>('.btn-again')!.click();
    expect(await done).toBeUndefined();
  });
});
