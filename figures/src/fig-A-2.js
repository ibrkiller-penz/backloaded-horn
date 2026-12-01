// 그림 A-2. 정면도 — 설계 프로그램 기본값(Alpair5 v2, 백로디드 혼, 12mm): 외형·배플·구멍·나사 원·개구
'use strict';
const { Fig, loadEngine } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const inp = r.input, t = inp.t, W = r.outer.W, H = r.outer.H;
const hc = r.holeCenter, cy = hc.fromOuterTop, cx = W / 2;
const baffleH = r.panels.find(p => p.id === 'baffle').y1;
const op = r.opening;
const f = new Fig('A-2', '그림 A-2. 정면도', 520);
const fmt = v => (Math.round(v * 10) / 10).toString();

function front(ox, oy, s, detail) {
  const X = x => ox + x * s, Y = y => oy + y * s;
  // 측판(양옆), 천판, 지판
  f.rect(X(0), Y(0), t * s, H * s, 'c-board', { op: 0.35, w: 0.6 });
  f.rect(X(W - t), Y(0), t * s, H * s, 'c-board', { op: 0.35, w: 0.6 });
  f.rect(X(t), Y(0), (W - 2 * t) * s, t * s, 'c-board', { op: 0.35, w: 0.6 });
  f.rect(X(t), Y(H - t), (W - 2 * t) * s, t * s, 'c-board', { op: 0.35, w: 0.6 });
  // 배플
  f.rect(X(t), Y(t), (W - 2 * t) * s, baffleH * s, 'c-board', { op: 0.12, w: 1.2 });
  // 개구
  if (op.side === 'front') f.rect(X(t), Y(t + op.y0), r.Wi * s, op.height * s, 'c-rear stroke-none', { op: 0.35 });
  // 공기실 바닥(뒤쪽, 숨은선)
  f.line(X(t), Y(t + r.hc), X(W - t), Y(t + r.hc), 'c-mute', { w: 0.8, dash: '5 3' });
  // 구멍·프레임·나사 원
  f.circle(X(cx), Y(cy), inp.holeD / 2 * s, 'c-chamber', { w: 1.2, extra: 'stroke-opacity="1"' });
  f.circle(X(cx), Y(cy), inp.frameD / 2 * s, 'c-ink fill-none', { w: 1, dash: '6 3' });
  if (inp.pcd) {
    f.circle(X(cx), Y(cy), inp.pcd / 2 * s, 'c-mute fill-none', { w: 0.7, dash: '8 2 2 2' });
    const d = inp.pcd / 2 * Math.SQRT1_2;
    [[-d, -d], [d, -d], [-d, d], [d, d]].forEach(p => f.circle(X(cx + p[0]), Y(cy + p[1]), Math.max(1.6, 2 * s), 'c-ink stroke-none'));
    if (detail) {
      const y12 = cy - inp.pcd / 2;
      const q = 2.4 * s;
      f.line(X(cx) - q, Y(y12) - q, X(cx) + q, Y(y12) + q, 'c-bad', { w: 2 });
      f.line(X(cx) - q, Y(y12) + q, X(cx) + q, Y(y12) - q, 'c-bad', { w: 2 });
    }
  }
  // 중심 십자
  f.line(X(cx - 8), Y(cy), X(cx + 8), Y(cy), 'c-ink', { w: 0.6 });
  f.line(X(cx), Y(cy - 8), X(cx), Y(cy + 8), 'c-ink', { w: 0.6 });
  return { X, Y };
}

// 왼쪽: 전체 정면도
const s1 = 1.0, A = front(70, 70, s1, false);
f.dimH(A.X(0), A.X(W), A.Y(0) - 14, `W ${W}`, { ext: [A.Y(0) - 2, A.Y(0) - 2] });
f.dimV(A.Y(0), A.Y(H), A.X(0) - 14, `H ${H}`, { ext: [A.X(0) - 2, A.X(0) - 2], side: 'left' });
f.dimV(A.Y(0), A.Y(cy), A.X(W) + 12, `${cy}`, { ext: [A.X(W) + 2, A.X(cx) + 4] });
f.dimV(A.Y(t + op.y0), A.Y(t + op.y1), A.X(W) + 12, `${op.height}`, { ext: [A.X(W) + 2, A.X(W) + 2] });
f.text(A.X(cx), A.Y(t + (op.y0 + op.y1) / 2) + 5, '개구', { size: 't-m', bold: true, anchor: 'middle' });
f.text(A.X(cx), A.Y(t + op.y1) + 34, `개구 ${op.height} × ${r.Wi}mm`, { anchor: 'middle' });
f.text(A.X(cx), A.Y(t + 150), `배플`, { size: 't-m', bold: true, anchor: 'middle' });
f.text(A.X(cx), A.Y(t + 150) + 17, `${r.Wi} × ${baffleH}`, { anchor: 'middle' });
// 확대 표시 상자
const dy1 = 0, dy2 = 124;
f.rect(A.X(0) - 3, A.Y(dy1) - 3, W * s1 + 6, (dy2 - dy1) * s1 + 6, 'c-ink fill-none', { w: 0.8, dash: '4 3' });

// 오른쪽: 위쪽 확대
const s2 = 1.9, ox2 = 290, oy2 = 100;
f.defs.push(`<clipPath id="clip-A-2"><rect x="${ox2 - 1}" y="${oy2 - 1}" width="${W * s2 + 2}" height="${dy2 * s2 + 1}"/></clipPath>`);
f.raw('<g clip-path="url(#clip-A-2)">');
f.crop = { x0: ox2 - 1, y0: oy2 - 1, x1: ox2 + W * s2 + 1, y1: oy2 + dy2 * s2 };
const Z = front(ox2, oy2, s2, true);
f.raw('</g>'); f.crop = null;
f.rect(ox2, oy2, W * s2, dy2 * s2, 'c-ink fill-none', { w: 0.8, dash: '4 3' });
f.line(A.X(W) + 3, A.Y(dy1) - 3, Z.X(0), Z.Y(0), 'c-ink', { w: 0.5, dash: '2 3' });
f.text(Z.X(0), Z.Y(0) - 50, '확대: 위쪽 (단위 mm)', { size: 't-m', bold: true });
// 띠 치수
const hTop = cy - inp.holeD / 2, hBot = cy + inp.holeD / 2;
const dxR = Z.X(W) + 14;
f.dimV(Z.Y(t), Z.Y(hTop), dxR, `위 띠 ${fmt(r.holeTopGap)}`, { ext: [Z.X(cx) + 4, Z.X(W) + 2] });
f.dimV(Z.Y(hBot), Z.Y(t + r.hc), dxR, `아래 ${fmt(r.holeBottomGap)}`, { ext: [Z.X(cx) + 4, Z.X(W) + 2], dy: 10 });
f.dimV(Z.Y(t), Z.Y(cy), dxR + 62, `${hc.fromBaffleTop}`, { ext: [Z.X(W) + 2, Z.X(cx) + 30] });
f.dimH(Z.X(t), Z.X(cx), Z.Y(cy) + 0, null, {});
f.text(Z.X(t) + 6, Z.Y(cy) - 6, `${hc.fromBaffleSide}`, { cls: 'c-dim', size: 't-m' });
// 이름표
f.text(Z.X(0), oy2 + dy2 * s2 + 18, `구멍 φ${inp.holeD}(추정) · 프레임 φ${inp.frameD} 점선 · 나사 원 φ${inp.pcd}`, {});
f.text(Z.X(0), oy2 + dy2 * s2 + 36, `가로 점선 = 공기실 바닥(P${r.k}) 윗면 (뒤쪽 숨은선)`, { cls: 'c-mute' });
f.text(Z.X(0), Z.Y(0) - 10, `✕ 12시에 두면 윗변에서 ${fmt(r.screwTop12)}mm (판 두께 ${t} 미만)`, { cls: 'c-bad' });
f.text(Z.X(0), Z.Y(0) - 29, `● 45° 나사: 윗변에서 ${fmt(r.screwTop45)}mm`, { cls: 'c-ink', bold: true });

f.text(10, 26, '유닛을 45° 돌려 장착 (나사가 배플 윗변에서 떨어지게)', { size: 't-l', bold: true });
f.lines(ox2, 420, [
  `구멍 중심: 바깥 위면에서 ${hc.fromOuterTop}mm = 배플 윗변에서 ${hc.fromBaffleTop}mm, 가로 가운데`,
  `(배플 기준 ${hc.fromBaffleSide}mm, 바깥 기준 ${cx}mm). 구멍 지름은 추정값 — 실물로 확인`
], { lh: 17, cls: 'c-ink' });
f.tag('설계 프로그램 기본값(Alpair5 v2, 백로디드 혼) 출력으로 그림', ox2, 470);
f.save();
