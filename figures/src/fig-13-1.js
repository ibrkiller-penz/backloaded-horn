// 그림 13-1. DDBH 단면 — 설계 프로그램 DDBH 기본값(Alpair5 v2, 12mm)을 축척 그대로 + 덕트 확대
'use strict';
const { Fig, loadEngine, drawSection } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'DDBH', t: 12 });
const t = r.input.t, d = r.duct, sd = r.input.sd;
const f = new Fig('13-1', '그림 13-1. DDBH 단면', 520);

// 왼쪽: 전체 단면
const s = 1.0, ox = 52, oy = 40;
const A = drawSection(f, r, { s, ox, oy, mouthLen: 30 });
const L = A.X(-t), R = A.X(r.Di + t), B = A.Y(r.Hi + t), T = A.Y(-t);
r.channels.forEach(c => f.text(R + 6, A.Y(c.yc) + 4, String(c.i), { cls: 'c-mute' }));
f.text(R + 6, T - 6, '칸', { cls: 'c-mute' });
f.dimH(L, R, B + 16, `깊이 D ${r.input.D}`, { ext: [B + 2, B + 2] });
f.text(L, T - 8, `외형 ${r.outer.W} × ${r.outer.H} × ${r.outer.D}mm`, { cls: 'c-mute' });

// 확대 영역 표시
const xa = -60, xb = 150, ya = 222, yb = r.Hi + t;
f.rect(A.X(xa + 48), A.Y(ya), (xb - xa - 48) * s, (yb - ya) * s, 'c-ink fill-none', { w: 0.8, dash: '4 3' });

// 오른쪽: 덕트 확대 (클립)
const S = 1.6, ix = 362, iy = 62;
const iox = ix - (xa + t) * S, ioy = iy - (ya + t) * S;
const iw = (xb - xa) * S, ih = (yb - ya) * S;
f.defs.push(`<clipPath id="clip-13-1"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih + 2}"/></clipPath>`);
f.line(A.X(xb), A.Y(ya), ix + iw, iy, 'c-ink', { w: 0.5, dash: '2 3' });
f.raw('<g clip-path="url(#clip-13-1)">');
f.crop = { x0: ix, y0: iy, x1: ix + iw, y1: iy + ih + 2 };
const Z = drawSection(f, r, { s: S, ox: iox, oy: ioy, mouthArrow: false });
f.raw('</g>'); f.crop = null;
f.text(ix, iy - 10, '확대: 덕트 부분', { size: 't-m', bold: true });
// 개구 화살표
const my = Z.Y(r.Hi - d.h / 2);
f.arrow(Z.X(20), my, Z.X(-t) - 40, my, 'c-rear', { w: 3 });
// 덕트 높이 hd
f.dimV(Z.Y(r.Hi - d.h), Z.Y(r.Hi), Z.X(-t) - 12, `hd ${d.h}`, { ext: [Z.X(-t) - 2, Z.X(-t) - 2], side: 'left', dy: -12 });
// 덕트 길이 Ld
f.dimH(Z.X(0), Z.X(d.rect.x1), Z.Y(d.rect.y0) - 16, `Ld ${r.input.ductLen}mm`, { ext: [Z.Y(d.rect.y0) - 2, Z.Y(d.rect.y0) - 2] });
// 덕트판 이름
{
  const px = Z.X(d.rect.x1 * 0.8), py = Z.Y(d.rect.y1);
  f.line(px, py - 6, px, iy + ih + 12, 'c-ink', { w: 0.6 });
  f.circle(px, py - 6, 2, 'c-ink stroke-none');
  f.text(px + 4, iy + ih + 26, '덕트판 (개구 쪽 벽에 붙음)', { size: 't-m', bold: true, anchor: 'end' });
}
f.text(Z.X(d.rect.x1) + 10, Z.Y(r.Hi - d.h / 2) - 6, '덕트', { size: 't-m', bold: true, cls: 'c-ink' });
f.text(Z.X(r.Di * 0 + 104), Z.Y(r.channels[5].yT) + 18, '칸 6', { cls: 'c-ink', size: 't-m', bold: true });

// 설명
const ly = iy + ih + 64;
f.lines(ix, ly, [
  `덕트 면적 Ad = Sd × 1.5 (≤ 개구 × 0.5)`,
  `  → 이 설계: ${d.h} × ${r.Wi}mm = ${d.area.toFixed(1)}cm² (Sd × ${(d.area / sd).toFixed(2)})`,
  `덕트 길이 10cm 기준 (0~20cm 조정)`,
  `덕트 공기 속도 ≈ 콘 속도 × Sd/Ad = ${r.ductSpeedRatio.toFixed(2)}배`,
  `개구가 칸 6 높이 ${r.channels[5].h}mm → 덕트 높이 ${d.h}mm로 좁아짐`
], { lh: 18 });
f.text(L, B + 46, `중심선(주황 점선) 혼 길이 ≈ ${(Math.round(r.L / 10) / 100).toFixed(2)}m — 덕트판 끝을 돌아 나감`, { cls: 'c-ink' });
f.tag('설계 프로그램 DDBH 기본값(Alpair5 v2)을 축척 그대로 그림', L, B + 66);
f.save();
