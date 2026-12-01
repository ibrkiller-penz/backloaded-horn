// 그림 A-1. 설계 결과 측면 단면도 — 설계 프로그램 기본값(Alpair5 v2, 백로디드 혼, 12mm) 전체 치수
// 부품 번호는 설계 프로그램 재단표(engine cutList) 순서를 따름.
'use strict';
const { Fig, loadEngine, drawSection } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const t = r.input.t, s = 1.2, ox = 112, oy = 84;
const cutNo = name => r.cutList.findIndex(c => c.name.startsWith(name)) + 1;
const f = new Fig('A-1', '그림 A-1. 설계 결과 측면 단면도', 640);
const { X, Y } = drawSection(f, r, { s, ox, oy, mouthLen: 40 });
const L = X(-t), R = X(r.Di + t), T = Y(-t), B = Y(r.Hi + t);
const inp = r.input, yc = r.holeCenter.fromBaffleTop;

// 터미널 + 배선 경로 (검은 점선)
const ty = 40; // 뒷판 윗변(내부 y 0)에서 40mm — 원고 A.5 (프로그램 출력 아님)
f.rect(R, Y(ty) - 6, 6, 12, 'c-ink', { w: 0.5 });
f.pline([[X(r.Di), Y(ty)], [X(r.Di - 5), Y(ty)], [X(r.Di - 5), Y(4)], [X(60), Y(4)], [X(28), Y(yc - 20)]], 'c-ink', { w: 1.1, dash: '1.5 3', cap: 'round' });

// 위쪽 이름표
{
  const x = X(r.dc + t / 2), y = Y(r.channels[0].h / 2);
  f.line(x, y, x - 30, T - 30, 'c-ink', { w: 0.6 });
  f.text(x - 32, T - 32, `스로트 ${r.channels[0].h}mm`, { size: 't-m', bold: true, anchor: 'end' });
  const wy = Y((r.channels[0].yB + r.hc) / 2);
  f.line(x, wy, x + 16, T - 30, 'c-ink', { w: 0.6 });
  f.circle(x, wy, 2, 'c-ink stroke-none');
  f.badge(x + 26, T - 36, cutNo('공기실 뒷벽'));
  f.text(x + 38, T - 32, `공기실 뒷벽 x ${r.dc}~${r.dc + t}`, { size: 't-s' });
  f.line(R + 6, Y(ty), R + 16, T - 30, 'c-ink', { w: 0.6 });
  f.text(R + 18, T - 32, `터미널 (뒷판 윗변 ${ty})`, { size: 't-s' });
  f.badge(X(150), T - 10, cutNo('천판')); f.text(X(150) + 12, T - 6, '천판');
  f.badge(X(r.Di) - 4, T - 10, cutNo('뒷판')); f.text(X(r.Di) - 16, T - 6, '뒷판', { anchor: 'end' });
}

// 오른쪽: 칸 높이 치수 + 칸막이 위치
r.channels.forEach(c => f.dimV(Y(c.yT), Y(c.yB), R + 14, String(c.h), { ext: [R + 2, R + 2] }));
f.text(R + 8, B + 14, '칸 높이', { cls: 'c-dim' });
r.partitions.forEach(p => {
  const y = Y(p.y0 + t / 2);
  f.line(X(p.x1) + 2, y, R + 48, y, 'c-ink', { w: 0.4, dash: '2 2' });
  f.badge(R + 58, y, cutNo('칸막이 P' + p.i));
  f.text(R + 70, y + 4, `P${p.i}  x ${p.x0}~${p.x1}`, { bold: true });
  f.text(R + 70, y + 18, p.i === r.k ? '공기실 바닥 겸용' : (p.gapSide === 'back' ? `뒤 틈 ${p.gap}` : `앞 틈 ${p.gap}`), { cls: 'c-mute' });
});

// 왼쪽: 유닛·구멍 중심
f.dimV(Y(0), Y(yc), L - 12, `${yc}`, { ext: [L - 4, L - 4], side: 'left' });
f.text(L - 30, Y(yc / 2) + 18, '구멍 중심', { cls: 'c-dim', anchor: 'end' });
f.text(L - 8, Y(yc) + 64, '유닛', { size: 't-m', bold: true, anchor: 'end' });
f.text(L - 8, Y(yc) + 80, `φ${inp.holeD} 구멍`, { cls: 'c-mute', anchor: 'end' });
f.badge(L - 22, Y(190), cutNo('배플')); f.text(L - 34, Y(190) + 4, '배플', { anchor: 'end' });
f.line(L - 12, Y(190), L + 4, Y(190), 'c-ink', { w: 0.6 });
// 유닛 깊이와 자석 여유
const yd = r.hc - 12;
f.dimH(X(-t), X(inp.unitDepth - t), Y(yd), String(inp.unitDepth), { ext: [Y(yc + 22), Y(yc + 10)] });
f.dimH(X(inp.unitDepth - t), X(r.dc), Y(yd), `여유 ${r.magnetRoom}`, { ext: [Y(yd), Y(r.channels[0].yB + 2)] });
f.text(X(58), Y(47), `공기실 ${r.hc}×${r.dc}`, { cls: 'c-ink', anchor: 'middle', size: 't-s', bold: true });
// 개구
{
  const op = r.opening, my = Y((op.y0 + op.y1) / 2);
  f.text(L - 8, my - 12, `개구 ${op.height}×${r.Wi}`, { size: 't-s', bold: true, anchor: 'end' });
  f.dimV(Y(op.y0), Y(op.y1), L + 10, null, {});
}
f.badge(X(150), B + 10, cutNo('지판')); f.text(X(150) + 12, B + 14, '지판');

// 아래: 외형 깊이, 축척 막대, 범례
f.dimH(L, R, B + 32, `D ${inp.D}`, { ext: [B + 2, B + 2] });
const sbY = B + 58;
f.line(L, sbY, L + 100 * s, sbY, 'c-ink', { w: 2 });
[0, 50, 100].forEach(v => { f.line(L + v * s, sbY - 4, L + v * s, sbY + 4, 'c-ink'); });
f.text(L + 100 * s + 6, sbY + 4, '100mm (축척 막대)', { cls: 'c-mute' });
f.lines(L, sbY + 24, [
  `치수 mm · x = 배플 안쪽 면에서 뒤로, y = 천판 아래면에서 아래로 (내부 좌표, 바깥면 기준은 +${t})`,
  `주황 점선 = 혼 중심선 약 ${(Math.round(r.L / 10) / 100).toFixed(2)}m · 검은 점선 = 배선(뒷판 안쪽 → 천판 아래 칸 1 → 스로트 → 유닛)`,
  '배선은 스로트로 공기실에 들어감 — 공기실 뒷벽에 구멍 없음 · 원 숫자 = 재단표 부품 번호'
], { lh: 17 });
f.text(10, 20, `외형 ${r.outer.W} × ${r.outer.H} × ${r.outer.D}mm · 판 ${t}mm`, { size: 't-m', bold: true });
f.tag('설계 프로그램 기본값(Alpair5 v2, 백로디드 혼) 출력으로 그림', 710, 20, 'end');
f.save();
