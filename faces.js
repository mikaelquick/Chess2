/* Motståndarens ansikte beror på svårighetsgrad: 1 = barn, 2 = vanlig man, 3 = djävul.
 * Alla ansikten delar samma klasser (eyes/eye/white/pupil/lid, brow, mouth m-idle/m-glee/m-hurt,
 * xeyes, hand/finger, sweat) så att uttrycken i style.css fungerar för alla. */
const Faces = (() => {
  const parts = {
    1: `  <path d="M14 132 Q18 104 44 98 L76 98 Q102 104 106 132 Z" fill="#9fb38a" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path d="M17 117 Q60 109 103 117 M15 127 Q60 119 105 127" stroke="#6d7a43" stroke-width="5" fill="none"/>
  <path d="M46 98 Q60 112 74 98 Z" fill="#e8e0bd" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="25" cy="62" r="7" fill="#efd9b4" stroke="#2c2417" stroke-width="3"/>
  <circle cx="95" cy="62" r="7" fill="#efd9b4" stroke="#2c2417" stroke-width="3"/>
  <circle class="head" cx="60" cy="60" r="35" fill="#efd9b4" stroke="#2c2417" stroke-width="3"/>
  <path d="M26 54 Q24 24 60 21 Q96 24 94 54 Q88 38 76 36 Q70 44 60 40 Q50 45 44 36 Q32 40 26 54 Z" fill="#a0602e" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M58 23 Q52 8 63 5 Q59 13 66 21" fill="none" stroke="#2c2417" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="37" cy="75" r="6.5" fill="#e59a7f" opacity=".55"/><circle cx="83" cy="75" r="6.5" fill="#e59a7f" opacity=".55"/>
  <g fill="#a0602e"><circle cx="34" cy="70" r="1"/><circle cx="39" cy="68" r="1"/><circle cx="36" cy="66" r="0.9"/><circle cx="81" cy="70" r="1"/><circle cx="86" cy="68" r="1"/></g>
  <g transform="rotate(-25 72 34)"><rect x="64" y="31" width="16" height="7" rx="2.5" fill="#e8c98f" stroke="#2c2417" stroke-width="1.6"/><rect x="69.5" y="31.5" width="5" height="6" fill="#d9b277"/></g>
  <path class="brow" d="M37 46 Q45 42 53 46" stroke="#6b3a17" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path class="brow" d="M67 46 Q75 42 83 46" stroke="#6b3a17" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <g class="eyes">
    <g class="eye"><ellipse class="white" cx="45" cy="58" rx="8" ry="8.5" fill="#fbf6e4" stroke="#2c2417" stroke-width="2.2"/><g class="pupil"><circle cx="46" cy="59" r="4.8" fill="#1a120c"/><circle cx="47.6" cy="57" r="1.5" fill="#fff"/></g></g>
    <g class="eye"><ellipse class="white" cx="75" cy="58" rx="8" ry="8.5" fill="#fbf6e4" stroke="#2c2417" stroke-width="2.2"/><g class="pupil"><circle cx="76" cy="59" r="4.8" fill="#1a120c"/><circle cx="77.6" cy="57" r="1.5" fill="#fff"/></g></g>
    <path class="lid" d="M36 58 A9 9.5 0 0 1 54 58 A9 9.5 0 0 1 36 58 Z M66 58 A9 9.5 0 0 1 84 58 A9 9.5 0 0 1 66 58 Z" fill="#efd9b4" stroke="#2c2417" stroke-width="2"/>
  </g>
  <g class="xeyes" stroke="#1a120c" stroke-width="3.5" stroke-linecap="round">
    <path d="M40 53 L50 63 M50 53 L40 63"/><path d="M70 53 L80 63 M80 53 L70 63"/>
  </g>
  <path d="M57 69 Q60 72 63 69" stroke="#2c2417" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <g class="mouth m-idle" stroke="#2c2417" stroke-width="2.4" fill="none" stroke-linecap="round">
    <path d="M52 80 Q60 86 68 80"/>
  </g>
  <g class="mouth m-glee" stroke="#2c2417" stroke-width="2.2" stroke-linejoin="round">
    <path d="M43 77 Q60 98 77 77 Q60 83 43 77 Z" fill="#3a0d06"/>
    <path d="M47 79 L73 79 L71 83 L49 83 Z" fill="#fbf6e4" stroke-width="1.3"/>
    <rect x="58" y="79" width="4.5" height="4.2" fill="#3a0d06" stroke="none"/>
  </g>
  <g class="mouth m-hurt" stroke="#2c2417" stroke-width="2.4" fill="none" stroke-linecap="round">
    <path d="M47 86 Q51 80 55 84 Q59 79 63 84 Q67 79 73 86"/>
  </g>
  <g class="hand">
    <path d="M96 132 Q90 114 88 106 Q86 98 92 98 Q97 99 98 108 L99 114" fill="#efd9b4" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
    <path class="finger" d="M90 102 Q80 94 72 88 Q68 84 72 82 Q76 83 80 88 L94 99" fill="#efd9b4" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
  </g>
  <g class="sweat"><path d="M41 68 Q45 76 41 80 Q37 76 41 68Z" fill="#cfe0e8" stroke="#2c2417" stroke-width="1.5"/></g>`,
    2: `  <path d="M6 132 Q10 104 38 98 L82 98 Q110 104 114 132 Z" fill="#7c6a4f" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path d="M20 112 L22 132 M100 112 L98 132" stroke="#5e503a" stroke-width="2.5"/>
  <path d="M50 86 L50 102 L70 102 L70 86 Z" fill="#dcc39b" stroke="#2c2417" stroke-width="3"/>
  <path d="M44 98 L54 112 L60 102 L66 112 L76 98 L70 98 L60 104 L50 98 Z" fill="#e8e0bd" stroke="#2c2417" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="35" cy="60" rx="5.5" ry="8.5" fill="#e6cfa8" stroke="#2c2417" stroke-width="3"/>
  <ellipse cx="85" cy="60" rx="5.5" ry="8.5" fill="#e6cfa8" stroke="#2c2417" stroke-width="3"/>
  <path class="head" d="M37 54 Q37 28 60 26 Q83 28 83 54 Q84 80 72 91 Q60 98 48 91 Q36 80 37 54 Z" fill="#e6cfa8" stroke="#2c2417" stroke-width="3"/>
  <path d="M42 78 Q50 92 60 93 Q70 92 78 78" stroke="#8b7a5e" stroke-width="2.2" fill="none" stroke-dasharray="1 3" stroke-linecap="round"/>
  <path d="M35 54 Q32 24 60 21 Q88 23 85 50 Q82 38 74 34 Q62 38 48 30 Q40 36 35 54 Z" fill="#5a4632" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M48 30 Q54 26 60 26" stroke="#2c2417" stroke-width="1.8" fill="none"/>
  <path class="brow" d="M40 48 Q47 45 55 48" stroke="#3d2f20" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <path class="brow" d="M65 48 Q73 45 80 48" stroke="#3d2f20" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <g class="eyes">
    <g class="eye"><ellipse class="white" cx="48" cy="56" rx="6" ry="4.6" fill="#f2ecd2" stroke="#2c2417" stroke-width="2"/><circle class="pupil" cx="48.5" cy="56.5" r="2.6" fill="#3b2a18"/></g>
    <g class="eye"><ellipse class="white" cx="72" cy="56" rx="6" ry="4.6" fill="#f2ecd2" stroke="#2c2417" stroke-width="2"/><circle class="pupil" cx="72.5" cy="56.5" r="2.6" fill="#3b2a18"/></g>
    <path d="M43 62 Q48 65 53 62 M67 62 Q72 65 77 62" stroke="#b09a75" stroke-width="1.6" fill="none"/>
    <path class="lid" d="M41.5 56 A6.5 5.2 0 0 1 54.5 56 A6.5 5.2 0 0 1 41.5 56 Z M65.5 56 A6.5 5.2 0 0 1 78.5 56 A6.5 5.2 0 0 1 65.5 56 Z" fill="#e6cfa8" stroke="#2c2417" stroke-width="2"/>
  </g>
  <g class="xeyes" stroke="#1a120c" stroke-width="3.5" stroke-linecap="round">
    <path d="M43 51 L53 61 M53 51 L43 61"/><path d="M67 51 L77 61 M77 51 L67 61"/>
  </g>
  <path d="M60 56 Q57 67 55 71 Q60 75 65 71" stroke="#2c2417" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g class="mouth m-idle" stroke="#2c2417" stroke-width="2.4" fill="none" stroke-linecap="round">
    <path d="M51 81 Q60 80 69 82"/>
  </g>
  <g class="mouth m-glee" stroke="#2c2417" stroke-width="2.2" stroke-linejoin="round">
    <path d="M47 78 Q60 92 73 78 Q60 83 47 78 Z" fill="#3a0d06"/>
    <path d="M50 79.5 L70 79.5 L68 82.5 L52 82.5 Z" fill="#f2ecd2" stroke-width="1.3"/>
  </g>
  <g class="mouth m-hurt" stroke="#2c2417" stroke-width="2.4" fill="#3a0d06">
    <ellipse cx="60" cy="83" rx="4.5" ry="5.5"/>
  </g>
  <g class="hand">
    <path d="M98 132 Q92 112 90 104 Q88 96 94 96 Q99 97 100 106 L101 112" fill="#e6cfa8" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
    <path class="finger" d="M92 100 Q84 94 74 90 Q69 88 71 85 Q74 83 80 86 L96 97" fill="#e6cfa8" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
  </g>
  <g class="sweat"><path d="M80 38 Q84 46 80 50 Q76 46 80 38Z" fill="#cfe0d8" stroke="#2c2417" stroke-width="1.5"/></g>`,
    3: `  <path d="M48 100 L16 50 Q24 76 30 100 Z" fill="#4a120a" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path d="M72 100 L104 50 Q96 76 90 100 Z" fill="#4a120a" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 100 L16 50 Q12 80 22 104 Z" fill="#8e2a18" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path d="M70 100 L104 50 Q108 80 98 104 Z" fill="#8e2a18" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 90 L50 108 L70 108 L70 90 Z" fill="#d9c7a3" stroke="#2c2417" stroke-width="3"/>
  <path d="M2 132 Q6 108 30 102 L48 104 L60 122 L72 104 L90 102 Q114 108 118 132 Z" fill="#8e2a18" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path d="M48 104 L60 122 L72 104 L66 106 L60 114 L54 106 Z" fill="#e8e0bd" stroke="#2c2417" stroke-width="2" stroke-linejoin="round"/>
  <path d="M24 112 Q30 120 28 132 M96 112 Q90 120 92 132" stroke="#5e1a0c" stroke-width="2.5" fill="none"/>
  <path class="horn" d="M43 32 Q28 14 33 -10 Q42 12 53 27 Z" fill="#d8cfae" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path class="horn" d="M77 32 Q92 14 87 -10 Q78 12 67 27 Z" fill="#d8cfae" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path d="M37 58 L22 42 L38 70 Z M83 58 L98 42 L82 70 Z" fill="#e3d2b0" stroke="#2c2417" stroke-width="3" stroke-linejoin="round"/>
  <path class="head" d="M36 52 Q36 30 60 28 Q84 30 84 52 Q86 76 72 92 Q60 102 48 92 Q34 76 36 52 Z" fill="#e3d2b0" stroke="#2c2417" stroke-width="3"/>
  <path d="M40 74 Q44 84 50 88 M80 74 Q76 84 70 88" stroke="#c4ad85" stroke-width="2" fill="none"/>
  <path d="M34 56 Q28 22 60 18 Q92 22 86 56 Q84 40 74 36 L60 50 L46 36 Q36 40 34 56 Z" fill="#1e1712" stroke="#2c2417" stroke-width="2"/>
  <path d="M44 28 Q52 24 58 26 M66 24 Q74 24 80 30" stroke="#4a4036" stroke-width="1.6" fill="none"/>
  <path class="brow" d="M39 52 Q46 43 56 51" stroke="#1e1712" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  <path class="brow" d="M64 51 Q74 42 82 48" stroke="#1e1712" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  <g class="eyes">
    <g class="eye"><ellipse class="white" cx="48" cy="58" rx="6.5" ry="4.2" fill="#f2ecd2" stroke="#2c2417" stroke-width="2"/><circle class="pupil" cx="49" cy="58.5" r="2.4" fill="#7a1a0a"/></g>
    <g class="eye"><ellipse class="white" cx="72" cy="57.5" rx="6.5" ry="4.2" fill="#f2ecd2" stroke="#2c2417" stroke-width="2"/><circle class="pupil" cx="73" cy="58" r="2.4" fill="#7a1a0a"/></g>
    <path class="smug" d="M41 57 Q48 52 55 57 M65 56.5 Q72 51.5 79 56.5" stroke="#2c2417" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path class="lid" d="M41 58 Q48 51 55 58 Z M65 57.5 Q72 50.5 79 57.5 Z" fill="#e3d2b0" stroke="#2c2417" stroke-width="2"/>
  </g>
  <g class="xeyes" stroke="#1a120c" stroke-width="3.5" stroke-linecap="round">
    <path d="M43 53 L53 63 M53 53 L43 63"/><path d="M67 52 L77 62 M77 52 L67 62"/>
  </g>
  <path d="M60 58 Q58 70 54 75 Q58 78 63 75" stroke="#2c2417" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="goatee" d="M53 90 Q58 104 61 114 Q64 102 67 90 Q60 94 53 90 Z" fill="#1e1712" stroke="#2c2417" stroke-width="1.5" stroke-linejoin="round"/>
  <g class="mouth m-idle" stroke="#2c2417" stroke-width="2.4" fill="none" stroke-linecap="round">
    <path d="M51 85 Q59 88 69 82"/>
  </g>
  <g class="mouth m-glee" stroke="#2c2417" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M45 81 Q60 98 76 79 Q60 87 45 81 Z" fill="#3a0d06"/>
    <path d="M48 83 L76 81 L74 84 L50 86 Z" fill="#f2ecd2" stroke-width="1.4"/>
  </g>
  <g class="mouth m-hurt" stroke="#2c2417" stroke-width="2.4" fill="#3a0d06">
    <ellipse cx="60" cy="86" rx="5" ry="6"/>
  </g>
  <g class="stache">
    <path d="M60 79 Q52 75 44 80 Q38 84 36 79 Q35 75 39 75" stroke="#1e1712" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M60 79 Q68 75 76 80 Q82 84 84 79 Q85 75 81 75" stroke="#1e1712" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  </g>
  <g class="hand">
    <path d="M98 130 Q92 112 90 104 Q88 96 94 96 Q99 97 100 106 L101 112" fill="#e3d2b0" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
    <path class="finger" d="M92 100 Q88 90 84 82 Q82 77 86 77 Q89 78 91 84 L96 97" fill="#e3d2b0" stroke="#2c2417" stroke-width="2.5" stroke-linejoin="round"/>
  </g>
  <g class="sweat"><path d="M88 44 Q92 52 88 56 Q84 52 88 44Z" fill="#cfe0d8" stroke="#2c2417" stroke-width="1.5"/></g>`,
  };
  return {
    svg: (level) => `<svg viewBox="0 0 120 130" aria-hidden="true">${parts[level] || parts[2]}</svg>`,
  };
})();
