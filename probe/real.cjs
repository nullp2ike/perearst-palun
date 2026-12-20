// node real.cjs <w> <h> <day>  — päris mäng ?paev=N, sampled per frame
const pw = require('playwright');
const [W, H, day] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4] || 2)];
(async () => {
  const b = await pw[process.env.BR || 'chromium'].launch();
  const phone = W < 760;
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone });
  await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', 'et');`);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto(`${process.env.BASE || 'http://localhost:5199/'}?paev=${day}`);
  // hommik: läbi lehe
  for (let i = 0; i < 6; i++) {
    if (await p.$('.desk-scene')) break;
    await p.evaluate(() => { document.querySelector('.btn-open')?.click(); });
    await p.waitForTimeout(800);
  }
  await p.waitForSelector('.desk-scene', { state: 'attached' });
  await p.waitForTimeout(1500);
  const clearModals = () => p.evaluate(() => { document.querySelectorAll('.modal .btn-close, .modal .btn-back').forEach((x) => x.click()); });
  await clearModals();
  for (let k = 0; k < 3; k++) {
    await p.waitForFunction(() => !document.querySelector('.btn-next').disabled, null, { timeout: 15000 }).catch(() => console.log('next disabled'));
    await p.evaluate((k) => {
      window.__log = [];
      const t0 = performance.now();
      const por = document.querySelector('.portrait');
      const log = (m) => window.__log.push(`${Math.round(performance.now() - t0)} ${m}`);
      const on = (ev) => { const f = (e) => log(`${ev} ${e.animationName || e.propertyName} on ${e.target.tagName}.${e.target.getAttribute('class')}`); por.addEventListener(ev, f, true); setTimeout(() => por.removeEventListener(ev, f, true), 2500); };
      ['animationstart', 'animationend', 'animationcancel', 'transitionrun', 'transitionstart', 'transitionend', 'transitioncancel'].forEach(on);
      const mo = new MutationObserver((ms) => ms.forEach((m) => log(`mut ${m.type} ${m.attributeName || ''} ${m.type === 'attributes' ? por.className : m.addedNodes.length + '+/' + m.removedNodes.length + '-'}`)));
      mo.observe(por, { attributes: true, childList: true });
      setTimeout(() => mo.disconnect(), 2500);
      let last = '';
      const tick = () => {
        const svg = por.querySelector('svg');
        const r = (svg || por).getBoundingClientRect();
        const s = `op=${(+getComputedStyle(por).opacity).toFixed(2)} x=${Math.round(r.left)} y=${Math.round(r.top)} svg=${svg ? 1 : 0}`;
        if (s !== last) log(s);
        last = s;
        if (performance.now() - t0 < 2500) requestAnimationFrame(tick);
      };
      tick();
      // Kohe pärast klassi vahetust: millised animatsioonid portreel käivad (CSSTransition / CSSAnimation)?
      new MutationObserver((ms, o) => { o.disconnect(); requestAnimationFrame(() => log('anims: ' + por.getAnimations().map((a) => `${a.constructor.name}:${a.animationName || a.transitionProperty}`).join(','))); setTimeout(() => log('anims@300: ' + por.getAnimations().map((a) => `${a.constructor.name}:${a.animationName || a.transitionProperty}`).join(',')), 300); }).observe(por, { attributes: true });
    }, k);
    const btn = await p.$('.btn-next');
    if (phone) await btn.tap({ force: true }); else await btn.click({ force: true });
    await p.waitForTimeout(2600);
    console.log(`--- patient ${k + 1} (${W}x${H})`);
    console.log((await p.evaluate(() => window.__log)).join('\n'));
    await clearModals();
    // saada patsient ära esimese templiga
    await p.evaluate(() => { const s = [...document.querySelectorAll('.stamp')].find((b) => !b.disabled); s && s.click(); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const c = document.querySelector('.modal .btn-confirm, .modal .btn-yes, .modal .btn-big'); c && c.click(); });
    await p.waitForTimeout(4000);
    await clearModals();
  }
  await b.close();
})();
