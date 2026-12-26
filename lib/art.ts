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
  bird: `<path d="M150 104l42-22q8-2 5 7l-22 46z" fill="#1d3aa8"/><path d="M84 164v24M112 164v24M74 188h20M102 188h20" stroke="#e58d06" stroke-width="7" stroke-linecap="round"/>
    <path d="M26 88q0-68 62-68 40 0 54 40 34 30 26 66-10 44-72 44-70 0-70-82z" fill="${C}"/><path d="M34 118q30-26 62 0 14 30-6 50-44-6-56-50z" fill="${CREAM}"/>
    <path d="M30 66L2 82l30 12z" fill="${M}" stroke="${M}" stroke-width="5" stroke-linejoin="round"/><circle cx="64" cy="66" r="9" fill="${INK}"/>
    <path d="M104 92q46-10 54 30-34 24-58-4-6-14 4-26z" fill="#7fa0ff"/><path d="M84 22q4-18 20-18-2 14-8 20z" fill="${C}"/>`,
  cow: `<path d="M52 44Q34 36 36 12q22 4 32 26zM148 44q18-8 16-32-22 4-32 26z" fill="#e9c98a"/><path d="M48 62Q20 40 4 62q8 30 44 28zM152 62q28-22 44 0-8 30-44 28z" fill="${INK}"/>
    <rect x="42" y="28" width="116" height="130" rx="52" fill="${CREAM}"/><path d="M112 28q46 2 46 54-10 30-34 22-22-14-12-76z" fill="${INK}"/>
    <ellipse cx="100" cy="146" rx="56" ry="40" fill="${K}"/><circle cx="72" cy="86" r="9" fill="${INK}"/><circle cx="130" cy="86" r="11" fill="${CREAM}"/><circle cx="130" cy="86" r="7" fill="${INK}"/>
    <ellipse cx="80" cy="136" rx="8" ry="10" fill="${INK}"/><ellipse cx="120" cy="136" rx="8" ry="10" fill="${INK}"/>${smile(100, 160, 18, 14)}`,
  pig: `<path d="M36 80L28 26q0-10 10-8l44 20zM164 80l8-54q0-10-10-8l-44 20z" fill="#d9669a"/><ellipse cx="100" cy="106" rx="82" ry="74" fill="${K}"/>
    ${eyes(64, 136, 88, 9)}<ellipse cx="100" cy="122" rx="36" ry="26" fill="#d9669a"/><ellipse cx="87" cy="122" rx="7" ry="10" fill="${INK}"/><ellipse cx="113" cy="122" rx="7" ry="10" fill="${INK}"/>${smile(100, 158, 18, 12)}`,
  sheep: `${ring(9, (d) => `<circle cx="100" cy="40" r="30" fill="${CREAM}" transform="rotate(${d} 100 100)"/>`)}<circle cx="100" cy="100" r="62" fill="${CREAM}"/>
    <path d="M58 92Q24 78 16 102q16 22 44 12zM142 92q34-14 42 10-16 22-44 12z" fill="${INK}"/><rect x="58" y="66" width="84" height="106" rx="42" fill="${INK}"/>
    <circle cx="82" cy="108" r="11" fill="${CREAM}"/><circle cx="118" cy="108" r="11" fill="${CREAM}"/><circle cx="83" cy="109" r="6" fill="${INK}"/><circle cx="117" cy="109" r="6" fill="${INK}"/>
    <path d="M88 142q12 10 24 0" fill="none" stroke="${CREAM}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="80" cy="58" r="20" fill="${CREAM}"/><circle cx="104" cy="50" r="22" fill="${CREAM}"/><circle cx="124" cy="60" r="18" fill="${CREAM}"/>`,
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
  ghost: `<path d="M30 178V96a70 70 0 0 1 140 0v82q0 12-10 4l-14-12-16 14-16-14-14 14-14-14-16 14-16-14-14 12q-10 8-10-4z" fill="${CREAM}"/>
    ${eyes(76, 124, 90, 11)}<ellipse cx="100" cy="124" rx="13" ry="17" fill="${INK}"/><circle cx="56" cy="114" r="10" fill="${K}"/><circle cx="144" cy="114" r="10" fill="${K}"/>`,
  rocket: `<path d="M62 108L28 146q-6 10 6 12l34-6zM138 108l34 38q6 10-6 12l-34-6z" fill="${C}"/>
    <path d="M76 152h48q0 30-24 44-24-14-24-44z" fill="${M}"/><path d="M100 4q48 44 42 112-2 26-12 42H70q-10-16-12-42Q52 48 100 4z" fill="${CREAM}"/>
    <path d="M100 4q26 24 36 58H64q10-34 36-58z" fill="${T}"/><circle cx="100" cy="98" r="23" fill="${C}"/><circle cx="100" cy="98" r="13" fill="#a9c8ff"/>`,
  rainbow: `${[[84, T], [68, M], [52, F], [36, C]].map(([r, c]) => `<path d="M${100 - Number(r)} 142a${r} ${r} 0 0 1 ${Number(r) * 2} 0" fill="none" stroke="${c}" stroke-width="17"/>`).join("")}
    <path d="M12 164a20 20 0 0 1 8-38 26 26 0 0 1 46 4 18 18 0 0 1 2 34zM132 164a18 18 0 0 1 2-34 26 26 0 0 1 46-4 20 20 0 0 1 8 38z" fill="${CREAM}"/>`,
  icecream: `<path d="M56 104h88l-36 86q-8 12-16 0z" fill="#dd9440"/><path d="M72 142l46-36M82 166l52-42M128 142l-46-36M118 166l-52-42" stroke="${BR}" stroke-width="5"/>
    <circle cx="70" cy="86" r="33" fill="${K}"/><circle cx="130" cy="86" r="33" fill="${CREAM}"/><circle cx="100" cy="52" r="35" fill="${DK}"/>
    <path d="M38 96h124q0 18-14 18-10 0-14-8-6 14-18 14t-16-14q-6 12-18 12t-16-12q-6 8-14 8-14 0-14-18z" fill="${K}"/><circle cx="100" cy="16" r="13" fill="${T}"/>`,
  butterfly: `<path d="M96 96C70 24 6 22 12 74c4 34 46 40 84 22zM104 96c26-72 90-74 84-22-4 34-46 40-84 22z" fill="#8b43a3"/>
    <path d="M96 100c-50-6-76 26-60 56 18 30 54 6 60-56zM104 100c50-6 76 26 60 56-18 30-54 6-60-56z" fill="${K}"/>
    <circle cx="48" cy="66" r="15" fill="${M}"/><circle cx="152" cy="66" r="15" fill="${M}"/><circle cx="60" cy="138" r="11" fill="${T}"/><circle cx="140" cy="138" r="11" fill="${T}"/>
    <path d="M98 54Q92 28 74 24M102 54q6-26 24-30" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><rect x="90" y="50" width="20" height="112" rx="10" fill="${INK}"/>`,
  balloon: `<path d="M100 150q-16 18 2 30 10 8 0 18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M100 138l14 20H86z" fill="${T}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M100 6c44 0 66 32 66 66 0 40-36 72-66 72S34 112 34 72C34 38 56 6 100 6z" fill="${T}"/>
    <path d="M56 66q2-28 26-36" fill="none" stroke="#ff9d8c" stroke-width="10" stroke-linecap="round"/>${eyes(80, 122, 78)}${smile(101, 96, 17, 18)}`,
  robot: `<path d="M100 40V16" stroke="${INK}" stroke-width="8"/><circle cx="100" cy="14" r="11" fill="${T}"/><rect x="6" y="82" width="26" height="50" rx="10" fill="${M}"/><rect x="168" y="82" width="26" height="50" rx="10" fill="${M}"/>
    <rect x="24" y="38" width="152" height="142" rx="30" fill="${C}"/><rect x="44" y="60" width="112" height="56" rx="26" fill="${CREAM}"/>${eyes(76, 124, 88, 13)}
    <rect x="58" y="134" width="84" height="26" rx="8" fill="${INK}"/><path d="M79 134v26M100 134v26M121 134v26" stroke="${CREAM}" stroke-width="5"/>`,
  frog: `<circle cx="56" cy="54" r="32" fill="#3f9d4b"/><circle cx="144" cy="54" r="32" fill="#3f9d4b"/><ellipse cx="100" cy="114" rx="88" ry="66" fill="#3f9d4b"/>
    <circle cx="56" cy="52" r="20" fill="${CREAM}"/><circle cx="144" cy="52" r="20" fill="${CREAM}"/>${eyes(58, 142, 54, 11)}
    <path d="M40 112q60 58 120 0" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="34" cy="108" r="11" fill="${K}"/><circle cx="166" cy="108" r="11" fill="${K}"/>`,
  octopus: `<path d="M50 120q-8 44-34 40M74 130q-2 50-26 52M100 132v52M126 130q2 50 26 52M150 120q8 44 34 40" fill="none" stroke="${T}" stroke-width="20" stroke-linecap="round"/>
    <path d="M32 90a68 74 0 0 1 136 0q0 54-68 54T32 90z" fill="${T}"/>${eyes(76, 124, 86, 10)}${smile(100, 106, 18, 20)}<circle cx="64" cy="42" r="8" fill="#ff8a76"/><circle cx="90" cy="32" r="6" fill="#ff8a76"/>`,
  cupcake: `<path d="M42 112h116l-16 66q-2 10-12 10H70q-10 0-12-10z" fill="${C}"/><path d="M76 118l6 66M100 118v66M124 118l-6 66" stroke="#7fa0ff" stroke-width="8" stroke-linecap="round"/>
    <path d="M46 122a24 24 0 0 1-2-46 28 28 0 0 1 20-34q36-34 72 0a28 28 0 0 1 20 34 24 24 0 0 1-2 46z" fill="${K}"/>
    <circle cx="100" cy="22" r="16" fill="${T}"/><path d="M66 70l12 8M122 60l12-6M92 94l14 2M136 92l8-10M58 100l10-6" stroke="${CREAM}" stroke-width="8" stroke-linecap="round"/>`,
  bee: `<ellipse cx="78" cy="48" rx="26" ry="40" fill="${CREAM}" transform="rotate(-24 78 48)"/><ellipse cx="124" cy="48" rx="26" ry="40" fill="${CREAM}" transform="rotate(18 124 48)"/>
    <path d="M182 112l16 10-16 10z" fill="${INK}"/><rect x="14" y="68" width="174" height="106" rx="53" fill="${M}"/><path d="M96 68h24v106H96zM140 69q12 2 22 9v86q-10 8-22 9z" fill="${INK}"/>
    ${eyes(42, 74, 108, 8)}${smile(58, 126, 13, 14)}<path d="M42 72Q36 48 20 46M66 68q0-22-12-30" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  mushroom: `<path d="M66 98h68l6 66q0 22-40 22t-40-22z" fill="${CREAM}"/><path d="M10 104C10 48 50 14 100 14s90 34 90 90q0 16-20 16H30q-20 0-20-16z" fill="${T}"/>
    <circle cx="98" cy="48" r="18" fill="${CREAM}"/><circle cx="46" cy="82" r="14" fill="${CREAM}"/><circle cx="150" cy="80" r="16" fill="${CREAM}"/>${eyes(86, 114, 138, 7)}${smile(100, 152, 10, 12)}`,
  crown: `<path d="M22 60l40 40 38-66 38 66 40-40-14 96H36z" fill="${M}" stroke="${M}" stroke-width="12" stroke-linejoin="round"/>
    <rect x="30" y="146" width="140" height="26" rx="8" fill="#e58d06"/><circle cx="22" cy="54" r="13" fill="${T}"/><circle cx="100" cy="28" r="15" fill="${C}"/><circle cx="178" cy="54" r="13" fill="${T}"/>
    ${eyes(80, 120, 112)}${smile(100, 126, 14, 14)}`,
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
