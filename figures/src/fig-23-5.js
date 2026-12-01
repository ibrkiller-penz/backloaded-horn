// 그림 23-5. 꼬리관 혼 금긋기 도면 (측판 안쪽 면, 바깥 모서리 기준 mm)
'use strict';
var K = require('./_tail-lib.js'), L = K.L, G = K.G, t = G.t;
var sc = 1.25, A = K.section({ s: sc, ox: 150, oy: 60, id: '23-5' }), X = A.X, Y = A.Y;
var s = A.svg;
function o(v) { return v + t; }                    // 안쪽 좌표 → 바깥 기준
var xr = X(G.Di + t) + 10, yb = Y(G.Hi + t) + 16;
// 세로: 판 윗선 높이 (오른쪽)
s += L.text(xr, Y(-t) - 24, '윗면에서 판 윗선까지', 't-s t-b c-dim');
var rows = K.boards().filter(function (b) { return /^P/.test(b.id) || b.id === 'bottom'; });
rows.forEach(function (b) {
  s += L.line(X(G.Di + t) + 2, Y(b.y0), xr + 26, Y(b.y0), 'c-dim', ' stroke-width="0.7"');
  var nm = b.id === 'bottom' ? '지판' : b.id;
  s += L.text(xr + 30, Y(b.y0) + 4, o(b.y0) + ' ' + nm + (b.id === 'bottom' ? '' : '  x ' + o(b.x0) + '~' + o(b.x1)), 't-s c-dim');
});
// 공기실 뒷벽
s += L.line(X(G.xa - t), Y(-t) - 6, X(G.xa - t), Y(0), 'c-dim', ' stroke-width="0.7"') + L.line(X(G.xa), Y(-t) - 6, X(G.xa), Y(0), 'c-dim', ' stroke-width="0.7"');
s += L.text(X(G.xa - t / 2), Y(-t) - 10, '공기실 뒷벽 x ' + o(G.xa - t) + '~' + o(G.xa), 't-s c-dim', 'middle');
// 왼쪽 주석
var xl = X(-t) - 10;
s += L.text(xl, Y(54) - 46, '구멍 중심', 't-s c-dim', 'end') + L.text(xl, Y(54) - 32, '윗면에서 ' + o(54), 't-s c-dim', 'end');
s += L.text(xl, Y(G.hc) + 4, '뒷벽 틈 y ' + o(G.slot.y0) + '~' + o(G.slot.y1), 't-s t-b c-ink', 'end');
s += L.line(X(0) + 4, Y(G.hc) - 2, X(G.xa - t) - 2, Y((G.slot.y0 + G.slot.y1) / 2), 'c-ink', ' stroke-width="0.7"');
s += L.text(xl, Y(G.yM[3]) + 4, '배플 아래 끝 ' + o(G.yM[3]), 't-s c-dim', 'end');
s += L.text(xl, Y(G.yM[3] + G.p.h[3] / 2) + 4, '개구 ' + G.p.h[3], 't-s t-b c-rear', 'end');
// 외형
s += L.line(X(-t), yb, X(G.Di + t), yb, 'c-dim', ' stroke-width="0.8"') + L.text(X(G.Di / 2), yb + 15, '깊이 ' + G.D, 't-s c-dim', 'middle');
s += L.line(26, Y(-t), 26, Y(G.Hi + t), 'c-dim', ' stroke-width="0.8"');
s += '<text transform="translate(20 ' + L.n(Y(G.Hi / 2 + 60)) + ') rotate(-90)" class="t-s c-dim stroke-none" text-anchor="middle">높이 ' + G.H + '</text>';
// 칸 이름
var names = [['T1 ' + G.p.hT1, 180, G.p.hT1 / 2], ['T2 ' + G.p.hT2, 205, G.yT2 + G.p.hT2 / 2], ['M1 ' + G.p.h[0], 190, G.yM[0] + G.p.h[0] / 2],
  ['M2 ' + G.p.h[1], G.Di / 2, G.yM[1] + G.p.h[1] / 2], ['M3 ' + G.p.h[2], G.Di / 2, G.yM[2] + G.p.h[2] / 2], ['M4 ' + G.p.h[3], G.Di / 2, G.yM[3] + G.p.h[3] / 2]];
names.forEach(function (q, i) { s += L.text(X(q[1]), Y(q[2]) + 5, q[0], (i < 3 ? 't-s' : 't-m') + ' t-b c-ink', 'middle'); });
s += L.text(X(62), Y(22), '공기실', 't-s t-b c-ink', 'middle');
s += L.tag(26, yb + 40, '확정 치수 도면 — 좌표는 측판 바깥 모서리(앞·위) 기준 mm. 판 두께 12mm, 안 폭 136mm. 칸 이름 옆 숫자 = 칸 높이');
L.write('23-5', L.svg('23-5', '꼬리관 혼 금긋기 도면', yb + 52, s,
  '측판 안쪽 면에 그릴 금긋기 도면. 각 칸막이의 윗선 높이와 앞뒤 끝 좌표, 공기실 뒷벽 위치와 스로트 틈 높이, 유닛 구멍 중심 높이를 적었다.'));
