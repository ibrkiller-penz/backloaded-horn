// 그림 12-2. 실례 산점도 — 유닛 크기(Sd)와 혼 길이
// spc 유닛별 권장 범위는 engine.hornLengthRange 와 같은 구경 구분(round(2.5a) ≤6 / ≤9 / ≤11 / 그 위)을 Sd 로 바꿔 그림
'use strict';
var L = require('./_team3-lib.js');
var E = require(L.ENGINE);
var def = E.computeDesign({});
var s = '';
var x0 = 70, x1 = 700, y0 = 20, y1 = 330;
var X = L.logScale(10, 300, x0, x1), Y = L.linScale(0.8, 3.0, y1, y0);
s += L.frame({ x0: x0, x1: x1, y0: y0, y1: y1, X: X, Y: Y,
  xticks: [[10, '10'], [20, '20'], [50, '50'], [100, '100'], [200, '200'], [300, '300']],
  minorX: [30, 40, 60, 70, 80, 90, 150],
  yticks: [0.8, 1.0, 1.5, 2.0, 2.5, 3.0].map(function (v) { return [v, v.toFixed(1)]; }),
  xlabel: 'Sd 실효 진동판 면적 (cm², 로그 축)', ylabel: '혼 길이 L (m)' });
// 구경 경계 → Sd: d(cm) = 2.5a → a = d/2.5, Sd = πa²  (반올림 경계 6.5 / 9.5 / 11.5cm)
function sdOfDiam(d) { var a = d / 2.5; return Math.PI * a * a; }
var b1 = sdOfDiam(6.5), b2 = sdOfDiam(9.5), b3 = sdOfDiam(11.5), b4 = sdOfDiam(12.5);
var bands = [[10, b1, E.hornLengthRange(5, 'BH'), '5cm'], [b1, b2, E.hornLengthRange(8, 'BH'), '8cm'],
  [b2, b3, E.hornLengthRange(10, 'BH'), '10cm'], [b3, b4, E.hornLengthRange(12, 'BH'), '12cm']];
bands.forEach(function (b, i) {
  s += L.rect(X(b[0]), Y(b[2][1]), X(b[1]) - X(b[0]), Y(b[2][0]) - Y(b[2][1]), 'c-rear', ' fill-opacity="' + (i % 2 ? 0.2 : 0.13) + '" stroke-opacity="0.6" stroke-width="1"');
  s += L.text((X(b[0]) + X(b[1])) / 2, Y(b[2][1]) - 6, b[3], 't-s t-b c-rear', 'middle');
});
// 12cm 이상: 프로그램은 같은 범위 사용 → 점선 연장
var r12 = E.hornLengthRange(12, 'BH');
s += L.rect(X(b4), Y(r12[1]), X(300) - X(b4), Y(r12[0]) - Y(r12[1]), 'c-rear', ' fill-opacity="0.05" stroke-width="1" stroke-dasharray="4 3"');
s += L.text(X(300) - 6, Y(r12[0]) + 18, '점선: 12cm 범위를 더 큰 유닛에도 씀 (설계 프로그램 규칙)', 't-s c-mute', 'end');
s += L.text(X(10) + 6, y0 + 16, '옅은 주황 상자 = spc 유닛 크기별 권장 혼 길이 [4]', 't-s c-mute');
// 점
var pts = [
  { n: 'D-55', sd: 176.4 / 0.85, L: 2.699, sh: 'circle', lab: [8, -6, 'end'] },
  { n: 'D-58', sd: 216 / 1.04, L: 2.921, sh: 'circle', lab: [-8, 4, 'end'] },
  { n: 'D-101s', sd: 42 / 0.79, L: 2.42, sh: 'circle', lab: [-4, 20, 'middle'] },
  { n: 'FE88-Sol', sd: 36.85, L: 1.70, sh: 'square', lab: [9, 4, 'start'] },
  { n: 'DDBH-B08-ML (DDBH 기준 1.0~2.0m)', sd: 28.27, L: 1.31, sh: 'triangle', lab: [9, 14, 'start'] },
  { n: '설계 프로그램 기본값 ' + def.Lm.toFixed(2) + 'm', sd: def.input.sd, L: def.Lm, sh: 'star', lab: [-10, 4, 'end'] }
];
pts.forEach(function (p) {
  var x = X(p.sd), y = Y(p.L);
  s += L.marker(p.sh, x, y, p.sh === 'star' ? 7 : 5, 'c-ink stroke-none');
  s += L.text(x + p.lab[0], y + p.lab[1], p.n, 't-m c-ink', p.lab[2]);
});
var ny = y1 + 54;
s += L.text(10, ny, '● 나가오카 작품(Sd는 조리개율로 역산, 계산)  ■ Fostex 예제  ▲ DDBH 예제 [27]  ★ 설계 프로그램 기본값', 't-s c-ink');
s += L.text(10, ny + 17, 'Sd 200cm²급 나가오카 작품(2.7·2.9m)은 spc 12cm 범위 상한(2.6m)보다 김. 기본값 점은 8cm 띠(1.4~2.2m) 안.', 't-s c-mute');

L.write('12-2', L.svg('12-2', '실례 산점도 — 유닛 크기와 혼 길이', ny + 28, s,
  '가로 Sd(로그), 세로 혼 길이. spc의 유닛 크기별 권장 범위 상자 위에 나가오카 D-55·D-58·D-101s, Fostex FE88-Sol, DDBH-B08-ML, 설계 프로그램 기본값을 찍은 산점도.'));
console.log('bounds Sd', b1.toFixed(1), b2.toFixed(1), b3.toFixed(1), b4.toFixed(1));
