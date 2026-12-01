// 그림 13-2. 일반 백로디드 혼과 DDBH (개념 곡선) — 모양만 보이는 합성 곡선. 실측·시뮬레이션 아님.
// spc 보고 요약 [3]: 100Hz 이하 평균 약 +5dB(220Hz 크로스 상자), 100~500Hz 피크·딥 감소.
'use strict';
var L = require('./_team3-lib.js');
var s = '';
var x0 = 64, x1 = 700, y0 = 20, y1 = 300;
var X = L.logScale(20, 1000, x0, x1), Y = L.linScale(-24, 9, y1, y0);
function base(f) { var x = Math.pow(f / 55, 4); return 10 * Math.log10(x / (1 + x)); }
function win(f, fc, w) { var u = Math.log(f / fc) / w; return Math.exp(-u * u); }
function rippleBH(f) { return 5 * win(f, 230, 0.55) * Math.sin(2 * Math.PI * f / 118) + 3 * win(f, 62, 0.25); }
function rippleDD(f) { return 1.3 * win(f, 230, 0.55) * Math.sin(2 * Math.PI * f / 118 + 0.6); }
function lift(f) { return 1 / (1 + Math.pow(f / 100, 4)); }
// 100Hz 이하(로그 평균)에서 DDBH − 백로디드 혼 ≈ +5dB 가 되도록 lift 크기를 맞춤
function logMean(fn, a, b) { var n = 400, sum = 0; for (var i = 0; i < n; i++) sum += fn(a * Math.pow(b / a, (i + 0.5) / n)); return sum / n; }
var B = 5 / logMean(lift, 20, 100);
function bh(f) { return base(f) + rippleBH(f); }
function dd(f) { return base(f) + B * lift(f) + rippleDD(f); }
var avg, ml = logMean(lift, 20, 100);
for (var it = 0; it < 20; it++) { avg = logMean(function (f) { return dd(f) - bh(f); }, 20, 100); B += (5 - avg) / ml; }
avg = logMean(function (f) { return dd(f) - bh(f); }, 20, 100);
console.log('lift B', B.toFixed(2), 'avg diff 20-100Hz', avg.toFixed(2));

// 100Hz 이하 영역
s += L.rect(X(20), y0, X(100) - X(20), y1 - y0, 'c-rear stroke-none', ' fill-opacity="0.07"');
s += L.rect(X(100), y0, X(500) - X(100), y1 - y0, 'c-ink stroke-none', ' fill-opacity="0.04"');
s += L.frame({ x0: x0, x1: x1, y0: y0, y1: y1, X: X, Y: Y, xticks: L.freqTicks(20, 1000), minorX: L.minorFreq(20, 1000),
  yticks: [-20, -10, 0].map(function (v) { return [v, (v > 0 ? '+' : '') + v]; }), xlabel: '주파수 (Hz, 로그 축)', ylabel: '상대 레벨 (dB)' });
var pb = L.clampPts(L.curve(bh, 20, 1000, X, Y, 500, true), y0, y1);
var pd = L.clampPts(L.curve(dd, 20, 1000, X, Y, 500, true), y0, y1);
s += L.poly(pb, 'c-mute fill-none', ' stroke-width="2" stroke-dasharray="6 4"');
s += L.poly(pd, 'c-rear fill-none', ' stroke-width="3"');
s += L.text(X(20) + 8, y0 + 18, '100Hz 이하: 평균 약 +5dB', 't-m t-b c-rear');
s += L.text(X(20) + 8, y0 + 35, '(spc 측정 보고, 220Hz 크로스 상자 [3])', 't-s c-ink');
s += L.text((X(100) + X(500)) / 2, y0 + 18, '100~500Hz: 요철이 작아짐', 't-m t-b c-ink', 'middle');
s += L.arrow(X(42), Y(bh(42)) - 4, X(42), Y(dd(42)) + 6, 'c-rear fill-none', 1.5);
// 범례
var ly = y1 + 58;
s += L.line(10, ly - 5, 44, ly - 5, 'c-mute', ' stroke-width="2" stroke-dasharray="6 4"');
s += L.text(50, ly, '일반 백로디드 혼', 't-m c-ink');
s += L.line(150, ly - 5, 184, ly - 5, 'c-rear', ' stroke-width="3"');
s += L.text(190, ly, 'DDBH (댐프 덕트)', 't-m t-b c-ink');
s += L.tag(10, ly + 22, '개념도(실측 아님). 효과는 spc 측정·청감 보고 요약 [3] — 모양만 그린 곡선이며 특정 상자의 특성이 아님');

L.write('13-2', L.svg('13-2', '일반 백로디드 혼과 DDBH (개념 곡선)', ly + 34, s,
  '개념 곡선: 일반 백로디드 혼(회색 점선)은 100~500Hz에 요철이 크고, DDBH(주황 굵은 선)는 100Hz 이하 평균이 약 5dB 높고 100~500Hz 요철이 작다.'));
