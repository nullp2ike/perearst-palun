// @vitest-environment happy-dom
// Üksikud stseenid päris laua-, õhtu-, auditi- ja kuulamisstseeniga, ilma brauserita.
// Päevade läbimäng on failides scenes.days*.test.ts ja terve mäng scenes.fullGame.test.ts.
import { describe, expect, it } from 'vitest';
import { isStandby } from '../../src/content/standby';
import { DAYS } from '../../src/content/days';
import type { DayContent, Effects, PatientCase, Tool } from '../../src/content/types';
import { voteEnding } from '../../src/rules/vote';
import type { DayResult } from '../../src/rules/session';
import { runDesk } from '../../src/scenes/desk';
import { runEvening } from '../../src/scenes/evening';
import { runHearing } from '../../src/scenes/hearing';
import { runAudit } from '../../src/scenes/audit';
import { AUDIT } from '../../src/rules/audit';
import { closingBalance, ledger } from '../../src/rules/evening';
import { INVESTMENTS } from '../../src/rules/investments';
import { simulateHearing } from '../../src/sim/simulate';
import { simulate, STRATEGIES } from '../../src/sim/simulate';
import { LATE_BURNOUT, remoteView } from '../../src/rules/inbox';
import { applyEffects, clearSave, load, newGame, save, SAVE_KEY } from '../../src/state/gameState';
import { t } from '../../src/i18n';
import { TOOL_DRAWER_FROM } from '../../src/rules/session';
import { TOOL_LABEL } from '../../src/content/reference';
import { $, dialogText, pickDx, playDesk, resetStage, root, seated, stamp, useStage, wait } from './play';

useStage();

describe('lauastseen', () => {
  it('päev 3: „Lähen kohe" sulgeb vastuvõtu ja ootajad jäävad vastu võtmata', async () => {
    const s = newGame();
    s.day = 3;
    const day = DAYS[2];
    const call = day.calls.find((c) => c.options.some((o) => o.endsDay))!;
    const done = runDesk(root, s, { ...day, calls: [call] }, () => 1);
    $('.btn-next')!.click();
    wait(1900);
    const waiting = day.patients.filter((p) => !isStandby(p)).length; // laua taga istuja + ootesaal (vaba aja ootajad saavad karistuseta uue aja)
    // Kell jookseb, kuni Kai helistab (mängu-minut 220 ≈ 110 reaalset sekundit).
    for (let i = 0; i < 300 && !$('.phone')!.classList.contains('ringing'); i++) wait(1000);
    expect($('.phone')!.classList.contains('ringing'), 'Kai kõne peaks helisema').toBe(true);
    $('.phone')!.click();
    expect($('.call-head')!.textContent).toContain(call.caller);
    root.querySelectorAll<HTMLButtonElement>('.call-opts [data-i]')[call.options.findIndex((o) => o.endsDay)].click();
    $('.btn-hang')!.click();
    expect($('.portrait')!.innerHTML).toBe('');
    expect(dialogText()).toContain('Ukse panen ise lukku');
    expect($('.btn-next')!.textContent).toMatch(/lõpeta päev/);
    $('.btn-next')!.click();
    const r = await done;
    expect(r.seen).toBe(0);
    expect(r.unseen).toBe(waiting);
    expect(s.flags).toContain('mia_toodud');
  });

  it('vahendite sahtel: nimekiri näitab aega ja uut vahendit, valik teeb läbivaatuse, kasutatud on märgitud', () => {
    const day = DAYS.find((d) => d.tools.length >= TOOL_DRAWER_FROM)!;
    const prev = DAYS[day.day - 2].tools;
    const s = newGame();
    s.day = day.day;
    runDesk(root, s, day, () => 1);
    const drawer = $<HTMLButtonElement>('.tool-drawer')!;
    expect(drawer.textContent).toContain(String(day.tools.length));
    expect(drawer.disabled, 'enne patsienti on sahtel kinni').toBe(true);
    $('.btn-next')!.click();
    wait(1900);
    const c = seated(day, new Set(), s);
    expect(drawer.disabled).toBe(false);
    drawer.click();
    const rows = [...root.querySelectorAll<HTMLButtonElement>('.tools-modal [data-tool]')];
    expect(rows.map((r) => r.dataset.tool)).toEqual(day.tools);
    for (const r of rows) expect(!!r.querySelector('.ts-new'), `${r.dataset.tool}: uus`).toBe(!prev.includes(r.dataset.tool as Tool));
    expect(root.querySelector('.tools-modal')!.textContent, 'ajakulu ei näidata').not.toMatch(/\d+ min/);
    const before = s.flags.length;
    rows[0].click();
    expect($('.tools-modal')).toBeNull();
    expect(dialogText()).toContain(TOOL_LABEL[day.tools[0]].name);
    if (c.exam?.[day.tools[0]]) expect(dialogText()).toContain(c.exam[day.tools[0]]!.result);
    expect(s.flags.length).toBe(before);
    drawer.click();
    const again = $<HTMLButtonElement>(`.tools-modal [data-tool="${day.tools[0]}"]`)!;
    expect(again.disabled).toBe(true);
    expect(again.textContent).toContain('✓');
    $<HTMLButtonElement>('.tools-modal .btn-close')!.click();
    expect($('.modal-backdrop')).toBeNull();
  });

  it('telefonis ütleb õde uue vahendi päeval, et vahendid on sahtlis; muul päeval mitte', () => {
    const first = DAYS.find((d) => d.tools.length >= TOOL_DRAWER_FROM)!;
    const fresh = first.tools.filter((tl) => !DAYS[first.day - 2].tools.includes(tl));
    const note = t('desk.toolDrawerNote', { tools: fresh.map((tl) => TOOL_LABEL[tl].name).join(', ') });
    root.classList.add('mobile');
    const s = newGame();
    s.day = first.day;
    runDesk(root, s, first, () => 1);
    expect(dialogText()).toContain(note);
    expect($('.tool-drawer')!.classList.contains('ping')).toBe(true);

    resetStage();
    root.classList.add('mobile');
    const next = DAYS[first.day];
    expect(next.tools).toEqual(first.tools);
    const s2 = newGame();
    s2.day = next.day;
    runDesk(root, s2, next, () => 1);
    expect(dialogText()).not.toContain(t('desk.toolDrawerNote', { tools: '' }).split(':')[0]);
    expect($('.tool-drawer')!.classList.contains('ping')).toBe(false);
  });

  it('vähem kui viie vahendiga päeval sahtlit pole', () => {
    const day = DAYS.find((d) => d.tools.length < TOOL_DRAWER_FROM)!;
    const s = newGame();
    s.day = day.day;
    runDesk(root, s, day, () => 1);
    expect($('.tool-drawer')).toBeNull();
  });

  it('altkäemaksu ei saa võtta pärast templit (patsient on juba lahkumas)', () => {
    const s = newGame();
    s.day = 4;
    const day = DAYS[3];
    runDesk(root, s, day, () => 1);
    const seen = new Set<PatientCase>();
    for (let i = 0; i < day.patients.length; i++) {
      $('.btn-next')!.click();
      wait(1900);
      const c = seated(day, seen, s);
      seen.add(c);
      if (!c.bribe) {
        stamp(day, c);
        continue;
      }
      $<HTMLButtonElement>(`.stamp-${c.correct[0]}`)!.click();
      pickDx(day, c, c.correct[0]);
      const before = JSON.stringify({ m: s.money, a: s.auditRisk, b: s.burnout, f: s.flags });
      wait(300); // kaart on veel laual
      $<HTMLButtonElement>('.btn-take')?.click();
      expect(JSON.stringify({ m: s.money, a: s.auditRisk, b: s.burnout, f: s.flags })).toBe(before);
      expect(root.textContent).not.toContain('Võetud');
      return;
    }
    throw new Error('päeval 4 pole altkäemaksuga patsienti');
  });

  it('digilugu näitab ravikindlustust; kindlustuseta patsiendil punaselt PUUDUB', () => {
    const s = newGame();
    s.day = 4;
    const day = DAYS[3];
    runDesk(root, s, day, () => 1);
    const seen = new Set<PatientCase>();
    for (let i = 0; i < day.patients.length; i++) {
      $('.btn-next')!.click();
      wait(1900);
      const c = seated(day, seen, s);
      seen.add(c);
      const ins = $('.dl-ins')!;
      if (c.uninsuredSince) {
        expect(ins.textContent).toMatch(/PUUDUB/);
        expect(ins.classList.contains('dl-ins-no')).toBe(true);
        return;
      }
      expect(ins.textContent).toBe('Ravikindlustus: kehtib');
      stamp(day, c);
    }
    throw new Error('päeval 4 pole kindlustuseta patsienti');
  });

  it('audit: põhjendab õige otsuse, tunnistab vea; kokkuvõte ja olek klapivad', async () => {
    const s = newGame();
    s.auditRisk = 80;
    s.history = [
      { day: 9, caseId: 'd9-valve', stamp: 'kiirabi', correct: true, overBudget: false, bribe: false },
      { day: 3, caseId: 'd3-anu', stamp: 'kinnita', correct: false, overBudget: false, bribe: false },
    ];
    const money = s.money;
    const saved: { answers?: unknown[]; audits: number }[] = [];
    const done = runAudit(root, s, (st) => saved.push({ answers: st.auditAnswers && [...st.auditAnswers], audits: st.audits }));
    $<HTMLButtonElement>('.au-start')!.click();
    expect($('.hr-progress')!.textContent).toContain('1/2');
    expect($('.hr-speech')!.textContent).toContain('Valve');
    const real = [...root.querySelectorAll<HTMLButtonElement>('.au-opt')].find((b) => b.textContent!.includes('süda kiire, ebaregulaarne'))!;
    real.click();
    expect($('.hr-reply')!.classList.contains('ok')).toBe(true);
    $<HTMLButtonElement>('.hr-next')!.click();
    $<HTMLButtonElement>('.au-admit')!.click();
    expect($('.hr-reply')!.classList.contains('bad')).toBe(true);
    $<HTMLButtonElement>('.hr-next')!.click();
    expect($('.au-summary')!.textContent).toContain(`${AUDIT.fineAdmit} €`);
    // Iga vastus ja tulemus salvestati enne „Jätka" vajutamist: uuesti laadimine ei kordaks auditit.
    expect(saved).toEqual([
      { answers: [expect.any(Number)], audits: 0 },
      { answers: [expect.any(Number), 'admit'], audits: 0 },
      { answers: undefined, audits: 1 },
    ]);
    $<HTMLButtonElement>('.au-continue')!.click();
    const r = await done;
    expect(r.revoked).toBe(false);
    expect(s.money).toBe(money - AUDIT.fineAdmit);
    expect(s.auditRisk).toBe(AUDIT.resetTo);
  });

  it('kuulamine: kaartidega vastates näitab hääletus sama tulemust kui simulaator', async () => {
    const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!).state;
    const done = runHearing(root, s);
    $<HTMLButtonElement>('.hr-start')!.click();
    $<HTMLButtonElement>('.hr-next')!.click(); // praksise andmed → arutelu
    for (let guard = 0; guard < 20 && $('.hr-speech'); guard++) {
      const text = $('.hr-speech p')!.textContent!;
      const { CLAIMS } = await import('../../src/content/hearing');
      const c = CLAIMS.find((x) => x.text === text)!;
      const ev = c.refutedBy.map((id) => $<HTMLButtonElement>(`[data-ev="${id}"]:not(:disabled)`)).find(Boolean);
      const wit = c.witnesses.map((id) => $<HTMLButtonElement>(`[data-w="${id}"]:not(:disabled)`)).find(Boolean);
      (ev ?? wit ?? $<HTMLButtonElement>('.hr-silent')!).click();
      const next = $<HTMLButtonElement>('.hr-next')!;
      expect(next.classList.contains('hidden')).toBe(false);
      const last = next.textContent!.includes('Hääletusele');
      next.click();
      if (last) break;
    }
    const expected = simulateHearing(s, 'best').vote;
    expect($('.vote-result')!.textContent).toContain(String(expected.against));
    expect(root.querySelectorAll('.seat.keep').length).toBe(expected.against);
    $<HTMLButtonElement>('.vote-continue')!.click();
    // Aktivist hoiab piirangu alles (kas läbipõlenult või mitte, sõltub tema väsimusest mängu lõpus).
    expect(expected.kept).toBe(true);
    expect(await done).toBe(voteEnding(s, expected));
  });

  it('kuulamine: vale tõend jätab väite alles ja keelab selle kaardi', () => {
    const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!).state;
    runHearing(root, s);
    $<HTMLButtonElement>('.hr-start')!.click();
    $<HTMLButtonElement>('.hr-next')!.click(); // praksise andmed → arutelu
    const text = $('.hr-speech p')!.textContent!;
    const wrong = [...root.querySelectorAll<HTMLButtonElement>('[data-ev]')].find((b) => b.dataset.ev !== 'mrt')!;
    wrong.click();
    expect($('.hr-wrong')).not.toBeNull();
    expect($('.hr-speech p')!.textContent).toBe(text);
    expect(wrong.isConnected ? wrong.disabled : root.querySelector<HTMLButtonElement>(`[data-ev="${wrong.dataset.ev}"]`)!.disabled).toBe(true);
  });

  it('vale tempel annab hoiatuse lehe', async () => {
    const s = newGame();
    const day = DAYS[0];
    runDesk(root, s, day, () => 1);
    $('.btn-next')!.click();
    wait(1900);
    const c = seated(day, new Set(), s);
    stamp(day, c, c.correct[0] === 'kinnita' ? 'keeldu' : 'kinnita');
    expect($('.citation')?.textContent).toContain(c.wrongReason);
    expect(s.stats.wrong).toBe(1);
  });

  it('solvav lisaküsimus vähendab nimistut ja annab teate', () => {
    const s = newGame();
    const day = DAYS[0];
    runDesk(root, s, day, () => 1);
    $('.btn-next')!.click();
    wait(1900);
    const c = seated(day, new Set(), s);
    const i = c.followUps!.findIndex((f) => (f.effects?.listSize ?? 0) < 0);
    expect(i, `${c.id} peaks olema solvav küsimus (päeva 1 esimene patsient)`).toBeGreaterThanOrEqual(0);
    root.querySelectorAll<HTMLButtonElement>('.fu')[i].click();
    expect(s.listSize).toBe(1400 + c.followUps![i].effects!.listSize!);
    expect($('.flash-bad')).toBeTruthy();
  });
});

describe('õhtustseen', () => {
  it('viimane õhtu viib kuulamisele, mitte uude päeva', () => {
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 240 };
    const last = DAYS[DAYS.length - 1];
    const s = { ...newGame(), day: last.day };
    runEvening(root, s, last, r);
    expect($('h2')!.textContent).toContain(t('evening.lastTitle', { day: last.day }));
    expect($('.btn-sleep')!.textContent).toBe(t('evening.toHearing'));
    root.innerHTML = '';
    runEvening(root, { ...newGame(), day: 5 }, DAYS[4], r);
    expect($('.btn-sleep')!.textContent).toBe(t('evening.sleep'));
  });
  it('kodu kaardil on perepilt: kolm nägu, külmas toas jäälilled', () => {
    const s = newGame();
    const day = DAYS[0];
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
    runEvening(root, s, day, r);
    const art = $('.fam-face .family-art')!;
    expect(art, 'perepilt').toBeTruthy();
    expect(art.querySelectorAll(':scope > svg').length, 'arst, Kai ja Mia').toBe(3);
    expect($('.fam-face')!.getAttribute('aria-label')).toBe('Sina, Kai ja Mia kodus');
    const warm = art.outerHTML;
    root.innerHTML = '';
    s.family = { hungry: 0, cold: 2, childSick: true };
    runEvening(root, s, day, r);
    expect($('.fam-face .family-art')!.outerHTML, 'külm ja haige laps muudavad pilti').not.toBe(warm);
    expect($('.fam-face .family-art')!.outerHTML).toContain('#eaf4fb');
  });
  it('investeering: kui toit või tasuline tegevus sööb ostu raha ära, läheb ost arvelt maha ja nupp ütleb, palju puudu on', () => {
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
    const s = newGame();
    s.day = 4;
    const day = DAYS[3];
    s.money = 0;
    const balance = (food: boolean) => closingBalance(s, ledger(s, r, day), { kute: true, toit: food, rohud: true }, 0);
    s.money = INVESTMENTS.aparaat.price - balance(false); // ost jätkub ainult ilma toiduta
    void runEvening(root, s, day, structuredClone(r));
    const kit = () => root.querySelector<HTMLButtonElement>('.ra[data-inv="aparaat"]')!;
    const food = () => root.querySelector<HTMLInputElement>('[data-opt="toit"]')!;
    const line = () => $('.ledger')!.textContent!.includes('Investeering: Uued uuringuvahendid');
    expect(kit().disabled).toBe(true);
    food().click();
    kit().click();
    expect(line()).toBe(true);
    food().click(); // toit tuleb tagasi
    expect(line()).toBe(false);
    expect([kit().disabled, kit().getAttribute('aria-pressed')]).toEqual([true, 'false']);
    expect(kit().querySelector('.inv-no')!.textContent).toBe(t('inv.short', { n: 12 }));
    food().click();
    kit().click();
    root.querySelector<HTMLButtonElement>('.ra[data-a="d4-selts"]')!.click(); // 15 €
    expect(line()).toBe(false);
    $('.btn-sleep')!.click();
    expect(s.investments).toBeUndefined();
    expect(s.money).toBe(INVESTMENTS.aparaat.price - 15);
    expect(s.flags).toContain('selts_liige');
  });
  it('investeering: üks ost korraga, hind ja aeg on kohe näha, magama minnes jääb see alles', async () => {
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
    const s = newGame();
    s.day = 5;
    s.money = 200;
    const done = runEvening(root, s, DAYS[4], r);
    const btn = (id: string) => root.querySelector<HTMLButtonElement>(`.ra[data-inv="${id}"]`)!;
    const total = () => $('.ledger')!.textContent!;
    const before = total();
    // Kõik on näha: hilisem ost ütleb, mis päevast seda saab.
    expect(btn('ootesaal').disabled).toBe(true);
    expect(btn('ootesaal').textContent).toContain('alates päevast 9');
    expect(btn('koer')).toBeNull();
    btn('aparaat').click();
    expect(total()).toContain('Investeering: Uued uuringuvahendid');
    btn('kohvinurk').click(); // vahetab ostu, mitte ei lisa teist
    expect([btn('aparaat'), btn('kohvinurk')].map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    expect(total()).not.toContain('Uued uuringuvahendid');
    btn('kohvinurk').click();
    expect(total()).toBe(before);
    btn('aparaat').click();
    $('.btn-sleep')!.click();
    expect($('.night-box')!.textContent).toContain('Mia kuulas');
    root.querySelector<HTMLButtonElement>('.night-box button')!.click();
    await done;
    expect(s.investments).toEqual(['aparaat']);
    // Rahata on nupud hallid ja põhjus kirjas.
    root.innerHTML = '';
    const poor = newGame();
    poor.day = 5;
    poor.money = 0;
    runEvening(root, poor, DAYS[4], r);
    expect(btn('raamatupidaja').disabled).toBe(true);
    expect(btn('raamatupidaja').querySelector('.inv-no')!.textContent).toMatch(/^puudu \d+ €$/);
  });

  it('kuulamise vihjed: 🏛 märk loevatel tegevustel ja Maie vahekokkuvõte ainult vahekokkuvõtte õhtul', async () => {
    const { countsAtHearing, HEARING_CHECKPOINTS } = await import('../../src/rules/forecast');
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
    // Päev 4: Dr. Kuuse lugu ja selts loevad kuulamisel.
    const s = newGame();
    s.day = 4;
    runEvening(root, s, DAYS[3], r);
    const buttons = [...root.querySelectorAll<HTMLElement>('.ra[data-a]')];
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) {
      const a = DAYS[3].resistance!.find((x) => x.id === b.dataset.a)!;
      expect(!!b.querySelector('.ra-hearing'), a.id).toBe(countsAtHearing(a));
    }
    expect($('.aw-hint')!.textContent).toContain('🏛 märgiga tegevused loevad Riigikogu avalikul istungil.');
    expect($('.aw-outlook')).toBeNull();
    // Vahekokkuvõtte õhtul räägib Maie; ilma liitlaste ja tõenditeta on seis kaugel.
    root.innerHTML = '';
    const d = HEARING_CHECKPOINTS[0];
    const late = newGame();
    late.day = d;
    runEvening(root, late, DAYS[d - 1], r);
    expect($('.aw-outlook.far')!.textContent).toMatch(/^Maie: „Postkontoris/);
  });

  it('pärast tööd: tunnid näha, valik võtab aega ja mis ei mahu, on keelatud', () => {
    const s = newGame();
    applyEffects(s, { evidence: 2 });
    s.flags.push('blogi', 'blogi_kass', 'selts_liige', 'triin_kaitse');
    const day = DAYS.find((d) => d.day === 15)!;
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 + 45 };
    runEvening(root, s, day, r);
    expect($('.resist h3')!.textContent).toBe('Pärast tööd');
    expect($('.aw-intro')!.textContent).toContain('16:45');
    expect($('.aw-free')!.textContent).toContain('3 h');
    expect($('.aw-intro .aw-why')!.textContent).toBe('ületöö −1 h');
    // Neli arvu: selgitus on peidus, avaneb puudutusest ja sulgub nupust või kõrvale puudutades.
    expect([...root.querySelectorAll('.rs')].map((b) => b.getAttribute('aria-label'))).toEqual(['📁 Tõendid: 2', '🤝 Liitlased: 1', `👥 Nimistu: ${s.listSize}`, '⚠️ Auditirisk: 0%']);
    expect($('.res-stats')!.textContent).not.toContain('Need inimesed');
    const allies = root.querySelectorAll<HTMLButtonElement>('.rs')[1];
    allies.click();
    expect($('.stat-modal h2')!.textContent).toContain('Liitlased: 1');
    expect($('.stat-modal')!.textContent).toContain('Need inimesed');
    // Kes on sinu poolel, kes võib veel tulla ja mis talle loeb. Leida pole tuttav: teda ei nimetata.
    const lists = [...root.querySelectorAll('.ally-list')].map((x) => x.textContent!);
    expect(lists[0]).toContain(t('hearing.wit.blogi.name'));
    expect(lists[1]).toContain(t('hearing.wit.selts.way', { n: 1, needed: 3 }));
    expect(lists[1]).toContain(t('hearing.wit.triin.name'));
    expect(lists.join()).not.toContain(t('hearing.wit.leida.name'));
    $('.btn-stat-close')!.click();
    expect($('.stat-modal')).toBeNull();
    expect(document.activeElement).toBe(allies);
    allies.click();
    $('.stat-modal')!.click();
    expect($('.stat-modal')).not.toBeNull();
    $('.modal-backdrop')!.click();
    expect($('.stat-modal')).toBeNull();
    const sat = $<HTMLButtonElement>('[data-a="d15-laupaev"]')!;
    const cinema = $<HTMLButtonElement>('[data-a="d15-kino"]')!;
    expect(sat.textContent).toContain('⏱ 3 h');
    sat.click();
    expect(sat.getAttribute('aria-pressed')).toBe('true');
    expect(cinema.disabled).toBe(true);
    expect($('.aw-meter')!.textContent).toContain('0 h / 3 h');
    sat.click();
    expect(cinema.disabled).toBe(false);
    expect($('.aw-rest')!.textContent).toContain('−1');
  });

  it('pärast tööd: tõendid ja liitlased ilmuvad alles siis, kui neid on', () => {
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
    const shown = (...fx: Effects[]) => {
      const s = newGame();
      fx.forEach((e) => applyEffects(s, e));
      root.innerHTML = '';
      runEvening(root, s, DAYS[0], r);
      return [...root.querySelectorAll('.rs span')].map((x) => x.textContent!.replace(/^\S+ /, ''));
    };
    expect(shown()).toEqual(['Nimistu', 'Auditirisk']);
    expect(shown({ evidence: 1 })).toEqual(['Tõendid', 'Nimistu', 'Auditirisk']);
    expect(shown({ flag: 'tanel_tunnistab' })).toEqual(['Liitlased', 'Nimistu', 'Auditirisk']);
    // Seltsiga liitumine üksi liitlast ei too.
    expect(shown({ flag: 'selts_liige' })).toEqual(['Nimistu', 'Auditirisk']);
  });

  it('pärast tööd: lubadus, läbipõlemine ja audiitori piir ütlevad sama mis mängu reeglid', async () => {
    const { makePromise } = await import('../../src/rules/promises');
    const s = newGame();
    s.day = 2;
    s.burnout = 10;
    makePromise(s, 'ema');
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
    runEvening(root, s, DAYS[1], r);
    expect($('.aw-promise')!.textContent).toContain('Lubasid emale õhtul helistada');
    expect($('.resist')!.textContent).not.toContain('pole midagi erilist');
    // Läbipõlemisest üks arv, praegune: järgmise päeva ennustust ei näidata kummalgi kaardil.
    expect($('.fam-status')!.textContent).toMatch(/Sinu läbipõlemine:\s+10%$/);
    expect($('.aw-rest')!.textContent).toBe('Kasutamata aeg on puhkus: läbipõlemine −2.');
    const auditHelp = () => {
      $('.rs:last-child')!.click();
      const text = $('.stat-modal p')!.textContent!;
      $('.btn-stat-close')!.click();
      return text;
    };
    expect(auditHelp()).toContain('50% või üle selle');
    $<HTMLButtonElement>('[data-inv="raamatupidaja"]')!.click();
    expect(auditHelp()).toContain('65% või üle selle');
    // Viimasel päeval pole järgmist tööpäeva ega puhkust.
    root.innerHTML = '';
    const last = newGame();
    last.day = 30;
    runEvening(root, last, DAYS[29], r);
    expect($('.aw-rest')).toBeNull();
    expect($('.aw-free')).toBeNull();
    expect(auditHelp()).toContain('võtab sinult avalikul istungil hääli');
  });

  it('vastu võetud kink on õhtul oma kaardil koos mõjuga', () => {
    const s = newGame();
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 1, log: [],
      gifts: [{ item: 'Vana Tallinna kinkekarp', icon: '🍾', from: 'Ülo Saar', small: false, effects: { auditRisk: 12, burnout: -3 }, seenBy: 'Tiiu Kask' },
        { item: 'Villased sokid', icon: '🧦', from: 'Sirje Laur', small: true, effects: { burnout: -3 } }] };
    runEvening(root, s, DAYS[5], r);
    const card = $('.family .fam-gifts')!.textContent!;
    expect(card).toContain('Vana Tallinna kinkekarp');
    expect(card).toContain('Auditirisk +12');
    expect(card).toContain('Läbipõlemine −3');
    expect(card).toContain('Tiiu Kask nägi');
    expect(card).toContain('Kingid kokku: läbipõlemine −6');
  });

  it('vea all on päriselu juhise link ja päeva uued juhised on eraldi kaardil', () => {
    const s = newGame();
    const day = DAYS[0];
    const r: DayResult = { serviceFees: 0, fines: 0, citations: [{ name: 'X', reason: 'Y', fine: 0, topics: ['tvl'] }], unseen: 0, rebooked: 0, left: 0, seen: 1, log: [] };
    runEvening(root, s, day, r);
    const links = [...root.querySelectorAll<HTMLAnchorElement>('.lc-links a')];
    expect(links.length).toBeGreaterThan(0);
    expect(links[0].href).toContain('tervisekassa.ee');
    expect(links[0].target).toBe('_blank');
    expect(root.querySelector('.card.real a')).toBeTruthy();
  });

  it('arveldus: valikud muudavad lõppsaldot ja magama minek salvestab selle', async () => {
    const s = newGame();
    const day = DAYS[0];
    const r: DayResult = { serviceFees: 0, fines: 20, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [] };
    const done = runEvening(root, s, day, r);
    const total = () => Number(($('.ledger-total')!.textContent ?? '').replace(/[^\d−-]/g, '').replace('−', '-'));
    const before = total();
    const food = $<HTMLInputElement>('[data-opt="toit"]')!;
    food.checked = false;
    food.dispatchEvent(new Event('change'));
    expect(total()).toBe(before + 12);
    $('.btn-sleep')!.click();
    expect(s.money).toBe(before + 12);
    expect(s.family.hungry).toBe(1);
    root.querySelector<HTMLButtonElement>('.night-box button')?.click();
    await done;
  });

  it('õhtu tulemus salvestatakse magama minnes, enne ööekraani sulgemist', async () => {
    const s = newGame();
    const day = DAYS[0];
    const r: DayResult = { serviceFees: 0, fines: 20, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [] };
    const persisted: number[] = [];
    const done = runEvening(root, s, day, r, (st) => persisted.push(st.money));
    const money = s.money;
    $('.btn-sleep')!.click();
    expect(persisted).toEqual([s.money]);
    expect(s.money).not.toBe(money);
    root.querySelector<HTMLButtonElement>('.night-box button')?.click();
    await done;
    expect(persisted).toHaveLength(1);
  });
});

describe('arvutitöö', () => {
  it('pärast kella nelja: kirja avamine väsitab, „mine koju" jätab ülejäänud homseks', async () => {
    const base = DAYS[10];
    const [aime, merike] = ['d11-aime', 'd11-merike'].map((id) => base.patients.find((p) => p.id === id)!);
    const day: DayContent = { ...base, dayLength: 60, calls: [], patients: [aime, merike] };
    const s = newGame();
    s.day = day.day;
    const done = runDesk(root, s, day, () => 1);
    wait(100);
    expect($('.btn-next')!.textContent).toBe(t('inbox.next', { n: 2 }));
    expect($('.btn-home')!.classList.contains('hidden')).toBe(true);
    wait(125_000); // arvutis liigub kell aeglasemalt: 60 mängu-minutit ≈ 120 s
    expect($('.tb-clock')!.classList.contains('overtime')).toBe(true);
    expect($('.btn-home')!.classList.contains('hidden')).toBe(false);
    expect($('.btn-next')!.textContent).toBe(t('inbox.nextLate', { n: 2, b: LATE_BURNOUT }));
    const burnout = s.burnout;
    $('.btn-next')!.click();
    wait(1500);
    expect(s.burnout).toBe(burnout + LATE_BURNOUT);
    expect(dialogText()).toContain(t('inbox.lateNote', { b: LATE_BURNOUT }));
    expect($('.nameplate')!.textContent).toContain(aime.name);
    stamp(day, remoteView(aime));
    $('.btn-home')!.click();
    const r = await done;
    expect(r.answered).toBe(1);
    expect(r.late).toBe(1);
    expect(r.unanswered).toBe(1);
    expect(s.rebooked.map((x) => x.caseId)).toEqual([merike.id]);
  });
});

describe('vaimse tervise teatmik', () => {
  it('pärast otsust saab haiguse kohta lugeda; teatmik jääb õhtuks alles', async () => {
    const base = DAYS[26];
    const annika = base.patients.find((p) => p.id === 'd27-annika')!;
    const day: DayContent = { ...base, calls: [], patients: [annika] };
    const s = newGame();
    s.day = day.day;
    const done = runDesk(root, s, day, () => 1);
    wait(100);
    $('.btn-next')!.click();
    wait(1500);
    expect($('.mh-slip'), 'enne otsust ei reedeta').toBeNull();
    stamp(day, annika);
    expect(s.seenConditions).toEqual(['sunnitusjargne']);
    $('.btn-mh')!.click();
    const card = $('.mh-modal')!;
    expect(card.textContent).toContain(t('mh.sunnitusjargne.title'));
    expect(card.textContent).toContain('116 123');
    const links = [...card.querySelectorAll<HTMLAnchorElement>('.mh-links a')];
    expect(links.map((a) => a.href)).toContain('https://peaasi.ee/sunnitusjargne-depressioon/');
    for (const a of links) {
      expect(a.target).toBe('_blank');
      expect(a.rel).toContain('noopener');
    }
    card.querySelector<HTMLButtonElement>('.btn-mh-close')!.click();
    expect($('.mh-modal')).toBeNull();
    $('.btn-home')?.click();
    const r = await done;
    const eve = runEvening(root, s, day, r);
    $('.btn-journal')!.click();
    $('.mh-journal [data-c="sunnitusjargne"]')!.click();
    expect($('.mh-modal')!.textContent).toContain(t('mh.sunnitusjargne.what'));
    $('.btn-mh-close')!.click();
    $('.btn-mh-close')!.click();
    $('.btn-sleep')!.click();
    root.querySelector<HTMLButtonElement>('.night-box button')?.click();
    await eve;
  });
});

describe('salvestus', () => {
  it('salvestab, laeb ja kustutab mänguseisu', () => {
    const s = newGame();
    s.day = 3;
    s.flags.push('hilda_solvatud');
    save(s);
    expect(load()).toEqual(s);
    clearSave();
    expect(load()).toBeNull();
  });

  it('poolik salvestus (mõni väli puudub) ei ole jätkatav: algab uus mäng', () => {
    const { trust: _, ...old } = newGame();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...old, day: 7 }));
    expect(load()).toBeNull();
    clearSave();
  });
});

describe('ilma ajata tulija', () => {
  it('ägeda haigestumisega tulijale aja andmine annab trahvikviitungi; vahele võetu kannab märki', async () => {
    const day = DAYS.find((d) => d.patients.some((p) => p.walkIn?.sameDay))!;
    const acute = day.patients.find((p) => p.walkIn?.sameDay)!;
    const s = newGame();
    s.day = day.day;
    const r = await playDesk(s, day, undefined, undefined, (c) => (c === acute ? 'aeg' : 'vastu'));
    expect(r.citations.map((c) => c.name)).toEqual([acute.name]);
    expect(r.citations[0].reason).toBe(acute.walkIn!.wrongReason);

    resetStage();
    const s2 = newGame();
    s2.day = day.day;
    let badge = false;
    await playDesk(s2, day, (c) => {
      if (c === acute) badge = !!$('.nameplate .badge-walkin');
    });
    expect(badge).toBe(true);
  });
});

describe('kuulamise reeglid', () => {
  const start = () => {
    const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!).hearingState;
    void runHearing(root, s);
    return s;
  };

  it('enne kuulamist on reeglite kaart: vastamise viisid, vea hind, rünnak ja hääletuse arvud', async () => {
    const { VOTE } = await import('../../src/rules/vote');
    const { HearingSession } = await import('../../src/rules/hearing');
    const s = start();
    const ses = new HearingSession(s);
    const card = $('.hr-intro .card')!;
    expect(card.querySelectorAll('.hr-rules li').length).toBe(6);
    const counters = ses.claims.filter((c) => c.counter);
    expect(counters.length).toBeGreaterThan(0);
    expect(card.querySelector('.hr-rule-counter')!.textContent).toContain(`${counters.length} väidet`);
    const text = card.textContent!;
    // Arvud tulevad reeglitest, mitte tekstist.
    expect(card.querySelector('.hr-rule-wrong')!.textContent).toContain(`${VOTE.perWrong} häält`);
    for (const n of [VOTE.seats, VOTE.majority, VOTE.baseAgainst, VOTE.lobby, VOTE.donorSeats]) expect(card.querySelector('.hr-rules-vote')!.textContent).toContain(String(n));
    const swings = ses.claims.filter((c) => !c.attack && !c.counter).map((c) => c.swing);
    expect(text).toContain(`${Math.min(...swings)}–${Math.max(...swings)} häält`);
    expect(card.querySelector('.hr-have')!.textContent).toBe(`Väiteid: ${ses.claims.length} · Tõendeid: ${ses.evidence.length} · Tunnistajaid: ${ses.availableWitnesses().length}`);
    // Ükski {muutuja} ei jäänud asendamata.
    expect(text).not.toMatch(/[{}]/);
    expect($('.hr-start')!.textContent).toBe('Alusta istungit');
  });

  it('reeglid on kolmel lehel; alustamisnupp tuleb esimesel korral alles viimasel lehel', () => {
    start();
    const card = $('.hr-intro .card')!;
    expect(card.querySelectorAll('.hr-sheet').length).toBe(3);
    const on = () => [...card.querySelectorAll('.hr-sheet-dots i')].findIndex((d) => d.classList.contains('on'));
    const next = card.querySelector<HTMLButtonElement>('.hr-sheet-next')!;
    const back = card.querySelector<HTMLButtonElement>('.hr-sheet-back')!;
    const startBtn = card.querySelector<HTMLButtonElement>('.hr-start')!;
    expect(on()).toBe(0);
    expect(back.classList.contains('invisible')).toBe(true);
    expect(startBtn.classList.contains('hidden')).toBe(true);
    next.click();
    expect(on()).toBe(1);
    expect(back.classList.contains('invisible')).toBe(false);
    expect(startBtn.classList.contains('hidden')).toBe(true);
    next.click();
    expect(on()).toBe(2);
    expect(next.classList.contains('hidden')).toBe(true);
    expect(startBtn.classList.contains('hidden')).toBe(false);
    back.click();
    expect(on()).toBe(1);
    expect(startBtn.classList.contains('hidden')).toBe(true);
    // Iga leht on oma pealkirjaga, hääletuse arvud on viimasel.
    expect(card.querySelectorAll('.hr-sheet')[2].querySelector('.hr-rules-vote')).not.toBeNull();
  });

  it('„Reeglid" avab kaardi kuulamise ajal uuesti ega muuda kuulamise seisu', () => {
    const s = start();
    $<HTMLButtonElement>('.hr-start')!.click();
    expect($('.hr-intro')).toBeNull();
    const claim = $('.hr-speech p')!.textContent;
    $<HTMLButtonElement>('.hr-help')!.click();
    // Teine klõps ei ava teist kaarti.
    $<HTMLButtonElement>('.hr-help')!.click();
    expect(root.querySelectorAll('.hr-intro').length).toBe(1);
    expect($('.hr-intro .hr-start')!.textContent).toBe('Tagasi istungile');
    // Uuesti avades saab kohe tagasi, ilma lehti läbi käimata.
    expect($('.hr-intro .hr-start')!.classList.contains('hidden')).toBe(false);
    expect($('.hr-intro .hr-rules')).not.toBeNull();
    $<HTMLButtonElement>('.hr-intro .hr-start')!.click();
    expect($('.hr-intro')).toBeNull();
    expect($('.hr-speech p')!.textContent).toBe(claim);
    expect(s.hearingAnswers ?? []).toEqual([]);
  });
});
