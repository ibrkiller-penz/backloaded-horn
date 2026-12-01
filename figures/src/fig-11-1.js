// 그림 11-1. 기호 카드 (인쇄용) — 단면은 설계 프로그램 기본값(engine 출력)을 축소해 그림
'use strict';
var L = require('./_team3-lib.js');
var E = require(L.ENGINE);
var r = E.computeDesign({});
var inp = r.input, t = inp.t;
var s = '';

// ---- 1) 축소 단면 ----
var sc = 0.6, ox = 78, oy = 46;
function PX(x) { return ox + (x + t) * sc; }
function PY(y) { return oy + (y + t) * sc; }
// 공기실
s += L.rect(PX(0), PY(0), r.dc * sc, r.hc * sc, 'c-chamber stroke-none', ' fill-opacity="0.7"');
// 판
r.panels.forEach(function (p) { s += L.rect(PX(p.x0), PY(p.y0), (p.x1 - p.x0) * sc, (p.y1 - p.y0) * sc, 'c-board stroke-none'); });
// 유닛 (구멍 중심, 깊이)
var yc = r.holeCenter.fromBaffleTop, hd = inp.holeD, dep = inp.unitDepth - t; // 배플 안쪽 면에서 들어간 깊이
s += L.polyZ([[PX(-t), PY(yc - hd / 2)], [PX(dep * 0.55), PY(yc - hd * 0.22)], [PX(dep * 0.55), PY(yc + hd * 0.22)], [PX(-t), PY(yc + hd / 2)]], 'c-front', ' fill-opacity="0.25" stroke-width="1.2"');
s += L.rect(PX(dep * 0.55), PY(yc - 14), dep * 0.45 * sc, 28 * sc, 'c-front stroke-none', ' fill-opacity="0.8"');
// 중심선
s += L.poly(r.path.map(function (p) { return [PX(p[0]), PY(p[1])]; }), 'c-rear fill-none', ' stroke-width="1.6" stroke-dasharray="5 3"');
// 개구 화살표
var mY = PY(r.Hi - r.opening.height / 2);
s += L.arrow(PX(-t) + 4, mY, PX(-t) - 22, mY, 'c-rear fill-none', 1.6);
var right = PX(r.Di + t), bottom = PY(r.Hi + t);

// 지시선과 기호
function lead(x1, y1, x2, y2, label, anchor) {
  return L.line(x1, y1, x2, y2, 'c-mute', ' stroke-width="0.8"') + L.circle(x1, y1, 2, 'c-ink stroke-none') +
    L.text(x2 + (anchor === 'end' ? -3 : anchor === 'start' ? 3 : 0), y2 + 4, label, 't-s t-b c-ink', anchor);
}
s += lead(PX(-t) + 2, PY(yc - hd * 0.35), 40, PY(yc - hd * 0.35), 'Sd', 'end');
s += lead(PX(r.dc * 0.7), PY(r.hc * 0.88), 40, PY(r.hc + 30), 'Va', 'end');
s += lead(PX(r.dc + t + 30), PY(r.channels[0].yc), PX(r.dc + t + 30), oy - 16, 'S0 (S1)', 'middle');
s += lead(PX(-t) - 10, mY, 40, mY + 28, 'S_N', 'end');
s += lead(PX(r.Di * 0.45), PY(r.channels[4].yc), 72, PY(r.channels[4].yc) + 22, 'L 중심선', 'end');
// 칸 높이 h1~h6 (오른쪽)
r.channels.forEach(function (c) {
  var y = PY(c.yc);
  s += L.line(right + 2, y, right + 12, y, 'c-dim', ' stroke-width="0.8"');
  s += L.text(right + 15, y + 4, 'h' + c.i + ' ' + c.h + 'mm', 't-s c-ink');
});
s += L.text((PX(-t) + right) / 2, bottom + 18, '설계 프로그램 기본값 ' + inp.D + ' × ' + r.H + 'mm (축소)', 't-s c-mute', 'middle');

// ---- 2) 기호 표 ----
var tx = 330, ty = 22, rh = 22;
var rows = [
  ['Sd', '실효 진동판 면적', E.fmtNum(inp.sd) + ' cm²'],
  ['Va', '공기실 용적', r.chamberActual.toFixed(2) + ' L'],
  ['S0 (S1)', '스로트 면적', r.throatArea.toFixed(1) + ' cm²'],
  ['SR', '조리개율 = S0 ÷ Sd', String(inp.throat)],
  ['S_N', '개구 면적', r.opening.area.toFixed(1) + ' cm²'],
  ['L', '혼 길이 (중심선)', r.Lm.toFixed(3) + ' m'],
  ['h1~h6', '칸 높이', r.channels.map(function (c) { return c.h; }).join('/') + ' mm'],
  ['K칸', '칸 하나당 면적 배율 (spc)', String(inp.K)],
  ['K10', '10cm당 면적 배율 (나가오카·Fostex)', r.k10.toFixed(3)]
];
s += L.text(tx, ty, '기호', 't-s t-b c-mute');
s += L.text(tx + 62, ty, '뜻', 't-s t-b c-mute');
s += L.text(710, ty, '기본값', 't-s t-b c-mute', 'end');
rows.forEach(function (rw, i) {
  var y = ty + 8 + (i + 1) * rh;
  s += L.line(tx, y - rh + 6, 710, y - rh + 6, 'c-grid', ' stroke-width="1"');
  s += L.text(tx, y, rw[0], 't-s t-b c-front');
  s += L.text(tx + 62, y, rw[1], 't-s c-ink');
  s += L.text(710, y, rw[2], 't-s c-ink', 'end');
});
var tEnd = ty + 8 + rows.length * rh + 18;
s += L.text(tx, tEnd + 8, '단위: 면적 cm², 용적 L, 판·칸 mm, 혼 길이 m', 't-s c-mute');
s += L.text(tx, tEnd + 24, '음속 343m/s — spc 경험식 f¼만 340m/s', 't-s c-mute');

// ---- 3) 주파수 기호 띠 (6-1 과 같은 기호) ----
// f1 이상 계산: 스로트 막힌 이상 지수 혼, tan(k'L) = −2k'/m (physics-check §1)
function f1Exp(Lm, m) {
  var lo = Math.PI / 2 / Lm + 1e-6, hi = Math.PI / Lm - 1e-6;
  function g(kp) { return Math.tan(kp * Lm) + 2 * kp / m; }
  for (var i = 0; i < 80; i++) { var mid = (lo + hi) / 2; if (g(lo) * g(mid) <= 0) hi = mid; else lo = mid; }
  var kp = (lo + hi) / 2, kk = Math.sqrt(kp * kp + m * m / 4);
  return kk * L.C / (2 * Math.PI);
}
var f1 = f1Exp(r.Lm, r.flareM);
var by = Math.max(bottom + 44, tEnd + 40);
var X = L.logScale(20, 1000, 50, 690);
var ay = by + 98;
s += L.text(10, by, '주파수 기호 (설계 프로그램 기본값) — 어느 것도 "저역 한계"가 아님', 't-m t-b c-ink');
L.minorFreq(20, 1000).forEach(function (v) { s += L.line(X(v), ay - 4, X(v), ay + 4, 'c-mute', ' stroke-width="0.6"'); });
s += L.line(X(20), ay, X(1000), ay, 'c-ink', ' stroke-width="1"');
L.freqTicks(20, 1000).forEach(function (tk) {
  s += L.line(X(tk[0]), ay - 6, X(tk[0]), ay + 6, 'c-ink', ' stroke-width="1"');
  s += L.text(X(tk[0]), ay + 20, tk[1], 't-s c-mute', 'middle');
});
s += L.text(X(1000) + 2, ay + 34, 'Hz', 't-s c-mute', 'end');
var my = ay - 20;
function mk(shape, f, cls, l1, l2, dy, anc) {
  var x = X(f);
  return L.line(x, my + 8, x, ay, 'c-mute', ' stroke-width="0.8"') + L.marker(shape, x, my, 6, cls) +
    (dy ? L.line(x, my - 8, x, my - 10 - dy, 'c-mute', ' stroke-width="0.6"') : '') +
    L.text(anc === 'end' ? x + 8 : x, my - 14 - (dy || 0), l1, 't-s t-b c-ink', anc || 'middle');
}
s += mk('triangle', r.fcFlare, 'c-mute stroke-none', '▲ fc_flare ' + Math.round(r.fcFlare) + 'Hz', '');
s += mk('circle', r.fQuarter, 'c-rear stroke-none', '● f¼ ' + Math.round(r.fQuarter), '', 16);
s += mk('diamond', f1, 'c-rear fill-none', '◆ f1 ≈ ' + Math.round(f1) + ' (이상 계산)', '', 32);
s += L.line(X(r.fx), my - 26, X(r.fx), ay + 6, 'c-accent', ' stroke-width="2"');
s += L.text(X(r.fx), my - 30, 'fx ' + Math.round(r.fx), 't-s t-b c-accent', 'middle');
s += mk('square', r.fMouthFloor, 'c-ok stroke-none', '■ f_mouth ' + Math.round(r.fMouthFloor) + ' 바닥 위', '', 16, 'end');
s += mk('square', r.fMouth, 'c-ok stroke-none', Math.round(r.fMouth) + ' 자유 공간', '', 0, 'end');
var fy = ay + 50;
s += L.text(10, fy, 'f¼ = 340/(4L) spc 경험칙 · f1 실제 첫 공진(여기는 이상 지수 혼 계산값) · fc_flare 확대율 이론값 c·m/(4π)', 't-s c-mute');
s += L.text(10, fy + 16, 'f_mouth 개구 크기 한계 c/(2√(πS_N)) · fx 혼 크로스오버 S0 ÷ Va × 10 · fc_ch, Qtc_ch 공기실 안 공진(10장)', 't-s c-mute');

L.write('11-1', L.svg('11-1', '기호 카드 (인쇄용)', fy + 26, s,
  '설계 프로그램 기본값 단면에 Sd, Va, S0, S_N, L, 칸 높이 h1~h6 위치를 표시하고, 기호의 뜻과 기본값 표, 주파수 기호 fc_flare·f¼·f1·fx·f_mouth의 위치를 주파수 축에 찍은 카드.'));
console.log('f1 ideal', f1.toFixed(1), 'fq', r.fQuarter.toFixed(1), 'fc', r.fcFlare.toFixed(1), 'fm', r.fMouth.toFixed(0), r.fMouthFloor.toFixed(0));
