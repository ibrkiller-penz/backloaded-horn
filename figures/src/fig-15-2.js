// 그림 15-2. 판 공진 — 크기와 두께 (근사 계산 곡선)
// engine.plateFreq(네 변 단순 지지)와 engine.plateFreqSSSF(세 변 지지 + 한 변 자유, 칸막이)를 그대로 씀. E 9GPa, ρ 680, ν 0.3
'use strict';
var L = require('./_team3-lib.js');
var E = require(L.ENGINE);
var r = E.computeDesign({});
var s = '';
var x0 = 70, x1 = 640, y0 = 20, y1 = 330;
var X = L.linScale(0.12, 0.6, x0, x1), Y = L.logScale(50, 3000, y1, y0);
// fx × 2 띠 400~600Hz
s += L.rect(x0, Y(600), x1 - x0, Y(400) - Y(600), 'c-rear stroke-none', ' fill-opacity="0.16"');
s += L.frame({ x0: x0, x1: x1, y0: y0, y1: y1, X: X, Y: Y,
  xticks: [0.12, 0.2, 0.3, 0.4, 0.5, 0.6].map(function (v) { return [v, v.toFixed(2).replace(/0$/, '')]; }),
  yticks: [[50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k'], [2000, '2k'], [3000, '3k']],
  xlabel: '정사각형 무지지 구간의 한 변 (m)', ylabel: '첫 공진 주파수 (Hz, 로그 축)', ylabelOff: 44 });
s += L.text(x1 - 6, Y(600) + 15, 'fx × 2 ≈ 400~600Hz', 't-m t-b c-rear', 'end');
s += L.text(x1 - 6, Y(600) + 30, '이보다 위가 목표', 't-s t-b c-rear', 'end');
var T = [[12, 2.6], [15, 1.8], [18, 1.2]];
T.forEach(function (tk) {
  var h = tk[0];
  var ss = L.curve(function (a) { return E.plateFreq(a * 1000, a * 1000, h); }, 0.12, 0.6, X, Y, 90);
  var sf = L.curve(function (a) { return E.plateFreqSSSF(a * 1000, a * 1000, h); }, 0.12, 0.6, X, Y, 90);
  s += L.poly(L.clampPts(ss, y0, y1), 'c-ink fill-none', ' stroke-width="' + tk[1] + '"');
  s += L.poly(L.clampPts(sf, y0, y1), 'c-ink fill-none', ' stroke-width="' + (tk[1] * 0.7).toFixed(1) + '" stroke-dasharray="5 4"');
  var fe = E.plateFreq(600, 600, h), fe2 = E.plateFreqSSSF(600, 600, h);
  s += L.text(x1 + 6, Y(fe) + 4, h + 'mm', 't-m t-b c-ink');
  s += L.text(x1 + 6, Y(fe2) + 4, h + 'mm 자유단', 't-s c-mute');
  console.log(h + 'mm', '0.25 sq', Math.round(E.plateFreq(250, 250, h)), '0.3x0.4', Math.round(E.plateFreq(300, 400, h)), '0.4x0.6', Math.round(E.plateFreq(400, 600, h)));
});
// 직사각형 판을 같은 공진의 정사각형 한 변으로 환산해 찍음
function eqSide(f, fn) { var lo = 50, hi = 2000; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (fn(m) > f) lo = m; else hi = m; } return lo / 1000; }
var t = r.input.t;
var fTop = E.plateFreq(r.Wi, r.Di, t);
var aTop = eqSide(fTop, function (a) { return E.plateFreq(a, a, t); });
s += L.marker('star', X(aTop), Y(fTop), 7, 'c-front stroke-none');
s += L.line(X(aTop), Y(fTop) + 8, X(0.14) + 4, Y(100) - 14, 'c-front', ' stroke-width="1"');
s += L.text(X(0.14), Y(100), '★ 부록 A 천판 ' + r.Wi + '×' + r.Di + 'mm ≈ ' + (fTop / 1000).toFixed(1) + 'kHz', 't-m t-b c-front');
var pm = r.plateMin;
var aP = eqSide(pm.f, function (a) { return E.plateFreqSSSF(a, a, t); });
s += L.marker('diamond', X(aP), Y(pm.f), 5.5, 'c-front stroke-none');
s += L.line(X(aP), Y(pm.f) + 8, X(0.13) + 4, Y(74) - 12, 'c-front', ' stroke-width="1"');
s += L.text(X(0.13), Y(74), '◆ 예제에서 가장 낮은 판: ' + pm.name.replace(' (내부)', '') + ' ' + pm.a + '×' + pm.b + 'mm', 't-s c-front');
s += L.text(X(0.13), Y(74) + 15, '   (한 끝 자유) ≈ ' + Math.round(pm.f) + 'Hz — 둘 다 목표 띠보다 높음', 't-s c-front');
console.log('top', Math.round(fTop), 'aEq', aTop.toFixed(3), 'min', pm.name, Math.round(pm.f), 'aEq', aP.toFixed(3));
// 12mm 지침
var f2530 = E.plateFreq(250, 300, 12);
var a2530 = eqSide(f2530, function (a) { return E.plateFreq(a, a, 12); });
s += L.circle(X(a2530), Y(f2530), 4, 'c-ink fill-none', ' stroke-width="1.5"');
s += L.line(X(a2530) + 4, Y(f2530) - 4, X(0.36) - 4, Y(1500) + 4, 'c-ink', ' stroke-width="1"');
s += L.text(X(0.36), Y(1500), '12mm: 약 0.25 × 0.3m 이하 유지', 't-m t-b c-ink');
s += L.text(X(0.36), Y(1500) + 16, '(0.25 × 0.3m 직사각형 ≈ ' + Math.round(f2530) + 'Hz)', 't-s c-ink');
var ly = y1 + 58;
s += L.line(10, ly - 5, 44, ly - 5, 'c-ink', ' stroke-width="2"');
s += L.text(50, ly, '네 변 지지 판(측판·천판 등)', 't-s c-ink');
s += L.line(230, ly - 5, 264, ly - 5, 'c-ink', ' stroke-width="1.6" stroke-dasharray="5 4"');
s += L.text(270, ly, '한 변 자유단(칸막이) — 칸막이는 점선 기준', 't-s c-ink');
s += L.text(10, ly + 18, '★◆ 직사각형 판은 같은 공진의 정사각형 한 변으로 환산. 15mm는 12mm의 1.25배, 18mm는 1.5배.', 't-s c-mute');
s += L.tag(10, ly + 36, '근사 계산 곡선: 단순 지지 판(실선)·한 변 자유단(점선), E 9GPa·ρ 680kg/m³·ν 0.3 자작합판 추정 — 실제 판마다 다름');
L.write('15-2', L.svg('15-2', '판 공진 — 크기와 두께 (근사 계산 곡선)', ly + 48, s,
  '근사 계산: 정사각형 판의 한 변이 커질수록 첫 공진이 내려가고, 두꺼울수록 올라간다. 12, 15, 18mm 판의 네 변 지지(실선)와 한 변 자유단(점선) 곡선, 400~600Hz 목표 띠, 부록 A 천판 약 1.4kHz 표시.'));
