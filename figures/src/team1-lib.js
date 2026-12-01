/* 그림 팀 1 공통 도우미 (Node, 외부 패키지 없음)
 * - 색은 직접 쓰지 않고 build-contract.md 의 클래스만 쓴다.
 * - c-* 클래스는 채움·선 색을 함께 준다고 보고, 선에는 fill-none, 채움에는 stroke-none, 글자에는 stroke-none 을 항상 붙인다.
 * - 글자 상자(어림)를 모아 겹침·잘림을 검사해 경고를 찍는다.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..');
const C_PHYS = 343;   // 물리 계산 음속
const C_RULE = 340;   // spc 경험식 f¼ 전용
const SIZES = { 't-s': 12, 't-m': 14, 't-l': 17 };

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function r1(v) { return Math.round(v * 10) / 10; }

// 글자 폭 어림 (em 단위)
function charEm(ch) {
  const c = ch.codePointAt(0);
  if (c >= 0x1100 && c <= 0x11ff) return 1;
  if (c >= 0x3000 && c <= 0x9fff) return 1;       // 한자·가나·기호
  if (c >= 0xac00 && c <= 0xd7af) return 1;       // 한글
  if (c >= 0xff00 && c <= 0xffef) return 1;
  if (ch === ' ') return 0.3;
  if ('.,:;!|\'`'.includes(ch)) return 0.3;
  if ('()[]{}/\\-'.includes(ch)) return 0.38;
  if ('ilIjtf'.includes(ch)) return 0.33;
  if ('mwMW'.includes(ch)) return 0.85;
  if (/[A-Z]/.test(ch)) return 0.66;
  if (/[0-9]/.test(ch)) return 0.57;
  if (/[a-z]/.test(ch)) return 0.53;
  if ('≈×÷·−–—→←↑↓±°²³¼½⅛₀₁₂ʹ'.includes(ch)) return 0.62;
  if ('▲▼●◆■★△▽○◇□'.includes(ch)) return 0.8;
  if ('πλτωμρ√∞'.includes(ch)) return 0.6;
  return 0.62;
}
function textWidth(s, size, bold) {
  let w = 0;
  for (const ch of String(s)) { const e = charEm(ch); w += e === 1 ? 1.02 : e * 1.1; }
  return w * size * (bold ? 1.06 : 1);
}

class Fig {
  constructor(id, title, H, opts) {
    this.id = id; this.title = title; this.W = 720; this.H = H;
    this.parts = []; this.defs = []; this.boxes = []; this.opts = opts || {};
  }
  add(s) { this.parts.push(s); return this; }
  // 글자. o: {cls:'c-ink', size:'t-s'|'t-m'|'t-l', anchor:'start'|'middle'|'end', bold, check:true, rot}
  text(x, y, s, o) {
    o = o || {};
    const size = o.size || 't-m';
    const cls = [o.cls || 'c-ink', 'stroke-none', size, o.bold ? 't-b' : '', o.extra || ''].filter(Boolean).join(' ');
    const anchor = o.anchor || 'start';
    const px = SIZES[size] || 14;
    const w = textWidth(s, px, o.bold);
    let x0 = x;
    if (anchor === 'middle') x0 = x - w / 2; else if (anchor === 'end') x0 = x - w;
    if (o.check !== false && !o.rot) this.boxes.push({ s: String(s), x0, x1: x0 + w, y0: y - px * 0.82, y1: y + px * 0.22 });
    const a = anchor !== 'start' ? ` text-anchor="${anchor}"` : '';
    const tr = o.rot ? ` transform="rotate(${o.rot} ${r1(x)} ${r1(y)})"` : '';
    this.parts.push(`<text x="${r1(x)}" y="${r1(y)}" class="${cls}"${a}${tr}>${esc(s)}</text>`);
    return w;
  }
  tag(x, y, s, anchor) { return this.text(x, y, s, { cls: 'tag c-mute', size: 't-s', anchor: anchor || 'start' }); }
  line(x1, y1, x2, y2, cls, sw, dash) {
    this.parts.push(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${cls || 'c-ink'} fill-none" stroke-width="${sw || 1}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`);
  }
  path(d, cls, sw, dash, extra) {
    this.parts.push(`<path d="${d}" class="${cls || 'c-ink'} fill-none" stroke-width="${sw || 1.5}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"${extra || ''}/>`);
  }
  fillPath(d, cls, opacity, extra) {
    this.parts.push(`<path d="${d}" class="${cls} stroke-none"${opacity != null ? ` fill-opacity="${opacity}"` : ''}${extra || ''}/>`);
  }
  rect(x, y, w, h, cls, o) {
    o = o || {};
    const fill = o.fill === false ? 'fill-none' : '';
    const stroke = o.stroke === false ? 'stroke-none' : '';
    const fo = o.fo != null ? ` fill-opacity="${o.fo}"` : '';
    const so = o.so != null ? ` stroke-opacity="${o.so}"` : '';
    const sw = o.sw != null ? ` stroke-width="${o.sw}"` : '';
    const da = o.dash ? ` stroke-dasharray="${o.dash}"` : '';
    const rx = o.rx ? ` rx="${o.rx}"` : '';
    this.parts.push(`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx} class="${[cls, fill, stroke].filter(Boolean).join(' ')}"${fo}${so}${sw}${da}/>`);
  }
  circle(cx, cy, r, cls, o) {
    o = o || {};
    const fill = o.fill === false ? 'fill-none' : '';
    const stroke = o.stroke === false ? 'stroke-none' : '';
    const fo = o.fo != null ? ` fill-opacity="${o.fo}"` : '';
    const sw = o.sw != null ? ` stroke-width="${o.sw}"` : '';
    this.parts.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" class="${[cls, fill, stroke].filter(Boolean).join(' ')}"${fo}${sw}/>`);
  }
  poly(pts, cls, o) {
    o = o || {};
    const fill = o.fill === false ? 'fill-none' : '';
    const stroke = o.stroke === false ? 'stroke-none' : '';
    const fo = o.fo != null ? ` fill-opacity="${o.fo}"` : '';
    const sw = o.sw != null ? ` stroke-width="${o.sw}"` : '';
    const da = o.dash ? ` stroke-dasharray="${o.dash}"` : '';
    this.parts.push(`<polygon points="${pts.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ')}" class="${[cls, fill, stroke].filter(Boolean).join(' ')}"${fo}${sw}${da} stroke-linejoin="round"/>`);
  }
  // 화살표 (선 + 삼각 머리). both: 양쪽 머리
  arrow(x1, y1, x2, y2, cls, sw, o) {
    o = o || {};
    const hl = o.head || 8, hw = (o.head || 8) * 0.45;
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const head = (px, py, dx, dy) => [[px, py], [px - dx * hl - dy * hw, py - dy * hl + dx * hw], [px - dx * hl + dy * hw, py - dy * hl - dx * hw]];
    const sx = o.both ? x1 + ux * hl * 0.8 : x1, sy = o.both ? y1 + uy * hl * 0.8 : y1;
    this.line(sx, sy, x2 - ux * hl * 0.8, y2 - uy * hl * 0.8, cls, sw || 1.2, o.dash);
    this.poly(head(x2, y2, ux, uy), cls, { stroke: false });
    if (o.both) this.poly(head(x1, y1, -ux, -uy), cls, { stroke: false });
  }
  // 기호 표식
  marker(kind, x, y, s, cls, o) {
    o = o || {};
    const fillOpt = o.hollow ? { fill: false, sw: o.sw || 2 } : { stroke: false, fo: o.fo };
    if (kind === 'tri') this.poly([[x, y - s], [x + s * 0.9, y + s * 0.6], [x - s * 0.9, y + s * 0.6]], cls, fillOpt);
    else if (kind === 'tridown') this.poly([[x, y + s], [x + s * 0.9, y - s * 0.6], [x - s * 0.9, y - s * 0.6]], cls, fillOpt);
    else if (kind === 'dia') this.poly([[x, y - s], [x + s, y], [x, y + s], [x - s, y]], cls, fillOpt);
    else if (kind === 'sq') this.poly([[x - s * 0.8, y - s * 0.8], [x + s * 0.8, y - s * 0.8], [x + s * 0.8, y + s * 0.8], [x - s * 0.8, y + s * 0.8]], cls, fillOpt);
    else if (kind === 'star') {
      const p = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; p.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
      this.poly(p, cls, fillOpt);
    } else this.circle(x, y, s * 0.85, cls, fillOpt);
  }
  // 겹침 검사에서 빼고 싶은 그림 요소의 자리를 등록(글자가 이 위로 오면 경고)
  keepOut(x0, y0, x1, y1, name) { (this.keep = this.keep || []).push({ x0, y0, x1, y1, s: '[' + (name || '영역') + ']' }); }
  svg() {
    const id = this.id;
    const defs = this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.W} ${this.H}" class="fig" role="img" aria-labelledby="t-${id}">` +
      `<title id="t-${id}">${esc(this.title)}</title>${defs}\n${this.parts.join('\n')}\n</svg>\n`;
  }
  check() {
    const warn = [];
    // 사이트의 "⤢ 크게" 단추(그림 오른쪽 아래)에 가리지 않게 비워 둘 자리
    if (!this.opts.noZoomBadge) this.keepOut(this.W - 140, this.H - 44, this.W, this.H, '크게 단추 자리');
    const b = this.boxes;
    for (const t of b) {
      if (t.x0 < 0 || t.x1 > this.W || t.y0 < 0 || t.y1 > this.H) warn.push(`잘림: "${t.s}" [${t.x0.toFixed(0)},${t.y0.toFixed(0)}–${t.x1.toFixed(0)},${t.y1.toFixed(0)}]`);
    }
    for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
      const p = b[i], q = b[j];
      if (p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1) warn.push(`겹침: "${p.s}" ↔ "${q.s}"`);
    }
    for (const k of (this.keep || [])) for (const t of b) {
      if (t.x0 < k.x1 && k.x0 < t.x1 && t.y0 < k.y1 && k.y0 < t.y1) warn.push(`겹침: "${t.s}" ↔ ${k.s}`);
    }
    return warn;
  }
  save() {
    const file = path.join(OUT_DIR, `fig-${this.id}.svg`);
    fs.writeFileSync(file, this.svg(), 'utf8');
    const w = this.check();
    console.log(`fig-${this.id}.svg 저장 (${this.W}×${this.H})` + (w.length ? '\n  ' + w.join('\n  ') : ' — 겹침·잘림 없음'));
    return w;
  }
}

// 점 배열 → path d
function pd(pts) {
  let d = '', pen = false;
  for (const p of pts) {
    if (!p || !isFinite(p[0]) || !isFinite(p[1])) { pen = false; continue; }
    d += (pen ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]);
    pen = true;
  }
  return d;
}
function logspace(a, b, n) { const out = []; for (let i = 0; i < n; i++) out.push(a * Math.pow(b / a, i / (n - 1))); return out; }
function fmtHz(f) { return f >= 1000 ? (f / 1000) + 'k' : String(f); }

// 로그 주파수 축 그래프 틀
function freqPlot(fig, o) {
  const { x0, x1, y0, y1, fmin, fmax, vmin, vmax } = o;
  const lx = Math.log10(fmin), hx = Math.log10(fmax);
  const X = f => x0 + (Math.log10(f) - lx) / (hx - lx) * (x1 - x0);
  const Y = v => y1 - (v - vmin) / (vmax - vmin) * (y1 - y0);
  // 보조 격자 (1~9 배수)
  if (o.minor !== false) {
    for (let dec = Math.pow(10, Math.floor(lx)); dec < fmax; dec *= 10) {
      for (let k = 1; k < 10; k++) {
        const f = dec * k; if (f <= fmin || f >= fmax) continue;
        fig.line(X(f), y0, X(f), y1, 'c-grid', 0.5);
      }
    }
  }
  for (const v of (o.yticks || [])) {
    fig.line(x0, Y(v), x1, Y(v), 'c-grid', v === 0 && o.zeroStrong ? 1.2 : 0.8);
    fig.text(x0 - 6, Y(v) + 4, (o.yfmt ? o.yfmt(v) : (v > 0 ? '+' + v : String(v).replace('-', '−'))), { cls: 'c-mute', size: 't-s', anchor: 'end' });
  }
  for (const f of (o.xticks || [])) {
    fig.line(X(f), y0, X(f), y1, 'c-grid', 1);
    fig.line(X(f), y1, X(f), y1 + 4, 'c-mute', 1);
    fig.text(X(f), y1 + 17, o.xfmt ? o.xfmt(f) : fmtHz(f), { cls: 'c-mute', size: 't-s', anchor: 'middle' });
  }
  fig.rect(x0, y0, x1 - x0, y1 - y0, 'c-ink', { fill: false, sw: 1 });
  if (o.xlabel) fig.text((x0 + x1) / 2, y1 + 35, o.xlabel, { cls: 'c-mute', size: 't-s', anchor: 'middle' });
  if (o.ylabel) fig.text(o.ylabelX || 14, (y0 + y1) / 2, o.ylabel, { cls: 'c-mute', size: 't-s', anchor: 'middle', rot: -90 });
  return { X, Y };
}

// 클리핑 경로 (그래프 영역 밖 곡선 자르기)
function clipRect(fig, name, x, y, w, h) {
  const id = `clip-${fig.id}-${name}`;
  fig.defs.push(`<clipPath id="${id}"><rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/></clipPath>`);
  return ` clip-path="url(#${id})"`;
}

// 스로트가 막힌 이상 지수 혼의 첫 공진 (Webster, 스로트 p'=0, 개구 p=0)
// tan(k'L) = -2k'/m, k'^2 = k^2 - m^2/4. 반환: {f1, kpL, ratio(= f1 / (c/4L))}
function expHornF1(L, m, c) {
  c = c || C_PHYS;
  const g = x => Math.tan(x) + 2 * x / (m * L);  // x = k'L in (π/2, π)
  let a = Math.PI / 2 + 1e-9, b = Math.PI - 1e-9;
  for (let i = 0; i < 200; i++) { const mid = (a + b) / 2; if (g(a) * g(mid) <= 0) b = mid; else a = mid; }
  const x = (a + b) / 2, kp = x / L, k = Math.sqrt(kp * kp + m * m / 4);
  const f1 = k * c / (2 * Math.PI);
  return { f1, kpL: x, ratio: f1 / (c / (4 * L)) };
}
function fMouth(Scm2, c) { c = c || C_PHYS; return c / (2 * Math.sqrt(Math.PI * Scm2 * 1e-4)); }
function fcFlareK10(K10, c) { c = c || C_PHYS; return c * 10 * Math.log(K10) / (4 * Math.PI); }

function engine() {
  const candidates = [path.join(__dirname, '..', '..', 'assets', 'engine.js'), path.join(__dirname, '..', '..', '..', 'designer', 'engine.js')];
  for (const p of candidates) if (fs.existsSync(p)) return require(p);
  throw new Error('engine.js 를 찾지 못함');
}

module.exports = { Fig, pd, logspace, fmtHz, freqPlot, clipRect, expHornF1, fMouth, fcFlareK10, engine, textWidth, esc, r1, C_PHYS, C_RULE };
