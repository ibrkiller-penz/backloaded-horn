/* 23장(꼬리관 혼) 그림 공용: 확정 치수·시뮬레이션 + 단면 그리기 */
'use strict';
var path = require('path');
var L = require('./_team3-lib.js');
var TF = require(path.join(__dirname, '..', '..', '..', 'designer', 'tail-final.js'));
var G = TF.G, t = G.t;
/** 판 목록 (안쪽 좌표) */
function boards() {
  var Di = G.Di, Hi = G.Hi, mouthY = G.yM[G.yM.length - 1];
  var b = [
    { id: 'top', name: '천판', x0: -t, x1: Di + t, y0: -t, y1: 0 },
    { id: 'bottom', name: '지판', x0: -t, x1: Di + t, y0: Hi, y1: Hi + t },
    { id: 'baffle', name: '배플', x0: -t, x1: 0, y0: 0, y1: mouthY },
    { id: 'back', name: '뒷판', x0: Di, x1: Di + t, y0: 0, y1: Hi },
    { id: 'CU', name: '공기실 뒷벽 위', x0: G.xa - t, x1: G.xa, y0: 0, y1: G.slot.y0 },
    { id: 'CL', name: '공기실 뒷벽 아래', x0: G.xa - t, x1: G.xa, y0: G.slot.y1, y1: G.yM[0] + G.p.h[0] }
  ];
  return b.concat(G.parts);
}
function section(o) {
  var s = o.s, ox = o.ox, oy = o.oy, out = '';
  function X(x) { return ox + (x + t) * s; } function Y(y) { return oy + (y + t) * s; }
  function R(x0, y0, x1, y1, cls, extra) { return L.rect(X(x0), Y(y0), (x1 - x0) * s, (y1 - y0) * s, cls, extra); }
  var Di = G.Di, p = G.p, yT2 = G.yT2, yM = G.yM, h = p.h;
  // 영역 채움
  out += R(0, 0, G.xa - t, G.hc, 'c-chamber stroke-none', ' fill-opacity="0.55"');
  out += R(G.xa, 0, Di, p.hT1, 'c-accent stroke-none', ' fill-opacity="0.16"');
  out += R(G.xa, yT2, Di, yT2 + p.hT2, 'c-accent stroke-none', ' fill-opacity="0.16"');
  out += R(Di - G.gT, p.hT1, Di, yT2, 'c-accent stroke-none', ' fill-opacity="0.16"');
  out += R(G.xa, yM[0], Di, yM[0] + h[0], 'c-rear stroke-none', ' fill-opacity="0.13"');
  out += R(G.xa, yT2 + p.hT2, G.xa + G.gJ, yM[0], 'c-rear stroke-none', ' fill-opacity="0.13"');
  for (var i = 1; i < h.length; i++) out += R(0, yM[i], Di, yM[i] + h[i], 'c-rear stroke-none', ' fill-opacity="0.13"');
  G.parts.forEach(function (b) {                   // 칸 사이 꺾임 틈도 혼 색으로
    if (!/^P\d/.test(b.id)) return;
    if (b.x0 === 0) out += R(b.x1, b.y0, Di, b.y1, 'c-rear stroke-none', ' fill-opacity="0.13"');
    else out += R(0, b.y0, b.x0, b.y1, 'c-rear stroke-none', ' fill-opacity="0.13"');
  });
  if (o.absorb) { // 꼬리 끝 흡음재 점무늬
    out += '<defs><pattern id="absorb-' + o.id + '" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" class="c-absorb"/><circle cx="5.5" cy="5.5" r="1.1" class="c-absorb"/></pattern></defs>';
    out += '<rect x="' + L.n(X(G.xa)) + '" y="' + L.n(Y(0)) + '" width="' + L.n((Di - G.gT - G.xa) * 0.6 * s) + '" height="' + L.n(p.hT1 * s) + '" fill="url(#absorb-' + o.id + ')" class="stroke-none"/>';
  }
  boards().forEach(function (b) { out += R(b.x0, b.y0, b.x1, b.y1, 'c-board stroke-none'); });
  // 유닛 (간단한 옆모습)
  var uc = o.unitY || 54, hole = 80;
  out += L.rect(X(-t) - 1, Y(uc - hole / 2), t * s + 2, hole * s, 'c-paper stroke-none');
  out += L.polyZ([[X(-t), Y(uc - 44)], [X(-t) - 4 * s, Y(uc - 44)], [X(-t) - 4 * s, Y(uc + 44)], [X(-t), Y(uc + 44)]], 'c-front stroke-none');
  out += L.poly([[X(-t), Y(uc - 36)], [X(14), Y(uc - 12)], [X(14), Y(uc + 12)], [X(-t), Y(uc + 36)]], 'c-front fill-none', ' stroke-width="1.5"');
  out += L.rect(X(14), Y(uc - 20), 19 * s, 40 * s, 'c-front', ' fill-opacity="0.35" stroke-width="1"');
  return { svg: out, X: X, Y: Y, R: R };
}
/** 흐름 중심선 좌표 */
function flows() {
  var p = G.p, h = p.h, Di = G.Di, yM = G.yM;
  var yJ = G.yT2 + p.hT2 / 2, xJ = G.xa + G.gJ / 2;
  var main = [[xJ, yJ], [xJ, yM[0] + h[0] / 2]], x = Di - G.g[0] / 2;
  main.push([x, yM[0] + h[0] / 2]);
  for (var i = 1; i < h.length; i++) {
    main.push([x, yM[i] + h[i] / 2]);
    x = i === h.length - 1 ? (i % 2 ? -t - 34 : Di + t + 34) : (i % 2 ? G.g[i] / 2 : Di - G.g[i] / 2);
    main.push([x, yM[i] + h[i] / 2]);
  }
  var xt = Di - G.gT / 2;
  return { main: main, tail: [[xJ + 6, yJ], [xt, yJ], [xt, p.hT1 / 2], [G.xa + 14, p.hT1 / 2]], throat: [[52, yJ], [xJ - 4, yJ]], J: [xJ, yJ] };
}
function pathOf(pts, X, Y, cls, extra) { return L.poly(pts.map(function (q) { return [X(q[0]), Y(q[1])]; }), cls + ' fill-none', extra || ''); }
function arrowEnd(pts, X, Y, cls, w) { var a = pts[pts.length - 2], b = pts[pts.length - 1]; return L.arrow(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), cls, w); }
/** 응답 그래프 틀 */
function plot(o) {
  var X = L.logScale(o.f0 || 30, o.f1 || 1000, o.x0, o.x1), Y = L.linScale(o.d0, o.d1, o.y1, o.y0);
  var s = L.frame({ x0: o.x0, x1: o.x1, y0: o.y0, y1: o.y1, X: X, Y: Y, xticks: L.freqTicks(o.f0 || 30, o.f1 || 1000), minorX: L.minorFreq(o.f0 || 30, o.f1 || 1000),
    yticks: o.yticks.map(function (v) { return [v, String(v)]; }), xlabel: '주파수 (Hz)', ylabel: o.ylabel || '음압 (dB, 2.83V · 1m · 2π 계산값)', ylabelOff: 38 });
  return { s: s, X: X, Y: Y, curve: function (r, key, cls, extra) { return L.poly(L.clampPts(r.map(function (v) { return [X(v.f), Y(v[key])]; }), o.y0, o.y1), cls + ' fill-none', extra || ' stroke-width="2"'); } };
}
module.exports = { L: L, TF: TF, G: G, boards: boards, section: section, flows: flows, pathOf: pathOf, arrowEnd: arrowEnd, plot: plot };
