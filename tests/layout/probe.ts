/**
 * Lehel jooksev kontroll (süstitakse brauserisse funktsioonina, seega ei tohi viidata millelegi väljaspool).
 * Otsib lavalt teksti ja nuppe, mida mängija ei näe ega saa kerides kätte:
 *  - `clipped`: element ulatub välja ümbrisest, mis lõikab (overflow hidden) ega keri;
 *  - `spill`: tekst on laiem või kõrgem kui oma kast (sõna ei murdu, kindel kõrgus on väike);
 *  - `sideways`: ümbris, mis peaks kerima ainult üles-alla, kerib ka külgsuunas.
 */
export function probe(allow: { sel: string; kind: string }[]): string[] {
  const stage = document.getElementById('stage');
  if (!stage) return ['lava puudub'];
  const TOL = 1.5;
  const out: string[] = [];
  const allowed = (e: Element, kind: string) => allow.some((a) => a.kind === kind && (e.matches(a.sel) || e.closest(a.sel)));
  const name = (e: Element) => {
    const one = (x: Element) => x.tagName.toLowerCase() + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
    const parts = [one(e)];
    for (let a = e.parentElement, i = 0; a && a !== stage && i < 2; a = a.parentElement, i++) parts.unshift(one(a));
    return parts.join(' > ');
  };
  const text = (e: Element) => (e.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const ownText = (e: Element) => [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
  const report = (kind: string, e: Element, by?: Element) => {
    if (allowed(e, kind)) return;
    const line = `${kind}: ${name(e)}${by ? ` (lõikab ${name(by)})` : ''} „${text(e)}"`;
    if (!out.includes(line)) out.push(line);
  };

  for (const e of stage.querySelectorAll<HTMLElement>('*')) {
    if (!(e instanceof HTMLElement) || e.closest('svg')) continue;
    if (!ownText(e) && !e.matches('button, input, select, meter')) continue;
    if (!e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(e);

    // Tekst oma kastist väljas. Nupu puhul ei näita scrollWidth midagi, seega mõõdetakse ka teksti ennast.
    // Püstsuunas on varu: tihe reavahe (pealkirjad) jätab tähe kasti servast veidi üle.
    if (cs.display !== 'inline' && cs.textOverflow !== 'ellipsis') {
      const scrollsX = cs.overflowX === 'auto' || cs.overflowX === 'scroll';
      const scrollsY = cs.overflowY === 'auto' || cs.overflowY === 'scroll';
      const slack = parseFloat(cs.fontSize) * 0.5;
      let spills = false;
      if (e.scrollWidth > e.clientWidth + 1 && !scrollsX) spills = true;
      else if (e.scrollHeight > e.clientHeight + 1 && !scrollsY && cs.overflowY !== 'visible') spills = true;
      else if (!scrollsX && !scrollsY) {
        const range = document.createRange();
        for (const n of e.childNodes) {
          if (n.nodeType !== 3 || !(n.textContent ?? '').trim()) continue;
          range.selectNodeContents(n);
          for (const t of range.getClientRects()) {
            if (t.width < 1) continue;
            if (t.left < r.left - TOL - 1 || t.right > r.right + TOL + 1 || t.top < r.top - slack || t.bottom > r.bottom + slack) spills = true;
          }
        }
      }
      if (spills) report('spill', e);
    }

    // Lõigatud ümbrise poolt, mis ei keri. Keritavast ümbrisest edasi loeb ümbrise enda kast.
    let box = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    for (let a = e.parentElement; a && a !== stage.parentElement; a = a.parentElement) {
      const as = getComputedStyle(a);
      const ar = a.getBoundingClientRect();
      const scrollX = as.overflowX === 'auto' || as.overflowX === 'scroll';
      const scrollY = as.overflowY === 'auto' || as.overflowY === 'scroll';
      if (as.overflowX !== 'visible' && (box.left < ar.left - TOL || box.right > ar.right + TOL)) {
        if (!scrollX) {
          report('clipped', e, a);
          break;
        }
        box = { ...box, left: ar.left, right: ar.right };
      }
      if (as.overflowY !== 'visible' && (box.top < ar.top - TOL || box.bottom > ar.bottom + TOL)) {
        if (!scrollY) {
          report('clipped', e, a);
          break;
        }
        box = { ...box, top: ar.top, bottom: ar.bottom };
      }
    }
  }

  // Külgsuunas kerimine seal, kus seda ei ole mõeldud.
  for (const e of stage.querySelectorAll<HTMLElement>('*')) {
    if (e.closest('svg') || !e.checkVisibility()) continue;
    const cs = getComputedStyle(e);
    if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 1) report('sideways', e);
  }
  return out;
}
