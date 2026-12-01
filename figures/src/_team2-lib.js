/**
 * 그림 팀 2 공용 도우미 (구조 단면·제작 도면).
 * - 색은 클래스로만(build-contract.md §2). 선에는 fill-none, 채움에는 stroke-none 을 함께 붙여
 *   색 클래스가 fill·stroke 를 모두 정하더라도 모양이 바뀌지 않게 한다.
 * - 글자 상자(어림)를 모아 저장할 때 겹침·잘림을 경고한다.
 * 사용: const { Fig, loadEngine, drawSection } = require('./_team2-lib');
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SIZE = { 't-s': 12, 't-m': 14, 't-l': 17 };

function loadEngine() {
  const cands = [
    path.join(__dirname, '..', '..', '..', 'designer', 'engine.js'),
    path.join(__dirname, '..', '..', 'assets', 'engine.js')
  ];
  for (const c of cands) if (fs.existsSync(c)) return require(c);
  throw new Error('engine.js 를 찾을 수 없음');
}

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function n(v) { return Math.round(v * 100) / 100; }

/** 글자 폭 어림(px). 한글·CJK 1em, 숫자·대문자 0.62em, 그 밖 0.55em. 조금 넉넉하게. */
function textWidth(str, px) {
  let w = 0;
  for (const ch of String(str)) {
    const c = ch.codePointAt(0);
    if (c >= 0x1100 && !(c >= 0x2000 && c <= 0x22ff)) w += 1.0;
    else if (ch === ' ') w += 0.3;
    else if ('.,:;|!il1\'()[]'.includes(ch)) w += 0.36;
    else if (/[A-Z0-9mwMW×~−=+→←↑↓·φ²¼°]/.test(ch)) w += 0.62;
    else w += 0.55;
  }
  return w * px;
}

function attrs(o) {
  let s = '';
  if (o.w != null) s += ` stroke-width="${o.w}"`;
  if (o.dash) s += ` stroke-dasharray="${o.dash}"`;
  if (o.op != null) s += ` fill-opacity="${o.op}"`;
  if (o.sop != null) s += ` stroke-opacity="${o.sop}"`;
  if (o.cap) s += ` stroke-linecap="${o.cap}"`;
  if (o.join) s += ` stroke-linejoin="${o.join}"`;
  if (o.extra) s += ' ' + o.extra;
  return s;
}

/** 선분을 사각형으로 자름 (Liang–Barsky). 밖이면 null */
function clipSeg(x1, y1, x2, y2, c) {
  let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
  const P = [-dx, dx, -dy, dy], Q = [x1 - c.x0, c.x1 - x1, y1 - c.y0, c.y1 - y1];
  for (let i = 0; i < 4; i++) {
    if (P[i] === 0) { if (Q[i] < 0) return null; continue; }
    const r = Q[i] / P[i];
    if (P[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
}
function bboxHits(pts, c) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return Math.max(...xs) > c.x0 && Math.min(...xs) < c.x1 && Math.max(...ys) > c.y0 && Math.min(...ys) < c.y1;
}

class Fig {
  constructor(num, title, h, w) {
    this.num = num; this.title = title; this.h = h; this.w = w || 720;
    this.items = []; this.texts = []; this.defs = [];
  }
  raw(s) { this.items.push(s); }
  group(open) { this.items.push(open ? `<g ${open}>` : '</g>'); }
  /** o: size('t-s'|'t-m'|'t-l'), cls, anchor, bold, rot(도), noCheck */
  text(x, y, str, o = {}) {
    const size = o.size || 't-s', px = SIZE[size];
    const cls = (o.cls || 'c-ink') + ' ' + size + (o.bold ? ' t-b' : '') + ' stroke-none';
    const anchor = o.anchor || 'start';
    const tf = o.rot ? ` transform="rotate(${o.rot} ${n(x)} ${n(y)})"` : '';
    this.items.push(`<text x="${n(x)}" y="${n(y)}" class="${cls}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${tf}>${esc(str)}</text>`);
    if (!o.rot && !o.noCheck) {
      const w = textWidth(str, px) * (o.bold ? 1.05 : 1);
      const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
      this.texts.push({ s: str, x0, x1: x0 + w, y0: y - px * 0.82, y1: y + px * 0.22 });
    }
    return this;
  }
  /** 여러 줄 */
  lines(x, y, arr, o = {}) {
    const lh = o.lh || SIZE[o.size || 't-s'] * 1.35;
    arr.forEach((s, i) => this.text(x, y + i * lh, s, o));
    return y + arr.length * lh;
  }
  tag(str, x, y, anchor) {
    this.items.push(`<text x="${n(x)}" y="${n(y)}" class="tag t-s stroke-none"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(str)}</text>`);
    const w = textWidth(str, 12), x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
    this.texts.push({ s: str, x0, x1: x0 + w, y0: y - 10, y1: y + 3 });
  }
  line(x1, y1, x2, y2, cls = 'c-ink', o = {}) {
    if (this.crop) { const c = clipSeg(x1, y1, x2, y2, this.crop); if (!c) return; [x1, y1, x2, y2] = c; }
    this.items.push(`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" class="${cls} fill-none"${attrs(Object.assign({ w: 1 }, o))}/>`);
  }
  rect(x, y, w, h, cls, o = {}) {
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    if (this.crop) {
      const c = this.crop, ax = Math.max(x, c.x0), ay = Math.max(y, c.y0), bx = Math.min(x + w, c.x1), by = Math.min(y + h, c.y1);
      if (bx <= ax || by <= ay) return;
      x = ax; y = ay; w = bx - ax; h = by - ay;
    }
    const rx = o.rx ? ` rx="${o.rx}"` : '';
    this.items.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx} class="${cls}"${attrs(o)}/>`);
  }
  poly(pts, cls, o = {}) {
    if (this.crop && !bboxHits(pts, this.crop)) return; this.items.push(`<polygon points="${pts.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}" class="${cls}"${attrs(o)}/>`); }
  pline(pts, cls, o = {}) {
    if (this.crop) {
      // 잘라 낸 조각마다 따로 그림
      const c = this.crop; let cur = [];
      const flush = () => { if (cur.length > 1) { const k = this.crop; this.crop = null; this.pline(cur, cls, o); this.crop = k; } cur = []; };
      for (let i = 1; i < pts.length; i++) {
        const sg = clipSeg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c);
        if (!sg) { flush(); continue; }
        if (!cur.length || Math.abs(cur[cur.length - 1][0] - sg[0]) > 0.01 || Math.abs(cur[cur.length - 1][1] - sg[1]) > 0.01) { flush(); cur.push([sg[0], sg[1]]); }
        cur.push([sg[2], sg[3]]);
      }
      flush(); return;
    } this.items.push(`<polyline points="${pts.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}" class="${cls} fill-none"${attrs(Object.assign({ w: 1, join: 'round' }, o))}/>`); }
  path(d, cls, o = {}) { this.items.push(`<path d="${d}" class="${cls}"${attrs(o)}/>`); }
  circle(cx, cy, r, cls, o = {}) {
    if (this.crop && !bboxHits([[cx - r, cy - r], [cx + r, cy + r]], this.crop)) return; this.items.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" class="${cls}"${attrs(o)}/>`); }
  /** 화살촉: (x,y) 끝, ang 진행 방향(라디안) */
  head(x, y, ang, cls = 'c-ink', size = 7) {
    const a1 = ang + Math.PI * 0.85, a2 = ang - Math.PI * 0.85;
    this.poly([[x, y], [x + size * Math.cos(a1), y + size * Math.sin(a1)], [x + size * Math.cos(a2), y + size * Math.sin(a2)]], cls + ' stroke-none');
  }
  arrow(x1, y1, x2, y2, cls = 'c-ink', o = {}) {
    const ang = Math.atan2(y2 - y1, x2 - x1), hs = o.hs || 7 + (o.w || 1) * 1.2;
    const bx = x2 - Math.cos(ang) * hs * 0.6, by = y2 - Math.sin(ang) * hs * 0.6;
    let sx = x1, sy = y1;
    if (o.both) { sx = x1 + Math.cos(ang) * hs * 0.6; sy = y1 + Math.sin(ang) * hs * 0.6; }
    this.line(sx, sy, bx, by, cls, o);
    this.head(x2, y2, ang, cls, hs);
    if (o.both) this.head(x1, y1, ang + Math.PI, cls, hs);
  }
  /** 꺾인 화살표(점 목록) */
  arrowPath(pts, cls = 'c-ink', o = {}) {
    const k = pts.length - 1, ang = Math.atan2(pts[k][1] - pts[k - 1][1], pts[k][0] - pts[k - 1][0]);
    const hs = o.hs || 7 + (o.w || 1) * 1.2;
    const p = pts.slice(); p[k] = [pts[k][0] - Math.cos(ang) * hs * 0.6, pts[k][1] - Math.sin(ang) * hs * 0.6];
    this.pline(p, cls, o);
    this.head(pts[k][0], pts[k][1], ang, cls, hs);
  }
  /** 가로 치수선. y: 치수선 높이, o.ext: [y1, y2] 보조선 시작 y (물체 쪽), o.label 위치 'above'|'below', o.out: 글자를 바깥(오른쪽)으로 */
  dimH(x1, x2, y, label, o = {}) {
    const ext = o.ext;
    if (ext) {
      const d1 = y > ext[0] ? 1 : -1, d2 = y > ext[1] ? 1 : -1;
      this.line(x1, ext[0], x1, y + 3 * d1, 'c-dim', { w: 0.7 });
      this.line(x2, ext[1], x2, y + 3 * d2, 'c-dim', { w: 0.7 });
    }
    const span = Math.abs(x2 - x1);
    if (span >= 14) this.arrow(Math.min(x1, x2), y, Math.max(x1, x2), y, 'c-dim', { w: 0.8, both: true, hs: 5 });
    else { this.line(x1, y, x2, y, 'c-dim', { w: 0.8 }); this.line(x1 - 2, y + 3, x1 + 2, y - 3, 'c-dim', { w: 1 }); this.line(x2 - 2, y + 3, x2 + 2, y - 3, 'c-dim', { w: 1 }); }
    if (label != null) {
      const tw = textWidth(label, 12);
      const below = o.label === 'below';
      const ty = below ? y + 13 : y - 4;
      if (o.out === 'right' || (o.out !== 'left' && tw + 6 > span && o.out !== false)) this.text(Math.max(x1, x2) + 4, y + 4, label, { cls: 'c-dim' });
      else if (o.out === 'left') this.text(Math.min(x1, x2) - 4, y + 4, label, { cls: 'c-dim', anchor: 'end' });
      else this.text((x1 + x2) / 2 + (o.dx || 0), ty, label, { cls: 'c-dim', anchor: 'middle' });
    }
  }
  /** 세로 치수선. x: 치수선 위치, o.ext: [x1, x2] 보조선 시작 x, o.side: 'right'|'left' 글자 쪽 */
  dimV(y1, y2, x, label, o = {}) {
    const ext = o.ext;
    if (ext) {
      const d1 = x > ext[0] ? 1 : -1, d2 = x > ext[1] ? 1 : -1;
      this.line(ext[0], y1, x + 3 * d1, y1, 'c-dim', { w: 0.7 });
      this.line(ext[1], y2, x + 3 * d2, y2, 'c-dim', { w: 0.7 });
    }
    const span = Math.abs(y2 - y1);
    if (span >= 14) this.arrow(x, Math.min(y1, y2), x, Math.max(y1, y2), 'c-dim', { w: 0.8, both: true, hs: 5 });
    else { this.line(x, y1, x, y2, 'c-dim', { w: 0.8 }); this.line(x - 3, y1 + 2, x + 3, y1 - 2, 'c-dim', { w: 1 }); this.line(x - 3, y2 + 2, x + 3, y2 - 2, 'c-dim', { w: 1 }); }
    if (label != null) {
      const left = o.side === 'left';
      const ty = (y1 + y2) / 2 + 4 + (o.dy || 0);
      this.text(left ? x - 4 : x + 4, ty, label, { cls: 'c-dim', anchor: left ? 'end' : 'start' });
    }
  }
  /** 원 숫자 배지 */
  badge(cx, cy, label, o = {}) {
    const r = o.r || 8.5;
    this.circle(cx, cy, r, (o.cls || 'c-ink') + ' fill-none', { w: 1.2 });
    const t = String(label);
    this.items.push(`<text x="${n(cx)}" y="${n(cy + 4)}" class="${o.tcls || 'c-ink'} t-s t-b stroke-none" text-anchor="middle">${esc(t)}</text>`);
    this.texts.push({ s: '(' + t + ')', x0: cx - r, x1: cx + r, y0: cy - r, y1: cy + r });
  }
  /** 겹침·잘림 점검 */
  check() {
    const warn = [];
    const T = this.texts;
    for (const t of T) {
      if (t.x0 < 0 || t.x1 > this.w || t.y0 < 0 || t.y1 > this.h) warn.push(`잘림: "${t.s}" [${n(t.x0)}..${n(t.x1)}, ${n(t.y0)}..${n(t.y1)}]`);
    }
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      const a = T[i], b = T[j];
      if (a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5) warn.push(`겹침: "${a.s}" ↔ "${b.s}"`);
    }
    return warn;
  }
  toString() {
    const defs = this.defs.length ? `<defs>${this.defs.join('')}</defs>\n` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" class="fig" role="img" aria-labelledby="t-${this.num}">\n` +
      `<title id="t-${this.num}">${esc(this.title)}</title>\n` + defs + this.items.join('\n') + '\n</svg>\n';
  }
  save() {
    const out = path.join(__dirname, '..', `fig-${this.num}.svg`);
    fs.writeFileSync(out, this.toString(), 'utf8');
    const w = this.check();
    console.log(`fig-${this.num}.svg  (${this.w}×${this.h})` + (w.length ? '\n  ' + w.join('\n  ') : '  글자 겹침·잘림 없음'));
    return out;
  }
}

/** 칸 i (1..N) 의 혼 색 진하기: 아래로 갈수록 진하게 */
function chOpacity(i, N) { return n(0.14 + 0.30 * (i - 1) / Math.max(1, N - 1)); }

/**
 * 설계 엔진 결과 r 의 측면 단면을 그린다 (왼쪽 = 앞/배플).
 * 내부 좌표 (x: 배플 안쪽 면 0 → 뒤, y: 천판 아래면 0 → 아래) 를 X = ox + (x+t)s, Y = oy + (y+t)s 로 옮김.
 * o: { s, ox, oy, unit:true, pathLine:true, mouthArrow:true, fills:true }
 */
function drawSection(f, r, o) {
  const t = r.input.t, s = o.s, Di = r.Di, Hi = r.Hi, N = r.channels.length;
  const X = x => o.ox + (x + t) * s, Y = y => o.oy + (y + t) * s;
  const ch = r.channels, k = r.k, dc = r.dc, hc = r.hc;
  // 공기실
  f.rect(X(0), Y(0), dc * s, hc * s, 'c-chamber stroke-none');
  // 칸 (공기)
  if (o.fills !== false) {
    ch.forEach(c => {
      const fl = c.i <= k ? dc + t : 0;
      const op = chOpacity(c.i, N);
      f.rect(X(fl), Y(c.yT), (Di - fl) * s, c.h * s, 'c-rear stroke-none', { op });
      if (c.i < N) { // 칸막이 줄(꺾임 틈 포함): 이 칸 색
        const fl2 = c.i < k ? dc + t : 0;
        f.rect(X(fl2), Y(c.yB), (Di - fl2) * s, t * s, 'c-rear stroke-none', { op });
      }
    });
  }
  // 판
  const yc = r.holeCenter.fromBaffleTop, hole = r.input.holeD;
  r.panels.forEach(p => {
    if (p.id === 'baffle' && o.unit !== false) {
      f.rect(X(p.x0), Y(p.y0), (p.x1 - p.x0) * s, (yc - hole / 2 - p.y0) * s, 'c-board', { w: 0.6 });
      f.rect(X(p.x0), Y(yc + hole / 2), (p.x1 - p.x0) * s, (p.y1 - yc - hole / 2) * s, 'c-board', { w: 0.6 });
    } else f.rect(X(p.x0), Y(p.y0), (p.x1 - p.x0) * s, (p.y1 - p.y0) * s, 'c-board', { w: 0.6 });
  });
  // 유닛 (개략 단면: 플랜지 + 콘 + 자석, 깊이는 데이터시트 값)
  if (o.unit !== false) drawUnitSide(f, X(-t), Y(yc), s, r.input);
  // 중심선
  if (o.pathLine !== false) f.pline(r.path.map(p => [X(p[0]), Y(p[1])]), 'c-rear', { w: 1.8, dash: '6 4' });
  // 개구 화살표
  if (o.mouthArrow !== false) {
    const op = r.opening, my = Y((op.y0 + op.y1) / 2);
    if (op.side === 'front') f.arrow(X(-t) + 6, my, X(-t) - (o.mouthLen || 34), my, 'c-rear', { w: 3 });
    else f.arrow(X(Di + t) - 6, my, X(Di + t) + (o.mouthLen || 34), my, 'c-rear', { w: 3 });
  }
  return { X, Y };
}

/** 유닛 옆모습(개략). fx: 장착면(배플 앞면) X, cy: 중심 Y, s: mm→px */
function drawUnitSide(f, fx, cy, s, inp) {
  const R = inp.frameD / 2 * s, hr = inp.holeD / 2 * s, d = inp.unitDepth * s;
  const fl = Math.max(2, 2.5 * s);
  // 콘(앞이 넓고 뒤로 좁아짐)
  const cx1 = fx + d * 0.5;
  f.poly([[fx, cy - hr * 0.9], [cx1, cy - hr * 0.22], [cx1, cy + hr * 0.22], [fx, cy + hr * 0.9]], 'c-ink', { op: 0.12, w: 1 });
  // 바스켓 다리
  f.pline([[fx, cy - hr * 0.98], [cx1 + d * 0.06, cy - hr * 0.3]], 'c-ink', { w: 0.8 });
  f.pline([[fx, cy + hr * 0.98], [cx1 + d * 0.06, cy + hr * 0.3]], 'c-ink', { w: 0.8 });
  // 자석
  f.rect(cx1, cy - hr * 0.42, fx + d - cx1, hr * 0.84, 'c-ink', { op: 0.75, w: 0.8 });
  // 플랜지
  f.rect(fx - fl, cy - R, fl, 2 * R, 'c-ink', { op: 0.9, w: 0.5 });
}

/**
 * 측판 A 안쪽 면 금긋기 도면 (바깥면 기준 좌표, 왼쪽 = 앞). r.marking(엔진 금긋기 표) 사용.
 * 반환: { X, Y, bands: [{ id, name, x0, x1, y0, y1 }] } (바깥 좌표)
 */
function drawMarking(f, r, o) {
  const t = r.input.t, D = r.outer.D, H = r.outer.H, s = o.s;
  const X = x => o.ox + x * s, Y = y => o.oy + y * s;
  const bands = [];
  const baffle = r.panels.find(p => p.id === 'baffle'), back = r.panels.find(p => p.id === 'back');
  // 둘레 자리 (천판·지판·배플·뒷판)
  bands.push({ id: 'top', name: '천판', x0: 0, x1: D, y0: 0, y1: t });
  bands.push({ id: 'bottom', name: '지판', x0: 0, x1: D, y0: H - t, y1: H });
  bands.push({ id: 'baffle', name: '배플', x0: 0, x1: t, y0: t, y1: t + baffle.y1 });
  bands.push({ id: 'back', name: '뒷판', x0: D - t, x1: D, y0: t, y1: t + back.y1 });
  bands.forEach(b => f.rect(X(b.x0), Y(b.y0), (b.x1 - b.x0) * s, (b.y1 - b.y0) * s, 'c-board', { op: 0.22, w: 0.6 }));
  // 칸막이·공기실 뒷벽·덕트판 띠
  r.marking.forEach(m => {
    const id = m.name.startsWith('칸막이') ? m.name.match(/P\d+/)[0] : m.name.startsWith('공기실') ? 'cwall' : 'duct';
    const b = { id, name: m.name, x0: m.xFrom, x1: m.xTo, y0: m.yTop, y1: m.yBot, gap: m.gap };
    bands.push(b);
    f.rect(X(b.x0), Y(b.y0), (b.x1 - b.x0) * s, (b.y1 - b.y0) * s, 'c-board', { op: 0.6, w: 0.8 });
  });
  // 외곽 (측판)
  f.rect(X(0), Y(0), D * s, H * s, 'c-ink fill-none', { w: 1.6 });
  return { X, Y, bands };
}

module.exports = { Fig, loadEngine, drawSection, drawUnitSide, drawMarking, chOpacity, textWidth, esc, n, SIZE };
