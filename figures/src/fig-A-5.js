// 그림 A-5. 금긋기와 조립 순서 한 장 — 왼쪽 측판 A 금긋기(엔진 금긋기 표), 오른쪽 A.6 순서
'use strict';
const { Fig, loadEngine, drawMarking } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const t = r.input.t, D = r.outer.D, H = r.outer.H, s = 0.98, ox = 58, oy = 74;
const h1 = r.channels[0].h;
const f = new Fig('A-5', '그림 A-5. 금긋기와 조립 순서 한 장', 520);
const { X, Y, bands } = drawMarking(f, r, { s, ox, oy });
const B = id => bands.find(b => b.id === id);

// 왼쪽 눈금: 띠 위쪽 선 y
const bx = ox - 12;
f.line(bx, Y(0), bx, Y(H), 'c-dim', { w: 0.8 });
bands.filter(b => /^P\d/.test(b.id)).forEach(b => {
  f.line(bx - 3, Y(b.y0), X(0), Y(b.y0), 'c-dim', { w: 0.6, dash: '2 2' });
  f.text(bx - 5, Y(b.y0) + 4, String(b.y0), { cls: 'c-dim', anchor: 'end' });
  f.text((X(b.x0) + X(b.x1)) / 2 + 14, Y(b.y1) + 13, `${b.id} x ${b.x0}~${b.x1}`, { anchor: 'middle' });
});
f.text(bx - 5, Y(0) + 4, '0', { cls: 'c-dim', anchor: 'end' });
f.text(bx - 5, Y(H) + 4, String(H), { cls: 'c-dim', anchor: 'end' });

// 순서 배지 (A.6 번호)
const order = { top: 3, bottom: 3, back: 3, P2: 4, P4: 4, P3: 5, cwall: 6, P1: 7, P5: 8, baffle: 11 };
const pos = {};
Object.keys(order).forEach(id => {
  const b = B(id); if (!b) return;
  let cx = (X(b.x0) + X(b.x1)) / 2, cy = (Y(b.y0) + Y(b.y1)) / 2;
  if (id === 'top') cx = X(40);
  if (id === 'bottom') cx = X(40);
  if (id === 'back' || id === 'baffle') cy = Y(200);
  if (/^P\d/.test(id)) cx = X(b.x0) + 22;
  if (id === 'cwall') cy = Y(b.y0) + 52;
  pos[id] = [cx, cy];
  f.circle(cx, cy, 9, 'c-accent stroke-none');
  f.text(cx, cy + 4, String(order[id]), { anchor: 'middle', bold: true, cls: 'c-paper', noCheck: true });
});
// 5 → 6 → 7 화살표
const a = (p, q) => f.arrow(p[0] + 6, p[1] - 6, q[0] - 4, q[1] + 8, 'c-accent', { w: 1.4 });
a(pos.P3, pos.cwall);
f.arrow(pos.cwall[0] + 8, pos.cwall[1] - 8, pos.P1[0] - 9, pos.P1[1] + 5, 'c-accent', { w: 1.4 });

// 스로트 17mm 띄움 치수
const cw = B('cwall');
f.dimV(Y(t), Y(cw.y0), X(cw.x0) - 10, `${h1}`, { ext: [X(cw.x0) - 2, X(cw.x0) - 2], side: 'left' });

// 주의 글
f.text(X(0), Y(H) + 22, `• 뒷벽은 P${r.k} 위에 얹고 천판과 ${h1}mm 띄움 (스로트)`, { bold: true });
f.text(X(0), Y(H) + 40, '• P1은 뒷벽 뒷면에 맞댐', { bold: true });
f.text(X(0), Y(H) + 58, '좌표 mm, 바깥면 기준 · 띠 폭 = 판 두께 ' + t + 'mm · 동그라미 = 오른쪽 순서 번호', { cls: 'c-mute' });

// 오른쪽: 조립 순서 (부록 A.6)
const rx = 400; let y = 84;
f.text(rx, 58, '조립 순서 (부록 A.6)', { size: 't-m', bold: true });
const steps = [
  '측판 A 안쪽 면 금긋기 (왼쪽 그림)',
  `배플 구멍 φ${r.input.holeD} · 뒷판 터미널 구멍`,
  '천판·지판·뒷판 세워 붙임 → 직각 확인',
  'P2·P4 (뒷판에 붙는 칸막이)',
  'P3 (공기실 바닥, 앞끝 = 배플 자리 선)',
  `공기실 뒷벽: P3 위, 천판과 ${h1}mm 띄움`,
  'P1: 뒷벽 뒷면에 맞댐',
  'P5',
  '터미널·배선 통과, 구멍 기밀',
  '측판 A 쪽 안쪽 모서리 본드 필렛',
  '배플',
  '측판 B 덮고 클램핑 → 하루 경화',
  '기밀 점검 → 마감 → 흡음재 → 유닛',
  '측정·청취 → 5부 튜닝'
];
steps.forEach((st, i) => {
  const onDrawing = Object.values(order).includes(i + 1);
  if (onDrawing) f.circle(rx + 9, y - 4, 9, 'c-accent stroke-none');
  else f.circle(rx + 9, y - 4, 9, 'c-ink fill-none', { w: 1 });
  f.text(rx + 9, y, String(i + 1), { anchor: 'middle', bold: true, noCheck: true, cls: onDrawing ? 'c-paper' : 'c-ink' });
  f.text(rx + 26, y, st, { bold: onDrawing && i > 2 && i < 8 });
  y += 23;
});
f.text(rx, y + 4, '색 동그라미 = 왼쪽 그림에 위치가 있는 단계', { cls: 'c-mute' });
f.text(rx, y + 22, '클램프 30분~1시간씩 유지하며 한 단계씩', { cls: 'c-mute' });

f.text(10, 24, `측판 A 안쪽 면 금긋기 (${D} × ${H}mm)와 붙이는 순서`, { size: 't-m', bold: true });
f.tag('설계 프로그램 기본값(Alpair5 v2, 백로디드 혼) 금긋기 표로 그림', 10, 44);
f.save();
