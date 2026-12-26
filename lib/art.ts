/**
 * Every picture is drawn in a 200 x 200 box from flat shapes, and kept as a string
 * so the same drawing is used on screen and in the exported image.
 */
const T = "#e5432d", C = "#2a4bd0", M = "#f7ae1b", F = "#157a52", K = "#f08ab8";
const INK = "#1c3226", CREAM = "#fff7e6", BR = "#b0622f", DK = "#74381a";
const eyes = (x1: number, x2: number, y: number, r = 8) =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${INK}"/>`;
const smile = (x: number, y: number, w: number, d: number) =>
  `<path d="M${x - w} ${y}Q${x} ${y + d} ${x + w} ${y}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
const ring = (n: number, f: (deg: number) => string) =>
  Array.from({ length: n }, (_, i) => f((360 / n) * i)).join("");

export const ART = {
  dog: `<rect x="40" y="26" width="120" height="150" rx="60" fill="${BR}"/>
    <path d="M62 34C30 26 8 62 14 108c3 26 30 28 38 4 6-20 6-50 10-78z" fill="${DK}"/>
    <path d="M138 34c32-8 54 28 48 74-3 26-30 28-38 4-6-20-6-50-10-78z" fill="${DK}"/>
    <ellipse cx="100" cy="134" rx="42" ry="34" fill="${CREAM}"/>
    <path d="M86 146h28v18a14 14 0 0 1-28 0z" fill="${K}"/>
    ${eyes(76, 124, 88)}<ellipse cx="100" cy="117" rx="16" ry="12" fill="${INK}"/>${smile(100, 142, 22, 14)}`,
  cat: `<path d="M34 92L32 24q0-10 9-5l45 27zM166 92l2-68q0-10-9-5l-45 27z" fill="#ee7f22"/>
    <ellipse cx="100" cy="110" rx="74" ry="66" fill="#ee7f22"/>
    <path d="M90 45h20l-4 32q-6 8-12 0zM68 50l14-4 2 22q-4 6-8 2zM132 50l-14-4-2 22q4 6 8 2z" fill="${T}"/>
    <ellipse cx="100" cy="136" rx="34" ry="24" fill="${CREAM}"/>
    ${eyes(68, 132, 104, 9)}<path d="M89 120h22l-11 13z" fill="${INK}"/>
    <path d="M100 132q-2 14-16 11M100 132q2 14 16 11M40 124l-28-6M40 136l-28 6M160 124l28-6M160 136l28 6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  fish: `<path d="M138 100l44-40q10-6 8 8l-8 32 8 32q2 14-8 8z" fill="${T}"/>
    <path d="M74 52q24-34 52-18l-8 34zM80 146q14 32 38 22l-6-32z" fill="${T}"/>
    <ellipse cx="86" cy="100" rx="74" ry="54" fill="${C}"/>
    <path d="M92 54q22 46 0 92M122 62q16 38 0 76" fill="none" stroke="#7fa0ff" stroke-width="9" stroke-linecap="round"/>
    <circle cx="50" cy="88" r="15" fill="${CREAM}"/><circle cx="47" cy="88" r="8" fill="${INK}"/>${smile(34, 116, 12, 12)}`,
  duck: `<path d="M22 116q26 14 52 0l24-14 82-22q10 0 6 14-10 78-88 78-68 0-76-56z" fill="${M}"/>
    <circle cx="74" cy="66" r="44" fill="${M}"/>
    <path d="M36 62q-30 0-32 12 4 16 38 12z" fill="${T}"/>
    <path d="M92 118q34 18 66-8-6 44-40 42-26-4-26-34z" fill="#e58d06"/><circle cx="62" cy="54" r="8" fill="${INK}"/>`,
  sun: `${ring(10, (d) => `<path d="M88 34L100 4l12 30z" fill="${T}" stroke="${T}" stroke-width="6" stroke-linejoin="round" transform="rotate(${d} 100 100)"/>`)}
    <circle cx="100" cy="100" r="58" fill="${M}"/>${eyes(80, 120, 92)}${smile(100, 112, 22, 24)}`,
  moon: `<path d="M128 14A88 88 0 1 0 186 134 74 74 0 0 1 128 14z" fill="${CREAM}"/>
    <path d="M62 104q10 12 22 2" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <path d="M84 142q14 8 26-2" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="58" cy="130" r="11" fill="${K}"/><path d="M158 30l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="${M}"/>`,
  star: `<path d="M100 20l24 52 56 7-41 39 11 56-50-28-50 28 11-56-41-39 56-7z" fill="${M}" stroke="${M}" stroke-width="16" stroke-linejoin="round"/>
    ${eyes(82, 118, 98)}${smile(100, 116, 16, 18)}`,
  car: `<path d="M44 98l18-42q6-12 20-12h42q12 0 20 10l28 44z" fill="${C}"/>
    <path d="M62 92l12-28q3-6 10-6h14v34zM110 58h12q7 0 11 6l18 28h-41z" fill="${CREAM}"/>
    <rect x="8" y="88" width="184" height="58" rx="24" fill="${C}"/>
    <circle cx="54" cy="146" r="26" fill="${INK}"/><circle cx="148" cy="146" r="26" fill="${INK}"/>
    <circle cx="54" cy="146" r="11" fill="${CREAM}"/><circle cx="148" cy="146" r="11" fill="${CREAM}"/>
    <rect x="172" y="102" width="20" height="16" rx="8" fill="${M}"/>`,
  tree: `<path d="M86 110h28l8 76H78z" fill="${DK}"/>
    <circle cx="100" cy="58" r="48" fill="${F}"/><circle cx="58" cy="94" r="42" fill="${F}"/><circle cx="142" cy="94" r="42" fill="${F}"/><circle cx="100" cy="104" r="36" fill="${F}"/>
    <circle cx="82" cy="60" r="10" fill="${T}"/><circle cx="130" cy="82" r="10" fill="${T}"/><circle cx="54" cy="102" r="10" fill="${T}"/><circle cx="100" cy="112" r="10" fill="${T}"/>`,
  apple: `<path d="M100 62C74 40 24 52 24 106c0 46 32 82 56 82 10 0 14-4 20-4s10 4 20 4c24 0 56-36 56-82 0-54-50-66-76-44z" fill="${T}"/>
    <path d="M100 66q-2-28 10-48" fill="none" stroke="${DK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M112 42q14-32 52-26-10 34-52 26z" fill="${F}"/>${eyes(78, 122, 112)}${smile(100, 128, 16, 16)}`,
  house: `<rect x="134" y="24" width="22" height="50" fill="${DK}"/><rect x="34" y="86" width="132" height="100" fill="${CREAM}"/>
    <path d="M100 18L14 92h172z" fill="${T}" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M52 186v-46a20 20 0 0 1 40 0v46z" fill="${C}"/><circle cx="82" cy="152" r="4" fill="${CREAM}"/>
    <rect x="110" y="114" width="38" height="38" rx="4" fill="${M}"/><path d="M129 114v38M110 133h38" stroke="${CREAM}" stroke-width="6"/>`,
  flower: `<path d="M100 104v84" stroke="${F}" stroke-width="12" stroke-linecap="round"/>
    <path d="M100 168q-8-34-50-30 6 36 50 30zM100 180q8-30 46-26-6 32-46 26z" fill="${F}"/>
    ${ring(6, (d) => `<circle cx="100" cy="34" r="25" fill="${K}" transform="rotate(${d} 100 70)"/>`)}
    <circle cx="100" cy="70" r="26" fill="${M}"/>${eyes(91, 109, 66, 5)}${smile(100, 75, 8, 9)}`,
  heart: `<path d="M100 180C40 138 14 104 18 68 24 24 78 14 100 54c22-40 76-30 82 14 4 36-22 70-82 112z" fill="${T}"/>
    ${eyes(76, 124, 84)}${smile(100, 102, 20, 22)}`,
  smile: `<circle cx="100" cy="100" r="84" fill="${M}"/>${eyes(72, 128, 82, 11)}
    <path d="M52 108h96q-4 48-48 48t-48-48z" fill="${INK}"/><path d="M76 146q24-20 48 0-10 10-24 10t-24-10z" fill="${T}"/>`,
  ball: `<circle cx="100" cy="100" r="84" fill="${CREAM}"/><path d="M100 16a84 84 0 0 1 73 42q-32 24-73 42zM173 142a84 84 0 0 1-73 42v-84q41 18 73 42z" fill="${C}"/>
    <path d="M27 58a84 84 0 0 0 0 84q32-24 73-42-41-18-73-42z" fill="${T}"/><circle cx="100" cy="100" r="15" fill="${M}"/>`
} as const;

export type Picture = keyof typeof ART;

/** Small cut-out shapes for keys that have no letter, such as arrows and F1. */
export const STAMPS = [
  `<circle cx="100" cy="100" r="62"/>`,
  `<path d="M100 36l66 116H34z" stroke-width="22" stroke-linejoin="round"/>`,
  `<path d="M30 126a70 70 0 0 1 140 0z"/>`,
  `<path d="M78 30h44v48h48v44h-48v48H78v-48H30V78h48z"/>`,
  `<path d="M100 26l20 50 54 4-42 35 14 53-46-29-46 29 14-53-42-35 54-4z"/>`,
  `<rect x="44" y="44" width="112" height="112" rx="14" transform="rotate(45 100 100)"/>`
];

export const stampSvg = (shape: number, color: string) => `<g fill="${color}" stroke="${color}" stroke-width="0">${STAMPS[shape]}</g>`;
