// 그림 16-1. 마킹 도면 (측판 A) — 설계 프로그램 금긋기 표(바깥면 기준) 그대로
'use strict';
const { Fig, loadEngine, drawMarking } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const t = r.input.t, D = r.outer.D, H = r.outer.H, s = 1.15, ox = 74, oy = 64;
const f = new Fig('16-1', '그림 16-1. 마킹 도면 (측판 A)', 560);
const { X, Y, bands } = drawMarking(f, r, { s, ox, oy });
const parts = bands.filter(b => /^P\d/.test(b.id));
const cw = bands.find(b => b.id === 'cwall');

// 왼쪽: 띠 위쪽 선 y (바깥 위면에서) — 세로 기준선 눈금
const bx = ox - 16;
f.line(bx, Y(0), bx, Y(H), 'c-dim', { w: 0.8 });
f.line(bx - 4, Y(0), X(0), Y(0), 'c-dim', { w: 0.8 });
f.text(bx - 6, Y(0) + 4, '0', { cls: 'c-dim', anchor: 'end' });
parts.forEach(b => {
  f.line(bx - 4, Y(b.y0), X(b.x0) - 1, Y(b.y0), 'c-dim', { w: 0.6, dash: '2 2' });
  f.text(bx - 6, Y(b.y0) + 4, String(b.y0), { cls: 'c-dim', anchor: 'end' });
});
f.line(bx - 4, Y(H), X(0), Y(H), 'c-dim', { w: 0.8 });
f.text(bx - 6, Y(H) + 4, String(H), { cls: 'c-dim', anchor: 'end' });
f.text(bx, Y(0) - 26, 'y (위에서)', { cls: 'c-dim', anchor: 'middle' });

// 띠 이름 + x 범위 (띠 바로 아래)
parts.forEach(b => {
  const cx = (X(b.x0) + X(b.x1)) / 2;
  f.text(cx, Y(b.y1) + 14, `${b.id}  x ${b.x0} ~ ${b.x1}`, { anchor: 'middle', bold: true });
});
// 공기실 뒷벽 (세로 띠)
f.text(X(cw.x0) - 6, Y(46), '공기실 뒷벽 →', { anchor: 'end', bold: true });
f.text(X(cw.x0) - 6, Y(60), `x ${cw.x0}~${cw.x1}`, { anchor: 'end' });
f.text(X(cw.x0) - 6, Y(84), `y ${cw.y0}~${cw.y1}`, { anchor: 'end' });
// 둘레 자리
f.text(X(D / 2), Y(t / 2) + 4, '천판 자리', { anchor: 'middle', cls: 'c-ink' });
f.text(X(D / 2), Y(H - t / 2) + 4, '지판 자리', { anchor: 'middle', cls: 'c-ink' });
f.text(X(t / 2) + 4, Y(200), '배플 자리', { cls: 'c-ink', rot: -90, anchor: 'middle' });
f.text(X(D - t / 2) + 4, Y(200), '뒷판 자리', { cls: 'c-ink', rot: -90, anchor: 'middle' });
const opn = r.opening;
f.text(X(t) + 6, Y(t + opn.y0) + 40, '← 개구 (배플 없음)', { cls: 'c-mute' });
f.text(X(t) + 6, Y(103), '(공기실 자리)', { cls: 'c-mute' });

// 아래: 외형 깊이
f.dimH(X(0), X(D), Y(H) + 18, `${D}`, { ext: [Y(H) + 2, Y(H) + 2] });
f.text(X(0), Y(H) + 38, '← 앞 (배플 쪽)', { cls: 'c-mute' });
f.text(X(D), Y(H) + 38, '뒤 (뒷판 쪽) →', { cls: 'c-mute', anchor: 'end' });
f.text(X(0), Y(0) - 10, 'x (앞면에서) →', { cls: 'c-dim' });

// 오른쪽: 붙는 곳 요약
const rx = X(D) + 22;
let y = 84;
f.text(rx, y, '띠마다 붙는 곳', { size: 't-m', bold: true }); y += 22;
const dcT = r.dc + t, Di = r.Di;
r.partitions.forEach(p => {
  const fr = p.x0 === 0 ? '배플에 맞댐' : p.x0 === r.dc + t ? '뒷벽에 맞댐' : `앞 ${p.gap} 띄움`;
  const bk = p.x1 === Di ? '뒷판에 맞댐' : `뒤 ${p.gap} 띄움`;
  f.text(rx, y, `P${p.i}${p.i === r.k ? ' (공기실 바닥)' : ''}`, { bold: true });
  f.text(rx, y + 16, `${fr} · ${bk}`, { cls: 'c-mute' });
  y += 38;
});
f.text(rx, y, '공기실 뒷벽', { bold: true });
f.text(rx, y + 16, `P${r.k} 위에 얹음`, { cls: 'c-mute' });
f.text(rx, y + 32, `천판에서 ${r.channels[0].h} 띄움(스로트)`, { cls: 'c-mute' });
y += 62;
f.lines(rx, y, [
  `띠 = 판 두께 ${t}mm`,
  '위쪽 선에 칸막이 윗면을 맞춤',
  '좌표 = 바깥면 기준 (프로그램',
  '금긋기 표와 같음)',
  `내부 좌표 + ${t} = 바깥 좌표`
], { lh: 17 });

f.text(10, 24, `측판 A 안쪽 면 (${D} × ${H}mm) — 단위 mm`, { size: 't-m', bold: true });
f.tag('설계 프로그램 기본값(Alpair5 v2, 백로디드 혼)의 금긋기 표로 그림', X(0), Y(H) + 60);
f.save();
