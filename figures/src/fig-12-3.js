// 그림 12-3. 실례 산점도 — 혼 길이와 개구/스로트 비
// spc 목표선: 5 + (L − 1.2)/1.4 × 3 (1.2m 5배 ~ 2.6m 8배), ±1.5 띠. 범위 밖은 설계 프로그램처럼 5~8로 묶음(점선)
'use strict';
var L = require('./_team3-lib.js');
var E = require(L.ENGINE);
var def = E.computeDesign({});
var s = '';
var x0 = 60, x1 = 700, y0 = 20, y1 = 330;
var X = L.linScale(1.0, 3.0, x0, x1), Y = L.linScale(3, 13, y1, y0);
s += L.frame({ x0: x0, x1: x1, y0: y0, y1: y1, X: X, Y: Y,
  xticks: [1.0, 1.5, 2.0, 2.5, 3.0].map(function (v) { return [v, v.toFixed(1)]; }),
  minorX: [1.25, 1.75, 2.25, 2.75],
  yticks: [3, 5, 7, 9, 11, 13].map(function (v) { return [v, String(v)]; }),
  xlabel: '혼 길이 L (m)', ylabel: '개구/스로트 면적비', ylabelOff: 34 });
function target(Lm) { return 5 + (Lm - 1.2) / 1.4 * 3; }
function targetClamped(Lm) { return Math.min(8, Math.max(5, target(Lm))); }
// 띠 (근거 범위 1.2~2.6m 실선, 밖은 점선)
var band = [], bandLo = [];
for (var i = 0; i <= 40; i++) { var l = 1.2 + 1.4 * i / 40; band.push([X(l), Y(target(l) + 1.5)]); bandLo.unshift([X(l), Y(target(l) - 1.5)]); }
s += L.polyZ(band.concat(bandLo), 'c-rear stroke-none', ' fill-opacity="0.16"');
s += L.line(X(1.2), Y(5), X(2.6), Y(8), 'c-rear', ' stroke-width="2"');
s += L.line(X(1.0), Y(5), X(1.2), Y(5), 'c-rear', ' stroke-width="1.5" stroke-dasharray="4 3"');
s += L.line(X(2.6), Y(8), X(3.0), Y(8), 'c-rear', ' stroke-width="1.5" stroke-dasharray="4 3"');
[[1.2, 5], [2.6, 8]].forEach(function (p) { s += L.circle(X(p[0]), Y(p[1]), 3, 'c-rear stroke-none'); });
s += L.text(X(2.6) + 4, Y(8) + 16, 'spc 목표 2.6m → 8배', 't-s c-rear');
s += L.text(X(1.2) + 6, Y(5) + 30, 'spc 목표 1.2m → 5배 [2]', 't-s c-rear');
s += L.text(X(2.3), Y(target(2.3) - 1.5) + 16, '목표 ± 1.5 (설계 프로그램 초록 범위)', 't-s c-mute', 'middle');
s += L.text(X(3.0) - 8, Y(3.5), '점선: 1.2~2.6m 밖은 5배·8배로 묶음 (설계 프로그램 규칙)', 't-s c-mute', 'end');
// 점
var pts = [
  { n: 'D-55', L: 2.699, r: 2012.4 / 176.4, sh: 'circle', lab: [8, 4, 'start'] },
  { n: 'D-58', L: 2.921, r: 1897 / 216, sh: 'circle', lab: [0, -12, 'middle'] },
  { n: 'D-101s', L: 2.42, r: 390 / 42, sh: 'circle', lab: [-8, 4, 'end'] },
  { n: 'FE88-Sol', L: 1.70, r: 206 / 30, sh: 'square', lab: [8, 4, 'start'] },
  { n: 'DDBH-B08-ML', L: 1.31, r: 129.2 / 24.48, sh: 'triangle', lab: [-8, -10, 'end'] },
  { n: '기본값', L: def.Lm, r: def.mouthRatio, sh: 'star', lab: [9, 16, 'start'] }
];
pts.forEach(function (p) {
  var x = X(p.L), y = Y(p.r);
  s += L.marker(p.sh, x, y, p.sh === 'star' ? 7 : 5, 'c-ink stroke-none');
  s += L.text(x + p.lab[0], y + p.lab[1], p.n + ' ' + p.r.toFixed(1), 't-m c-ink', p.lab[2]);
  console.log(p.n, p.L, p.r.toFixed(2));
});
// 무리 표시
s += L.rect(X(2.33), Y(12.1), X(3.0) - X(2.33) - 4, Y(8.2) - Y(12.1), 'c-ink fill-none', ' rx="10" stroke-width="1" stroke-dasharray="2 3"');
s += L.text(X(2.66), Y(12.1) - 6, '나가오카 ≈ 10배', 't-s t-b c-ink', 'middle');
s += L.rect(X(1.2), Y(7.6), X(1.82) - X(1.2), Y(4.4) - Y(7.6), 'c-ink fill-none', ' rx="10" stroke-width="1" stroke-dasharray="2 3"');
s += L.text(X(1.51), Y(7.6) - 6, 'Fostex·spc ≈ 5~7배', 't-s t-b c-ink', 'middle');
var ny = y1 + 54;
s += L.text(10, ny, '● 나가오카 작품 [8][10~12]   ■ Fostex 예제 [14]   ▲ DDBH 예제 [27]   ★ 설계 프로그램 기본값', 't-s c-ink');
s += L.text(10, ny + 17, 'DDBH는 개구를 Sd × 3~6으로 따로 판정하므로 이 목표선은 참고용.', 't-s c-mute');
ny += 17;
s += L.text(10, ny + 17, '기본값 ' + def.mouthRatio.toFixed(1) + '배 — ' + def.Lm.toFixed(3) + 'm의 목표 ' + def.mouthRatioTarget.toFixed(1) + ' ± 1.5 안. 비 = 개구 면적 ÷ 스로트 면적(계산).', 't-s c-mute');

L.write('12-3', L.svg('12-3', '실례 산점도 — 혼 길이와 개구/스로트 비', ny + 28, s,
  '가로 혼 길이, 세로 개구/스로트 면적비. spc 목표선(1.2m 5배~2.6m 8배)과 ±1.5 띠 위에 나가오카 작품(약 10배), Fostex·DDBH 예제와 설계 프로그램 기본값(5~7배)을 찍은 산점도.'));
