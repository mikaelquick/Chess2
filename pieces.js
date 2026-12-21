/* Handritade pjäser som SVG. Vita = benbleka, svarta = rostiga med glödande ögon. */
const Pieces = (() => {
  const PAL = {
    w: { f: '#ece4c6', s: '#c7bc93', l: '#2a2116', e: '#1a140d', m: '#2a2116', x: '#9fb38a', g: 'url(#glassW)', ref: 'rgba(26,20,13,.55)' },
    b: { f: '#7d4023', s: '#57290f', l: '#150c06', e: '#f6e27a', m: '#150c06', x: '#c0662e', g: 'url(#glassB)', ref: '#f6e27a' },
  };
  const shadow = `<ellipse cx="50" cy="92" rx="27" ry="5" fill="rgba(0,0,0,.32)"/>`;
  const base = (c) => `<path d="M25 91 Q50 96 75 91 L71 82 Q50 86 29 82 Z" fill="${c.s}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>`;
  const eye = (x, y, r, c, white) => white
    ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.e}"/>`
    : `<circle cx="${x}" cy="${y}" r="${r + 1.2}" fill="${c.e}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c.e}"/>`;

  const draw = {
    1: (c, w) => `${shadow}${base(c)}
      <path d="M35 84 Q37 64 44 57 Q50 53 56 57 Q63 64 65 84 Z" fill="${c.f}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M40 80 Q42 68 46 62" stroke="${c.s}" stroke-width="3" fill="none"/>
      <circle cx="50" cy="44" r="13" fill="${c.f}" stroke="${c.l}" stroke-width="3"/>
      ${eye(45, 43, 2.4, c, w)}${eye(55.5, 44.5, 1.7, c, w)}
      <path d="M46 50 Q50 52 54 50" stroke="${c.m}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,

    2: (c, w) => `${shadow}${base(c)}
      <path d="M31 84 C29 72 35 62 40 55 C34 57 25 59 21 54 C17 49 21 43 28 39 C34 33 38 25 46 21 L47 10 L54 19 C67 21 75 34 73 50 C71 63 66 73 69 84 Z" fill="${c.f}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M54 20 C63 29 66 42 63 58 M60 24 C68 32 70 44 68 54" stroke="${c.s}" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${eye(45, 32, 3, c, w)}
      <circle cx="25" cy="48" r="1.6" fill="${c.l}"/>
      <path d="M28 52 Q32 55 37 53" stroke="${c.m}" stroke-width="1.8" fill="none"/>`,

    3: (c, w) => `${shadow}${base(c)}
      <path d="M37 84 Q40 62 44 48 L56 48 Q60 62 63 84 Z" fill="${c.f}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M44 66 L56 59" stroke="${c.l}" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="50" cy="40" rx="9.5" ry="9" fill="${c.f}" stroke="${c.l}" stroke-width="3"/>
      <path d="M39 37 Q44 12 68 7 Q60 15 61 36 Q50 32 39 37 Z" fill="${c.s}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="68" cy="7" r="3" fill="${c.x}" stroke="${c.l}" stroke-width="1.5"/>
      ${eye(46, 41, 2, c, w)}${eye(54, 41, 2, c, w)}`,

    4: (c, w) => `${shadow}${base(c)}
      <path d="M31 84 L34 40 L66 40 L69 84 Z" fill="${c.f}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M29 41 L29 25 L37 25 L37 31 L46 31 L46 24 L54 24 L54 31 L63 31 L63 25 L71 25 L71 41 Z" fill="${c.f}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="39" y="50" width="22" height="9" rx="3" fill="${c.l}"/>
      ${eye(45, 54.5, 2.2, c, w)}${eye(55, 54.5, 2.2, c, w)}
      <circle cx="37" cy="72" r="1.6" fill="${c.l}"/><circle cx="63" cy="72" r="1.6" fill="${c.l}"/>
      <path d="M57 41 Q58 48 56 52 M40 62 Q41 70 39 76" stroke="${w ? '#a06a3e' : '#3a1b0a'}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/>`,

    5: (c, w) => `${shadow}
      <path d="M46 74 L43 88 M38 88 L48 88 M56 74 L58 88 M53 88 L63 88" stroke="${c.l}" stroke-width="3" stroke-linecap="round"/>
      <path d="M66 58 L88 70 L84 74 L68 68 Z" fill="${c.s}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="52" cy="60" rx="20" ry="17" fill="${c.f}" stroke="${c.l}" stroke-width="3"/>
      <path class="wing" d="M48 52 Q70 44 76 64 Q64 63 52 68 Z" fill="${c.s}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="38" cy="38" r="12.5" fill="${c.f}" stroke="${c.l}" stroke-width="3"/>
      <path d="M28 34 L9 42 L28 45 Z" fill="${c.x}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M33 25 L36 19 L39 26 L43 20 L44 27" stroke="${c.l}" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
      ${eye(37, 36, 3, c, w)}`,

    6: (c, w) => `${shadow}
      <circle cx="50" cy="62" r="25" fill="${c.f}" stroke="${c.l}" stroke-width="3"/>
      <path d="M33 52 Q38 44 46 42" stroke="${w ? '#fffbe8' : '#a35a32'}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="64" cy="74" r="5" fill="url(#rustSpot)"/><circle cx="36" cy="72" r="4" fill="url(#rustSpot)"/>
      <rect x="42" y="31" width="16" height="9" rx="2" fill="${c.s}" stroke="${c.l}" stroke-width="3"/>
      <path d="M50 31 Q51 20 61 16 Q69 13 71 7" stroke="${c.l}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g class="spark"><path d="M71 1 L73 6 L78 5 L74 9 L77 13 L71 11 L68 15 L68 10 L63 9 L68 6Z" fill="#f7c948" stroke="#7a2d0a" stroke-width="1.2"/></g>
      ${eye(43, 60, 2.6, c, w)}${eye(57, 60, 2.6, c, w)}
      <path d="M40 70 Q50 76 60 70" stroke="${c.m}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M43 69 L42 74 M48 71 L48 76 M53 71 L53 76 M58 69 L59 74" stroke="${c.m}" stroke-width="1.5"/>`,

    7: (c, w) => `${shadow}${base(c)}
      <path d="M35 84 Q39 68 44 61 L56 61 Q61 68 65 84 Z" fill="${c.f}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="50" cy="44" rx="13.5" ry="18" fill="${c.f}" stroke="${c.l}" stroke-width="3"/>
      <path d="M35 30 L37 11 L44 21 L50 6 L56 21 L63 11 L65 30 Q50 25 35 30 Z" fill="${w ? '#d9b94a' : '#a8742a'}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="50" cy="20" r="2.2" fill="${w ? '#7c2b1a' : '#f6e27a'}"/>
      <ellipse cx="45" cy="43" rx="3.2" ry="4.4" fill="${w ? c.e : '#1a0d05'}"/><ellipse cx="55.5" cy="43.5" rx="3" ry="4" fill="${w ? c.e : '#1a0d05'}"/>
      ${w ? '' : `<circle cx="45" cy="44" r="1.4" fill="${c.e}"/><circle cx="55.5" cy="44.5" r="1.3" fill="${c.e}"/>`}
      <path d="M46 55 Q50 53 54 55" stroke="${c.m}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  };

  // 8: Spegeln – handspegel med ett spöklikt ansikte i glaset
  draw[8] = (c) => `${shadow}${base(c)}
      <path d="M46 62 L45 84 L55 84 L54 62 Z" fill="${c.s}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="50" cy="70" r="2" fill="${c.l}"/>
      <ellipse cx="50" cy="38" rx="25" ry="30" fill="${c.f}" stroke="${c.l}" stroke-width="3"/>
      <path d="M28 24 Q26 18 31 16 M72 24 Q74 18 69 16 M50 8 Q47 3 50 1 Q53 3 50 8" stroke="${c.l}" stroke-width="2.5" fill="${c.s}"/>
      <ellipse cx="50" cy="38" rx="20" ry="25" fill="${c.g}" stroke="${c.l}" stroke-width="2.5"/>
      <g clip-path="url(#mirrorOval)">
        <g class="refl">
          <ellipse cx="50" cy="44" rx="11" ry="14" fill="none" stroke="${c.ref}" stroke-width="1.5" opacity=".6"/>
          <ellipse cx="45.5" cy="41" rx="2.6" ry="3.6" fill="${c.ref}"/><ellipse cx="54.5" cy="41.5" rx="2.2" ry="3.2" fill="${c.ref}"/>
          <path d="M46 51 Q50 49 54 51" stroke="${c.ref}" stroke-width="1.6" fill="none"/>
        </g>
        <path class="glint" d="M34 70 L52 6 L58 6 L40 70 Z" fill="#fff" opacity=".6"/>
      </g>
      <path d="M60 18 L55 30 L61 36" stroke="${c.l}" stroke-width="1.4" fill="none" opacity=".8"/>`;

  // 9: Fågelskrämman – säck på en påle, trasiga kläder, mörk hatt med fjäder
  draw[9] = (c, w) => `${shadow}
      <path d="M50 55 L50 90" stroke="${c.l}" stroke-width="5" stroke-linecap="round"/>
      <g class="rags"><path d="M36 52 Q50 46 64 52 L68 80 L62 74 L58 84 L52 76 L46 85 L42 75 L36 82 L32 76 Z" fill="${c.s}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M50 52 L50 70 M44 58 L56 58" stroke="${c.l}" stroke-width="2" stroke-dasharray="3 3"/></g>
      <path d="M37 33 Q36 15 50 15 Q64 15 63 33 Q64 48 50 49 Q36 48 37 33 Z" fill="${c.f}" stroke="${c.l}" stroke-width="3"/>
      <path d="M40 46 Q50 52 60 46 L58 52 L42 52 Z" fill="${c.s}" stroke="${c.l}" stroke-width="2.5"/>
      <circle cx="44" cy="31" r="3.6" fill="${c.e}"/><circle cx="57" cy="32" r="2.6" fill="${c.e}"/>
      <path d="M42 41 Q50 45 58 40" stroke="${c.m}" stroke-width="2" fill="none"/>
      <path d="M44 40 L44 43 M48 41.5 L48 44.5 M52 41.5 L52 44.5 M56 40.5 L56 43.5" stroke="${c.m}" stroke-width="1.4"/>
      <path d="M30 20 Q50 14 70 20 Q66 15 62 14 L60 3 Q50 0 41 4 L39 14 Q34 15 30 20 Z" fill="${w ? '#6b5a3e' : '#2c1a0c'}" stroke="${c.l}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M60 10 Q72 0 80 2 Q72 8 62 13" fill="${c.l}" stroke="${c.l}" stroke-width="1.5"/>`;

  function svg(t, white) {
    const c = white ? PAL.w : PAL.b;
    return `<svg viewBox="0 0 100 100" class="pc">${draw[t](c, white)}</svg>`;
  }
  function color(t, white) { return (white ? PAL.w : PAL.b).f; }

  const GHOST = `<svg viewBox="0 0 100 100"><path d="M22 62 Q20 18 50 18 Q80 18 78 62 L78 92 L68 82 L58 92 L50 82 L42 92 L32 82 L22 92 Z" fill="rgba(244,240,214,.75)" stroke="rgba(40,30,20,.5)" stroke-width="2.5"/><ellipse cx="40" cy="46" rx="5" ry="7" fill="#1a120c"/><ellipse cx="60" cy="46" rx="5" ry="7" fill="#1a120c"/><ellipse cx="50" cy="64" rx="5" ry="6" fill="#1a120c"/></svg>`;

  return { svg, color, GHOST };
})();
