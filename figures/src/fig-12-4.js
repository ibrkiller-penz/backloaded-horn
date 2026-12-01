// 그림 12-4. 칸 높이가 자라는 모습 — 설계 프로그램 기본값(engine) + spc 예제 K칸 1.33 비교 [2]
'use strict';
var L = require('./_team3-lib.js');
var E = require(L.ENGINE);
var r = E.computeDesign({});
var ch = r.channels;
var s = '';
var x0 = 60, x1 = 700, y0 = 30, y1 = 330;
var Y = L.linScale(0, 100, y1, y0);
// 격자
[0, 20, 40, 60, 80, 100].forEach(function (v) {
  s += L.line(x0, Y(v), x1, Y(v), 'c-grid', ' stroke-width="1"');
  s += L.text(x0 - 6, Y(v) + 4, String(v), 't-s c-mute', 'end');
});
s += '<text transform="translate(22 ' + (y0 + y1) / 2 + ') rotate(-90)" class="t-s c-ink stroke-none" text-anchor="middle">칸 높이 (mm)</text>';
s += L.line(x0, y1, x1, y1, 'c-ink', ' stroke-width="1"');
var spc = [15, 20, 27, 36, 48, 64]; // spc 예제 W3-881SJF, 내폭 170mm, K칸 1.33 [2]
var slot = (x1 - x0) / 6, bw = 50, sw = 22;
ch.forEach(function (c, i) {
  var cx = x0 + slot * i + slot / 2 - 14;
  // 기본값 막대
  s += L.rect(cx - bw / 2, Y(c.h), bw, Y(0) - Y(c.h), 'c-rear', ' fill-opacity="0.75" stroke-width="1"');
  s += L.text(cx, Y(c.h) - 25, c.area.toFixed(1) + 'cm²', 't-s c-ink', 'middle');
  s += L.text(cx, Y(c.h) - 7, c.h + 'mm', 't-m t-b c-ink', 'middle');
  // spc 예제 (옅게, 빗금 대신 테두리 점선)
  var sx = cx + bw / 2 + 4 + sw / 2;
  s += L.rect(sx - sw / 2, Y(spc[i]), sw, Y(0) - Y(spc[i]), 'c-mute', ' fill-opacity="0.18" stroke-width="1" stroke-dasharray="3 2"');
  s += L.text(sx, Y(spc[i]) - 5, String(spc[i]), 't-s c-mute', 'middle');
  s += L.text(cx + 12, y1 + 20, '칸 ' + c.i, 't-m t-b c-ink', 'middle');
  // ×1.4 화살표
  if (i > 0) {
    // 앞 칸의 비교 막대 오른쪽 끝 ~ 이 칸 막대 왼쪽 끝 사이
    var gx0 = x0 + slot * (i - 1) + slot / 2 - 14 + bw / 2 + 4 + sw + 2, gx1 = cx - bw / 2 - 2;
    s += L.arrow(gx0, Y(0) - 10, gx1, Y(0) - 10, 'c-accent fill-none', 1.3);
    s += L.text((gx0 + gx1) / 2, Y(0) - 18, '×' + r.input.K, 't-s t-b c-accent', 'middle');
  }
});
// 범례
var ly = y1 + 46;
s += L.rect(10, ly - 11, 20, 14, 'c-rear', ' fill-opacity="0.75" stroke-width="1"');
s += L.text(36, ly, '설계 프로그램 기본값 (Alpair5v2, 내폭 ' + r.Wi + 'mm, K칸 ' + r.input.K + '): 칸 높이 mm, 위 숫자는 단면적', 't-s c-ink');
ly += 20;
s += L.rect(10, ly - 11, 20, 14, 'c-mute', ' fill-opacity="0.18" stroke-width="1" stroke-dasharray="3 2"');
s += L.text(36, ly, 'spc 예제 K칸 1.33 (W3-881SJF, 내폭 170mm): 15~64mm [2] — 유닛·내폭이 달라 비교용', 't-s c-ink');
ly += 20;
var rat = ch.slice(1).map(function (c) { return c.ratio; });
s += L.text(10, ly, '칸 높이를 mm로 반올림하므로 실제 면적비는 ×' + Math.min.apply(null, rat).toFixed(2) + '~×' + Math.max.apply(null, rat).toFixed(2) + '. 스로트 ' + ch[0].area.toFixed(1) + 'cm² → 개구 ' + ch[5].area.toFixed(1) + 'cm² (' + r.mouthRatio.toFixed(1) + '배).', 't-s c-mute');

L.write('12-4', L.svg('12-4', '칸 높이가 자라는 모습', ly + 12, s,
  '설계 프로그램 기본값의 칸 1~6 높이(17, 23, 33, 46, 64, 89mm)를 막대로 그리고 칸마다 면적이 1.4배씩 커지는 모습을 화살표로 표시했다. 옆에 spc 예제의 K칸 1.33 막대를 옅게 겹쳤다.'));
