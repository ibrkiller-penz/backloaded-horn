// 그림 9-1. 필요한 개구 vs 실제 개구 (축척 비교)
// Sm = (c/2f)²/π (둘레 = 파장), 바닥 위는 거울상으로 ½. 실제 개구: D-55 2012cm², FE88-Sol 206cm², 기본값(엔진) 121cm².
'use strict';
const { Fig, engine, C_PHYS } = require('./team1-lib');

const d = engine().computeDesign({});
const f = 50;
const SmFree = Math.pow(C_PHYS / (2 * f), 2) / Math.PI;   // m²
const SmFloor = SmFree / 2;
const items = [
  { name: 'D-55 개구', S: 0.2012 },
  { name: 'FE88-Sol 예제', S: 0.0206 },
  { name: '설계 프로그램 기본값', S: d.opening.area / 1e4 },
];
const fig = new Fig('9-1', '그림 9-1. 필요한 개구 vs 실제 개구', 500);
const k = 160, gy = 446, gx = 36;   // 160 px/m
const side = S => Math.sqrt(S) * k;
fig.line(16, gy, 704, gy, 'c-ink', 1.5);
fig.text(16, gy + 18, '같은 축척 (바닥선)', { size: 't-s', cls: 'c-mute' });

// 큰 정사각형 (자유 공간)
const a1 = side(SmFree), a2 = side(SmFloor);
fig.rect(gx, gy - a1, a1, a1, 'c-mute', { fo: 0.14, sw: 1.4 });
fig.rect(gx, gy - a2, a2, a2, 'c-ink', { fill: false, sw: 1.6, dash: '7 5' });
// 실제 개구
const aD = side(items[0].S), aF = side(items[1].S), aB = side(items[2].S);
fig.rect(gx, gy - aD, aD, aD, 'c-rear', { fo: 0.4, sw: 1.6 });
const xF = gx + aD + 12, xB = xF + aF + 12;
fig.rect(xF, gy - aF, aF, aF, 'c-rear', { stroke: false });
fig.rect(xB, gy - aB, aB, aB, 'c-ink', { fill: false, sw: 1.6 });

// 이름표 (오른쪽 열) + 지시선
const lx = 372;
const lab = (y, l1, l2, tx, ty, cls) => {
  fig.text(lx, y, l1, { size: 't-m', bold: true, cls: cls || 'c-ink' });
  if (l2) fig.text(lx, y + 17, l2, { size: 't-s' });
  fig.line(lx - 6, y - 5, tx, ty, 'c-dim', 1);
  fig.circle(tx, ty, 2.5, 'c-dim', { stroke: false });
};
const m = v => v.toFixed(2);
lab(150, `${SmFree.toFixed(1)}m² — 자유 공간 기준`, `50Hz 진짜 혼 최소 개구, 한 변 ${m(Math.sqrt(SmFree))}m`, gx + a1 - 20, gy - a1 + 20);
lab(214, `${SmFloor.toFixed(1)}m² — 바닥 위 기준 (점선)`, `한 변 ${m(Math.sqrt(SmFloor))}m`, gx + a2 - 14, gy - a2 + 14);
lab(276, `D-55 개구 ${items[0].S.toFixed(2)}m²`, `한 변 ${m(Math.sqrt(items[0].S))}m`, gx + aD - 10, gy - aD + 10, 'c-rear');
lab(330, `FE88-Sol 예제 ${Math.round(items[1].S * 1e4)}cm²`, `한 변 ${Math.round(Math.sqrt(items[1].S) * 100)}cm`, xF + aF / 2, gy - aF / 2, 'c-rear');
lab(384, `설계 프로그램 기본값 ${Math.round(items[2].S * 1e4)}cm²`, `한 변 ${Math.round(Math.sqrt(items[2].S) * 100)}cm (테두리만)`, xB + aB / 2, gy - aB / 2);

// 사람 실루엣 170cm
const px = 664, ph = 1.7 * k, top = gy - ph;
const hr = ph * 0.065;
fig.circle(px, top + hr, hr, 'c-mute', { stroke: false, fo: 0.55 });
fig.poly([[px - ph * 0.11, top + hr * 2.4], [px + ph * 0.11, top + hr * 2.4], [px + ph * 0.13, top + ph * 0.52], [px + ph * 0.07, top + ph * 0.52],
  [px + ph * 0.07, gy], [px + ph * 0.01, gy], [px, top + ph * 0.56], [px - ph * 0.01, gy], [px - ph * 0.07, gy], [px - ph * 0.07, top + ph * 0.52],
  [px - ph * 0.13, top + ph * 0.52]], 'c-mute', { stroke: false, fo: 0.55 });
fig.line(px + 40, top, px + 40, gy, 'c-dim', 1);
fig.line(px + 34, top, px + 46, top, 'c-dim', 1);
fig.text(px, top - 8, '키 170cm', { size: 't-s', anchor: 'middle' });

fig.text(16, 26, `50Hz에서 "진짜 혼"으로 동작하려면 개구가 이만큼 커야 한다 (둘레 = 파장)`, { size: 't-m', bold: true });
fig.text(16, 46, `Sm = (c/2f)²/π, c = ${C_PHYS}`, { size: 't-s', cls: 'c-mute' });
fig.tag(8, 490, `이상 계산 — 개구 둘레 = 파장 조건, 바닥 위는 거울상으로 필요 면적 ½, c = ${C_PHYS}`);
fig.save();
console.log(SmFree.toFixed(3), Math.sqrt(SmFree).toFixed(3), SmFloor.toFixed(3), Math.sqrt(SmFloor).toFixed(3));
