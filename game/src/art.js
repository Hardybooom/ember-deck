// Procedural SVG art: card illustrations and creature sprites, all drawn in
// code (no image files, no network). Warm volcanic palette throughout.

const SKY = {
  spark: ['#ffd98a', '#e07b2e'], shield: ['#9fd4ef', '#2e6b8a'], flame: ['#ffb35c', '#c33d10'],
  arc: ['#ffe2a0', '#d85a1e'], veil: ['#c8c0b0', '#6a6255'], smoke: ['#b8c8d8', '#4a5a6a'],
  twin: ['#ffb35c', '#a83c1e'], step: ['#e8d5b5', '#8a6a3a'], rock: ['#d8b98a', '#7a4d22'],
  hearth: ['#ffcf8a', '#b44f14'], wild: ['#ff9a5c', '#8a1e08'], wall: ['#a8b8c8', '#33424f'],
  stoke: ['#ffe98a', '#d87a12'], brand: ['#ff8a6a', '#7a1408'], flurry: ['#ffd98a', '#c84f1e'],
  draft: ['#ffc89a', '#9a3a14'], heart: ['#ff9a8a', '#8a1430'], living: ['#ffb35c', '#6a2a8a'],
  magma: ['#ff7a3a', '#5a0f05'], phoenix: ['#ffd98a', '#c83a5a'], inferno: ['#ff6a3a', '#3a0505'],
};

function flamePath(cx, cy, s, fill, op = 1) {
  return `<path d="M ${cx} ${cy - s} C ${cx + s * 0.55} ${cy - s * 0.35}, ${cx + s * 0.5} ${cy + s * 0.3}, ${cx + s * 0.28} ${cy + s * 0.62} C ${cx + s * 0.1} ${cy + s * 0.85}, ${cx - s * 0.1} ${cy + s * 0.85}, ${cx - s * 0.28} ${cy + s * 0.62} C ${cx - s * 0.5} ${cy + s * 0.3}, ${cx - s * 0.55} ${cy - s * 0.35}, ${cx} ${cy - s} Z" fill="${fill}" opacity="${op}"/>`;
}

const CARD_ART = {
  spark: (w, h) => flamePath(w / 2, h / 2, 22, '#fff3c8') + flamePath(w / 2, h / 2 + 4, 13, '#ffb35c'),
  flame: (w, h) => flamePath(w / 2, h / 2, 26, '#ffdf9a') + flamePath(w / 2, h / 2 + 5, 16, '#ff8a3a') + flamePath(w / 2, h / 2 + 9, 8, '#fff3c8'),
  shield: (w, h) => `<path d="M ${w/2} 8 L ${w/2+26} 16 L ${w/2+26} 34 C ${w/2+26} 52, ${w/2+12} 62, ${w/2} 68 C ${w/2-12} 62, ${w/2-26} 52, ${w/2-26} 34 L ${w/2-26} 16 Z" fill="#dff3ff" stroke="#2e6b8a" stroke-width="3"/>` + flamePath(w / 2, h / 2, 12, '#e07b2e'),
  arc: (w, h) => `<path d="M 18 ${h-12} Q ${w/2} -14 ${w-18} ${h-12}" stroke="#fff3c8" stroke-width="7" fill="none" stroke-linecap="round"/>` + flamePath(w - 20, h - 18, 13, '#ff8a3a'),
  veil: (w, h) => `<ellipse cx="${w/2}" cy="${h/2}" rx="34" ry="20" fill="#e8e2d5" opacity=".85"/><ellipse cx="${w/2-18}" cy="${h/2+8}" rx="24" ry="13" fill="#cfc8b8" opacity=".8"/>`,
  smoke: (w, h) => `<circle cx="${w/2-14}" cy="${h/2+4}" r="17" fill="#d8e2ea" opacity=".9"/><circle cx="${w/2+12}" cy="${h/2-4}" r="14" fill="#c0cedc" opacity=".9"/><circle cx="${w/2+2}" cy="${h/2+10}" r="12" fill="#e8eff5" opacity=".9"/>`,
  twin: (w, h) => flamePath(w / 2 - 16, h / 2, 19, '#ffdf9a') + flamePath(w / 2 + 16, h / 2, 19, '#ffb35c'),
  step: (w, h) => `<circle cx="${w/2-14}" cy="${h/2-8}" r="9" fill="#5a3a1e"/><circle cx="${w/2+14}" cy="${h/2+10}" r="9" fill="#7a4d22"/>` + flamePath(w / 2 + 14, h / 2 + 6, 7, '#ffb35c'),
  rock: (w, h) => `<polygon points="${w/2-24},${h-14} ${w/2-10},16 ${w/2+16},10 ${w/2+26},${h-14}" fill="#8a6a4a" stroke="#5a3a1e" stroke-width="3"/><polygon points="${w/2-10},16 ${w/2+16},10 ${w/2+6},34" fill="#ff8a3a"/>`,
  hearth: (w, h) => `<rect x="${w/2-26}" y="${h-16}" width="52" height="8" rx="3" fill="#5a3a1e"/>` + flamePath(w / 2, h / 2 - 2, 20, '#ffdf9a') + flamePath(w / 2, h / 2 + 3, 11, '#ff8a3a'),
  wild: (w, h) => flamePath(w / 2 - 24, h / 2 + 6, 17, '#ffb35c') + flamePath(w / 2, h / 2 - 4, 24, '#ffdf9a') + flamePath(w / 2 + 24, h / 2 + 6, 17, '#ff8a3a'),
  wall: (w, h) => `<rect x="${w/2-30}" y="14" width="60" height="46" fill="#5a6a7a" stroke="#22303d" stroke-width="3"/><path d="M ${w/2-30} 30 H ${w/2+30} M ${w/2-30} 46 H ${w/2+30} M ${w/2-12} 14 V 30 M ${w/2+10} 30 V 46 M ${w/2-4} 46 V 60" stroke="#22303d" stroke-width="2.5"/>`,
  stoke: (w, h) => flamePath(w / 2, h / 2, 24, '#fff3c8') + `<path d="M ${w/2-30} ${h-10} L ${w/2+30} ${h-10}" stroke="#5a3a1e" stroke-width="6" stroke-linecap="round"/>`,
  brand: (w, h) => `<circle cx="${w/2}" cy="${h/2}" r="22" fill="none" stroke="#ffdf9a" stroke-width="5"/>` + flamePath(w / 2, h / 2, 12, '#ff6a3a'),
  flurry: (w, h) => flamePath(w / 2 - 22, h / 2 + 8, 12, '#ffb35c') + flamePath(w / 2, h / 2 - 6, 15, '#ffdf9a') + flamePath(w / 2 + 22, h / 2 + 8, 12, '#ff8a3a') + flamePath(w / 2 - 8, h / 2 + 12, 9, '#fff3c8'),
  draft: (w, h) => `<path d="M 16 ${h/2-10} Q ${w/2} ${h/2-26} ${w-16} ${h/2-10}" stroke="#fff3c8" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M 20 ${h/2+8} Q ${w/2} ${h/2-6} ${w-20} ${h/2+8}" stroke="#ffb35c" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  heart: (w, h) => `<path d="M ${w/2} ${h-12} C ${w/2-34} ${h/2+2}, ${w/2-20} 10, ${w/2} 26 C ${w/2+20} 10, ${w/2+34} ${h/2+2}, ${w/2} ${h-12} Z" fill="#ff6a5a" stroke="#8a1430" stroke-width="3"/>` + flamePath(w / 2, h / 2 + 2, 9, '#fff3c8'),
  living: (w, h) => flamePath(w / 2, h / 2, 26, '#e8b8ff') + flamePath(w / 2, h / 2 + 5, 16, '#ffb35c') + `<circle cx="${w/2-6}" cy="${h/2-2}" r="2.6" fill="#3a1a4a"/><circle cx="${w/2+6}" cy="${h/2-2}" r="2.6" fill="#3a1a4a"/>`,
  magma: (w, h) => `<polygon points="${w/2-32},${h-10} ${w/2},12 ${w/2+32},${h-10}" fill="#4a2a1a"/>` + flamePath(w / 2, 22, 15, '#ff8a3a') + `<path d="M ${w/2} 26 L ${w/2-8} ${h-14} M ${w/2} 26 L ${w/2+12} ${h-14}" stroke="#ffb35c" stroke-width="5" stroke-linecap="round"/>`,
  phoenix: (w, h) => `<path d="M ${w/2} ${h/2} C ${w/2-30} ${h/2-22}, ${w/2-38} 8, ${w/2-34} 6 C ${w/2-24} 14, ${w/2-16} 16, ${w/2} ${h/2-8} C ${w/2+16} 16, ${w/2+24} 14, ${w/2+34} 6 C ${w/2+38} 8, ${w/2+30} ${h/2-22}, ${w/2} ${h/2} Z" fill="#ffb35c"/>` + flamePath(w / 2, h / 2 + 8, 13, '#ffdf9a'),
  inferno: (w, h) => flamePath(w / 2, h / 2, 30, '#ffdf9a') + flamePath(w / 2, h / 2 + 6, 20, '#ff6a3a') + flamePath(w / 2, h / 2 + 11, 10, '#fff8e0'),
};

export function cardArtSvg(artKey) {
  const [c1, c2] = SKY[artKey] || ['#ffb35c', '#b44f14'];
  const draw = CARD_ART[artKey] || CARD_ART.flame;
  return `<svg viewBox="0 0 120 74" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g-${artKey}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="120" height="74" fill="url(#g-${artKey})"/>${draw(120, 74)}</svg>`;
}

// ---- creature sprites (viewBox 0 0 160 160) ----
function eyes(x1, x2, y, r = 5, fill = '#1c0f08') {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${fill}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${fill}"/>`;
}
const CREATURES = {
  hero: () => `
    <path d="M80 18 L104 58 L96 128 L64 128 L56 58 Z" fill="#b44f14"/>
    <path d="M80 18 L104 58 L88 58 L80 34 L72 58 L56 58 Z" fill="#e07b2e"/>
    <circle cx="80" cy="52" r="17" fill="#f3cf9f"/>${eyes(73, 87, 50, 3.4)}
    <path d="M72 62 Q80 67 88 62" stroke="#8a4d22" stroke-width="2.5" fill="none"/>
    <path d="M58 84 L34 104 M102 84 L128 66" stroke="#f3cf9f" stroke-width="9" stroke-linecap="round"/>
    ${flamePath(132, 58, 16, '#ffb35c')}${flamePath(132, 61, 9, '#fff3c8')}
    <rect x="62" y="126" width="36" height="9" rx="4" fill="#5a3a1e"/>`,
  imp: () => `
    <path d="M52 40 L38 16 L62 28 M108 40 L122 16 L98 28" stroke="#a83c1e" stroke-width="8" fill="none" stroke-linecap="round"/>
    <ellipse cx="80" cy="88" rx="38" ry="42" fill="#d8542e"/>
    <ellipse cx="80" cy="104" rx="22" ry="24" fill="#ffb35c"/>
    ${eyes(66, 94, 74, 6, '#fff3c8')}<circle cx="66" cy="74" r="3" fill="#1c0f08"/><circle cx="94" cy="74" r="3" fill="#1c0f08"/>
    <path d="M64 96 Q80 108 96 96" stroke="#5a1408" stroke-width="4" fill="none"/>
    <path d="M72 100 L76 108 L80 100 M84 100 L88 108 L92 100" fill="#fff3c8"/>
    ${flamePath(80, 34, 12, '#ffb35c')}`,
  slime: () => `
    <path d="M28 128 C24 76 48 48 80 48 C112 48 136 76 132 128 Z" fill="#8a7a68"/>
    <path d="M40 120 C42 88 56 66 80 64 C104 66 118 88 120 120 Z" fill="#a8947c"/>
    ${eyes(64, 96, 92, 6)}<path d="M68 110 Q80 117 92 110" stroke="#3a2c1c" stroke-width="4" fill="none"/>
    <circle cx="56" cy="70" r="5" fill="#6a5a48"/><circle cx="104" cy="78" r="4" fill="#6a5a48"/>`,
  bat: () => `
    <path d="M62 74 C30 52 12 58 8 44 C24 44 28 56 34 48 C36 66 48 76 64 82 Z" fill="#5a3a5a"/>
    <path d="M98 74 C130 52 148 58 152 44 C136 44 132 56 126 48 C124 66 112 76 96 82 Z" fill="#5a3a5a"/>
    <ellipse cx="80" cy="92" rx="24" ry="30" fill="#7a4d6a"/>
    <path d="M64 66 L58 48 L72 58 M96 66 L102 48 L88 58" fill="#7a4d6a"/>
    ${eyes(71, 89, 86, 4.6, '#ffb35c')}<path d="M72 102 L76 110 L80 102 M82 102 L86 110 L90 102" fill="#fff3c8"/>`,
  wraith: () => `
    <path d="M80 22 C104 22 118 44 116 74 C115 96 120 118 126 134 L108 122 L96 138 L84 124 L70 138 L58 122 L40 134 C48 116 46 96 45 74 C43 44 56 22 80 22 Z" fill="#9ab8cc" opacity=".92"/>
    ${eyes(66, 94, 66, 6, '#dff3ff')}<ellipse cx="80" cy="92" rx="9" ry="13" fill="#22303d"/>`,
  golem: () => `
    <polygon points="46,58 114,58 124,128 36,128" fill="#4a3a30"/>
    <polygon points="58,24 102,24 110,58 50,58" fill="#5a4638"/>
    <rect x="24" y="66" width="20" height="52" rx="8" fill="#4a3a30"/><rect x="116" y="66" width="20" height="52" rx="8" fill="#4a3a30"/>
    ${eyes(68, 92, 42, 4.6, '#ffb35c')}
    <path d="M60 92 L74 104 L66 118 M96 86 L86 100 L98 112" stroke="#ff8a3a" stroke-width="4" fill="none"/>`,
  hound: () => `
    <ellipse cx="80" cy="100" rx="44" ry="28" fill="#6a2a12"/>
    <circle cx="118" cy="78" r="22" fill="#7a3214"/>
    <path d="M104 62 L98 42 L114 54 M126 60 L128 40 L138 56" fill="#7a3214"/>
    ${eyes(112, 126, 76, 4, '#ffb35c')}
    <path d="M132 88 L146 94 L132 100" fill="#3a1408"/>
    <path d="M38 92 C22 84 16 70 20 58" stroke="#6a2a12" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${flamePath(20, 52, 11, '#ff8a3a')}
    <rect x="52" y="120" width="12" height="20" fill="#5a2210"/><rect x="96" y="120" width="12" height="20" fill="#5a2210"/>`,
  knight: () => `
    <path d="M80 14 L104 44 L100 96 L60 96 L56 44 Z" fill="#8a8f98"/>
    <path d="M80 14 L92 32 L80 44 L68 32 Z" fill="#c8ccd4"/>
    <rect x="62" y="48" width="36" height="7" rx="3" fill="#22303d"/>
    ${eyes(72, 88, 51, 2.8, '#ff6a3a')}
    <path d="M56 62 L28 92 M104 62 L132 44" stroke="#8a8f98" stroke-width="10" stroke-linecap="round"/>
    <path d="M132 44 L146 22" stroke="#e8ecf2" stroke-width="6" stroke-linecap="round"/>
    ${flamePath(148, 18, 10, '#ffb35c')}
    <rect x="58" y="94" width="44" height="34" rx="6" fill="#6a7078"/>
    ${flamePath(80, 110, 10, '#ff8a3a')}`,
  wyrm: () => `
    <path d="M30 128 C30 84 52 60 84 56 C116 52 132 34 128 18 C140 30 142 52 128 68 C142 78 140 104 122 116 C100 132 58 134 30 128 Z" fill="#7a4d3a"/>
    <circle cx="116" cy="46" r="17" fill="#8a5a42"/>
    ${eyes(110, 124, 42, 3.6, '#ffb35c')}
    <path d="M126 56 L142 62 L126 68" fill="#5a1408"/>
    <path d="M52 84 L66 76 L62 92 M80 72 L94 66 L90 82" fill="#ffb35c"/>
    ${flamePath(148, 62, 11, '#ff8a3a')}`,
  boss: () => `
    <polygon points="26,138 48,58 80,30 112,58 134,138" fill="#3d2a20"/>
    <polygon points="48,58 80,30 112,58 96,74 64,74" fill="#57402e"/>
    ${flamePath(80, 24, 20, '#ffb35c')}${flamePath(80, 28, 11, '#fff3c8')}
    ${eyes(64, 96, 84, 6, '#ff6a3a')}
    <path d="M58 108 Q80 122 102 108" stroke="#ff8a3a" stroke-width="5" fill="none"/>
    <path d="M56 84 L70 100 L62 120 M104 84 L92 102 L100 122" stroke="#ff7a3a" stroke-width="4" fill="none"/>
    <path d="M30 96 L8 118 M130 96 L152 118" stroke="#3d2a20" stroke-width="13" stroke-linecap="round"/>`,
};

export function creatureSvg(artKey, size = 150) {
  const draw = CREATURES[artKey] || CREATURES.imp;
  return `<svg width="${size}" height="${size}" viewBox="0 0 160 160">${draw()}</svg>`;
}
