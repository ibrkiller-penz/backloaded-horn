// 그림 7-2. 지연 모델의 빗살 응답 (이상 계산) — |1 − e^(−jωτ)| = 2|sin(πfL/c)|, L 1.81m, c 340 (spc 숫자 재현)
'use strict';
const { Fig, pd, logspace, freqPlot, clipRect, C_RULE } = require('./team1-lib');

const L = 1.81, c = C_RULE;
const fig = new Fig('7-2', '그림 7-2. 지연 모델의 빗살 응답', 566);
const x0 = 62, x1 = 700, y0 = 56, y1 = 296;
const P = freqPlot(fig, {
  x0, x1, y0, y1, fmin: 20, fmax: 1000, vmin: -20, vmax: 10,
  xticks: [20, 50, 100, 200, 500, 1000], yticks: [-20, -15, -10, -5, 0, 6], yfmt: v => (v > 0 ? '+' + v : String(v).replace('-', '−')),
  xlabel: '주파수 (Hz, 로그 눈금)', ylabel: '앞+뒤 합 (dB, 앞소리 하나 = 0)', zeroStrong: true,
});
const clip = clipRect(fig, 'p', x0, y0, x1 - x0, y1 - y0);
const H = f => 20 * Math.log10(Math.max(1e-6, 2 * Math.abs(Math.sin(Math.PI * f * L / c))));
const F = logspace(20, 1000, 1400);
fig.path(pd(F.map(f => [P.X(f), P.Y(Math.max(H(f), -40))])), 'c-ink', 2.6, null, clip);

// c/4L
const fq = c / (4 * L);
fig.line(P.X(fq), y0, P.X(fq), y1, 'c-mute', 1.4, '2 4');
fig.circle(P.X(fq), P.Y(H(fq)), 4, 'c-mute', { stroke: false });
fig.text(P.X(fq) + 6, P.Y(-8), `c/4L ${Math.round(fq)}Hz:`, { size: 't-s', cls: 'c-mute' });
fig.text(P.X(fq) + 6, P.Y(-8) + 15, '위상차 270°(직교)', { size: 't-s', cls: 'c-mute' });
fig.text(P.X(fq) + 6, P.Y(-8) + 30, '합은 +3dB', { size: 't-s', cls: 'c-mute' });
// 보강 ▲ / 상쇄 ▼
for (let n = 1; n <= 3; n++) {
  const fp = (2 * n - 1) * c / (2 * L), fd = n * c / L;
  fig.marker('tri', P.X(fp), P.Y(6) - 11, 7, 'c-rear');
  fig.text(P.X(fp), P.Y(6) - 22, `${Math.round(fp)}`, { size: 't-s', bold: true, anchor: 'middle', cls: 'c-rear' });
  fig.marker('tridown', P.X(fd), y1 - 12, 7, 'c-front');
  fig.text(P.X(fd) + 9, y1 - 8, `${Math.round(fd)}`, { size: 't-s', bold: true, cls: 'c-front' });
}
fig.text(P.X(21.5), P.Y(-15), '▲ 보강 (2n−1)·c/2L', { size: 't-m', cls: 'c-rear', bold: true });
fig.text(P.X(21.5), P.Y(-18.3), '▼ 상쇄 n·c/L', { size: 't-m', cls: 'c-front', bold: true });
fig.text(x0, 24, `L_eff = ${L}m, c = ${c} (spc 숫자 재현): 보강·상쇄가 빗살처럼 번갈아 생긴다`, { size: 't-m', bold: true });
fig.text(x0, 44, '단순 지연 모델(높은 대역용). 낮은 대역은 공진의 위상 뒤집힘(그림 7-3)', { size: 't-s', cls: 'c-mute' });

// 아래 띠: 실효 혼 길이 정의 (왼쪽이 앞)
const by = 360;
fig.line(10, by - 14, 710, by - 14, 'c-grid', 1);
fig.text(16, by + 8, '실효 혼 길이', { size: 't-m', bold: true });
const box = { x: 470, y: by + 14, w: 150, h: 130 };
fig.rect(box.x, box.y, box.w, box.h, 'c-board', { fill: false, sw: 6 });
// 유닛 (앞면 위쪽), 개구 (앞면 아래)
const ux = box.x, uy = box.y + 34, mx = box.x, my = box.y + box.h - 22;
fig.rect(ux - 4, uy - 16, 10, 32, 'c-front', { stroke: false });
fig.rect(mx - 4, my - 13, 10, 26, 'c-rear', { stroke: false });
fig.text(ux - 10, uy - 20, '유닛', { size: 't-s', anchor: 'end' });
fig.text(mx - 10, my + 24, '개구', { size: 't-s', cls: 'c-rear', anchor: 'end' });
// 혼 경로 (상자 안, 접힌 길)
const hp = [[ux + 14, uy], [box.x + 40, uy], [box.x + 40, box.y + 18], [box.x + box.w - 18, box.y + 18], [box.x + box.w - 18, box.y + 70], [box.x + 30, box.y + 70], [box.x + 30, my], [mx + 8, my]];
fig.path(pd(hp.slice(1)), 'c-rear', 2.2, '6 4');
fig.line(ux + 8, uy, box.x + 40, uy, 'c-ink', 2.4);
fig.text(box.x + 22, uy + 16, 'b', { size: 't-m', bold: true, anchor: 'middle' });
fig.text(box.x + box.w + 8, box.y + 52, '혼 길이', { size: 't-m', cls: 'c-rear', bold: true });
fig.text(box.x + box.w + 8, box.y + 70, '(주황 점선)', { size: 't-s', cls: 'c-rear' });
// 마이크
const mic = [150, by + 76];
fig.circle(mic[0], mic[1], 9, 'c-ink', { fill: false, sw: 2 });
fig.line(mic[0] - 18, mic[1], mic[0] - 9, mic[1], 'c-ink', 3);
fig.text(mic[0], mic[1] + 28, '마이크(듣는 곳)', { size: 't-s', anchor: 'middle' });
fig.line(mic[0] + 9, mic[1] - 3, ux - 6, uy, 'c-front', 2);
fig.line(mic[0] + 9, mic[1] + 3, mx - 6, my, 'c-rear', 2);
fig.text((mic[0] + ux) / 2, (mic[1] + uy) / 2 - 10, 'a', { size: 't-m', bold: true, cls: 'c-front' });
fig.text((mic[0] + mx) / 2, (mic[1] + my) / 2 + 22, 'c', { size: 't-m', bold: true, cls: 'c-rear' });
fig.text(16, by + 150, 'L_eff = (b + 혼 길이 + c) − a', { size: 't-l', bold: true });
fig.text(16, by + 170, 'a: 유닛→마이크, b: 유닛 뒤→혼 입구, c: 개구 중심→마이크', { size: 't-s' });
fig.tag(8, 558, `이상 계산 — 지연 모델 2|sin(πfL/c)|, 앞·뒤 크기 같음, 관 안 반사 없음, c = ${c}`);
fig.save();
