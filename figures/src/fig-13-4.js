// 그림 13-4. 외형 용적 판정 띠 (DDBH) — 범위는 설계 프로그램(engine) DDBH 출력 그대로
'use strict';
var L = require('./_team3-lib.js');
var E = require(L.ENGINE);
var d = E.computeDesign({ type: 'DDBH' });
var vr = d.volumeRange; // [최소, 최적, 최대]
console.log('range', vr.map(function (v) { return v.toFixed(2); }), 'ddbh default', d.outerVolume.toFixed(2));
var s = '';
var x0 = 40, x1 = 690, by = 96, bh = 46;
var X = L.linScale(12, 22, x0, x1);
s += L.rect(X(12), by, X(vr[0]) - X(12), bh, 'c-warn stroke-none', ' fill-opacity="0.35"');
s += L.rect(X(vr[0]), by, X(vr[2]) - X(vr[0]), bh, 'c-ok stroke-none', ' fill-opacity="0.22"');
s += L.rect(X(vr[2]), by, X(22) - X(vr[2]), bh, 'c-warn stroke-none', ' fill-opacity="0.18"');
s += L.rect(x0, by, x1 - x0, bh, 'c-ink fill-none', ' stroke-width="1"');
s += L.text((X(12) + X(vr[0])) / 2, by + 20, '주황: 작음', 't-m t-b c-ink', 'middle');
s += L.text((X(12) + X(vr[0])) / 2, by + 37, '밀폐·BR·DBR 권장', 't-s c-ink', 'middle');
s += L.text((X(vr[1]) + X(vr[2])) / 2, by + 28, '권장 범위', 't-m t-b c-ink', 'middle');
s += L.text(X(vr[2]) + 8, by + 20, '주황: 큼', 't-m t-b c-ink');
s += L.text(X(vr[2]) + 8, by + 37, '덕트 동작점 낮아짐', 't-s c-ink');
// 경계선과 값
[[vr[0], '최소 ' + vr[0].toFixed(1)], [vr[1], '최적 ' + vr[1].toFixed(1)], [vr[2], '최대 ' + vr[2].toFixed(1)]].forEach(function (p, i) {
  s += L.line(X(p[0]), by - 6, X(p[0]), by + bh + 6, 'c-ink', ' stroke-width="' + (i === 1 ? 2.5 : 1.5) + '"' + (i === 1 ? '' : ' stroke-dasharray="4 3"'));
  s += L.text(X(p[0]), by + bh + 22, p[1] + 'L', 't-m t-b c-ink', 'middle');
});
// 눈금
for (var v = 12; v <= 22; v += 2) {
  s += L.line(X(v), by + bh + 30, X(v), by + bh + 36, 'c-mute', ' stroke-width="1"');
  s += L.text(X(v), by + bh + 50, String(v), 't-s c-mute', 'middle');
}
s += L.text(x1, by + bh + 66, '외형 용적 (L)', 't-s c-mute', 'end');
// 점
var pts = [[15.68, '▲ DDBH-B08-ML 15.68L [27]', 'triangle', 48], [d.outerVolume, '★ 프로그램 DDBH 기본값 ' + d.outerVolume.toFixed(2) + 'L', 'star', 24]];
pts.forEach(function (p) {
  var x = X(p[0]);
  s += L.line(x, by - p[3] + 6, x, by + bh / 2, 'c-ink', ' stroke-width="1"');
  s += L.marker(p[2], x, by + bh / 2, p[2] === 'star' ? 7 : 5.5, 'c-ink stroke-none');
  s += L.text(x + (p[2] === 'star' ? -6 : 6), by - p[3], p[1], 't-m c-ink', p[2] === 'star' ? 'end' : 'start');
});
s += L.text(10, 22, '8cm 유닛(Sd ' + d.input.sd + 'cm²), 12mm 판 기준', 't-m t-b c-ink');
var fy = by + bh + 92;
s += L.text(10, fy, '최적 = Sd × 2/3 × ∛(판 두께mm ÷ 15) = ' + d.input.sd + ' × 2/3 × ∛(12/15) = ' + vr[1].toFixed(1) + 'L, 최소 × 0.85, 최대 × 1.15 (spc [3])', 't-s c-ink');
s += L.text(10, fy + 18, '외형 용적 기준. 설계 프로그램은 이 범위 밖이면 주황으로 알림.', 't-s c-mute');

L.write('13-4', L.svg('13-4', '외형 용적 판정 띠', fy + 30, s,
  'DDBH 외형 용적 판정 띠: 8cm 유닛·12mm 판에서 최소 14.9L, 최적 17.5L, 최대 20.1L. DDBH-B08-ML 15.68L와 설계 프로그램 DDBH 기본값 15.38L가 권장 범위 안에 있다.'));
