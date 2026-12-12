// Original SVG character art for Lanternfall — hand-drawn shapes, no assets.
// Every foe is a layered silhouette with a lantern-lit rim, so the combat
// screen reads as a scene instead of a row of icons.

const eye = (x, y, r = 4, color = '#ffd94d') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"><animate attributeName="opacity" values="1;.55;1" dur="2.6s" repeatCount="indefinite"/></circle>`;

const ART = {
  moth: `
    <ellipse cx="52" cy="78" rx="46" ry="58" fill="#8a5a24" transform="rotate(-24 52 78)"/>
    <ellipse cx="148" cy="78" rx="46" ry="58" fill="#a56c2c" transform="rotate(24 148 78)"/>
    <ellipse cx="58" cy="132" rx="34" ry="42" fill="#6e451c" transform="rotate(-38 58 132)"/>
    <ellipse cx="142" cy="132" rx="34" ry="42" fill="#7d5122" transform="rotate(38 142 132)"/>
    <circle cx="52" cy="72" r="13" fill="#ffd98a" opacity=".85"/><circle cx="148" cy="72" r="13" fill="#ffd98a" opacity=".85"/>
    <ellipse cx="100" cy="112" rx="21" ry="52" fill="#3a2a16"/>
    <path d="M100 62 q-26-34-48-38 M100 62 q26-34 48-38" stroke="#d9a54a" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye(90, 84, 6, '#ffb347')}${eye(110, 84, 6, '#ffb347')}`,
  imp: `
    <path d="M62 58 q-30-40-44-42 q16 34 30 52z" fill="#7a1e12"/>
    <path d="M138 58 q30-40 44-42 q-16 34-30 52z" fill="#7a1e12"/>
    <ellipse cx="100" cy="104" rx="52" ry="58" fill="#b83a1e"/>
    <ellipse cx="100" cy="128" rx="34" ry="36" fill="#e06a35"/>
    <path d="M64 146 l10 16 10-14 12 16 12-16 10 14 10-16-6 26H70z" fill="#fff2d8"/>
    ${eye(80, 92, 7)}${eye(120, 92, 7)}
    <path d="M58 74 q20-14 34-4 M142 74 q-20-14-34-4" stroke="#5a1408" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="34" r="11" fill="#ffb347"><animate attributeName="r" values="9;13;9" dur="1.4s" repeatCount="indefinite"/></circle>`,
  warden: `
    <rect x="48" y="34" width="104" height="132" rx="10" fill="#d8c9a3"/>
    <rect x="48" y="34" width="104" height="132" rx="10" fill="none" stroke="#8a7648" stroke-width="5"/>
    <path d="M62 62h76M62 82h76M62 138h52" stroke="#a08a58" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="112" r="19" fill="none" stroke="#b83a1e" stroke-width="6"/>
    ${eye(80, 62, 5, '#2c2110')}${eye(120, 62, 5, '#2c2110')}
    <path d="M48 78 L16 108 M152 78 L184 108" stroke="#c9b384" stroke-width="15" stroke-linecap="round"/>
    <path d="M78 166v16M122 166v16" stroke="#8a7648" stroke-width="13" stroke-linecap="round"/>`,
  serpent: `
    <path d="M34 168 q66-16 58-58 q-7-38 34-44 q34-5 30-34" fill="none" stroke="#3fa8c9" stroke-width="30" stroke-linecap="round"/>
    <path d="M34 168 q66-16 58-58 q-7-38 34-44 q34-5 30-34" fill="none" stroke="#8fe3ff" stroke-width="9" stroke-linecap="round" opacity=".65"/>
    <ellipse cx="156" cy="34" rx="27" ry="21" fill="#57c8f0"/>
    <path d="M178 40 q22 2 24 12 q-14 6-28 0z" fill="#2c7a9e"/>
    <path d="M196 50 l14 8 M196 50 l15-3" stroke="#ff5a8a" stroke-width="4" stroke-linecap="round"/>
    ${eye(150, 28, 5, '#10222f')}
    <path d="M62 138 l-16-20 M92 104 l-8-26 M128 72 l4-26" stroke="#bdeaff" stroke-width="6" stroke-linecap="round"/>`,
  knight: `
    <path d="M100 14 q44 8 44 52 v44 q0 40-44 62 q-44-22-44-62 V66 q0-44 44-52z" fill="#4a4468"/>
    <path d="M100 14 q44 8 44 52 v44 q0 40-44 62z" fill="#5d5682"/>
    <rect x="66" y="74" width="68" height="13" rx="6" fill="#14101f"/>
    ${eye(84, 80, 4, '#c49af0')}${eye(116, 80, 4, '#c49af0')}
    <path d="M100 14 q-6-14-24-16 q14 12 16 22z" fill="#8a7fd9"/>
    <path d="M72 118h56M100 104v44" stroke="#2c2745" stroke-width="7" stroke-linecap="round"/>
    <path d="M152 96 l34-44 M176 46 l14-6-4 15z" fill="#d8d2f0"/>`,
  witch: `
    <path d="M100 8 L146 92 H54z" fill="#3a2a5e"/>
    <ellipse cx="100" cy="96" rx="66" ry="15" fill="#2c1e4a"/>
    <circle cx="100" cy="122" r="34" fill="#c9a87a"/>
    <path d="M68 112 q-8 52 6 74 M132 112 q8 52-6 74" stroke="#e8e2d2" stroke-width="11" fill="none" stroke-linecap="round"/>
    ${eye(87, 118, 5, '#7dd95a')}${eye(113, 118, 5, '#7dd95a')}
    <path d="M88 142 q12 8 24 0" stroke="#5a3a22" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="162" cy="150" r="17" fill="#ffb347" opacity=".9"/>
    <path d="M150 96 q26 22 12 40" stroke="#8a7648" stroke-width="7" fill="none"/>`,
  golem: `
    <path d="M100 18 q52 0 58 58 l8 74 H34 l8-74 q6-58 58-58z" fill="#8a6a2c"/>
    <path d="M100 18 q52 0 58 58 l8 74 H100z" fill="#a8823a"/>
    <rect x="28" y="148" width="144" height="19" rx="8" fill="#6e521f"/>
    <circle cx="100" cy="182" r="13" fill="#ffd94d"/>
    ${eye(78, 92, 6)}${eye(122, 92, 6)}
    <path d="M74 122 q26 14 52 0" stroke="#4a360f" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M40 84 L8 128 M160 84 L192 128" stroke="#7d5f26" stroke-width="19" stroke-linecap="round"/>
    <circle cx="100" cy="14" r="10" fill="none" stroke="#ffd94d" stroke-width="6"/>`,
  keeper: `
    <path d="M100 30 q58 10 58 78 v66 H42 v-66 q0-68 58-78z" fill="#241a30"/>
    <path d="M100 30 q58 10 58 78 v66 H100z" fill="#322344"/>
    <ellipse cx="100" cy="86" rx="31" ry="38" fill="#0e0a16"/>
    ${eye(88, 82, 5, '#ffb347')}${eye(112, 82, 5, '#ffb347')}
    <path d="M146 118 q34 8 30 42" stroke="#4a3566" stroke-width="15" fill="none" stroke-linecap="round"/>
    <g><rect x="158" y="146" width="34" height="44" rx="7" fill="#2c1e08" stroke="#ffb347" stroke-width="4"/>
    <circle cx="175" cy="168" r="11" fill="#ffd94d"><animate attributeName="r" values="9;13;9" dur="1.6s" repeatCount="indefinite"/></circle>
    <path d="M166 146 q9-14 18 0" stroke="#ffb347" stroke-width="4" fill="none"/></g>
    <path d="M58 140 q-16 20-8 40" stroke="#3a2a52" stroke-width="14" fill="none" stroke-linecap="round"/>`,
  hero: `
    <path d="M100 26 q50 8 50 66 v82 H50 v-82 q0-58 50-66z" fill="#1e4a5e"/>
    <path d="M100 26 q50 8 50 66 v82 H100z" fill="#27637c"/>
    <circle cx="100" cy="84" r="29" fill="#e8b88a"/>
    <path d="M70 78 q4-34 30-36 q27 2 30 36 q-16-14-30-13 q-15-1-30 13z" fill="#3a2a16"/>
    ${eye(89, 86, 4, '#2c2110')}${eye(111, 86, 4, '#2c2110')}
    <path d="M90 102 q10 7 20 0" stroke="#8a5a34" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M142 118 q32 6 30 36" stroke="#27637c" stroke-width="16" fill="none" stroke-linecap="round"/>
    <g><rect x="154" y="142" width="36" height="48" rx="7" fill="#2c1e08" stroke="#ffb347" stroke-width="4"/>
    <circle cx="172" cy="166" r="12" fill="#ffd94d"><animate attributeName="r" values="10;14;10" dur="1.5s" repeatCount="indefinite"/></circle>
    <path d="M163 142 q9-15 18 0" stroke="#ffb347" stroke-width="4" fill="none"/></g>
    <path d="M72 128 h56" stroke="#ffb347" stroke-width="6" stroke-linecap="round"/>`,
};

export function characterArt(id) {
  const body = ART[id] || ART.hero;
  return `<svg viewBox="0 0 200 200" class="char-svg" aria-hidden="true">${body}</svg>`;
}
