// 그림 22-3. 백로디드 혼 임피던스 곡선 읽기 (개념) — 모양만 보이는 합성 곡선(실측 아님)
// 핵심: 혼 첫 공진 f1 에서는 콘이 억눌려 전기 임피던스가 골. 피크는 그 양옆 (engineering-check §9)
'use strict';
var L = require('./_team3-lib.js');
function peak(f, fi, A, Q) { var u = f / fi - fi / f; return A / (1 + Q * Q * u * u); }
function Z(f, P) { var z = 6.4; P.forEach(function (p) { z += peak(f, p[0], p[1], p[2]); }); return z + 6.4 * Math.pow(f / 1600, 1.3); }
var before = [[34, 24, 2.6], [108, 20, 3.0], [290, 5, 3.0]];
var after = [[36, 15, 2.2], [102, 12, 2.6], [300, 2.5, 2.8]];
var s = '';
var x0 = 64, x1 = 700, y0 = 20, y1 = 300;
var X = L.logScale(10, 1000, x0, x1), Y = L.logScale(4, 60, y1, y0);
s += L.frame({ x0: x0, x1: x1, y0: y0, y1: y1, X: X, Y: Y, xticks: L.freqTicks(10, 1000), minorX: L.minorFreq(10, 1000),
  yticks: [[5, '5'], [10, '10'], [20, '20'], [50, '50']], xlabel: '주파수 (Hz, 로그 축)', ylabel: '임피던스 (Ω, 로그 축)' });
s += L.poly(L.curve(function (f) { return Z(f, before); }, 10, 1000, X, Y, 500, true), 'c-mute fill-none', ' stroke-width="2" stroke-dasharray="6 4"');
s += L.poly(L.curve(function (f) { return Z(f, after); }, 10, 1000, X, Y, 500, true), 'c-rear fill-none', ' stroke-width="3"');
// 튜닝 후 곡선의 극값 찾기
var pts = [];
for (var i = 0; i <= 2000; i++) { var f = 10 * Math.pow(100, i / 2000); pts.push([f, Z(f, after)]); }
var maxima = [], minima = [];
for (i = 1; i < pts.length - 1; i++) {
  if (pts[i][1] > pts[i - 1][1] && pts[i][1] >= pts[i + 1][1]) maxima.push(pts[i]);
  if (pts[i][1] < pts[i - 1][1] && pts[i][1] <= pts[i + 1][1]) minima.push(pts[i]);
}
console.log('maxima', maxima.map(function (p) { return p[0].toFixed(0) + '/' + p[1].toFixed(1); }).join(' '), 'minima', minima.map(function (p) { return p[0].toFixed(0); }).join(' '));
maxima.forEach(function (p, k) {
  s += L.marker('triangle', X(p[0]), Y(p[1]) - 12, 6, 'c-rear stroke-none');
  if (k < 2) s += L.text(X(p[0]), Y(p[1]) - 24, '피크', 't-s t-b c-rear', 'middle');
});
var dip = minima.filter(function (p) { return p[0] > maxima[0][0] && p[0] < maxima[1][0]; })[0];
s += L.marker('tri-down', X(dip[0]), Y(dip[1]) + 16, 7, 'c-front stroke-none');
s += L.text(X(dip[0]), Y(dip[1]) + 40, 'f1 단서 (두 피크 사이 골)', 't-m t-b c-front', 'middle');
s += L.text(X(dip[0]), Y(dip[1]) + 57, 'f1에서 혼이 콘을 붙잡음 → 임피던스 골', 't-s c-ink', 'middle');
s += L.text(X(200), Y(Z(200, after)) + 20, '중역 평탄부', 't-s c-mute', 'middle');
s += L.text(X(900), Y(Z(900, after)) - 12, '고역 상승', 't-s c-mute', 'end');
var ly = y1 + 58;
s += L.line(10, ly - 5, 44, ly - 5, 'c-mute', ' stroke-width="2" stroke-dasharray="6 4"');
s += L.text(50, ly, '튜닝 전', 't-m c-ink');
s += L.line(130, ly - 5, 164, ly - 5, 'c-rear', ' stroke-width="3"');
s += L.text(170, ly, '튜닝 후 (흡음재·덕트 조정 등 — 피크 높이·위치가 바뀜)', 't-m c-ink');
s += L.text(10, ly + 20, '▲ 피크는 골 양옆에 생김. "가장 낮은 피크 = f1"이 아니라 "저역 두 피크 사이 골 = f1 단서"로 읽음.', 't-s c-ink');
s += L.tag(10, ly + 40, '개념도(실측 아님) — 모양만 그린 곡선. 실제 곡선은 Hornresp 임피던스와 겹쳐 확인');
L.write('22-3', L.svg('22-3', '백로디드 혼 임피던스 곡선 읽기 (개념)', ly + 52, s,
  '개념도: 백로디드 혼 임피던스 곡선은 저역에 피크가 여러 개 있고, 가장 낮은 두 피크 사이의 골이 혼 첫 공진 f1의 단서다. 튜닝 전(회색 점선)과 후(주황) 두 곡선.'));
