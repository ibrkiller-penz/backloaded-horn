// 그림 2-1. 부품 이름표가 붙은 백로디드 혼 단면 — 설계 프로그램 기본값(Alpair5 v2, 백로디드 혼, 12mm)을 축척 그대로
'use strict';
const { Fig, loadEngine, drawSection } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const t = r.input.t, s = 1.05, ox = 175, oy = 46;
const f = new Fig('2-1', '그림 2-1. 부품 이름표가 붙은 백로디드 혼 단면', 528);
const { X, Y } = drawSection(f, r, { s, ox, oy });
const R = X(r.Di + t), L = X(-t), B = Y(r.Hi + t), T = Y(-t);


// 오른쪽: 칸 1~6
r.channels.forEach(c => {
  const y = Y(c.yc);
  f.line(X(r.Di - 30), y, R + 14, y, 'c-ink', { w: 0.6 });
  f.circle(X(r.Di - 30), y, 2, 'c-ink stroke-none');
  f.text(R + 18, y + 5, `칸 ${c.i}`, { size: 't-m', bold: true });
  f.text(R + 58, y + 5, `높이 ${c.h}mm`, { cls: 'c-mute' });
});
// 꺾임 (칸 1→2, 뒤쪽 틈)
{
  const p = r.partitions[0];
  const bx = X((p.x1 + r.Di) / 2), by = Y(p.y0 + t / 2);
  f.line(bx, by, bx + 10, T - 6, 'c-ink', { w: 0.6 });
  f.text(bx + 12, T - 6, '꺾임', { size: 't-m', bold: true });
}
// 스로트
{
  const x = X(r.dc + t / 2), y = Y(r.channels[0].h / 2);
  f.line(x, y, x - 14, T - 6, 'c-ink', { w: 0.6 });
  f.circle(x, y, 2, 'c-ink stroke-none');
  f.text(x - 16, T - 6, '스로트 S0', { size: 't-m', bold: true, anchor: 'end' });
}
// 공기실
f.text(X(r.dc * 0.63), Y(r.hc * 0.62), '공기실 Va', { size: 't-m', bold: true, anchor: 'middle' });
f.text(X(r.dc * 0.63), Y(r.hc * 0.62) + 16, `${r.hc} × ${r.dc}mm`, { cls: 'c-mute', anchor: 'middle' });
// 유닛
{
  const y = Y(r.holeCenter.fromBaffleTop);
  f.line(L - 6, y, L - 22, y, 'c-ink', { w: 0.6 });
  f.text(L - 26, y + 5, '유닛', { size: 't-m', bold: true, anchor: 'end' });
  f.text(L - 26, y + 21, '(배플 위쪽)', { cls: 'c-mute', anchor: 'end' });
}
// 개구
{
  const op = r.opening, y = Y((op.y0 + op.y1) / 2);
  f.text(L - 42, y - 8, '개구 S_N', { size: 't-m', bold: true, anchor: 'end' });
  f.text(L - 42, y + 9, `${op.height} × ${r.Wi}mm`, { cls: 'c-mute', anchor: 'end' });
  f.text(L - 42, y + 24, `= ${op.area.toFixed(0)}cm²`, { cls: 'c-mute', anchor: 'end' });
}
// 꺾임 (앞쪽 예, 칸 4→5)
{
  const p = r.partitions[3];
  const bx = X(p.x0 / 2), by = Y(p.y0 + t / 2);
  f.line(bx, by, L - 22, by, 'c-ink', { w: 0.6 });
  f.circle(bx, by, 2, 'c-ink stroke-none');
  f.text(L - 26, by + 5, '꺾임', { size: 't-m', bold: true, anchor: 'end' });
}
// 외형 치수
f.dimH(L, R, B + 16, `깊이 D ${r.input.D}`, { ext: [B + 2, B + 2] });
f.text(L, B + 32, '← 앞 (배플)', { cls: 'c-mute' });
f.text(R, B + 32, '뒤 →', { cls: 'c-mute', anchor: 'end' });
f.text(L, B + 56, `중심선(주황 점선) — 혼 길이 L = 중심선 선분의 합 ≈ ${(Math.round(r.L / 10) / 100).toFixed(2)}m`, { size: 't-m' });
f.text(L, B + 76, `외형 ${r.outer.W} × ${r.outer.H} × ${r.outer.D}mm (폭 × 높이 × 깊이) · 판 ${t}mm · 회색 채움 = 판재 단면`, { cls: 'c-mute' });
f.tag('설계 프로그램 기본값(Alpair5 v2, 백로디드 혼)을 축척 그대로 그림', L, B + 96);
f.save();
