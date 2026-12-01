// 그림 21-2. 꺾임과 실제 교차점 (근사 계산 곡선)
// 슈퍼트위터 + 콘덴서 1개(1차 하이패스): |H| = x/√(1+x²), x = f/fc, fc = 1/(2πRC). R 8Ω, C 1µF, 능률 차 +12dB.
'use strict';
var L = require('./_team3-lib.js');
var R = 8, C = 1e-6, dB = 12;
var fc = 1 / (2 * Math.PI * R * C);
function st(f) { var x = f / fc; return dB + 20 * Math.log10(x / Math.sqrt(1 + x * x)); }
// 교차점: st(f) = 0
var lo = 1000, hi = fc;
for (var i = 0; i < 80; i++) { var m = Math.sqrt(lo * hi); if (st(m) > 0) hi = m; else lo = m; }
var fx = lo, oct = Math.log2(fc / fx);
console.log('fc', fc.toFixed(0), 'cross', fx.toFixed(0), 'octaves below', oct.toFixed(2));
[0.33, 0.68, 1, 1.5].forEach(function (u) { console.log(u + 'uF', (1 / (2 * Math.PI * R * u * 1e-6) / 1000).toFixed(1) + 'kHz'); });
var s = '';
var x0 = 64, x1 = 700, y0 = 20, y1 = 290;
var X = L.logScale(1000, 40000, x0, x1), Y = L.linScale(-12, 16, y1, y0);
s += L.frame({ x0: x0, x1: x1, y0: y0, y1: y1, X: X, Y: Y, xticks: L.freqTicks(1000, 40000), minorX: L.minorFreq(1000, 40000),
  yticks: [[-12, '−12'], [-6, '−6'], [0, '0'], [6, '+6'], [12, '+12']], xlabel: '주파수 (Hz, 로그 축)', ylabel: '상대 SPL (dB)' });
// 아래쪽 옅은 빨강 띠 (낮은 주파수 쪽: 슈퍼트위터 부담)
s += L.rect(X(1000), y1 - 18, X(fx) - X(1000), 18, 'c-bad stroke-none', ' fill-opacity="0.16"');
s += L.text(X(1000) + 6, y1 - 5, '← 슈퍼트위터 권장 하한 아래 (데이터시트 확인)', 't-s c-bad');
// 꺾임 세로 점선
s += L.line(X(fc), y0, X(fc), y1, 'c-accent', ' stroke-width="1.5" stroke-dasharray="5 4"');
s += L.text(X(fc) - 6, y0 + 16, '꺾임 ' + (fc / 1000).toFixed(1) + 'kHz', 't-m t-b c-accent', 'end');
s += L.text(X(fc) - 6, y0 + 32, '1/(2π × 8Ω × 1µF)', 't-s c-accent', 'end');
// 풀레인지 (평탄 가정)
s += L.line(X(1000), Y(0), X(40000), Y(0), 'c-front', ' stroke-width="3"');
s += L.text(X(1200), Y(0) - 8, '풀레인지 (평탄 가정, 0dB)', 't-m t-b c-front');
// 슈퍼트위터
s += L.poly(L.clampPts(L.curve(st, 1000, 40000, X, Y, 300, true), y0, y1), 'c-rear fill-none', ' stroke-width="3"');
s += L.text(X(1150), Y(11), '슈퍼트위터 + 1µF, 8Ω (능률 +12dB)', 't-m t-b c-rear');
s += L.arrow(X(4000), Y(10), X(9000), Y(st(9000)) + 2, 'c-rear fill-none', 1.2);
s += L.text(X(2300), Y(st(2300)) + 22, '−6dB/oct', 't-s c-rear', 'middle');
// 교차점
s += L.circle(X(fx), Y(0), 8, 'c-ink fill-none', ' stroke-width="2.5"');
s += L.text(X(fx), Y(0) + 26, '실제 교차 ≈ ' + (fx / 1000).toFixed(1) + 'kHz', 't-m t-b c-ink', 'middle');
// 옥타브 화살표
var ay = Y(-6);
s += L.arrow(X(fc), ay, X(fx) + 4, ay, 'c-ink fill-none', 1.3);
s += L.text((X(fx) + X(fc)) / 2, ay - 6, '약 ' + oct.toFixed(1) + '옥타브 아래', 't-m c-ink', 'middle');
var ly = y1 + 56;
s += L.text(10, ly, '실제 교차 ≈ 꺾임의 1~2옥타브 아래 → 콘덴서 값은 계산을 출발점으로 들으며 고름', 't-m c-ink');
s += L.tag(10, ly + 22, '근사 계산 곡선: 두 유닛 평탄 가정, 능률 차 12dB 예, 슈퍼트위터 자체 롤오프 무시(실제 교차는 이보다 위)');
L.write('21-2', L.svg('21-2', '꺾임과 실제 교차점 (근사 계산 곡선)', ly + 34, s,
  '근사 계산: 8Ω 슈퍼트위터에 1µF를 달면 꺾임은 약 20kHz지만, 능률이 12dB 높아 풀레인지와 실제로 만나는 점은 약 5.2kHz로 꺾임보다 약 2옥타브 아래다.'));
