// @vitest-environment happy-dom
// „📲 Paigalda" tiitlis: brauseri paigaldusaken (Chrome/Android) või iPhone'i juhis; juba paigaldatud mängus peidus.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { initInstall } from '../../src/install';
import { runTitle } from '../../src/scenes/title';

const UA = navigator.userAgent;
const setUa = (ua: string) => Object.defineProperty(navigator, 'userAgent', { value: ua, configurable: true });
beforeAll(() => initInstall());
beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<div id="stage"></div>';
});
afterEach(() => {
  setUa(UA);
  window.dispatchEvent(new Event('appinstalled'));
  vi.restoreAllMocks();
});
const root = () => document.getElementById('stage')!;
const btn = () => root().querySelector<HTMLButtonElement>('.btn-install')!;
const offer = () => {
  const e = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn(async () => undefined),
    userChoice: Promise.resolve({ outcome: 'accepted' as const }),
  });
  window.dispatchEvent(e);
  return e;
};

describe('paigaldamine', () => {
  it('arvutis ilma brauseri pakkumiseta nuppu pole näha', () => {
    void runTitle(root(), false);
    expect(btn().classList.contains('hidden')).toBe(true);
  });

  it('brauseri pakkumine (ka hiljem) toob nupu välja ja nupp avab brauseri akna', async () => {
    void runTitle(root(), false);
    const e = offer();
    expect(e.defaultPrevented).toBe(true);
    expect(btn().classList.contains('hidden')).toBe(false);
    btn().click();
    await Promise.resolve();
    expect(e.prompt).toHaveBeenCalledOnce();
    await new Promise((r) => setTimeout(r));
    // Pakkumist saab kasutada üks kord.
    expect(btn().classList.contains('hidden')).toBe(true);
  });

  it('iPhone\'is näitab nupp juhist', () => {
    setUa('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1');
    void runTitle(root(), false);
    expect(btn().classList.contains('hidden')).toBe(false);
    btn().click();
    const m = root().querySelector('.install-modal')!;
    expect(m.textContent).toContain('Lisa avaekraanile');
    m.querySelector<HTMLButtonElement>('.install-ok')!.click();
    expect(root().querySelector('.install-modal')).toBeNull();
  });

  it('avaekraanilt avatud mängus nuppu pole', () => {
    setUa('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
    Object.defineProperty(navigator, 'standalone', { value: true, configurable: true });
    void runTitle(root(), false);
    expect(btn().classList.contains('hidden')).toBe(true);
    delete (navigator as { standalone?: boolean }).standalone;
  });
});
