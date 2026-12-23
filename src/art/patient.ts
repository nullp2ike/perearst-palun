import type { Look, Mood } from '../content/types';

/**
 * Patsiendi portree „sametises" stiilis: pehmed üleminekud, sügavad kangatoonid, kuldsed detailid.
 * Kõik on vektor, viewBox 0 0 200 240. Liikumine on style.css-is (.pt-*) ja käib ainult siis, kui `animate` on sees.
 */

interface Face {
  body: string; // kogu keha liikumine
  tilt: number; // pea kalle kraadides
  cheek: number; // põsepuna tugevus
  eye: number; // silma avatus
  dart?: boolean; // pilk käib ringi
  browL: string;
  browR: string;
  mouth: string;
}

const FACE: Record<Mood, Face> = {
  rahulik: { body: 'breathe', tilt: 0, cheek: 0.22, eye: 6.1, browL: 'M66 80 Q78 75 90 79', browR: 'M110 79 Q122 75 134 80', mouth: 'M87 146 Q100 151 113 146' },
  roomus: { body: 'bob', tilt: 3, cheek: 0.45, eye: 5, browL: 'M66 77 Q78 70 90 76', browR: 'M110 76 Q122 70 134 77', mouth: 'M84 141 Q100 162 116 141' },
  haige: { body: 'shiver', tilt: -5, cheek: 0.5, eye: 4.5, browL: 'M66 80 Q78 79 90 83', browR: 'M110 83 Q122 79 134 80', mouth: 'M89 150 Q100 143 111 150' },
  arev: { body: 'fidget', tilt: 2, cheek: 0.1, eye: 6.5, dart: true, browL: 'M66 83 Q78 80 90 74', browR: 'M110 74 Q122 80 134 83', mouth: 'M88 149 q4 -4 8 0 t8 0 t8 0' },
  vihane: { body: 'tremble', tilt: 0, cheek: 0.6, eye: 5.1, browL: 'M65 74 Q78 78 91 86', browR: 'M109 86 Q122 78 135 74', mouth: 'M86 152 Q100 141 114 152' },
  kurb: { body: 'breathe', tilt: -3, cheek: 0.15, eye: 4.9, browL: 'M66 84 Q78 80 90 76', browR: 'M110 76 Q122 80 134 84', mouth: 'M88 151 Q100 143 112 151' },
};

/** Silmavärv juuksevärvi järgi: [hele, tume]. */
function irisOf(hair: string): [string, string] {
  if (hair === HAIR.blond) return ['#86b4dc', '#3f6f9c'];
  if (hair === HAIR.punane) return ['#a3b98a', '#56704a'];
  if (hair === HAIR.hall) return ['#9cb6c8', '#56758c'];
  if (hair === HAIR.must) return ['#9a7250', '#513522'];
  return ['#9aa88a', '#5b6a52'];
}

// Gradientide id-d peavad olema lehel kordumatud: korraga on ekraanil mitu nägu.
let uid = 0;

export function patientSvg(l: Look, opts: { mood?: Mood; animate?: boolean } = {}): string {
  const id = `pt${++uid}`;
  const url = (n: string) => `url(#${id}${n})`;
  const child = l.age === 'laps';
  const teen = l.age === 'teismeline';
  const old = l.age === 'vana';
  const male = l.sex === 'M';
  const grown = !child && !teen;
  const f = FACE[opts.mood ?? (l.pale ? 'haige' : 'rahulik')];
  const anim = (n: string) => (opts.animate ? ` class="pt-${n}"` : '');

  const skin = l.pale ? mix(l.skin, '#dadec6', 0.5) : l.skin;
  const skinShade = mix(skin, '#8a5a40', 0.18);
  const skinDeep = mix(skinShade, '#7a4a3a', 0.35);
  const hair = old ? mix(l.hair, '#f4f0ea', 0.72) : l.hair;
  const hairLo = mix(hair, old ? '#a39a90' : '#5a2c12', old ? 0.35 : 0.36);
  const hairHi = mix(hair, '#ffffff', old ? 0.8 : 0.38);
  const brow = old ? mix(hair, '#8d8278', 0.6) : mix(hair, '#3a281e', 0.3);
  const cloth = mix(l.shirt, '#3a2233', 0.08);
  const clothLo = mix(l.shirt, '#23141f', 0.38);
  const [irisHi, irisLo] = irisOf(l.hair);
  const lip = male ? '#a0605a' : '#9a4c56';

  const rx = child ? 62 : male ? 58 : 59;
  const ry = child ? 61 : male ? 67 : 64;

  const stop = (o: number, c: string, a = 1) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`;
  const lin = (n: string, a: string, b: string) => `<linearGradient id="${id}${n}" x1="0" y1="0" x2="0.35" y2="1">${stop(0, a)}${stop(1, b)}</linearGradient>`;
  const glow = (n: string, c: string) => `<radialGradient id="${id}${n}">${stop(0, c)}${stop(0.45, c, 0.6)}${stop(1, c, 0)}</radialGradient>`;
  const defs = `<defs>
    <radialGradient id="${id}sk" cx="0.38" cy="0.32" r="0.8">${stop(0, mix(skin, '#ffffff', 0.45))}${stop(0.55, skin)}${stop(1, skinShade)}</radialGradient>
    ${lin('hr', hair, hairLo)}${lin('cl', cloth, clothLo)}${l.hat ? lin('ht', mix(l.hat, '#ffffff', 0.08), mix(l.hat, '#23141f', 0.3)) : ''}
    <radialGradient id="${id}ir">${stop(0, irisHi)}${stop(0.8, irisLo)}${stop(1, '#3a3f44')}</radialGradient>
    <radialGradient id="${id}pl" cx="0.35" cy="0.3" r="0.8">${stop(0, '#ffffff')}${stop(0.6, '#efe8de')}${stop(1, '#c9bba8')}</radialGradient>
    ${glow('bl', '#ea8e98')}${glow('ch', skinDeep)}
  </defs>`;

  // ---------- Keha ----------
  const bodyD = male && grown ? 'M28 250 Q30 184 100 174 Q170 184 172 250 Z' : 'M38 250 Q40 188 100 177 Q160 188 162 250 Z';
  const neckW = male && grown ? 31 : 25;
  const cream = '#f6efe4';
  const gold = '#d8b46a';
  let trim: string;
  if (l.outfit) {
    trim = outfitTrim(l.outfit, { id, bodyD, cloth, clothLo, skin, skinShade });
  } else if (!grown) {
    trim = `<clipPath id="${id}bc"><path d="${bodyD}"/></clipPath>
      <g clip-path="${url('bc')}" fill="#ffffff" opacity="${child ? 0.5 : 0.22}"><rect x="20" y="206" width="160" height="7"/><rect x="20" y="224" width="160" height="7"/></g>
      <path d="M82 180 Q100 197 118 180 Q100 190 82 180 Z" fill="${mix(clothLo, '#000000', 0.15)}"/>`;
  } else if (male && l.age !== 'noor') {
    trim = `<path d="M86 176 L100 196 L114 176 Z" fill="${skinShade}"/>
      <path d="M84 174 L100 196 L90 204 L78 184 Z" fill="${cream}"/><path d="M116 174 L100 196 L110 204 L122 184 Z" fill="${cream}"/>
      <path d="M100 196 V250" stroke="${mix(clothLo, '#000000', 0.25)}" stroke-width="2"/><circle cx="105" cy="214" r="2.6" fill="${gold}"/><circle cx="105" cy="232" r="2.6" fill="${gold}"/>`;
  } else if (male) {
    trim = `<path d="M80 178 Q100 202 120 178 L116 175 Q100 190 84 175 Z" fill="${clothLo}"/><path d="M84 176 Q100 190 116 176 L112 172 H88 Z" fill="${skinShade}"/>`;
  } else if (l.age === 'noor') {
    trim = `<path d="M80 180 Q100 210 120 180 L112 172 H88 Z" fill="${skin}"/><path d="M80 180 Q100 210 120 180" fill="none" stroke="${clothLo}" stroke-width="3"/>
      <path d="M85 179 Q100 200 115 179" fill="none" stroke="${gold}" stroke-width="1.2"/><circle cx="100" cy="191" r="2.4" fill="${gold}"/>`;
  } else {
    const pearls = old
      ? Array.from({ length: 13 }, (_, i) => `<circle cx="${(84 + (32 * i) / 12).toFixed(1)}" cy="${(182 + 14 * Math.sin((Math.PI * i) / 12)).toFixed(1)}" r="2.6" fill="${url('pl')}"/>`).join('')
      : '';
    trim = `<path d="M84 179 Q92 192 100 201 Q108 192 116 179 Q100 188 84 179 Z" fill="${cream}"/><circle cx="100" cy="213" r="3" fill="${gold}"/><circle cx="100" cy="230" r="3" fill="${gold}"/>${pearls}`;
  }
  const sheen = `<path d="M52 246 Q52 206 80 192" stroke="#ffffff" stroke-width="5" fill="none" opacity=".13" stroke-linecap="round"/>`;
  const body = `<g transform="translate(0 -7)"><rect x="${100 - neckW / 2}" y="146" width="${neckW}" height="40" rx="11" fill="${skinShade}"/><path d="${bodyD}" fill="${url('cl')}"/>${sheen}${trim}</g>
    <ellipse cx="100" cy="162" rx="26" ry="11" fill="${url('ch')}" opacity=".5"/>`;

  // ---------- Juuksed ----------
  const H = `fill="${url('hr')}"`;
  const shine = (d: string) => `<path d="${d}" stroke="${hairHi}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/>`;
  let behind = ''; // keha taga
  let back = ''; // pea taga
  let front = '';
  switch (l.hairStyle) {
    case 'pikk':
      behind = `<path d="M36 92 Q24 168 40 206 Q100 222 160 206 Q176 168 164 92 Z" fill="${hairLo}"/>`;
      front = `<path d="M100 30 Q164 30 165 98 Q168 140 160 172 Q148 168 150 142 Q154 98 138 74 Q122 64 110 46 Q92 68 66 74 Q48 94 50 142 Q52 168 40 172 Q32 140 35 98 Q36 30 100 30 Z" ${H}/>${shine('M54 72 Q66 48 96 40 M122 44 Q144 54 152 80')}`;
      break;
    case 'nutt':
      back = `<circle cx="100" cy="30" r="23" ${H}/>${shine('M86 22 Q98 12 112 20')}`;
      front = `<path d="M37 96 Q38 32 100 34 Q162 32 163 96 Q150 54 118 54 Q104 66 88 54 Q52 56 37 96 Z" ${H}/>${shine('M52 74 Q64 50 94 44 M118 46 Q138 50 150 70')}`;
      break;
    case 'kiilas':
      front = `<path d="M41 106 Q37 78 51 64 Q53 84 49 104 Z M159 106 Q163 78 149 64 Q147 84 151 104 Z" ${H}/><path d="M72 50 Q86 40 104 42" stroke="#ffffff" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round"/>`;
      break;
    case 'salk':
      // Juuste sisserv ja pea ei puutu oimul kokku: tume juuksealus täidab prao.
      if (grown) back = `<path d="M41 98 Q32 42 78 30 Q132 14 154 44 Q166 62 159 98 Z" fill="${hairLo}"/>`;
      front = grown
        ? `<path d="M41 98 Q32 42 78 30 Q132 14 154 44 Q166 62 159 98 Q156 74 146 64 Q114 70 84 54 Q58 60 50 74 Q44 84 41 98 Z" ${H}/>${shine('M62 46 Q88 30 120 36 M94 48 Q120 56 142 52')}`
        : `<path d="M${100 - rx - 2} 98 Q32 30 100 30 Q168 30 ${102 + rx} 98 Q158 70 148 62 L142 78 L130 58 L120 74 L108 56 L96 72 L86 56 L76 74 L64 60 Q50 72 ${100 - rx - 2} 98 Z" ${H}/><path d="M98 32 Q94 16 108 12 Q102 22 110 30" ${H}/>${shine('M60 52 Q76 40 96 38 M116 40 Q136 44 148 58')}`;
      break;
    default:
      if (!male) {
        // Naiste lühike soeng: kõrvu kattev poisipea.
        back = `<path d="M32 92 Q26 138 44 150 Q60 156 64 138 L136 138 Q140 156 156 150 Q174 138 168 92 Z" fill="${hairLo}"/>`;
        front = `<path d="M100 28 Q166 28 168 94 Q172 126 160 142 Q150 144 151 126 Q156 96 144 74 Q112 72 84 52 Q70 72 54 80 Q45 100 49 126 Q50 144 40 142 Q28 126 32 94 Q34 28 100 28 Z" ${H}/>${shine('M54 66 Q68 44 98 38 M98 46 Q126 62 150 64')}`;
        break;
      }
      back = `<path d="M40 98 Q36 34 100 32 Q164 34 160 98 Z" fill="${hairLo}"/>`;
      front = `<path d="M40 98 Q36 34 100 32 Q164 34 160 98 Q157 68 148 60 Q130 48 100 52 Q70 48 54 60 Q43 70 40 98 Z" ${H}/>${shine('M62 46 Q84 36 108 38 M120 40 Q140 44 150 54')}`;
  }
  if (l.hat) {
    back = '';
    const strands = l.hairStyle === 'pikk' || l.hairStyle === 'nutt' ? 112 : 96;
    front = `${l.hairStyle === 'kiilas' ? '' : `<path d="M40 76 L38 ${strands} Q48 ${strands - 8} 52 76 Z M160 76 L162 ${strands} Q152 ${strands - 8} 148 76 Z" ${H}/>`}
      <circle cx="100" cy="16" r="10" fill="${mix(l.hat, '#ffffff', 0.3)}"/>
      <path d="M38 76 Q38 18 100 18 Q162 18 162 76 Z" fill="${url('ht')}"/><path d="M60 46 Q74 30 98 27" stroke="#ffffff" stroke-width="4" fill="none" opacity=".25" stroke-linecap="round"/>
      <rect x="33" y="62" width="134" height="17" rx="8" fill="${mix(l.hat, '#23141f', 0.25)}"/>
      <path d="M50 65 v11 M66 65 v11 M82 65 v11 M98 65 v11 M114 65 v11 M130 65 v11 M146 65 v11" stroke="#ffffff" stroke-width="1.6" opacity=".18"/>`;
  }

  // ---------- Nägu ----------
  const ear = (x: number) => `<circle cx="${x}" cy="104" r="10" fill="${skinShade}"/>`;
  const head = `${ear(98 - rx)}${ear(102 + rx)}<ellipse cx="100" cy="98" rx="${rx}" ry="${ry}" fill="${url('sk')}"/>`;
  let marks = '';
  if (child) marks = [[60, 114], [66, 118], [56, 120], [140, 114], [134, 118], [144, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${skinDeep}" opacity=".5"/>`).join('');
  if (teen) marks = `<circle cx="64" cy="126" r="2.1" fill="#d0706a" opacity=".7"/><circle cx="135" cy="132" r="1.8" fill="#d0706a" opacity=".7"/><circle cx="118" cy="76" r="1.7" fill="#d0706a" opacity=".6"/>`;
  if (old) marks = `<path d="M60 112 l-7 4 M140 112 l7 4 M80 ${l.hat ? 88 : 69} q20 -5 40 0 M78 128 q-5 6 -4 12 M122 128 q5 6 4 12" stroke="${skinDeep}" stroke-width="1.5" fill="none" opacity=".5" stroke-linecap="round"/>`;
  const earrings = !male && grown && !l.hat && l.hairStyle !== 'pikk' && l.hairStyle !== 'luhike' ? `<circle cx="${97 - rx}" cy="117" r="3.6" fill="${url('pl')}"/><circle cx="${103 + rx}" cy="117" r="3.6" fill="${url('pl')}"/>` : '';
  const cheeks = `<g opacity="${f.cheek}"><g${f.cheek >= 0.5 ? anim('pulse') : ''}><ellipse cx="62" cy="122" rx="22" ry="17" fill="${url('bl')}"/><ellipse cx="138" cy="122" rx="22" ry="17" fill="${url('bl')}"/></g></g>`;
  const beard = l.beard && grown
    ? `<path d="M41 104 Q42 172 100 178 Q158 172 159 104 Q153 130 134 131 Q117 124 100 130 Q83 124 66 131 Q47 130 41 104 Z" ${H}/>${shine('M58 144 Q70 162 90 168')}`
    : '';

  const erx = child ? 9 : 7.8;
  const ery = f.eye + (child ? 0.8 : 0);
  const ir = child ? 5.2 : 4.5;
  const eye = (k: string, x: number) => `<clipPath id="${id}${k}"><ellipse cx="${x}" cy="101" rx="${erx}" ry="${ery}"/></clipPath>
    <ellipse cx="${x}" cy="101" rx="${erx}" ry="${ery}" fill="#fbf8f3"/>
    <g clip-path="${url(k)}"><g${f.dart ? anim('dart') : ''}><circle cx="${x}" cy="101" r="${ir}" fill="${url('ir')}"/><circle cx="${x}" cy="101" r="${(ir * 0.45).toFixed(2)}" fill="#1e1a18"/><circle cx="${x + 1.6}" cy="99.4" r="1.3" fill="#fff"/></g>
    <ellipse cx="${x}" cy="${101 - ery}" rx="${erx + 2}" ry="${(ery * 0.45).toFixed(2)}" fill="${skinShade}" opacity=".35"/></g>
    <path d="M${x - erx - 1} 102 Q${x} ${(101 - ery * 1.45).toFixed(2)} ${x + erx + 1} 101.5" stroke="#4a3830" stroke-width="${male ? 1.8 : 2.4}" fill="none" stroke-linecap="round"/>
    <path d="M${x - erx + 2} ${(102.2 + ery).toFixed(2)} Q${x} ${(103.6 + ery).toFixed(2)} ${x + erx - 2} ${(102.2 + ery).toFixed(2)}" stroke="${skinDeep}" stroke-width="${l.pale ? 2 : 1}" fill="none" opacity=".45"/>`;
  const lashes = !male && grown ? `<path d="M${78 - erx} 102 l-4 -3 M${122 + erx} 101.5 l4 -3" stroke="#4a3830" stroke-width="2" stroke-linecap="round"/>` : '';
  const eyes = `<g${anim('blink')}>${eye('el', 79)}${eye('er', 121)}${lashes}</g>`;
  const browY = l.hat ? 4 : -2;
  const brows = `<g transform="translate(0 ${browY})" stroke="${brow}" stroke-width="${male && grown ? 4.8 : child ? 3 : 3.4}" fill="none" stroke-linecap="round"><path d="${f.browL}"/><path d="${f.browR}"/></g>`;
  const glasses = l.glasses
    ? `<g fill="#fff" fill-opacity=".1" stroke="${male ? '#5b4636' : '#c9a25a'}" stroke-width="2.4"><circle cx="79" cy="101" r="16.5"/><circle cx="121" cy="101" r="16.5"/><path d="M95.5 99 Q100 96 104.5 99 M62.5 99 L${100 - rx} 95 M137.5 99 L${100 + rx} 95" fill="none"/></g>
      <path d="M68 91 Q73 87 79 87 M110 91 Q115 87 121 87" stroke="#fff" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>`
    : '';
  const nose = `<path d="${child ? 'M96 119 Q100 123 104 119' : 'M98 104 Q96.5 114 94 120 Q97 124 101 122 Q104 124 107 120'}" stroke="${skinDeep}" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M103 106 Q105 113 106 117" stroke="#fff" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/>`;
  // Habeme sees on sama suujoon mis teistel (veidi jämedam ja madalamal, et vuntsid jääksid peale); tumedal habemel hele, et paistaks.
  const lipColor = !beard ? lip : old || l.hair === HAIR.blond || l.hair === HAIR.hall ? '#9a5650' : mix(skin, '#c0605c', 0.5);
  const mouth = `<path transform="translate(0 ${beard ? -5 : -8})" d="${f.mouth}" stroke="${lipColor}" stroke-width="${beard ? 4.4 : 3.4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sweat = l.pale
    ? `<g${anim('drip')}><path d="M148 ${l.hat ? 84 : 66} q7 11 0 17 q-7 -6 0 -17" fill="#a9d6f2"/></g><path d="M55 ${l.hat ? 86 : 76} q5 8 0 12 q-5 -4 0 -12" fill="#a9d6f2"/>`
    : '';

  const tilt = f.tilt ? ` transform="rotate(${f.tilt} 100 170)"` : '';
  const figure = `<g${anim(f.body)}>${behind ? `<g${tilt}>${behind}</g>` : ''}${body}<g${tilt}>${back}${head}${marks}${cheeks}${beard}${front}${earrings}${eyes}${brows}${glasses}${nose}${mouth}${sweat}</g></g>`;
  // Laps ja teismeline on väiksemad: kogu kuju skaleeritakse alumise serva keskelt.
  const scale = child ? 0.8 : teen ? 0.9 : 1;
  return `<svg viewBox="0 0 200 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${
    scale === 1 ? figure : `<g transform="translate(100 240) scale(${scale}) translate(-100 -240)">${figure}</g>`
  }</svg>`;
}

interface Cloth {
  id: string;
  bodyD: string;
  cloth: string;
  clothLo: string;
  skin: string;
  skinShade: string;
}

/** Riided keha peal (kaelast alla, y 172–247). Mustrid lõigatakse keha kujuga, nii et need sobivad igale kehale. */
function outfitTrim(outfit: NonNullable<Look['outfit']>, { id, bodyD, cloth, clothLo, skin, skinShade }: Cloth): string {
  const cream = '#f6efe4';
  const gold = '#d8b46a';
  const dark = mix(clothLo, '#000000', 0.15);
  const neck = `<path d="M82 178 Q100 200 118 178 L112 172 H88 Z" fill="${skinShade}"/>`;
  const clipped = (body: string) => `<clipPath id="${id}oc"><path d="${bodyD}"/></clipPath><g clip-path="url(#${id}oc)">${body}</g>`;
  switch (outfit) {
    case 'kodu': {
      // Kodune pusa: kapuuts kaela taga, nöörid ja eesmine tasku.
      const hood = mix(clothLo, '#000000', 0.12);
      return `<path d="M70 186 Q74 168 88 170 Q100 186 112 170 Q126 168 130 186 Q116 178 100 196 Q84 178 70 186 Z" fill="${hood}"/>
      <path d="M78 182 Q100 206 122 182" fill="none" stroke="${clothLo}" stroke-width="3"/>
      <path d="M93 196 V222 M107 196 V222" stroke="${cream}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="93" cy="223" r="2.4" fill="${cream}"/><circle cx="107" cy="223" r="2.4" fill="${cream}"/>
      <path d="M72 246 Q74 232 88 232 H112 Q126 232 128 246" fill="none" stroke="${clothLo}" stroke-width="2.4"/>`;
    }
    case 'kampsun':
      // Nööbitav kampsun heleda pluusi peal, kaelakee.
      return `${clipped(`<path d="M44 200 V250 M56 194 V250 M68 188 V250 M132 188 V250 M144 194 V250 M156 200 V250" stroke="${clothLo}" stroke-width="2" opacity=".45"/>`)}
      <path d="M80 177 L100 234 L120 177 L112 172 H88 Z" fill="${cream}"/>
      <path d="M86 175 Q100 196 114 175 L112 172 H88 Z" fill="${skin}"/><path d="M86 175 Q100 208 114 175" fill="none" stroke="${gold}" stroke-width="1.3"/><circle cx="100" cy="193" r="3" fill="${gold}"/>
      <path d="M78 176 L100 234 L122 176" fill="none" stroke="${dark}" stroke-width="7" stroke-linejoin="round"/><path d="M100 232 V250" stroke="${dark}" stroke-width="7"/>
      <circle cx="100" cy="239" r="2.4" fill="${cream}"/>`;
    case 'sport':
      // Dressipluus: püstkrae, lukk ja valged triibud õlgadel.
      return `${clipped(`<path d="M24 232 Q44 196 82 180 M36 240 Q54 204 86 186" fill="none" stroke="${cream}" stroke-width="4"/><path d="M176 232 Q156 196 118 180 M164 240 Q146 204 114 186" fill="none" stroke="${cream}" stroke-width="4"/>`)}
      <path d="M78 186 Q76 168 84 166 Q100 184 116 166 Q124 168 122 186 Q100 204 78 186 Z" fill="${dark}"/><path d="M84 168 Q100 186 116 168" fill="none" stroke="${cream}" stroke-width="2"/>
      <path d="M100 181 V250" stroke="${cream}" stroke-width="3"/><path d="M100 181 V250" stroke="${dark}" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="97" y="203" width="6" height="11" rx="2" fill="${gold}"/>`;
    case 'triibud': {
      // Triibuline särk ja kaela keeratud sall.
      const scarf = '#c8643c';
      return `${clipped([198, 211, 224, 237].map((y) => `<path d="M20 ${y + 6} Q100 ${y - 8} 180 ${y + 6}" fill="none" stroke="#33506f" stroke-width="5"/>`).join(''))}
      <path d="M108 190 L128 192 L124 238 L106 236 Z" fill="${mix(scarf, '#23141f', 0.16)}"/><path d="M107 228 L125 230 M106.6 233 L124.6 235" stroke="${cream}" stroke-width="1.8"/>
      <path d="M72 180 Q74 166 86 168 Q100 180 114 168 Q126 166 128 180 Q128 198 100 200 Q72 198 72 180 Z" fill="${scarf}"/>
      <path d="M77 178 Q98 194 124 180 M80 188 Q100 198 120 190" fill="none" stroke="${mix(scarf, '#23141f', 0.3)}" stroke-width="2" stroke-linecap="round"/>`;
    }
    case 'valve':
      // EMO tööriided: V-kaelus, rinnatasku pastakatega, nimesilt.
      return `<path d="M78 176 L100 212 L122 176 L112 172 H88 Z" fill="${cream}"/><path d="M85 175 Q100 192 115 175 L112 172 H88 Z" fill="${skinShade}"/>
      <path d="M77 175 L100 212 L123 175" fill="none" stroke="${dark}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M118 214 H142 V236 Q130 241 118 236 Z" fill="${mix(cloth, '#ffffff', 0.1)}" stroke="${dark}" stroke-width="1.8"/><path d="M124 206 V218" stroke="#c4473a" stroke-width="3" stroke-linecap="round"/><path d="M131 206 V218" stroke="#2f5f9a" stroke-width="3" stroke-linecap="round"/>
      <rect x="58" y="212" width="25" height="17" rx="2" fill="${cream}"/><path d="M62 218 H72 M62 223 H79" stroke="#8a8f96" stroke-width="2"/><rect x="74" y="214.5" width="6" height="5" fill="#c4473a"/>`;
    case 'pintsak':
      // Pintsak, valge särk ja kitsas lips: kõik nööbid kinni.
      return `<path d="M80 176 L100 240 L120 176 L112 172 H88 Z" fill="${cream}"/>${neck}
      <path d="M84 173 L100 194 L88 202 L77 181 Z" fill="#ffffff" stroke="#d9cfbf" stroke-width="1"/><path d="M116 173 L100 194 L112 202 L123 181 Z" fill="#ffffff" stroke="#d9cfbf" stroke-width="1"/>
      <path d="M96 193 H104 L102.5 201 H97.5 Z M97.5 201 H102.5 L105 230 L100 238 L95 230 Z" fill="#8f3b45"/>
      <path d="M77 177 L62 194 L74 203 L68 209 L99 246 L100 238 Z" fill="${dark}"/><path d="M123 177 L138 194 L126 203 L132 209 L101 246 L100 238 Z" fill="${dark}"/>
      <path d="M130 224 L146 221 L147 225 L131 228 Z" fill="${cream}"/>`;
    case 'muster': {
      // Kootud mustriga kampsun: soonikkaelus, tähed ja sakid üle rinna.
      const star = (x: number, y: number) => `<path d="M${x} ${y - 8} L${x + 3} ${y - 3} L${x + 8} ${y} L${x + 3} ${y + 3} L${x} ${y + 8} L${x - 3} ${y + 3} L${x - 8} ${y} L${x - 3} ${y - 3} Z" fill="${cream}"/>`;
      const zig = (y: number) => `<path d="M20 ${y} ${Array.from({ length: 20 }, (_, i) => `l4 ${i % 2 ? 5 : -5} `).join('')} ${Array.from({ length: 20 }, (_, i) => `l4 ${i % 2 ? 5 : -5} `).join('')}" fill="none" stroke="${cream}" stroke-width="2.2"/>`;
      return `${clipped(`<rect x="20" y="207" width="160" height="25" fill="${dark}"/>${[36, 57, 79, 100, 121, 143, 164].map((x) => star(x, 219.5)).join('')}${zig(204)}${zig(239)}`)}
      <path d="M80 180 Q78 169 86 168 Q100 184 114 168 Q122 169 120 180 Q100 204 80 180 Z" fill="${dark}"/><path d="M86 181 L88 173 M93 187 L94 179 M100 189 V181 M107 187 L106 179 M114 181 L112 173" stroke="${cream}" stroke-width="1.6" opacity=".6"/>`;
    }
  }
}

function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}
export function shade(h: string, amt: number): string {
  const [r, g, b] = hexToRgb(h);
  return rgbToHex(r + amt, g + amt, b + amt);
}
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/** Valmis-värvid sisu kirjutamiseks. */
export const SKIN = { hele: '#f6dccd', roosa: '#f1c9b6', keskmine: '#dcae8c', tume: '#8d5a3b' };
export const HAIR = { blond: '#e6c988', pruun: '#6b4a2e', must: '#2b2420', punane: '#a8502a', hall: '#9a9a9a' };
