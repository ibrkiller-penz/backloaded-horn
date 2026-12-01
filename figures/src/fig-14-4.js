// 그림 14-4. 합성 응답 비교 (개념 곡선)
// 모양만 보이기 위한 단순 지연 모형: 앞소리 1 + 뒷소리 −g(f)·e^(−jωL/c) (극성 반전·지연).
// g(f) 는 뒷소리가 의미 있는 대역만 남기는 임의의 종 모양 가중치. 두 혼을 쓰면 각 혼이 절반씩.
'use strict';
var L = require('./_team3-lib.js');
var c = L.C, LA = 1.5, LB = 2.5;
function g(f) { var u = Math.log(f / 180); return 0.85 * Math.exp(-u * u); }
function resp(f, parts) {
  var re = 1, im = 0, w = 2 * Math.PI * f;
  parts.forEach(function (p) { var ph = w * p[0] / c; re -= p[1] * g(f) * Math.cos(ph); im += p[1] * g(f) * Math.sin(ph); });
  return 10 * Math.log10(re * re + im * im);
}
var s = '';
var x0 = 64, x1 = 700, y0 = 20, y1 = 290;
var X = L.logScale(20, 1000, x0, x1), Y = L.linScale(-20, 8, y1, y0);
s += L.frame({ x0: x0, x1: x1, y0: y0, y1: y1, X: X, Y: Y, xticks: L.freqTicks(20, 1000), minorX: L.minorFreq(20, 1000),
  yticks: [-20, -10, 0].map(function (v) { return [v, String(v)]; }), xlabel: '주파수 (Hz, 로그 축)', ylabel: '상대 레벨 (dB)' });
function draw(parts, cls, attr) { return L.poly(L.clampPts(L.curve(function (f) { return resp(f, parts); }, 20, 1000, X, Y, 700, true), y0, y1), cls, attr); }
s += draw([[LA, 1]], 'c-mute fill-none', ' stroke-width="1.6" stroke-dasharray="3 3"');
s += draw([[LB, 1]], 'c-mute fill-none', ' stroke-width="1.6"');
s += draw([[LA, 0.5], [LB, 0.5]], 'c-rear fill-none', ' stroke-width="3.2"');
// 가장 깊은 골 비교
function minIn(parts, a, b) { var m = 99; for (var i = 0; i <= 400; i++) { var f = a * Math.pow(b / a, i / 400); m = Math.min(m, resp(f, parts)); } return m; }
var mA = minIn([[LA, 1]], 60, 600), mB = minIn([[LB, 1]], 60, 600), mS = minIn([[LA, 0.5], [LB, 0.5]], 60, 600);
console.log('deepest dip A', mA.toFixed(1), 'B', mB.toFixed(1), 'sum', mS.toFixed(1));
var ly = y1 + 58;
s += L.line(10, ly - 5, 44, ly - 5, 'c-mute', ' stroke-width="1.6" stroke-dasharray="3 3"');
s += L.text(50, ly, '혼 A만 (짧은 혼)', 't-m c-ink');
s += L.line(200, ly - 5, 234, ly - 5, 'c-mute', ' stroke-width="1.6"');
s += L.text(240, ly, '혼 B만 (긴 혼)', 't-m c-ink');
s += L.line(380, ly - 5, 414, ly - 5, 'c-rear', ' stroke-width="3.2"');
s += L.text(420, ly, '둘을 합친 응답 — 골이 얕아짐', 't-m t-b c-ink');
s += L.tag(10, ly + 22, '개념도(실측 아님) — 단순 지연 모형으로 모양만 그림(길이 비 3:5 예). 실제 혼의 공진·확대는 넣지 않음');
L.write('14-4', L.svg('14-4', '합성 응답 비교 (개념 곡선)', ly + 34, s,
  '개념 곡선: 혼 하나만 쓰면 특정 주파수에 깊은 골이 생기고, 길이가 다른 두 혼을 합치면 골이 서로 다른 곳에 생겨 합친 응답의 골이 얕아진다.'));
