/**
 * Lehel jooksev kontroll (süstitakse brauserisse funktsioonina, seega ei tohi viidata millelegi väljaspool).
 * Otsib lavalt teksti ja nuppe, mida mängija ei näe ega saa kerides kätte:
 *  - `clipped`: element ulatub välja ümbrisest, mis lõikab (overflow hidden) ega keri;
 *  - `spill`: tekst on laiem või kõrgem kui oma kast (sõna ei murdu, kindel kõrgus on väike);
 *  - `sideways`: ümbris, mis peaks kerima ainult üles-alla, kerib ka külgsuunas;
 *  - `overlap`: teksti või nupu peal on osaliselt mõni teine element (kaks asja on sattunud samale kohale);
 *  - `covered`: tekst või nupp on üleni teise elemendi all.
 * Kattumist mõõdetakse nähtavas osas (keritavast ümbrisest välja keritud osa ei loe) punktidest, kus tekst päriselt
 * on, ja küsitakse brauserilt, mis seal kõige peal on. Läbipaistvat ega `pointer-events: none` katjat see ei näe.
 */
export function probe(allow: { sel: string; kind: string; by?: string }[]): string[] {
  const stage = document.getElementById('stage');
  if (!stage) return ['lava puudub'];
  const TOL = 1.5;
  const out: string[] = [];
  const allowed = (e: Element, kind: string, by?: Element) =>
    allow.some((a) => a.kind.split(' ').includes(kind) && !!e.closest(a.sel) && (!a.by || (!!by && !!by.closest(a.by))));
  const name = (e: Element) => {
    const one = (x: Element) => x.tagName.toLowerCase() + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
    const parts = [one(e)];
    for (let a = e.parentElement, i = 0; a && a !== stage && i < 2; a = a.parentElement, i++) parts.unshift(one(a));
    return parts.join(' > ');
  };
  const text = (e: Element) => (e.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const ownText = (e: Element) => [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
  const report = (kind: string, e: Element, by?: Element) => {
    if (allowed(e, kind, by)) return;
    const line = `${kind}: ${name(e)}${by ? ` (${kind === 'clipped' ? 'lõikab' : 'peal on'} ${name(by)})` : ''} „${text(e)}"`;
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
      // Rippmenüü kerimislaius on WebKitis pikima valiku laius, kuigi nähtav tekst mahub: seda ei mõõdeta.
      if (e.matches('select')) spills = false;
      else if (e.scrollWidth > e.clientWidth + 1 && !scrollsX) spills = true;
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

  // Kattumine: mis on teksti ja nuppude peal. Punktid võetakse teksti ridadelt (kast võib olla tekstist palju laiem)
  // ja nupu kastist; arvesse läheb ainult osa, mida ükski ümbris ei lõika ega ole välja kerinud.
  const view = stage.getBoundingClientRect();
  for (const e of stage.querySelectorAll<HTMLElement>('*')) {
    if (!(e instanceof HTMLElement) || e.closest('svg') || e.closest('[inert]')) continue;
    const control = e.matches('button, input, select');
    if (!ownText(e) && !control) continue;
    if (!e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    if (getComputedStyle(e).pointerEvents === 'none') continue;
    let clip = { left: view.left, right: view.right, top: view.top, bottom: view.bottom };
    for (let a = e.parentElement; a && a !== stage.parentElement; a = a.parentElement) {
      const as = getComputedStyle(a);
      if (as.overflowX === 'visible' && as.overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      clip = { left: Math.max(clip.left, ar.left), right: Math.min(clip.right, ar.right), top: Math.max(clip.top, ar.top), bottom: Math.min(clip.bottom, ar.bottom) };
    }
    const rects: DOMRect[] = [];
    if (control) rects.push(e.getBoundingClientRect());
    else {
      const range = document.createRange();
      for (const n of e.childNodes) {
        if (n.nodeType !== 3 || !(n.textContent ?? '').trim()) continue;
        range.selectNodeContents(n);
        rects.push(...[...range.getClientRects()].slice(0, 12));
      }
    }
    const points: [number, number][] = [];
    for (const r of rects) {
      const left = Math.max(r.left, clip.left) + 2;
      const right = Math.min(r.right, clip.right) - 2;
      const top = Math.max(r.top, clip.top) + 2;
      const bottom = Math.min(r.bottom, clip.bottom) - 2;
      if (right - left < 2 || bottom - top < 2) continue;
      const cx = (left + right) / 2;
      const cy = (top + bottom) / 2;
      // Nupul võetakse servapunktid kasti seest (15%): serv ise võib naabriga paari piksli jagu kattuda
      // (ujuv nupp pealkirjas, suurendus), ilma et midagi oleks peidus.
      const dx = control ? Math.max(1, (right - left) * 0.15) : 0;
      const dy = control ? Math.max(1, (bottom - top) * 0.2) : 0;
      points.push([cx, cy], [left + dx, cy], [right - dx, cy]);
      if (control) points.push([cx, top + dy], [cx, bottom - dy]);
    }
    if (!points.length) continue;
    const covers = new Map<Element, number>();
    for (const [x, y] of points) {
      const top = document.elementFromPoint(x, y);
      if (!top || top === e || e.contains(top) || top.contains(e)) continue;
      covers.set(top, (covers.get(top) ?? 0) + 1);
    }
    if (!covers.size) continue;
    const hidden = [...covers.values()].reduce((a, b) => a + b, 0);
    const by = [...covers.entries()].sort((a, b) => b[1] - a[1])[0][0];
    report(hidden === points.length ? 'covered' : 'overlap', e, by);
  }

  // Külgsuunas kerimine seal, kus seda ei ole mõeldud.
  for (const e of stage.querySelectorAll<HTMLElement>('*')) {
    if (e.closest('svg') || !e.checkVisibility()) continue;
    const cs = getComputedStyle(e);
    if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 1) report('sideways', e);
  }
  return out;
}
