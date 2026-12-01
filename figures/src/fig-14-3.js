// 그림 14-3. 기준 (나) 간섭 딥 — 지연 모델 (이상 계산)
// 지연 모델(극성 반전 + 지연 L/c)의 상쇄: f = n·c/L, c = 340
'use strict';
var L = require('./_team3-lib.js');
var S = require('./_team3-stagger.js');
var c = L.C_RULE, s = '', y = 8;
var cases = [['1:2', 1.25, 2.5], ['3:5', 1.5, 2.5], ['4:5', 2.0, 2.5]];
var summary = [];
cases.forEach(function (cs) {
  var fs = S.list(function (n) { return n * c / cs[1]; }, 1000);
  var fl = S.list(function (n) { return n * c / cs[2]; }, 1000);
  var p = S.panel({ title: cs[0] + '  (' + S.mL(cs[1]) + 'm, ' + S.mL(cs[2]) + 'm)', Ls: cs[1], Ll: cs[2], fs: fs, fl: fl, y: y, round: true }, 1000);
  var o = p.overlaps, idx = fs.indexOf(o[0]) + 1;
  var v = o.length === fs.length ? '짧은 혼 딥 전부 겹침' : '첫 겹침 ' + Math.round(o[0]) + 'Hz (짧은 혼 ' + idx + '번째 딥)';
  p.svg = p.svg.replace(/✕ [^<]*/, '✕ ' + v);
  console.log(cs[0], fs.map(Math.round).join(' '), '|', fl.map(Math.round).join(' '), '| overlap', o.map(Math.round).join(' '));
  s += p.svg; y += p.height;
});
s += S.axis(y);
y += 58;
// 두 기준 요약 표 (14-2 와 같은 계산)
function odd(Ls, Ll) {
  var a = S.list(function (n) { return (2 * n - 1) * c / (4 * Ls); }, 5000), b = S.list(function (n) { return (2 * n - 1) * c / (4 * Ll); }, 5000);
  var o = a.filter(function (f) { return b.some(function (g) { return Math.abs(f - g) < 0.5; }); });
  return o.length ? Math.round(o[0]) + 'Hz 겹침' : '겹침 없음';
}
function dip(Ls, Ll) {
  var a = S.list(function (n) { return n * c / Ls; }, 5000), b = S.list(function (n) { return n * c / Ll; }, 5000);
  var o = a.filter(function (f) { return b.some(function (g) { return Math.abs(f - g) < 0.5; }); });
  return Math.round(o[0]) + 'Hz' + (Math.abs(o[0] - a[0]) < 0.5 ? ' (첫 딥부터)' : '');
}
var tx = [10, 120, 330, 560];
s += L.text(tx[0], y, '길이 비', 't-s t-b c-mute');
s += L.text(tx[1], y, '(가) 공진 피크 겹침', 't-s t-b c-mute');
s += L.text(tx[2], y, '(나) 첫 딥 겹침', 't-s t-b c-mute');
s += L.text(tx[3], y, '판정', 't-s t-b c-mute');
var rows = [['1:2', 1.25, 2.5, '딥 기준 가장 나쁨'], ['3:5', 1.5, 2.5, '피크 한 번 겹침'], ['4:5', 2.0, 2.5, '두 기준 모두 만족']];
rows.forEach(function (r, i) {
  var yy = y + 22 + i * 22;
  s += L.line(10, yy - 15, 710, yy - 15, 'c-grid', ' stroke-width="1"');
  s += L.text(tx[0], yy, r[0] + ' (' + S.mL(r[1]) + ', ' + S.mL(r[2]) + 'm)', 't-m c-ink');
  s += L.text(tx[1], yy, odd(r[1], r[2]), 't-m c-ink');
  s += L.text(tx[2], yy, dip(r[1], r[2]), 't-m c-ink');
  s += L.text(tx[3], yy, (i === 2 ? '✓ ' : '△ ') + r[3], 't-m t-b ' + (i === 2 ? 'c-ok' : 'c-warn'));
});
y += 22 * 3 + 22;
s += L.text(10, y, '두 기준 모두 만족: 4:5, 6:7, 8:9 … (이웃한 정수이면서 한쪽이 짝수)', 't-m t-b c-ink');
s += L.text(10, y + 20, '딥 기준에서는 작은 정수비(1:2)가 가장 나쁨. 실제 혼은 시뮬레이션·측정으로 확인.', 't-s c-ink');
s += L.tag(10, y + 38, '이상 계산 — 지연 모델(앞·뒤 크기 같음, 관 안 반사 없음), c = 340m/s (spc 예와 맞춤)');
L.write('14-3', L.svg('14-3', '기준 (나) 간섭 딥 — 지연 모델 (이상 계산)', y + 50, s,
  '이상 계산: 두 혼의 지연 모델 딥 위치. 1:2는 짧은 혼의 딥이 전부 겹치고, 3:5와 4:5는 첫 겹침이 680Hz로 밀린다. 아래 표는 두 기준을 함께 정리했다.'));
