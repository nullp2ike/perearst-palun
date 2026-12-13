// Tasakaalu piirid: simulaator mängib mängu läbi päris sisu ja reeglitega.
// Kui muudad trahve, eelarvet, aega või sisu ja mõni piir murdub, vaata `npm run sim` väljundit.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { endingSpread, simulate, sometimesRight, STRATEGIES } from '../src/sim/simulate';

const byName = (prefix: string) => STRATEGIES.find((s) => s.name.startsWith(prefix))!;

describe('tasakaal', () => {
  it('veatu mängija jõuab lõpuni ja kõigi tegelaste lood lõpevad hästi', () => {
    const r = simulate(byName('perfect, careful'));
    expect(r.ending).toBe('jatkub');
    expect(r.days).toHaveLength(DAYS.length);
    expect(r.fates.every((f) => f.tone === 'good')).toBe(true);
  });

  it('kõike kinnitav mängija kaotab litsentsi', () => {
    expect(simulate(byName('approves everything')).ending).toBe('litsents');
  });

  it('kõigest keelduv mängija ei jõua lõpuni', () => {
    expect(simulate(byName('refuses everything')).ending).not.toBe('jatkub');
  });

  it('pere unarusse jätmine lõpetab mängu', () => {
    expect(simulate(byName('perfect, skips food')).ending).toBe('pere_lahkus');
  });

  it('lapsele järele minek sulgeb 3. päeva vastuvõtu, aga mäng jätkub', () => {
    const careful = simulate(byName('perfect, careful'));
    const family = simulate(byName('perfect, family first'));
    expect(family.ending).toBe('jatkub');
    expect(family.days[2].unseen).toBeGreaterThan(0);
    expect(family.state.flags).toContain('mia_toodud');
    expect(family.state.listSize).toBeLessThan(careful.state.listSize);
  });

  it('aeglane mängija ei jõua kõigi patsientideni', () => {
    const r = simulate(byName('perfect, slow'));
    expect(r.days.some((d) => d.unseen > 0)).toBe(true);
  });

  it('mida rohkem vigu, seda vähem jõuab lõpuni', () => {
    const survive = (acc: number) => endingSpread(sometimesRight(acc), 200).jatkub ?? 0;
    const [high, mid, low] = [survive(0.9), survive(0.7), survive(0.5)];
    expect(high).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(low);
  });

  // Esimesed päevad on meelega leebed: täismäng on pikem ja raskus kasvab hiljem.
  // Siin kontrollime ainult, et ka hooletu mängija tunneb tagajärgi.
  it('münti viskav mängija ei jõua alati lõpuni', () => {
    expect(endingSpread(sometimesRight(0.5), 200).jatkub ?? 0).toBeLessThan(200);
  });

  // 4. päeval kulub kogu 180 € eelarve; Tervisekassa kõnes lisaeelarvet küsides saab 5. päeva vajalikud saatekirjad ilma auditita.
  it('veatu mängija, kes küsib lisaeelarvet, ei ületa Tervisekassa eelarvet', () => {
    const r = simulate(byName('perfect, careful'));
    expect(r.days.every((d) => d.budget >= 0)).toBe(true);
  });

  it('lisaeelarvet küsimata jääb eelarvest puudu', () => {
    const r = simulate({ ...byName('perfect, careful'), call: (call) => Math.max(0, call.options.findIndex((o) => !o.ending && !o.endsDay && !o.effects?.budget)) });
    expect(r.days.some((d) => d.budget < 0)).toBe(true);
  });
});
