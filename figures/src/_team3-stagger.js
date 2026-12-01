// 그림 14-2 / 14-3 공용: 두 혼의 주파수 목록을 같은 로그 축 위 2행 눈금으로 그리고 겹침을 표시
'use strict';
var L = require('./_team3-lib.js');
var X0 = 150, X1 = 700;
var X = L.logScale(20, 1000, X0, X1);

/**
 * p: { title, Ls, Ll, fs:[...], fl:[...], y } → { svg, overlaps, height }
 * labelMax: 이 주파수 이하만 숫자 표시
 */
function panel(p, labelMax) {
  var s = '', y = p.y;
  var fmt = p.round ? function (f) { return String(Math.round(f)); } : fmt0;
  var overl = p.fs.filter(function (a) { return p.fl.some(function (b) { return Math.abs(a - b) < 0.5; }); });
  s += L.text(10, y + 16, p.title, 't-m t-b c-ink');
  var r1 = y + 44, r2 = y + 82; // 행 중심
  s += L.text(X0 - 10, r1 + 5, '짧은 혼 ' + mL(p.Ls) + 'm', 't-m c-ink', 'end');
  s += L.text(X0 - 10, r2 + 5, '긴 혼 ' + mL(p.Ll) + 'm', 't-m c-ink', 'end');
  // 축 격자
  L.freqTicks(20, 1000).forEach(function (t) { s += L.line(X(t[0]), r1 - 14, X(t[0]), r2 + 12, 'c-grid', ' stroke-width="1"'); });
  s += L.line(X0, r1 + 10, X1, r1 + 10, 'c-mute', ' stroke-width="0.8"');
  s += L.line(X0, r2 + 10, X1, r2 + 10, 'c-mute', ' stroke-width="0.8"');
  p.fs.forEach(function (f) {
    s += L.rect(X(f) - 2, r1 - 10, 4, 20, 'c-rear stroke-none');
    if (f <= labelMax) s += L.text(X(f), r1 - 14, fmt(f), 't-s c-rear', 'middle');
  });
  p.fl.forEach(function (f) {
    s += L.rect(X(f) - 1.5, r2 - 10, 3, 20, 'c-ink stroke-none', ' fill-opacity="0.7"');
    if (f <= labelMax) s += L.text(X(f), r2 + 25, fmt(f), 't-s c-mute', 'middle');
  });
  overl.forEach(function (f) {
    s += '<ellipse cx="' + L.n(X(f)) + '" cy="' + L.n((r1 + r2) / 2) + '" rx="11" ry="' + L.n((r2 - r1) / 2 + 18) + '" class="c-bad fill-none" stroke-width="2.5"/>';
  });
  var res;
  if (overl.length) {
    res = p.verdict || ('겹침 ' + overl.map(fmt).join(', ') + 'Hz');
    s += L.text(X1, y + 16, '✕ ' + res, 't-m t-b c-bad', 'end');
  } else {
    s += L.text(X1, y + 16, '✓ 겹침 없음', 't-m t-b c-ok', 'end');
  }
  return { svg: s, overlaps: overl, height: 120 };
}
function mL(v) { return String(v).indexOf('.') >= 0 ? String(v) : v.toFixed(1); }
function fmt0(f) { return Math.abs(f - Math.round(f)) < 0.05 ? String(Math.round(f)) : f.toFixed(1); }
function axis(y) {
  var s = '';
  L.freqTicks(20, 1000).forEach(function (t) {
    s += L.line(X(t[0]), y, X(t[0]), y + 5, 'c-ink', ' stroke-width="1"');
    s += L.text(X(t[0]), y + 19, t[1], 't-s c-mute', 'middle');
  });
  s += L.line(X0, y, X1, y, 'c-ink', ' stroke-width="1"');
  s += L.text(X1, y + 35, '주파수 (Hz, 로그 축)', 't-s c-mute', 'end');
  return s;
}
function list(fn, max) { var out = []; for (var n = 1; n < 100; n++) { var f = fn(n); if (f > max) break; out.push(f); } return out; }
module.exports = { panel: panel, axis: axis, list: list, fmt: fmt0, mL: mL, X: X };
