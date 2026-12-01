// 그림 19-2. 벽·바닥 거리와 저음 (개념)
// 개념 곡선: 가까울수록 저역 레벨 ↑(경계면 효과, 9장), 뒷벽 반사 골은 대략 c/(4·거리) 부근에서 거리에 따라 이동. 실측 아님.
'use strict';
var L = require('./_team3-lib.js');
var c = L.C;
var D = [[0.10, 'A', '', 3], [0.30, 'B', '6 4', 2], [0.60, 'C', '2 3', 2]];
var s = '';
// ---- 왼쪽: 위에서 본 평면 ----
s += L.text(10, 20, '위에서 본 모습 (배면 개구)', 't-m t-b c-ink');
var wallY = 46, pxPerCm = 1.9, bw = 46, bd = 90; // 상자 160 × 310mm 를 대략 축소
s += L.rect(14, wallY - 12, 280, 12, 'c-board stroke-none');
s += L.text(154, wallY - 2, '뒷벽', 't-s t-b c-paper', 'middle');
D.forEach(function (d, i) {
  var x = 34 + i * 92, top = wallY + d[0] * 100 * pxPerCm;
  s += L.rect(x, top, bw, bd, 'c-ink fill-none', ' stroke-width="1.5"' + (d[2] ? ' stroke-dasharray="' + d[2] + '"' : ''));
  s += L.rect(x + 4, top, bw - 8, 6, 'c-rear stroke-none'); // 뒤 개구
  s += L.rect(x + 6, top + bd - 5, bw - 12, 5, 'c-front stroke-none', ' fill-opacity="0.8"'); // 앞 배플(유닛)
  s += L.text(x + bw / 2, top + bd / 2 + 6, d[1], 't-l t-b c-ink', 'middle');
  // 거리 치수
  s += L.line(x + bw + 8, wallY, x + bw + 8, top, 'c-dim', ' stroke-width="1"');
  s += L.line(x + bw + 4, wallY, x + bw + 12, wallY, 'c-dim', ' stroke-width="1"');
  s += L.line(x + bw + 4, top, x + bw + 12, top, 'c-dim', ' stroke-width="1"');
  s += L.text(x + bw / 2, top + bd + 18, Math.round(d[0] * 100) + 'cm', 't-m t-b c-ink', 'middle');
});
s += L.text(14, 300, '주황 = 배면 개구, 파랑 = 앞(유닛)', 't-s c-mute');
s += L.text(14, 316, '숫자 = 뒷벽과 개구 사이 거리', 't-s c-mute');

// ---- 오른쪽: 개념 곡선 ----
var x0 = 360, x1 = 705, y0 = 34, y1 = 270;
var X = L.logScale(20, 1000, x0, x1), Y = L.linScale(-14, 10, y1, y0);
s += L.text(x0, 20, '같은 상자, 거리만 바꿨을 때 (개념)', 't-m t-b c-ink');
s += L.frame({ x0: x0, x1: x1, y0: y0, y1: y1, X: X, Y: Y, xticks: [[20, '20'], [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k']],
  yticks: [[-10, '−10'], [0, '0'], [10, '+10']], xlabel: '주파수 (Hz)', ylabel: '상대 dB', ylabelOff: 44 });
function shelf(f, amt) { return amt / (1 + Math.pow(f / 120, 2)); }
function notch(f, fd) { var u = Math.log(f / fd) / 0.22; return -9 * Math.exp(-u * u); }
D.forEach(function (d) {
  var amt = d[0] <= 0.1 ? 6 : d[0] <= 0.3 ? 3.5 : 1.5;
  var fd = c / (4 * d[0]);
  var pts = L.clampPts(L.curve(function (f) { return shelf(f, amt) + notch(f, fd); }, 20, 1000, X, Y, 400, true), y0, y1);
  s += L.poly(pts, 'c-rear fill-none', ' stroke-width="' + d[3] + '"' + (d[2] ? ' stroke-dasharray="' + d[2] + '"' : ''));
  if (fd < 1000) s += L.text(X(fd), Y(-9) + 18, d[1] + ' 골', 't-s t-b c-ink', 'middle');
  s += L.text(X(22), Y(amt) - 5, d[1], 't-m t-b c-ink');
  console.log(d[1], 'dip ~', Math.round(fd), 'Hz');
});
s += L.text(X(30), y0 + 16, '가까울수록 저역 ↑', 't-s t-b c-ink');
var fy = 330;
s += L.text(x0, fy, '골 위치는 대략 c ÷ (4 × 거리) 부근 — 방에 따라 다름', 't-s c-ink');
s += L.tag(10, fy + 24, '개념도(실측 아님) — 경향만 보이는 곡선. 몇 cm씩 옮겨 가며 들어 보는 것이 가장 쉬운 튜닝');
L.write('19-2', L.svg('19-2', '벽·바닥 거리와 저음 (개념)', fy + 36, s,
  '개념도: 배면 개구 상자를 뒷벽에서 10, 30, 60cm 떨어뜨린 평면과, 가까울수록 저역 레벨이 오르고 반사로 생기는 골의 위치가 거리에 따라 바뀌는 개념 곡선.'));
