// 그림 2-2. 접힌 혼을 펼치면 — 설계 프로그램 기본값의 칸 높이·중심선 거리(칸 경계 = 꺾임 중심선 중간)
'use strict';
const { Fig, loadEngine, chOpacity } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const ch = r.channels, N = ch.length, L = r.L;
const x0 = 70, x1 = 640, sx = (x1 - x0) / L, sy = 2.0, yc = 176;
const X = s => x0 + s * sx;
const f = new Fig('2-2', '그림 2-2. 접힌 혼을 펼치면', 392);

// 칸 띠 (위아래 대칭)
ch.forEach(c => {
  const h = c.h * sy;
  f.rect(X(c.s0), yc - h / 2, (c.s1 - c.s0) * sx, h, 'c-rear stroke-none', { op: chOpacity(c.i, N) + 0.08 });
});
// 외곽선(계단)
const top = [], bot = [];
ch.forEach(c => { const h = c.h * sy / 2; top.push([X(c.s0), yc - h], [X(c.s1), yc - h]); bot.push([X(c.s0), yc + h], [X(c.s1), yc + h]); });
f.pline(top, 'c-ink', { w: 1.6 });
f.pline(bot, 'c-ink', { w: 1.6 });
f.line(X(0), yc - ch[0].h * sy / 2, X(0), yc + ch[0].h * sy / 2, 'c-ink', { w: 2.5 });
// 중심선
f.line(X(0), yc, X(L), yc, 'c-rear', { w: 1.6, dash: '6 4' });
// 칸 경계 세로 점선 + 칸 번호
ch.forEach(c => {
  if (c.i > 1) f.line(X(c.s0), 50, X(c.s0), 284, 'c-mute', { w: 0.8, dash: '3 3' });
  f.text(X(c.sMid), 62, `칸 ${c.i}`, { size: 't-m', bold: true, anchor: 'middle' });
  f.text(X(c.sMid), 78, `${c.h}mm`, { cls: 'c-mute', anchor: 'middle' });
});
// 스로트·개구 치수
const h1 = ch[0].h * sy, hN = ch[N - 1].h * sy;
f.dimV(yc - h1 / 2, yc + h1 / 2, X(0) - 14, `${ch[0].h}`, { ext: [X(0) - 2, X(0) - 2], side: 'left' });
f.dimV(yc - hN / 2, yc + hN / 2, X(L) + 14, `${ch[N - 1].h}`, { ext: [X(L) + 2, X(L) + 2] });
f.text(X(0) - 4, yc + 52, '스로트', { size: 't-m', bold: true });
f.text(X(0) - 4, yc + 68, `${r.throatArea.toFixed(1)}cm²`, { cls: 'c-mute' });
f.line(X(0) + 4, yc + 38, X(0) + 2, yc + h1 / 2 + 2, 'c-ink', { w: 0.6 });
f.text(X(L) + 30, yc + 26, '개구', { size: 't-m', bold: true });
f.text(X(L) + 30, yc + 44, `${ch[N - 1].area.toFixed(0)}cm²`, { size: 't-m', bold: true });
f.arrow(X(L) + 40, yc, X(L) + 76, yc, 'c-rear', { w: 3 });

// 가로축: 중심선 거리
const ay = 300;
f.line(X(0), ay, X(L), ay, 'c-ink', { w: 1 });
for (let m = 0; m <= 1.4001; m += 0.2) {
  f.line(X(m * 1000), ay, X(m * 1000), ay + 5, 'c-ink');
  f.text(X(m * 1000), ay + 19, m.toFixed(1), { anchor: 'middle' });
}
const Lr = (Math.round(L / 10) / 100).toFixed(2);
f.line(X(L), ay - 4, X(L), ay + 5, 'c-ink', { w: 1.5 });
f.text(X(L), ay + 34, `L = ${Lr}m`, { size: 't-m', bold: true, anchor: 'middle' });
f.text(X(0), ay + 34, '중심선 거리 (m)', { cls: 'c-mute' });

f.text(X(0), 24, `폭은 어디서나 내폭 ${r.Wi}mm로 같고, 높이만 칸마다 자랍니다 (칸당 ×${r.input.K}).`, { size: 't-m' });
f.text(X(0), 368, '세로는 가로의 약 ' + Math.round(sy / sx) + '배로 늘려 그림 · 칸 경계 = 꺾임 중심선의 가운데 · 색은 그림 2-1과 같음', { cls: 'c-mute' });
f.tag('설계 프로그램 기본값(Alpair5 v2, 백로디드 혼)으로 계산', X(0), 386);
f.save();
