// 그림 12-5. 중심선 길이 재기 — 설계 프로그램 기본값의 꺾임 하나(칸 4 → 칸 5, 배플 쪽)를 확대
'use strict';
const { Fig, loadEngine, drawSection } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const t = r.input.t;
const I = 4; // 위 칸 번호 (칸 4 → 칸 5 꺾임)
const cU = r.channels[I - 1], cD = r.channels[I], P = r.partitions[I - 1], g = r.gaps[I], tx = r.turnX[I];
const f = new Fig('12-5', '그림 12-5. 중심선 길이 재기', 470);

// 확대 영역 (내부 좌표)
const xa = -40, xb = 130, ya = cU.yT - 18, yb = cD.yB + t + 8;
const S = 2.0, ix = 24, iy = 70;
const iw = (xb - xa) * S, ih = (yb - ya) * S;
const ox = ix - (xa + t) * S, oy = iy - (ya + t) * S;
f.defs.push(`<clipPath id="clip-12-5"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}"/></clipPath>`);
f.raw('<g clip-path="url(#clip-12-5)">');
f.crop = { x0: ix, y0: iy, x1: ix + iw, y1: iy + ih };
const { X, Y } = drawSection(f, r, { s: S, ox, oy, pathLine: false, mouthArrow: false, unit: false });
f.raw('</g>'); f.crop = null;
f.rect(ix, iy, iw, ih, 'c-mute fill-none', { w: 0.8, dash: '4 3' });

// 중심선: 위 칸 중심 → 꺾임 틈 가운데 수직 → 아래 칸 중심
const yU = Y(cU.yc), yD = Y(cD.yc), xT = X(tx);
f.arrowPath([[ix + iw - 2, yU], [xT, yU], [xT, yD], [ix + iw - 8, yD]], 'c-rear', { w: 2.4, dash: '7 4' });
[[xT, yU], [xT, yD]].forEach(p => f.circle(p[0], p[1], 4, 'c-rear stroke-none'));

// 칸 높이 치수
const dx = ix + iw + 12;
f.dimV(Y(cU.yT), Y(cU.yB), dx, `h_i = ${cU.h}`, { ext: [ix + iw - 30, ix + iw - 30] });
f.dimV(Y(cD.yT), Y(cD.yB), dx, `h_i+1 = ${cD.h}`, { ext: [ix + iw - 30, ix + iw - 30] });
f.text(dx + 4, Y(cU.yc) + 20, `(칸 ${I})`, { cls: 'c-dim' });
f.text(dx + 4, Y(cD.yc) + 20, `(칸 ${I + 1})`, { cls: 'c-dim' });
// 꺾임 간격 g
const gy = Y(P.y0 + t / 2);
f.dimH(X(0), X(P.x0), gy, null, {});
f.text(X(tx + 4), gy - 8, `g = ${g}`, { size: 't-m', bold: true, cls: 'c-dim' });
// g/2
f.dimH(X(0), xT, Y(cD.yB) - 14, `g/2`, { label: 'above' });
// 수직 선분 길이
f.text(xT + 10, (yU + yD) / 2 + 30, `${cD.yc - cU.yc}mm`, { size: 't-m', bold: true, cls: 'c-rear' });
f.text(xT + 10, (yU + yD) / 2 + 46, '(세로 선분)', { cls: 'c-mute' });
// 이름표
f.text(X(60), yU - 6, `칸 ${I} 중심선 (가로)`, { cls: 'c-ink' });
f.text(X(60), yD - 6, `칸 ${I + 1} 중심선 (가로)`, { cls: 'c-ink' });
f.text(X(-t) - 4, iy + ih + 18, '배플', { cls: 'c-mute' });
f.text(X(P.x0) + 6, gy + 24, `칸막이 P${I} 끝`, { cls: 'c-mute' });

// 오른쪽 설명
const rx = 474;
f.text(rx, 92, '혼 길이 = 모든 중심선 선분의 합', { size: 't-m', bold: true });
f.lines(rx, 116, [
  '칸마다 가로 선분(칸 높이의 가운데)과',
  '꺾임마다 세로 선분을 차례로 더합니다.',
], { lh: 18 });
f.text(rx, 172, 'g = (h_i + h_i+1) / 2', { size: 't-m', bold: true });
f.text(rx, 190, '(설계 프로그램 규칙)', { cls: 'c-mute' });
f.lines(rx, 214, [
  `이 그림(기본값 칸 ${I}→${I + 1}):`,
  `g = (${cU.h} + ${cD.h}) / 2 = ${g}mm`,
  `세로 선분 = ${cD.yc} − ${cU.yc} = ${cD.yc - cU.yc}mm`,
  `꺾임 중심선은 배플에서 g/2 = ${tx}mm`,
  `전체 합 L = ${(r.L / 1000).toFixed(3)}m`
], { lh: 18 });

// 위치 안내 썸네일
const ts = 0.36, tox = 500, toy = 330;
const th = drawSection(f, r, { s: ts, ox: tox, oy: toy, mouthArrow: false, unit: false });
f.rect(th.X(xa), th.Y(ya), (xb - xa) * ts, (yb - ya) * ts, 'c-ink fill-none', { w: 1.2 });
f.text(tox + (r.Di + 2 * t) * ts + 10, toy + 20, '확대한 곳', { cls: 'c-mute' });
f.text(tox + (r.Di + 2 * t) * ts + 10, toy + 36, '(왼쪽 = 앞)', { cls: 'c-mute' });

f.text(ix, 30, '꺾임 하나를 크게 — 위 칸에서 아래 칸으로 넘어가는 중심선', { size: 't-m', bold: true });
f.tag('설계 프로그램 기본값(Alpair5 v2, 백로디드 혼) 치수로 그림', ix, 50);
f.save();
