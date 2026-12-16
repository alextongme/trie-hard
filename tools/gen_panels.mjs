// Draws the 13 story panels as two-tone SVGs (black, white, and red on Ruby's dress only) and writes
// them to media/<chapter-id>/<beat>.svg. story.js points each beat's `still` at its file.
//
//   node tools/gen_panels.mjs
//
// Everything is drawn from seeded numbers, so a run always writes the same files.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RED = '#FF2A1F', K = '#000', P = '#fff';
const MONO = "'Courier New', Courier, monospace";
const POSTER = "Impact, 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif";

const n = (v) => Math.round(v * 10) / 10;
const prng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pts = (list) => list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');

// Rough ink edges: `ink` for big shapes, `pen` for small ones.
const ink = (s) => `<g filter="url(#ink)">${s}</g>`;
const pen = (s) => `<g filter="url(#pen)">${s}</g>`;

function page(label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img" aria-label="${label}">
<defs>
  <filter id="ink" filterUnits="userSpaceOnUse" x="-200" y="-200" width="2000" height="1300"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
  <filter id="pen" filterUnits="userSpaceOnUse" x="-200" y="-200" width="2000" height="1300"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
</defs>
<rect width="1600" height="900" fill="${K}"/>
${body}
</svg>
`;
}

function rain(rand, count, [x0, y0, x1, y1], [l0, l1] = [26, 80], [w0, w1] = [1.4, 3.2], slant = 0.24) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0), len = l0 + rand() * (l1 - l0);
    s += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x - len * slant)}" y2="${n(y + len)}" stroke-width="${n(w0 + rand() * (w1 - w0))}"/>`;
  }
  return s;
}

function keys({ from = -3, to = 30, pitch = 62, gap = 5, y, h, bw = 36, bh }) {
  let whites = '', blacks = '';
  for (let i = from; i < to; i++) {
    const x = i * pitch;
    whites += `<rect x="${x}" y="${y}" width="${pitch - gap}" height="${h}"/>`;
    const step = ((i % 7) + 7) % 7;
    if (step !== 2 && step !== 6) blacks += `<rect x="${n(x + pitch - gap / 2 - bw / 2)}" y="${y}" width="${bw}" height="${bh}"/>`;
  }
  return `<g fill="${P}">${whites}</g><g fill="${K}">${blacks}</g>`;
}

// Ruby, standing, drawn around x = 0 with her heels at y = 428 and the top of her head near y = 180.
const DRESS = `M-21,232 C-12,226 -6,236 0,236 C6,236 12,226 21,232 C23,246 15,262 12,276 C14,288 26,298 26,312 C26,334 19,352 17,374 L-9,374 C-12,352 -20,334 -19,310 C-18,296 -9,288 -10,276 C-14,262 -23,246 -21,232 Z`;
const RUBY_BODY = `
  <path d="M-17,206 C-19,186 -6,180 3,182 C17,184 21,198 19,212 C24,222 22,236 12,238 C8,230 9,222 6,218 L-8,220 C-14,218 -16,212 -17,206 Z"/>
  <rect x="-5" y="214" width="10" height="20"/>
  <path d="${DRESS}"/>
  <path d="M-20,236 L-40,276 L-18,304" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M20,236 L29,278 L30,322" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="22" y="320" width="24" height="14" transform="rotate(-8 34 327)"/>
  <path d="M-8,372 L2,372 L-1,418 L6,428 L-8,428 L-6,418 Z"/>
  <path d="M5,372 L16,372 L11,418 L19,428 L5,428 L6,418 Z"/>`;
const ruby = (transform, skin = K) => pen(`<g transform="${transform}"><g fill="${skin}" stroke="${skin}">${RUBY_BODY}</g><path d="${DRESS}" fill="${RED}"/></g>`);

// Ruby at the edge of the frame: only the red dress, cut off by the panel border.
const RED_EDGE = `M1600,40 L1566,40 C1524,52 1500,104 1512,166 C1522,226 1560,268 1548,330 C1530,400 1470,440 1462,530 C1456,640 1500,760 1508,900 L1600,900 Z`;
const redEdge = (side) => ink(`<path d="${RED_EDGE}" fill="${RED}"${side === 'left' ? ' transform="translate(1600 0) scale(-1 1)"' : ''}/>`);

const BOTTLE = `M-25,0 L-25,-140 C-25,-165 -9,-170 -9,-190 L-9,-235 L9,-235 L9,-190 C9,-170 25,-165 25,-140 L25,0 Z`;
const OXFORD = `M0,0 L0,-34 C4,-48 30,-50 40,-40 C52,-30 60,-24 80,-22 C100,-20 120,-14 122,-4 L122,0 L34,0 L34,-6 L26,-6 L26,0 Z`;
const HEEL = `M0,0 L4,-52 C10,-62 24,-58 30,-46 C40,-28 58,-16 78,-12 C90,-10 96,-4 94,0 L64,0 C50,-14 34,-24 20,-28 L10,0 Z`;
const HAT = `<ellipse cx="0" cy="0" rx="84" ry="13"/><path d="M-48,-4 C-52,-50 -30,-64 -4,-54 C12,-66 46,-58 48,-4 Z"/>`;
const text = (x, y, size, s, extra = '') => `<text x="${x}" y="${y}" font-family="${MONO}" font-weight="700" font-size="${size}" ${extra}>${s}</text>`;

// A row of notes on a five-line staff, no bar lines. The same seed gives the same tune.
function staff(x0, x1, y, count, seed, { gapY = 12, stems = true } = {}) {
  const rand = prng(seed);
  let s = `<g stroke="${K}" stroke-width="1.8">`;
  for (let i = 0; i < 5; i++) s += `<line x1="${x0}" y1="${y + i * gapY}" x2="${x1}" y2="${y + i * gapY}"/>`;
  s += '</g>';
  const step = (x1 - x0 - 40) / count;
  for (let i = 0; i < count; i++) {
    const x = x0 + 24 + i * step, ny = y - gapY / 2 + Math.floor(rand() * 10) * (gapY / 2);
    s += `<ellipse cx="${n(x)}" cy="${n(ny)}" rx="${n(gapY * 0.62)}" ry="${n(gapY * 0.44)}" transform="rotate(-18 ${n(x)} ${n(ny)})"/>`;
    if (stems) s += `<line x1="${n(x + gapY * 0.55)}" y1="${n(ny)}" x2="${n(x + gapY * 0.55)}" y2="${n(ny - gapY * 3.2)}" stroke="${K}" stroke-width="2.4"/>`;
  }
  return s;
}

const PANELS = {};

// 1. The Blue Note, 2 a.m. Ruby in the door, her shadow reaching the piano, blood on three keys.
PANELS['timeline/open'] = () => {
  const rand = prng(7), door = { x: 1150, y: 70, w: 170, h: 360 }, floorY = 430;
  const A = [1235, 428], B = [905, 690];
  const prof = [[0, 9], [0.08, 13], [0.22, 20], [0.34, 30], [0.46, 50], [0.56, 30], [0.63, 34], [0.72, 60], [0.77, 52], [0.8, 18], [0.83, 18]];
  const at = (t, hw) => [A[0] + (B[0] - A[0]) * t + hw, A[1] + (B[1] - A[1]) * t + hw * 0.12];
  const head = at(0.91, 0);
  const shadow = `<polygon points="${pts([...prof.map(([t, hw]) => at(t, -hw)), ...prof.slice().reverse().map(([t, hw]) => at(t, hw))])}"/>` +
    `<ellipse cx="${n(head[0])}" cy="${n(head[1])}" rx="40" ry="36" transform="rotate(-38 ${n(head[0])} ${n(head[1])})"/>`;
  const C = { x: 318, y: 236, r: 92 };
  let ticks = '';
  for (let h = 0; h < 12; h++) {
    const a = (h * 30 * Math.PI) / 180, big = h % 3 === 0, r1 = C.r - (big ? 22 : 14), r2 = C.r - 7;
    ticks += `<line x1="${n(C.x + r1 * Math.sin(a))}" y1="${n(C.y - r1 * Math.cos(a))}" x2="${n(C.x + r2 * Math.sin(a))}" y2="${n(C.y - r2 * Math.cos(a))}" stroke-width="${big ? 7 : 4}"/>`;
  }
  const hand = (deg, len, w) => `<line x1="${C.x}" y1="${C.y}" x2="${n(C.x + len * Math.sin((deg * Math.PI) / 180))}" y2="${n(C.y - len * Math.cos((deg * Math.PI) / 180))}" stroke-width="${w}" stroke-linecap="round"/>`;
  return page('A dark club. A woman in a red dress stands in a lit doorway; her shadow reaches a piano with blood on three keys. The wall clock reads ten past two.', `
<clipPath id="door"><rect x="${door.x}" y="${door.y}" width="${door.w}" height="${door.h}"/></clipPath>
<clipPath id="lit"><polygon points="612,700 1640,700 1640,960 300,960"/></clipPath>
${ink(`<rect x="${door.x}" y="${door.y}" width="${door.w}" height="${door.h}" fill="${P}"/>`)}
<g clip-path="url(#door)" stroke="${K}" stroke-linecap="round">${rain(rand, 46, [door.x - 20, door.y - 30, door.x + door.w + 40, floorY - 20])}</g>
${ink(`<polygon points="${door.x},${floorY} ${door.x + door.w},${floorY} 1600,560 1600,900 380,900" fill="${P}"/>`)}
${ink(`<g fill="${K}">${shadow}</g>`)}
${ruby('translate(1235 0)')}
${ink(`<path d="M0,900 L0,640 L560,640 C760,636 900,668 1040,672 C1240,678 1420,640 1600,652 L1600,900 Z" fill="${K}"/><path d="M1010,676 L1024,566 L1296,556 L1304,670 Z" fill="${K}"/>`)}
${pen(`<g transform="rotate(-3 1160 612)"><rect x="1082" y="574" width="150" height="88" fill="${P}"/>${staff(1094, 1220, 596, 6, 12, { gapY: 7, stems: false })}<rect x="1094" y="640" width="70" height="3"/></g>`)}
<g clip-path="url(#lit)">${ink(`<g transform="rotate(-3 800 820)">${keys({ y: 742, h: 200, bh: 104 })}</g>
  <g fill="${K}"><path d="M1040,838 C1050,812 1100,806 1130,818 C1160,800 1215,806 1236,826 C1262,832 1270,856 1252,866 C1246,884 1236,880 1232,930 L1216,930 C1214,890 1204,872 1188,872 C1176,874 1172,900 1170,930 L1150,930 C1150,900 1146,880 1128,876 C1110,874 1104,890 1100,912 C1098,922 1086,922 1084,910 C1080,888 1070,872 1056,868 C1036,862 1030,850 1040,838 Z"/>
  <circle cx="1024" cy="842" r="7"/><circle cx="1002" cy="866" r="3.5"/><circle cx="1268" cy="836" r="5"/><circle cx="1290" cy="858" r="2.6"/><circle cx="1210" cy="808" r="4"/><circle cx="1150" cy="790" r="2.4"/></g>`)}</g>
${pen(`<circle cx="${C.x}" cy="${C.y}" r="${C.r}" fill="${P}"/><g stroke="${K}">${ticks}${hand(65, 46, 9)}${hand(60, 70, 6)}</g><circle cx="${C.x}" cy="${C.y}" r="7" fill="${K}"/>`)}`);
};

// 2. The Blue Note, 3 a.m. The alibi sheet on the bar under one lamp. Ruby is beside it, not on it.
PANELS['timeline/part-2'] = () => {
  const rows = [['BARTENDER', 700, 907, false], ['DRUMMER', 872, 1010, false], ['SAL', 700, 1010, true]];
  let sheet = `<rect x="488" y="466" width="580" height="310" fill="${K}"/><rect x="470" y="450" width="580" height="310" fill="${P}" stroke="${K}" stroke-width="4"/>`;
  sheet += text(500, 498, 28, 'WHO WAS WHERE') + `<line x1="500" y1="510" x2="1020" y2="510" stroke="${K}" stroke-width="3"/>`;
  for (const [label, x] of [['1:00', 700], ['2:00', 907], ['2:30', 1010]]) sheet += text(x, 540, 18, label, 'text-anchor="middle"');
  rows.forEach(([name, a, b, claimed], i) => {
    const y = 560 + i * 58;
    sheet += text(500, y + 20, 22, name);
    sheet += claimed
      ? `<rect x="${a}" y="${y}" width="${b - a}" height="24" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="10 7"/>`
      : `<rect x="${a}" y="${y}" width="${b - a}" height="24" fill="${K}"/>`;
  });
  sheet += `<line x1="941" y1="548" x2="941" y2="728" stroke="${K}" stroke-width="3"/>` + text(941, 750, 17, '2:10', 'text-anchor="middle"');
  return page('A bar top under one hanging lamp. A sheet of paper lists who was where, hour by hour. A glass of whiskey. A red dress at the edge of the frame.', `
<clipPath id="bar"><rect x="0" y="0" width="1600" height="800"/></clipPath>
${ink(`<polygon points="730,8 870,8 952,58 648,58" fill="${K}" stroke="${P}" stroke-width="5"/><ellipse cx="800" cy="60" rx="152" ry="20" fill="${P}"/><line x1="800" y1="0" x2="800" y2="10" stroke="${P}" stroke-width="5"/>`)}
<g clip-path="url(#bar)">${ink(`<ellipse cx="800" cy="640" rx="700" ry="250" fill="${P}"/>`)}</g>
${ink(`<line x1="120" y1="852" x2="1480" y2="852" stroke="${P}" stroke-width="6"/>`)}
<g transform="rotate(-4 760 605)">${pen(sheet)}</g>
${pen(`<line x1="884" y1="792" x2="1082" y2="752" stroke="${K}" stroke-width="10" stroke-linecap="round"/>
<ellipse cx="1296" cy="664" rx="86" ry="16" fill="${K}"/>
<polygon points="1140,540 1250,540 1238,660 1152,660" fill="${P}" stroke="${K}" stroke-width="5"/>
<polygon points="1146,598 1244,598 1238,655 1152,655" fill="${K}"/><rect x="1172" y="606" width="26" height="26" fill="${P}" transform="rotate(18 1185 619)"/><rect x="1204" y="616" width="22" height="22" fill="${P}" transform="rotate(-12 1215 627)"/>`)}
${redEdge('right')}`);
};

// 3. The coat check, 4 a.m. One hanger empty, one coat heavier on one side, and the stub.
PANELS['timeline/part-3'] = () => {
  const coat = (x, { empty = false, heavy = false } = {}) => {
    const hook = `<path d="M0,-12 C0,-36 24,-36 24,-18" fill="none" stroke="${K}" stroke-width="6"/>`;
    if (empty) return `<g transform="translate(${x} 195)">${hook}<polygon points="-58,22 0,-12 58,22" fill="none" stroke="${K}" stroke-width="6"/></g>`;
    return `<g transform="translate(${x} 195)${heavy ? ' rotate(6)' : ''}">${hook}<g fill="${K}"><polygon points="-62,22 0,-14 62,22"/><path d="M-62,20 L62,20 L72,330 L-72,330 Z"/><rect x="-84" y="22" width="24" height="232"/><rect x="60" y="22" width="24" height="232"/>${heavy ? '<ellipse cx="50" cy="238" rx="36" ry="46"/>' : ''}</g><polygon points="0,6 -11,52 0,118 11,52" fill="${P}"/></g>`;
  };
  return page('A coat-check window. Coats hang in a row; one hanger is empty and one coat sags to one side. A ticket stub reads: Moretti, out 1:52, in 2:14. A red dress at the edge of the frame.', `
${ink(`<rect x="380" y="90" width="840" height="510" fill="${P}"/><rect x="380" y="158" width="840" height="12" fill="${K}"/>`)}
${pen(coat(490) + coat(655, { empty: true }) + coat(820) + coat(985, { heavy: true }) + coat(1140))}
${ink(`<rect x="300" y="600" width="1000" height="22" fill="${P}"/>`)}
<g transform="rotate(4 800 760)">${pen(`<rect x="540" y="670" width="520" height="180" fill="${P}"/><circle cx="590" cy="760" r="16" fill="${K}"/><line x1="650" y1="670" x2="650" y2="850" stroke="${K}" stroke-width="3" stroke-dasharray="8 8"/>
${text(680, 714, 21, 'BLUE NOTE · COAT CHECK')}${text(680, 772, 46, 'MORETTI')}${text(680, 826, 31, 'OUT 1:52  IN 2:14')}`)}</g>
${redEdge('left')}`);
};

// 4. Sal's gym, 11 p.m. The heavy bag in the window, the ring behind, the ledger in the light.
PANELS['tiny-db/open'] = () => {
  const rand = prng(21);
  const lines = (x, y, w, count) => Array.from({ length: count }, (_, i) => `<line x1="${x + i * 3}" y1="${y + i * 16}" x2="${x + w + i * 3}" y2="${y + i * 16 - w * 0.09}" stroke="${K}" stroke-width="3"/>`).join('');
  return page('A boxing gym at night. A heavy bag hangs in front of a rain-streaked window. Ring ropes in the dark. An open ledger lies in the window light on the floor.', `
<clipPath id="win"><rect x="880" y="60" width="600" height="560"/></clipPath>
${ink(`<rect x="880" y="60" width="600" height="560" fill="${P}"/>`)}
<g clip-path="url(#win)" stroke="${K}" stroke-linecap="round">${rain(rand, 90, [880, 20, 1560, 600], [30, 90])}</g>
${ink(`<g stroke="${K}" stroke-width="14"><line x1="1080" y1="60" x2="1080" y2="620"/><line x1="1280" y1="60" x2="1280" y2="620"/><line x1="880" y1="250" x2="1480" y2="250"/><line x1="880" y1="440" x2="1480" y2="440"/></g>
<g stroke="${K}" stroke-width="6"><line x1="1180" y1="60" x2="1124" y2="182"/><line x1="1180" y1="60" x2="1180" y2="172"/><line x1="1180" y1="60" x2="1236" y2="182"/></g>
<rect x="1102" y="170" width="156" height="400" rx="52" fill="${K}"/>`)}
${ink(`<polygon points="300,900 1060,900 1380,650 860,650" fill="${P}"/>
<g stroke="${K}" stroke-width="12"><line x1="1033" y1="650" x2="553" y2="900"/><line x1="1207" y1="650" x2="807" y2="900"/><line x1="674" y1="733" x2="1274" y2="733"/><line x1="486" y1="817" x2="1166" y2="817"/></g>
<ellipse cx="1010" cy="760" rx="150" ry="40" fill="${K}" transform="rotate(-30 1010 760)"/>`)}
${pen(`<polygon points="580,792 842,766 866,858 600,886" fill="${K}"/><polygon points="594,798 712,786 728,866 612,878" fill="${P}"/><polygon points="722,785 832,774 850,854 738,865" fill="${P}"/>${lines(608, 814, 90, 4)}${lines(736, 802, 90, 4)}`)}
${ink(`<g fill="none" stroke="${P}" stroke-width="8"><path d="M0,322 Q310,352 612,318"/><path d="M0,398 Q310,428 612,394"/><path d="M0,474 Q310,504 612,470"/></g><rect x="600" y="270" width="34" height="330" fill="${P}"/><rect x="590" y="300" width="54" height="40" fill="${K}" stroke="${P}" stroke-width="5"/>`)}`);
};

// 5. The office, midnight. Her dress over his chair, two glasses on the desk, her shoes on the floor.
PANELS['tiny-db/part-2'] = () => {
  const rand = prng(33);
  return page('A private eye’s office at midnight. A bottle, two glasses and a hat on the desk against a rainy window. A red dress hangs over the chair by the door. A pair of heels on the floor.', `
<clipPath id="win"><rect x="120" y="80" width="580" height="480"/></clipPath>
${ink(`<rect x="120" y="80" width="580" height="480" fill="${P}"/>`)}
<g clip-path="url(#win)" stroke="${K}" stroke-linecap="round">${rain(rand, 100, [120, 40, 780, 540], [30, 90])}</g>
${ink(`<g stroke="${K}" stroke-width="14"><line x1="410" y1="80" x2="410" y2="560"/><line x1="120" y1="300" x2="700" y2="300"/></g>
<rect x="40" y="470" width="800" height="440" fill="${K}"/>`)}
${pen(`<g fill="${K}"><path d="${BOTTLE}" transform="translate(250 472)"/><polygon points="318,410 366,410 360,472 324,472"/><polygon points="386,410 434,410 428,472 392,472"/><g transform="translate(590 464)">${HAT}</g></g>`)}
${ink(`<rect x="1170" y="90" width="260" height="530" fill="${P}"/><polygon points="1170,620 1430,620 1580,900 980,900" fill="${P}"/>`)}
<g transform="translate(1300 0) scale(-1 1)" font-family="${POSTER}" fill="${K}" text-anchor="middle"><text x="0" y="200" font-size="64" letter-spacing="5">HARDY</text><text x="0" y="250" font-size="27" letter-spacing="4">INVESTIGATIONS</text></g>
${pen(`<g fill="${K}"><rect x="1224" y="376" width="16" height="390"/><rect x="1362" y="376" width="16" height="390"/><rect x="1214" y="366" width="174" height="26"/><rect x="1204" y="560" width="194" height="26"/><rect x="1268" y="392" width="10" height="170"/><rect x="1296" y="392" width="10" height="170"/><rect x="1324" y="392" width="10" height="170"/><rect x="1180" y="586" width="16" height="200"/><rect x="1404" y="586" width="16" height="200"/></g>
<path d="M1238,366 C1280,350 1330,350 1368,366 L1374,430 C1382,500 1362,560 1378,642 C1352,628 1330,652 1306,636 C1284,654 1262,632 1238,648 C1250,560 1230,500 1236,430 Z" fill="${RED}"/>
<path d="M1262,360 C1250,400 1262,450 1254,500" fill="none" stroke="${RED}" stroke-width="5"/>
<g fill="${K}"><path d="${HEEL}" transform="translate(1040 842) scale(1.15)"/><path d="${HEEL}" transform="translate(1150 800) rotate(74) scale(1.15)"/></g>`)}`);
};

// 6. Sal's gym, 6 a.m. His shoes and the ledger on the canvas. The rest is a shadow.
PANELS['tiny-db/part-3'] = () => {
  const lines = (x, y, w, count) => Array.from({ length: count }, (_, i) => `<line x1="${x + i * 4}" y1="${y + i * 17}" x2="${x + w + i * 4}" y2="${y + i * 17 - w * 0.07}" stroke="${K}" stroke-width="3"/>`).join('');
  return page('A boxing ring at dawn. A pair of shoes and an open ledger with torn pages lie on the white canvas. A long shadow hangs over them.', `
${ink(`<g fill="none" stroke="${P}" stroke-width="10"><path d="M300,250 Q800,272 1300,250"/><path d="M300,320 Q800,342 1300,320"/><path d="M300,390 Q800,412 1300,390"/>
<line x1="300" y1="250" x2="0" y2="366"/><line x1="300" y1="320" x2="0" y2="476"/><line x1="300" y1="390" x2="0" y2="590"/><line x1="1300" y1="250" x2="1600" y2="366"/><line x1="1300" y1="320" x2="1600" y2="476"/><line x1="1300" y1="390" x2="1600" y2="590"/></g>
<rect x="284" y="212" width="32" height="262" fill="${P}"/><rect x="1284" y="212" width="32" height="262" fill="${P}"/>
<polygon points="0,900 1600,900 1300,470 300,470" fill="${P}"/>
<g fill="${K}"><rect x="770" y="0" width="34" height="436"/><rect x="818" y="0" width="34" height="436"/><polygon points="770,436 804,436 798,470 778,474"/><polygon points="818,436 852,436 846,474 826,470"/></g>`)}
${ink(`<polygon points="776,470 846,470 960,700 820,700" fill="${K}"/>`)}
${pen(`<g fill="${K}"><path d="${OXFORD}" transform="translate(470 690) scale(1.25)"/><path d="${OXFORD}" transform="translate(560 770) rotate(-14) scale(1.25)"/></g>
<polygon points="1010,640 1300,614 1344,720 1040,752" fill="${K}"/><polygon points="1026,648 1156,636 1182,726 1052,740" fill="${P}"/><polygon points="1166,634 1290,622 1328,712 1192,724" fill="${P}"/>
${lines(1042, 668, 100, 4)}<polygon points="1166,634 1180,640 1176,652 1190,660 1184,676 1198,686 1192,704 1192,724" fill="none" stroke="${K}" stroke-width="3"/>
<polygon points="1230,790 1330,776 1344,826 1250,842" fill="${P}" stroke="${K}" stroke-width="4"/><polygon points="900,800 968,790 984,836 912,850" fill="${P}" stroke="${K}" stroke-width="4"/>`)}`);
};

// 7. Pier Nine, 2 a.m. Crates under the one dock lamp; rain only shows where the light is.
PANELS['package-manager/open'] = () => {
  const rand = prng(41);
  const crate = (x, y, w, h, label, size) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${P}"/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" fill="none" stroke="${K}" stroke-width="8"/>` +
    `<line x1="${x + 14}" y1="${y + h * 0.3}" x2="${x + w - 14}" y2="${y + h * 0.3}" stroke="${K}" stroke-width="3"/><line x1="${x + 14}" y1="${y + h * 0.72}" x2="${x + w - 14}" y2="${y + h * 0.72}" stroke="${K}" stroke-width="3"/>` +
    `<text x="${x + w / 2}" y="${y + h * 0.51 + size * 0.36}" font-family="${POSTER}" font-size="${size}" text-anchor="middle" letter-spacing="3" fill="${K}">${label}</text>`;
  let water = '';
  for (let i = 0; i < 10; i++) { const w = 60 + rand() * 170, cx = 1100 + (rand() - 0.5) * 60; water += `<line x1="${n(cx - w / 2)}" y1="${734 + i * 17}" x2="${n(cx + w / 2)}" y2="${734 + i * 17}"/>`; }
  for (let i = 0; i < 34; i++) { const x = rand() * 1600, y = 730 + rand() * 160, w = 14 + rand() * 46; water += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x + w)}" y2="${n(y)}"/>`; }
  return page('A pier at night in the rain. Wooden crates stencilled PIER 9 and NULL HARBOR sit under one dock lamp. A ship’s portholes in the dark. The lamp’s reflection breaks up on the water.', `
<clipPath id="cone"><polygon points="1050,150 1150,150 1500,664 700,664"/></clipPath>
<g clip-path="url(#cone)" stroke="${P}" stroke-linecap="round">${rain(rand, 170, [700, 120, 1560, 660], [30, 100], [1.6, 3.6])}</g>
${ink(`<polygon points="1056,118 1144,118 1166,150 1034,150" fill="${P}"/><line x1="1100" y1="150" x2="1100" y2="650" stroke="${P}" stroke-width="7"/>
<ellipse cx="1100" cy="662" rx="430" ry="34" fill="${P}"/><line x1="330" y1="686" x2="1600" y2="686" stroke="${P}" stroke-width="6"/>`)}
${pen(crate(380, 424, 320, 260, 'PIER 9', 76) + crate(430, 254, 220, 170, 'Nº 14', 50) + crate(700, 504, 270, 180, 'NULL HARBOR', 36))}
${pen(`<rect x="1168" y="606" width="40" height="56" fill="${K}"/><ellipse cx="1188" cy="606" rx="30" ry="10" fill="${K}"/>
<g fill="none" stroke="${P}"><path d="M1255,272 C1262,420 1290,560 1334,662" stroke-width="6"/><line x1="1258" y1="268" x2="1600" y2="246" stroke-width="5"/><path d="M1292,470 Q1236,620 1206,628" stroke-width="4"/></g>
<g fill="${P}"><circle cx="1340" cy="332" r="14"/><circle cx="1412" cy="328" r="14"/><circle cx="1484" cy="324" r="14"/><circle cx="1556" cy="320" r="14"/></g>`)}
${ink(`<g stroke="${P}" stroke-width="5" stroke-linecap="round">${water}</g>`)}`);
};

// 8. The end of the dock. Vic: the kind of big that blocks out the moon.
PANELS['package-manager/part-2'] = () => {
  const rand = prng(52), rand2 = prng(53);
  return page('Seen from the ground in the rain: a huge man in a flat cap stands over us, black against a full moon he almost covers.', `
<clipPath id="moon"><circle cx="860" cy="380" r="340"/></clipPath>
<g stroke="${P}" stroke-linecap="round">${rain(rand, 150, [0, -40, 1700, 880], [40, 120], [1.6, 3.6])}</g>
${ink(`<circle cx="860" cy="380" r="340" fill="${P}"/>`)}
<g clip-path="url(#moon)" stroke="${K}" stroke-linecap="round">${rain(rand2, 60, [500, 20, 1300, 700], [40, 120], [1.6, 3.6])}</g>
${ink(`<path d="M430,900 C450,700 500,560 640,520 C720,500 770,470 775,410 C740,380 745,250 800,205 C850,170 930,180 960,230 C990,270 985,380 950,412 C955,470 1010,500 1080,520 C1220,560 1270,700 1290,900 Z" fill="${K}"/>
<polygon points="768,232 1010,212 1066,236 1002,250 780,258" fill="${K}"/>`)}
${pen(`<g stroke="${P}" stroke-width="6" stroke-linecap="round"><line x1="838" y1="294" x2="868" y2="298"/><line x1="906" y1="298" x2="936" y2="294"/></g>`)}`);
};

// 9. Under Pier Nine, 4 a.m. His hat on the water, and the manifest: a chain drawn in a circle.
PANELS['package-manager/part-3'] = () => {
  const rand = prng(61);
  let water = '', slats = '';
  for (let i = 0; i < 70; i++) { const x = rand() * 1600, y = 540 + rand() * 330, w = 20 + rand() * 90 * (1 - (y - 540) / 420); water += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x + w)}" y2="${n(y)}"/>`; }
  for (let i = 0; i < 16; i++) slats += `<rect x="${n(40 + i * 100 + rand() * 30)}" y="0" width="${n(5 + rand() * 7)}" height="${n(60 + rand() * 60)}"/>`;
  const node = (x, y, s) => `<circle cx="${x}" cy="${y}" r="52" fill="${P}" stroke="${K}" stroke-width="5"/>` + text(x, y + 11, 30, s, 'text-anchor="middle"');
  return page('Under a pier at night. Black pilings stand in pale water; a hat floats between them. A wet shipping manifest shows three names joined by arrows in a circle: Vic, Lou, Ship.', `
${ink(`<rect x="0" y="150" width="1600" height="370" fill="${P}"/><g fill="${P}">${slats}</g>
<g fill="${K}"><rect x="90" y="0" width="104" height="900"/><rect x="424" y="0" width="76" height="900"/><rect x="704" y="0" width="64" height="900"/><rect x="1010" y="0" width="84" height="900"/><rect x="1336" y="0" width="118" height="900"/>
<polygon points="194,180 424,430 424,470 194,220"/><polygon points="768,430 1010,190 1010,230 768,470"/></g>
<g stroke="${P}" stroke-width="5" stroke-linecap="round">${water}</g>`)}
${pen(`<g transform="translate(596 640) rotate(-6)"><g fill="${P}">${HAT}</g><rect x="-48" y="-18" width="96" height="11" fill="${K}"/></g>
<g fill="none" stroke="${P}" stroke-width="4"><ellipse cx="596" cy="652" rx="130" ry="18"/><ellipse cx="596" cy="656" rx="180" ry="27"/></g>`)}
<g transform="rotate(7 1200 700)">${pen(`<path d="M900,520 L1500,520 L1500,900 C1440,884 1400,912 1340,896 C1280,880 1240,914 1180,898 C1120,882 1080,912 1020,896 C980,886 940,904 900,896 Z" fill="${P}" stroke="${K}" stroke-width="5"/>
${text(940, 574, 28, 'MANIFEST · PIER 9')}<line x1="940" y1="588" x2="1460" y2="588" stroke="${K}" stroke-width="3"/>
<defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
<g fill="none" stroke="${K}" stroke-width="6" marker-end="url(#tip)"><path d="M1090,660 Q1200,610 1306,658"/><path d="M1350,738 Q1330,806 1262,836"/><path d="M1140,838 Q1066,808 1050,738"/></g>
${node(1040, 680, 'VIC')}${node(1360, 680, 'LOU')}${node(1200, 838, 'SHIP')}`)}</g>`);
};

// 10. The Blue Note, closed for mourning. Eddie's last page on the stand, and Ruby's glove reaching for it.
PANELS['decoder/open'] = () => {
  const finger = (x2, y2, w) => `<line x1="-56" y1="${n(y2 * 0.45)}" x2="${x2}" y2="${y2}" stroke-width="${w}"/>`;
  const fingers = (w) => finger(-150, -30, w) + finger(-160, -8, w) + finger(-148, 14, w) + finger(-120, 34, w) + `<line x1="-30" y1="-18" x2="-80" y2="-64" stroke-width="${w + 2}"/>`;
  return page('A sheet of music on a piano’s stand: one long row of handwritten notes with no bar lines, ending in a blot. A white-gloved hand reaches for it from a red dress at the edge of the frame.', `
<clipPath id="lit"><polygon points="150,770 1010,770 1170,900 50,900"/></clipPath>
<g transform="rotate(-3 655 400)">${pen(`<rect x="300" y="150" width="710" height="500" fill="${P}"/>
<path d="M350,214 C380,190 400,232 430,206 C456,186 470,230 500,208 C520,196 540,216 566,204" fill="none" stroke="${K}" stroke-width="4"/>
<g fill="${K}">${staff(350, 960, 296, 16, 88)}${staff(350, 960, 444, 7, 91)}
<ellipse cx="700" cy="462" rx="8" ry="5.6" transform="rotate(-18 700 462)"/><ellipse cx="700" cy="474" rx="8" ry="5.6" transform="rotate(-18 700 474)"/><ellipse cx="700" cy="486" rx="8" ry="5.6" transform="rotate(-18 700 486)"/><ellipse cx="700" cy="450" rx="8" ry="5.6" transform="rotate(-18 700 450)"/>
<path d="M742,470 C760,446 800,452 806,474 C832,470 840,500 816,510 C808,530 770,528 764,508 C742,506 732,486 742,470 Z"/><circle cx="858" cy="478" r="6"/><circle cx="884" cy="500" r="3.5"/><circle cx="846" cy="520" r="4"/></g>
<line x1="350" y1="590" x2="560" y2="590" stroke="${K}" stroke-width="3"/>`)}</g>
${ink(`<rect x="230" y="668" width="860" height="14" fill="${P}"/>`)}
<g clip-path="url(#lit)">${ink(keys({ y: 780, h: 140, bh: 78 }))}</g>
${redEdge('right')}
${pen(`<polygon points="1100,404 1100,452 1500,520 1500,440" fill="${P}" stroke="${K}" stroke-width="5"/>
<g transform="translate(1104 428)" stroke-linecap="round"><g stroke="${K}">${fingers(29)}</g><ellipse cx="-34" cy="0" rx="48" ry="34" fill="${P}" stroke="${K}" stroke-width="5"/><g stroke="${P}">${fingers(19)}</g></g>`)}`);
};

// 11. The office, rain. The same notes cut three different ways; rye; the bandaged hand.
PANELS['decoder/part-2'] = () => {
  const rand = prng(71);
  const strip = (x, y, rot, cuts) => `<g transform="rotate(${rot} ${x + 290} ${y + 50})"><rect x="${x + 12}" y="${y + 12}" width="580" height="100" fill="${K}"/><rect x="${x}" y="${y}" width="580" height="100" fill="${P}" stroke="${K}" stroke-width="4"/><g fill="${K}">${staff(x + 16, x + 564, y + 30, 14, 88, { gapY: 10, stems: false })}</g>` +
    cuts.map((c) => `<line x1="${x + c + 6}" y1="${y + 8}" x2="${x + c - 6}" y2="${y + 92}" stroke="${K}" stroke-width="6"/>`).join('') + '</g>';
  return page('A desk under a lamp on a rainy night. Three strips of paper carry the same row of notes, each cut in different places. A bottle of rye, a glass, a pencil, and a bandaged hand.', `
<clipPath id="win"><rect x="1010" y="50" width="500" height="280"/></clipPath>
${ink(`<rect x="1010" y="50" width="500" height="280" fill="none" stroke="${P}" stroke-width="10"/><line x1="1260" y1="50" x2="1260" y2="330" stroke="${P}" stroke-width="8"/>`)}
<g clip-path="url(#win)" stroke="${P}" stroke-linecap="round">${rain(rand, 70, [1010, 20, 1600, 320], [30, 90], [1.4, 3])}</g>
${ink(`<ellipse cx="330" cy="130" rx="130" ry="30" fill="${P}" transform="rotate(16 330 130)"/><ellipse cx="700" cy="690" rx="800" ry="330" fill="${P}"/>`)}
${pen(strip(330, 440, -6, [150, 330, 470]) + strip(450, 590, 3, [96, 250, 410, 500]) + strip(300, 742, -2, [210, 372]))}
${pen(`<ellipse cx="186" cy="652" rx="74" ry="15" fill="${K}"/><path d="${BOTTLE}" transform="translate(150 650) scale(1.35)" fill="${K}"/><rect x="118" y="500" width="64" height="74" fill="${P}"/>${text(150, 546, 22, 'RYE', 'text-anchor="middle"')}
<line x1="236" y1="800" x2="420" y2="700" stroke="${K}" stroke-width="10" stroke-linecap="round"/>
<ellipse cx="1262" cy="800" rx="150" ry="24" fill="${K}"/>
<path d="M1500,660 C1420,640 1300,660 1210,700 C1150,726 1130,770 1170,790 C1230,812 1380,790 1500,772 Z" fill="${P}" stroke="${K}" stroke-width="5"/>
<g fill="none" stroke="${K}" stroke-width="4"><path d="M1230,694 C1250,730 1250,766 1236,796"/><path d="M1290,672 C1312,712 1312,760 1298,794"/><path d="M1356,658 C1378,700 1378,752 1364,788"/><path d="M1424,652 C1444,694 1444,742 1432,780"/></g>`)}`);
};

// 12. The Blue Note, the piano. One strip of light across the keys, and the blood hiding three of them.
PANELS['decoder/part-3'] = () => page('A close view of piano keys in the dark, lit by one diagonal strip of light. A pool of black blood covers three of the keys and runs down them.', `
<clipPath id="strip"><polygon points="380,-20 1100,-20 1400,920 620,920"/></clipPath>
<g clip-path="url(#strip)">${ink(`<g transform="rotate(-5 800 450)">${keys({ from: -1, to: 11, pitch: 180, gap: 10, y: 150, h: 900, bw: 100, bh: 460 })}</g>
<g fill="${K}"><path d="M700,640 C720,590 800,570 860,596 C920,560 1040,566 1090,610 C1160,610 1220,660 1196,712 C1226,760 1200,800 1190,930 L1140,930 C1136,850 1120,800 1080,800 C1050,802 1046,860 1040,930 L980,930 C978,860 968,816 930,812 C890,810 880,850 872,890 C866,914 838,914 832,890 C822,846 800,810 764,800 C704,786 676,700 700,640 Z"/>
<circle cx="640" cy="560" r="12"/><circle cx="676" cy="520" r="6"/><circle cx="1010" cy="520" r="9"/><circle cx="1070" cy="484" r="5"/><circle cx="930" cy="470" r="6"/><ellipse cx="1150" cy="540" rx="20" ry="7" transform="rotate(-24 1150 540)"/></g>`)}</g>`);

// 13. The roof of the Calder Hotel, rain. The red dress goes over the edge; her purse stays on the ledge.
PANELS['decoder/closed'] = () => {
  const rand = prng(81);
  let windows = '';
  const tower = (x, y, cols, rows) => { for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (rand() < 0.36) windows += `<rect x="${x + c * 26}" y="${y + r * 34}" width="13" height="19"/>`; };
  tower(420, 300, 6, 10); tower(640, 400, 5, 8); tower(1180, 340, 7, 9); tower(1420, 250, 6, 12); tower(840, 470, 4, 5);
  const letters = 'CALDER'.split('').map((ch, i) => `<text x="210" y="${152 + i * 92}" font-family="${POSTER}" font-size="96" text-anchor="middle" fill="${P}">${ch}</text>`).join('');
  return page('A hotel roof in heavy rain. A vertical sign reads CALDER. Beyond the ledge a woman in a red dress is falling backward into the city. An open purse sits on the ledge.', `
${pen(`<g fill="${P}">${windows}</g>`)}
${ink(`<rect x="140" y="50" width="140" height="590" fill="none" stroke="${P}" stroke-width="8"/>${letters}<text x="210" y="690" font-family="${POSTER}" font-size="40" text-anchor="middle" letter-spacing="4" fill="${P}">HOTEL</text>`)}
${ruby('translate(1030 400) rotate(132) scale(2.1) translate(0 -304)', P)}
${ink(`<polygon points="0,730 1600,640 1600,712 0,806" fill="${P}"/>`)}
${pen(`<g transform="translate(600 742) rotate(-4) scale(1.9)" fill="${K}"><path d="M-46,0 L-52,-40 L52,-40 L46,0 Z"/><path d="M-52,-40 C-50,-72 -20,-78 -8,-60 L-52,-40 Z"/><path d="M52,-40 C50,-66 26,-74 14,-58 L52,-40 Z"/></g>`)}
<g stroke="${P}" stroke-linecap="round">${rain(rand, 260, [0, -60, 1800, 900], [50, 150], [1.6, 4], 0.3)}</g>`);
};

for (const [key, draw] of Object.entries(PANELS)) {
  const file = join(ROOT, 'media', `${key}.svg`);
  mkdirSync(dirname(file), { recursive: true });
  const svg = draw();
  writeFileSync(file, svg);
  console.log(`media/${key}.svg`, `${(svg.length / 1024).toFixed(1)} KB`);
}
