/*
 * 그림 팀 4 공용 도우미 (제작·튜닝 실무 그림).
 * 색은 직접 쓰지 않고 build-contract.md 의 클래스만 쓴다.
 * 가정: c-* 클래스는 채움·선 색을 함께 정하고, fill-none / stroke-none 이 그 뒤에서 덮어쓴다.
 * 그래서 선은 "c-ink fill-none", 채움은 "c-board stroke-none" 처럼 색 클래스 하나 + none 하나로 쓴다.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..');

function engine() {
  const cands = [path.join(__dirname, '..', '..', 'assets', 'engine.js'), path.join(__dirname, '..', '..', '..', 'designer', 'engine.js')];
  for (const c of cands) if (fs.existsSync(c)) return require(c);
  throw new Error('engine.js 를 찾지 못함');
}

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
const f1 = (v) => String(Math.round(v * 10) / 10);

const PX = { s: 12, m: 14, l: 17 };
function tw(s, px) {
  let w = 0;
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    if ((c >= 0x1100 && c <= 0x11ff) || (c >= 0x2460 && c <= 0x24ff) || (c >= 0x3000 && c <= 0xd7af) || (c >= 0xff00 && c <= 0xffef)) w += px;
    else if (ch === ' ') w += px * 0.3;
    else if (/[A-Z0-9~φ²³µ×÷→←↑↓≈±°]/.test(ch)) w += px * 0.62;
    else w += px * 0.52;
  }
  return w;
}
function wrap(s, maxW, px) {
  const words = String(s).split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (cur && tw(t, px) > maxW) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

function attrs(extra) { return extra ? ' ' + extra : ''; }
/* 글자: o = { size:'s'|'m'|'l', b:bool, cls:'c-ink', a:'start'|'middle'|'end', lh } */
function T(x, y, s, o = {}) {
  const size = o.size || 'm';
  const cls = [o.cls || 'c-ink', 't-' + size, o.b ? 't-b' : ''].filter(Boolean).join(' ');
  const anchor = o.a && o.a !== 'start' ? ` text-anchor="${o.a}"` : '';
  const lines = Array.isArray(s) ? s : [s];
  const lh = o.lh || Math.round(PX[size] * 1.35);
  if (lines.length === 1) return `<text x="${f1(x)}" y="${f1(y)}" class="${cls}"${anchor}${attrs(o.extra)}>${esc(lines[0])}</text>`;
  return `<text x="${f1(x)}" y="${f1(y)}" class="${cls}"${anchor}${attrs(o.extra)}>` +
    lines.map((l, i) => `<tspan x="${f1(x)}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('') + '</text>';
}
function TAG(x, y, s, a) { return `<text x="${f1(x)}" y="${f1(y)}" class="tag"${a ? ` text-anchor="${a}"` : ''}>${esc(s)}</text>`; }

function R(x, y, w, h, cls, extra) { return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" class="${cls}"${attrs(extra)}/>`; }
function L(x1, y1, x2, y2, cls, extra) { return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="${cls}"${attrs(extra)}/>`; }
function P(d, cls, extra) { return `<path d="${d}" class="${cls}"${attrs(extra)}/>`; }
function C(cx, cy, r, cls, extra) { return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" class="${cls}"${attrs(extra)}/>`; }
function PG(pts, cls, extra) { return `<polygon points="${pts.map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ')}" class="${cls}"${attrs(extra)}/>`; }
function PLN(pts, cls, extra) { return `<polyline points="${pts.map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ')}" class="${cls}"${attrs(extra)}/>`; }
function G(inner, extra) { return `<g${attrs(extra)}>${Array.isArray(inner) ? inner.join('') : inner}</g>`; }

const SW = (w) => `stroke-width="${w}"`;
const DASH = (d) => `stroke-dasharray="${d}"`;
const LN = 'stroke-linecap="round" stroke-linejoin="round"';

/* 화살표: 선 + 삼각 머리(채움). color = 'c-rear' 등 */
function arrow(x1, y1, x2, y2, color = 'c-ink', sw = 1.8, head = 9, extra = '') {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const bx = x2 - ux * head, by = y2 - uy * head;
  const hw = head * 0.48;
  return L(x1, y1, bx + ux * 1, by + uy * 1, color + ' fill-none', SW(sw) + ' ' + extra) +
    PG([[x2, y2], [bx - uy * hw, by + ux * hw], [bx + uy * hw, by - ux * hw]], color + ' stroke-none');
}
function arrowHead(x2, y2, ux, uy, color = 'c-ink', head = 9) {
  const bx = x2 - ux * head, by = y2 - uy * head, hw = head * 0.48;
  return PG([[x2, y2], [bx - uy * hw, by + ux * hw], [bx + uy * hw, by - ux * hw]], color + ' stroke-none');
}
/* 원 숫자 배지 (글자로 구분) */
function badge(x, y, n, color = 'c-ink', r = 11) {
  return C(x, y, r, color + ' fill-none', SW(1.6)) + T(x, y + 4.5, String(n), { size: 's', b: true, a: 'middle', cls: color });
}
/* 치수선 (가로/세로) */
function dimH(x1, x2, y, label, o = {}) {
  const t = 4;
  return [L(x1, y, x2, y, 'c-dim fill-none', SW(1)), L(x1, y - t, x1, y + t, 'c-dim fill-none', SW(1)), L(x2, y - t, x2, y + t, 'c-dim fill-none', SW(1)),
    label ? T((x1 + x2) / 2, y + (o.below ? 14 : -4), label, { size: 's', a: 'middle', cls: 'c-dim' }) : ''].join('');
}
function dimV(x, y1, y2, label, o = {}) {
  const t = 4;
  return [L(x, y1, x, y2, 'c-dim fill-none', SW(1)), L(x - t, y1, x + t, y1, 'c-dim fill-none', SW(1)), L(x - t, y2, x + t, y2, 'c-dim fill-none', SW(1)),
    label ? T(x + (o.left ? -6 : 6), (y1 + y2) / 2 + 4, label, { size: 's', a: o.left ? 'end' : 'start', cls: 'c-dim' }) : ''].join('');
}
/* 체크 표시 / X 표시 (글자 대신 선) */
function checkMark(x, y, s = 10, color = 'c-ok') { return PLN([[x - s * 0.5, y], [x - s * 0.1, y + s * 0.4], [x + s * 0.6, y - s * 0.45]], color + ' fill-none', SW(2.4) + ' ' + LN); }
function xMark(x, y, s = 9, color = 'c-bad', sw = 2.4) { return L(x - s / 2, y - s / 2, x + s / 2, y + s / 2, color + ' fill-none', SW(sw) + ' ' + LN) + L(x + s / 2, y - s / 2, x - s / 2, y + s / 2, color + ' fill-none', SW(sw) + ' ' + LN); }

function svg(num, title, h, body, desc) {
  const lab = `t-${num}` + (desc ? ` d-${num}` : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${h}" class="fig" role="img" aria-labelledby="${lab}">\n` +
    `<title id="t-${num}">${esc(title)}</title>\n` + (desc ? `<desc id="d-${num}">${esc(desc)}</desc>\n` : '') +
    (Array.isArray(body) ? body.join('\n') : body) + '\n</svg>\n';
}
function write(num, content) {
  const file = path.join(OUT, `fig-${num}.svg`);
  if (/#[0-9a-fA-F]{3,6}\b|rgb\(|hsl\(|font-family/.test(content.replace(/url\(#[^)]+\)/g, ''))) throw new Error(num + ': 색·글꼴 직접 지정 발견');
  fs.writeFileSync(file, content, 'utf8');
  console.log('wrote', path.relative(process.cwd(), file));
}

/* ---------------- 아이콘 (64×64 상자, 선 그림) ---------------- */
const INK = 'c-ink fill-none';
const s2 = SW(2) + ' ' + LN;
const icon = {
  clamp: () => [
    P('M14 6 V60', INK, SW(3.2) + ' ' + LN),
    P('M14 9 H46 V15', INK, s2), R(40, 15, 12, 4, INK, s2),
    P('M14 44 H50', INK, s2), P('M46 30 V58', INK, s2), R(40, 26, 12, 4, INK, s2),
    R(39, 52, 14, 9, INK, s2 + ' rx="3"'),
    R(30, 19, 28, 7, 'c-mute fill-none', SW(1.4) + ' ' + DASH('3 2')),
  ],
  square: () => [
    P('M10 6 V56 H58 V47 H19 V6 Z', INK, s2),
    ...[0, 1, 2, 3, 4].map((i) => L(19, 12 + i * 8, i % 2 ? 24 : 27, 12 + i * 8, INK, SW(1.4))),
    ...[0, 1, 2, 3].map((i) => L(26 + i * 8, 47, 26 + i * 8, i % 2 ? 43 : 40, INK, SW(1.4))),
  ],
  ruler: () => [
    R(3, 25, 58, 14, INK, s2),
    ...Array.from({ length: 10 }, (_, i) => L(8 + i * 5.4, 25, 8 + i * 5.4, i % 5 === 0 ? 34 : 30, INK, SW(1.3))),
  ],
  drill: () => [
    P('M6 16 H38 L44 21 V29 L38 34 H6 Z', INK, s2),
    P('M16 34 L12 56 H26 L28 34', INK, s2),
    R(44, 21, 7, 8, INK, s2), L(51, 25, 62, 25, INK, SW(2.2)),
    P('M30 34 V40', INK, s2),
    L(36, 52, 58, 52, INK, SW(1.6)), L(36, 58, 52, 58, INK, SW(1.2)), // 작은 비트들
  ],
  trimmer: () => [
    R(14, 4, 20, 34, INK, s2 + ' rx="5"'), L(14, 12, 34, 12, INK, SW(1.4)),
    R(6, 38, 50, 6, INK, s2), L(24, 44, 24, 54, INK, SW(2.6)),
    P('M56 41 H62', INK, s2), C(60, 52, 2.5, INK, s2), L(60, 44, 60, 50, INK, SW(1.4)),
    P('M24 58 A 36 36 0 0 0 42 62', 'c-mute fill-none', SW(1.4) + ' ' + DASH('3 2')),
  ],
  glue: () => [
    P('M18 24 H46 V60 H18 Z', INK, s2), P('M22 24 L27 15 H37 L42 24', INK, s2), P('M29 15 L32 4 L35 15', INK, s2),
    L(23, 36, 41, 36, INK, SW(1.3)), L(23, 42, 41, 42, INK, SW(1.3)), L(23, 48, 35, 48, INK, SW(1.3)),
  ],
  sand: () => [
    R(8, 14, 48, 36, INK, s2 + ' rx="2"'),
    ...Array.from({ length: 18 }, (_, i) => C(14 + (i % 6) * 7.2 + ((i / 6 | 0) % 2) * 3, 22 + (i / 6 | 0) * 9, 1.3, 'c-ink stroke-none')),
  ],
  gasket: () => [P('M32 6 A26 26 0 1 0 32.01 6 Z M32 15 A17 17 0 1 1 31.99 15 Z', 'c-ink stroke-none', 'fill-rule="evenodd"')],
  chamfer: () => [R(28, 4, 8, 24, INK, s2), P('M14 28 H50 L32 46 Z', INK, s2), R(29, 46, 6, 6, INK, s2), T(52, 46, '45°', { size: 's' })],
  roundbit: () => [R(28, 4, 8, 20, INK, s2), P('M14 24 H50 V28 A15 15 0 0 0 36 43 H28 A15 15 0 0 0 14 28 Z', INK, s2), R(28, 43, 8, 7, INK, s2)],
  insert: () => [
    R(16, 8, 32, 7, INK, s2), R(21, 15, 22, 40, INK, s2),
    PLN([[21, 19], [16, 23], [21, 27], [16, 31], [21, 35], [16, 39], [21, 43], [16, 47], [21, 51]], INK, SW(1.6)),
    PLN([[43, 19], [48, 23], [43, 27], [48, 31], [43, 35], [48, 39], [43, 43], [48, 47], [43, 51]], INK, SW(1.6)),
    L(28, 8, 28, 55, 'c-mute fill-none', SW(1.2) + ' ' + DASH('3 2')), L(36, 8, 36, 55, 'c-mute fill-none', SW(1.2) + ' ' + DASH('3 2')),
  ],
  circleCutter: () => [
    L(32, 4, 32, 22, INK, SW(3)), R(8, 22, 48, 6, INK, s2), P('M12 28 V44 L17 39 V28', INK, s2), L(32, 28, 32, 46, INK, SW(2)),
  ],
  jigsaw: () => [
    P('M6 22 H44 Q52 22 52 30 V36 H6 Z', INK, s2), P('M14 22 Q16 8 30 8 Q42 8 44 22', INK, s2),
    L(4, 40, 56, 40, INK, SW(2.4)), PLN([[24, 40], [24, 58], [22, 56], [24, 54], [22, 52], [24, 50], [22, 48], [24, 46]], INK, SW(1.6)),
  ],
  grayX: () => [L(6, 6, 58, 58, 'c-mute fill-none', SW(4) + ' ' + LN), L(58, 6, 6, 58, 'c-mute fill-none', SW(4) + ' ' + LN)],
  glove: () => [
    P('M20 60 V24 Q20 18 25 18 Q29 18 29 23 V12 Q29 6 34 6 Q39 6 39 12 V22 V14 Q39 9 44 9 Q49 9 49 14 V24 V20 Q49 16 53 16 Q57 16 57 21 V40 Q57 52 48 60 Z', INK, s2),
    P('M20 36 L11 28 Q6 25 8 31 L20 48', INK, s2),
  ],
  noSign: (x = 32, y = 32, r = 28) => [C(x, y, r, 'c-bad fill-none', SW(3.4)), L(x - r * 0.7, y + r * 0.7, x + r * 0.7, y - r * 0.7, 'c-bad fill-none', SW(3.4))],
  steps: () => [
    P('M4 20 H22 V48 H42 V20 H60 V56 H4 Z', 'c-board stroke-none'),
    L(22, 29, 42, 29, 'c-mute fill-none', SW(1.2) + ' ' + DASH('2 2')), L(22, 38, 42, 38, 'c-mute fill-none', SW(1.2) + ' ' + DASH('2 2')),
    T(32, 27.5, '1', { size: 's', a: 'middle' }), T(32, 36.5, '2', { size: 's', a: 'middle' }), T(32, 46, '3', { size: 's', a: 'middle' }),
    L(32, 2, 32, 12, INK, SW(1.8)), PG([[32, 17], [28, 10], [36, 10]], 'c-ink stroke-none'),
  ],
  clock: (x = 32, y = 32, r = 22) => [
    C(x, y, r, INK, s2), L(x, y, x, y - r * 0.62, INK, SW(2.2) + ' ' + LN), L(x, y, x + r * 0.45, y + r * 0.2, INK, SW(2.2) + ' ' + LN),
    ...[0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2; return L(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, x + Math.cos(a) * r, y + Math.sin(a) * r, INK, SW(1.6)); }),
  ],
  bolt: () => [P('M38 4 L14 36 H30 L24 60 L50 25 H34 Z', INK, s2)],
  amp: () => [
    R(6, 22, 52, 26, INK, s2 + ' rx="3"'), C(20, 35, 6, INK, s2), L(20, 35, 23, 31, INK, SW(1.6)),
    C(40, 35, 4, INK, s2), C(50, 30, 1.8, 'c-ink stroke-none'), L(10, 48, 10, 52, INK, s2), L(54, 48, 54, 52, INK, s2),
  ],
  unit: () => [C(32, 32, 26, INK, s2), C(32, 32, 18, INK, SW(1.6)), C(32, 32, 6, INK, SW(1.6)), ...[45, 135, 225, 315].map((a) => C(32 + Math.cos(a * Math.PI / 180) * 22, 32 + Math.sin(a * Math.PI / 180) * 22, 1.6, 'c-ink stroke-none'))],
  bigbox: () => [
    P('M10 16 H38 V62 H10 Z', INK, s2), P('M10 16 L22 6 H50 L38 16', INK, s2), P('M38 62 L50 52 V6', INK, s2),
    C(24, 28, 7, INK, SW(1.6)), R(14, 50, 20, 6, 'c-mute fill-none', SW(1.4)),
  ],
  saw: () => [
    P('M4 46 L40 18 L46 24 L10 52 Z', INK, s2),
    PLN([[10, 52], [12, 48], [15, 49], [17, 45], [20, 46], [22, 42], [25, 43], [27, 39], [30, 40], [32, 36], [35, 37], [37, 33], [40, 34], [42, 30], [46, 24]], INK, SW(1.3)),
    P('M40 18 L46 10 Q52 6 56 12 L52 20 L46 24', INK, s2),
  ],
  jagged: () => [
    P('M6 6 V58 H60', INK, s2),
    PLN([[8, 40], [14, 26], [18, 36], [22, 18], [27, 42], [31, 24], [36, 30], [40, 22], [45, 34], [50, 26], [56, 30]], INK, SW(2) + ' ' + LN),
    L(8, 30, 58, 30, 'c-mute fill-none', SW(1.2) + ' ' + DASH('3 3')),
  ],
};
function useIcon(name, x, y, k = 1, arg) {
  const parts = icon[name](...(arg || []));
  return `<g transform="translate(${f1(x)},${f1(y)})${k !== 1 ? ` scale(${k})` : ''}">${parts.join('')}</g>`;
}

/* ---------------- 측면 단면 (engine 결과 → SVG) ---------------- */
/* map: 내부 좌표(mm) → 화면. 외형 왼쪽 위(-t,-t)가 (ox,oy) */
function mapper(r, ox, oy, s) {
  const t = r.input.t;
  return { X: (x) => ox + (x + t) * s, Y: (y) => oy + (y + t) * s, s, t };
}
function channelRects(r) {
  // 칸 영역(직선부 + 꺾임 틈) — 판 아래에 깔 채움용
  const t = r.input.t, Di = r.Di, out = [];
  const cw = r.panels.find((p) => p.id === 'cwall');
  r.channels.forEach((c) => {
    let x0 = 0;
    if (cw && c.yT < cw.y1) x0 = c.i === 1 ? cw.x0 : cw.x1;
    out.push({ i: c.i, x0, x1: Di, y0: c.yT, y1: c.yB });
  });
  r.partitions.forEach((p) => {
    const gx0 = p.gapSide === 'back' ? p.x1 : 0, gx1 = p.gapSide === 'back' ? Di : p.x0;
    out.push({ i: p.i + 1, x0: gx0, x1: gx1, y0: p.y0, y1: p.y1 });
  });
  return out;
}
function sectionSVG(r, m, o = {}) {
  const { X, Y, s } = m; const out = [];
  const t = r.input.t;
  const cw = r.panels.find((p) => p.id === 'cwall');
  // 칸 채움 (옅은 주황 → 진한 주황: 투명도만 바꿈)
  if (o.channels !== false) {
    channelRects(r).forEach((c) => {
      const op = (0.14 + 0.06 * (c.i - 1)).toFixed(2);
      out.push(R(X(c.x0), Y(c.y0), (c.x1 - c.x0) * s, (c.y1 - c.y0) * s, 'c-rear stroke-none', `fill-opacity="${op}"`));
    });
  }
  // 공기실
  if (cw && o.chamber !== false) out.push(R(X(0), Y(0), cw.x0 * s, cw.y1 * s, 'c-chamber stroke-none'));
  // 개구 (DDBH 덕트 아래 포함) 는 비워 둠
  // 판
  r.panels.forEach((p) => out.push(R(X(p.x0), Y(p.y0), (p.x1 - p.x0) * s, (p.y1 - p.y0) * s, 'c-board stroke-none')));
  // 외곽선
  if (o.outline !== false) {
    const ol = r.outline;
    out.push(R(X(ol.x0), Y(ol.y0), (ol.x1 - ol.x0) * s, (ol.y1 - ol.y0) * s, 'c-ink fill-none', SW(1) + ' stroke-opacity="0.35"'));
  }
  if (o.unit !== false) out.push(unitSide(r, m));
  return out.join('');
}
/* 유닛 옆모습 (배플 앞면에 얹음): 플랜지 6mm(데이터시트 39-33), 바스켓 φ78, 자석 */
function unitSide(r, m) {
  const { X, Y, s } = m; const inp = r.input; const t = inp.t;
  const yc = r.holeCenter.fromBaffleTop; // 내부 y (배플 윗변 = 내부 y 0)
  const fr = inp.frameD / 2, xf = -t; // 배플 앞면
  const flange = 6, depth = inp.unitDepth; // 앞면 기준 뒤로 depth
  const xb = xf + depth; // 자석 끝
  const out = [];
  out.push(R(X(xf - flange), Y(yc - fr), flange * s, inp.frameD * s, 'c-ink stroke-none', 'fill-opacity="0.75"'));
  // 콘(앞쪽 열림) + 바스켓
  out.push(PLN([[X(xf), Y(yc - 39)], [X(xf + depth * 0.62), Y(yc - 13)], [X(xf + depth * 0.62), Y(yc + 13)], [X(xf), Y(yc + 39)]], 'c-ink fill-none', SW(1.6) + ' ' + LN));
  out.push(R(X(xf + depth * 0.62), Y(yc - 16), (depth * 0.38) * s, 32 * s, 'c-ink stroke-none', 'fill-opacity="0.75"'));
  return out.join('');
}

module.exports = { engine, esc, f1, tw, wrap, T, TAG, R, L, P, C, PG, PLN, G, SW, DASH, LN, arrow, arrowHead, badge, dimH, dimV, checkMark, xMark, svg, write, icon, useIcon, mapper, sectionSVG, channelRects, unitSide, PX };
