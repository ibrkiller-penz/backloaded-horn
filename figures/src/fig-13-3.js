// 그림 13-3. 질량이 달린 끝 = 길어진 관 (이상 계산)
// 곧은 관, 한 끝 막힘, 다른 끝에 덕트 공기 질량: cot(kL) = k·ℓ_eq, ℓ_eq = 덕트 유효 길이 × (S_N / Ad)
// DDBH-B08-ML [27]: L 1.31m, S_N 129.2cm², Ad 54.4cm², 덕트 10cm + 끝 보정 → 유효 약 0.16m (physics-check §2-5)
'use strict';
var L = require('./_team3-lib.js');
var c = L.C, Lt = 1.31, SN = 129.2, Ad = 54.4, lduct = 0.16;
var leq = lduct * SN / Ad;
function g(k) { return 1 / Math.tan(k * Lt) - k * leq; }
var lo = 1e-6, hi = Math.PI / (2 * Lt) - 1e-9;
for (var i = 0; i < 200; i++) { var m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; }
var f1 = lo * c / (2 * Math.PI), fq = c / (4 * Lt), Leff = c / (4 * f1);
console.log('leq', leq.toFixed(3), 'f1', f1.toFixed(2), 'c/4L', fq.toFixed(2), 'Leff', Leff.toFixed(3));
var s = '';

// ---- 위: 모식도 ----
var sx = 300; // px per m
var tx0 = 46, ty = 44, th = 34;
function tube(y, len, dashedExtra) {
  var o = '';
  o += L.rect(tx0 - 12, y - 6, 12, th + 12, 'c-board stroke-none'); // 막힌 끝
  o += L.line(tx0, y, tx0 + len * sx, y, 'c-ink', ' stroke-width="2"');
  o += L.line(tx0, y + th, tx0 + len * sx, y + th, 'c-ink', ' stroke-width="2"');
  o += L.rect(tx0, y + 1, len * sx, th - 2, 'c-rear stroke-none', ' fill-opacity="0.12"');
  if (dashedExtra) {
    var xe = tx0 + len * sx;
    o += L.line(xe, y, xe + dashedExtra * sx, y, 'c-ink', ' stroke-width="2" stroke-dasharray="6 4"');
    o += L.line(xe, y + th, xe + dashedExtra * sx, y + th, 'c-ink', ' stroke-width="2" stroke-dasharray="6 4"');
  }
  return o;
}
s += L.text(10, 22, '① 실제: 곧은 관 + 열린 끝의 덕트 공기(질량)', 't-m t-b c-ink');
s += tube(ty, Lt, 0);
var xm = tx0 + Lt * sx;
s += L.rect(xm, ty + 4, 34, th - 8, 'c-board', ' stroke-width="1"');
s += L.text(xm + 40, ty + 16, '덕트 공기 = 질량', 't-m t-b c-ink');
s += L.text(xm + 40, ty + 32, 'ℓ_eq = ' + lduct + ' × ' + SN + '/' + Ad + ' ≈ ' + leq.toFixed(2) + 'm', 't-s c-ink');
s += L.line(tx0, ty + th + 14, xm, ty + th + 14, 'c-dim', ' stroke-width="1"');
s += L.text((tx0 + xm) / 2, ty + th + 28, 'L = ' + Lt + 'm (막힌 끝 → 개구)', 't-s c-dim', 'middle');

var ty2 = ty + 106;
s += L.text(10, ty2 - 22, '② 같은 효과: 관이 길어진 것처럼 (열린 끝)', 't-m t-b c-ink');
s += tube(ty2, Lt, Leff - Lt);
var xe = tx0 + Leff * sx;
s += L.line(xm, ty2 + th + 14, xe, ty2 + th + 14, 'c-dim', ' stroke-width="1"');
s += L.text((xm + xe) / 2, ty2 + th + 28, '+ ' + (Leff - Lt).toFixed(2) + 'm', 't-s c-dim', 'middle');
s += L.text(xe + 8, ty2 + 22, '≈ ' + Leff.toFixed(2) + 'm 관', 't-m t-b c-ink');

// ---- 아래 왼쪽: 막대 ----
var by = ty2 + 96;
s += L.text(10, by - 14, 'B08-ML 값으로 계산한 첫 공진', 't-m t-b c-ink');
var BX = L.linScale(0, 80, 120, 380);
[0, 20, 40, 60, 80].forEach(function (v) {
  s += L.line(BX(v), by, BX(v), by + 96, 'c-grid', ' stroke-width="1"');
  s += L.text(BX(v), by + 112, String(v), 't-s c-mute', 'middle');
});
s += L.text(BX(80), by + 128, 'Hz', 't-s c-mute', 'end');
s += L.text(112, by + 28, '열린 끝 c/4L', 't-m c-ink', 'end');
s += L.rect(BX(0), by + 12, BX(fq) - BX(0), 26, 'c-mute', ' fill-opacity="0.35" stroke-width="1"');
s += L.text(BX(fq) + 6, by + 30, fq.toFixed(1) + 'Hz', 't-m t-b c-ink');
s += L.text(112, by + 72, '질량 끝', 't-m c-ink', 'end');
s += L.rect(BX(0), by + 56, BX(f1) - BX(0), 26, 'c-rear', ' fill-opacity="0.75" stroke-width="1"');
s += L.text(BX(f1) + 6, by + 74, '약 ' + Math.round(f1) + 'Hz', 't-m t-b c-ink');

// ---- 아래 오른쪽: 해 찾기 그래프 ----
var gx0 = 470, gx1 = 700, gy0 = by, gy1 = by + 96;
var GX = L.linScale(30, 80, gx0, gx1), GY = L.linScale(-0.4, 1.6, gy1, gy0);
s += L.text(gx0, by - 14, 'cot(kL) = k·ℓ_eq 의 교점', 't-m t-b c-ink');
s += L.frame({ x0: gx0, x1: gx1, y0: gy0, y1: gy1, X: GX, Y: GY, xticks: [[30, '30'], [50, '50'], [70, '70']], yticks: [[0, '0'], [1, '1']] });
function kof(f) { return 2 * Math.PI * f / c; }
s += L.poly(L.clampPts(L.curve(function (f) { return 1 / Math.tan(kof(f) * Lt); }, 30, 80, GX, GY, 200), gy0, gy1), 'c-ink fill-none', ' stroke-width="1.8"');
s += L.poly(L.curve(function (f) { return kof(f) * leq; }, 30, 80, GX, GY, 50), 'c-rear fill-none', ' stroke-width="1.8" stroke-dasharray="5 3"');
s += L.circle(GX(f1), GY(kof(f1) * leq), 4.5, 'c-rear stroke-none');
s += L.circle(GX(fq), GY(0), 4, 'c-ink fill-none', ' stroke-width="1.5"');
s += L.text(GX(f1) - 4, GY(kof(f1) * leq) - 8, Math.round(f1), 't-s t-b c-rear', 'end');
s += L.text(GX(fq) + 2, GY(0) - 8, fq.toFixed(1), 't-s t-b c-ink');
s += L.text(gx1 - 4, GY(1.45), 'cot(kL)', 't-s c-ink', 'end');
s += L.text(gx1 - 4, GY(kof(80) * leq) + 16, 'k·ℓ_eq', 't-s c-rear', 'end');
s += L.text((gx0 + gx1) / 2, gy1 + 30, '주파수 (Hz)', 't-s c-mute', 'middle');

// ---- 꼬리표·주석 ----
var fy = by + 152;
s += L.tag(10, fy, '이상 계산 — 곧은 관 이상화, 확대·공기실·손실 무시, c = 343m/s. 덕트 유효 길이 0.10m + 끝 보정 ≈ 0.16m');
s += L.text(10, fy + 18, '해는 언제나 kL < π/2 → 첫 공진은 c/4L 아래로 내려감. 실제 값은 Hornresp·측정으로 확인.', 't-s c-ink');
s += L.text(10, fy + 36, '주의: 혼 공기를 용수철로 보는 헬름홀츠(용수철 + 질량) 모형이 아님 — 그 어림은 약 100Hz로 c/4L보다 높아 맞지 않음.', 't-s c-mute');

L.write('13-3', L.svg('13-3', '질량이 달린 끝 = 길어진 관 (이상 계산)', fy + 48, s,
  '이상 계산: 열린 끝에 덕트 공기 질량이 달린 곧은 관은 더 긴 열린 관처럼 동작해, DDBH-B08-ML 값으로 첫 공진이 c/4L 약 66Hz에서 약 51Hz로 내려간다.'));
