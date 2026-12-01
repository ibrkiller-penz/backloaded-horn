// 그림 10-1. T/S 파라미터 카드와 구동력 띠
'use strict';
var L = require('./_team3-lib.js');
var E = require(L.ENGINE);
var s = '';

// 1) 카드 7장 (2열)
var cards = [
  ['fs (f0)', '유닛이 혼자 가장 잘 울리는 주파수', '공기실에 넣으면 올라감'],
  ['Qts (Qo)', '울림의 날카로움 · 낮을수록 제동 강함', '낮을수록 BH에 유리'],
  ['Qes', '전기적 제동의 몫 · Bl 클수록 작음', 'Qts를 주로 결정'],
  ['Vas', '서스펜션 부드러움을 공기 부피로', 'Vas/Va 가 공진 상승 정도를 정함'],
  ['Sd', '실효 진동판 면적', '모든 설계식의 출발점'],
  ['Xmax', '콘이 일그러짐 없이 움직이는 거리', '혼 공명 아래에서 진폭이 커짐'],
  ['SPL (1W/1m)', '능률', '고능률 유리 · 슈퍼트위터 레벨 기준(21장)']
];
cards.forEach(function (c, i) {
  var col = i % 2, row = Math.floor(i / 2);
  var x = 10 + col * 355, y = 10 + row * 70, w = i === 6 ? 700 : 345, h = 62;
  s += L.rect(x, y, w, h, 'c-ink fill-none', ' rx="6" stroke-width="1"');
  var sym = c[0].split(' ');
  s += L.text(x + 12, y + (sym[1] ? 30 : 37), sym[0], 't-m t-b c-front');
  if (sym[1]) s += L.text(x + 12, y + 47, sym[1], 't-s c-front');
  s += L.text(x + 108, y + 24, c[1], 't-s c-ink');
  s += L.rect(x + 108, y + 33, 26, 18, 'c-rear stroke-none', ' rx="3" fill-opacity="0.18"');
  s += L.text(x + 121, y + 46, 'BH', 't-s t-b c-rear', 'middle');
  s += L.text(x + 140, y + 46, c[2], 't-s c-ink');
});

// 2) 구동력 띠
var x0 = 60, x1 = 680, bandY = 362, bandH = 44;
var X = L.linScale(0.1, 0.8, x0, x1);
s += L.text(10, 312, '구동력 띠 — Qts로 나눈 이 사이트의 경험적 구분', 't-m t-b c-ink');
s += L.rect(X(0.1), bandY, X(0.3) - X(0.1), bandH, 'c-ok stroke-none', ' fill-opacity="0.45"');
s += L.rect(X(0.3), bandY, X(0.55) - X(0.3), bandH, 'c-ok stroke-none', ' fill-opacity="0.16"');
s += L.rect(X(0.55), bandY, X(0.8) - X(0.55), bandH, 'c-warn stroke-none', ' fill-opacity="0.32"');
// 0.55 경계 근처를 옅게 섞어 "경계 근처"임을 보임 (그라데이션 대신 얇은 띠 여러 개)
for (var k = 0; k < 10; k++) {
  var q0 = 0.50 + k * 0.005;
  s += L.rect(X(q0), bandY, X(q0 + 0.005) - X(q0) + 0.3, bandH, 'c-warn stroke-none', ' fill-opacity="' + (0.03 * (k + 1)).toFixed(2) + '"');
  var q1 = 0.55 + k * 0.005;
  s += L.rect(X(q1), bandY, X(q1 + 0.005) - X(q1) + 0.3, bandH, 'c-ok stroke-none', ' fill-opacity="' + (0.15 - 0.015 * k).toFixed(3) + '"');
}
s += L.rect(x0, bandY, x1 - x0, bandH, 'c-ink fill-none', ' stroke-width="1"');
s += L.line(X(0.3), bandY - 4, X(0.3), bandY + bandH + 4, 'c-ink', ' stroke-width="1.5" stroke-dasharray="4 3"');
s += L.line(X(0.55), bandY - 4, X(0.55), bandY + 22, 'c-ink', ' stroke-width="1.5" stroke-dasharray="4 3"');
s += L.line(X(0.55), bandY + 38, X(0.55), bandY + bandH + 4, 'c-ink', ' stroke-width="1.5" stroke-dasharray="4 3"');
s += L.text((X(0.1) + X(0.3)) / 2, bandY + 24, '강함', 't-m t-b c-ink', 'middle');
s += L.text((X(0.3) + X(0.55)) / 2, bandY + 24, '보통', 't-m t-b c-ink', 'middle');
s += L.text((X(0.55) + X(0.8)) / 2 + 20, bandY + 24, '약함', 't-m t-b c-ink', 'middle');
s += L.text(X(0.55), bandY + 34, '← 경계 근처 →', 't-s c-ink', 'middle');
// 눈금
for (var q = 0.1; q <= 0.801; q += 0.1) {
  s += L.line(X(q), bandY + bandH, X(q), bandY + bandH + 5, 'c-ink', ' stroke-width="1"');
  s += L.text(X(q), bandY + bandH + 18, q.toFixed(1), 't-s c-mute', 'middle');
}
s += L.text(X(0.55), bandY + bandH + 18, '0.55', 't-s t-b c-ink', 'middle');
s += L.text(x0 - 6, bandY + 25, 'Qts', 't-s t-b c-ink', 'end');
// 설계 방향
var dirY = bandY + bandH + 40;
s += L.text((X(0.1) + X(0.3)) / 2, dirY, '조리개율 0.85~0.9', 't-s t-b c-ink', 'middle');
s += L.text((X(0.1) + X(0.3)) / 2, dirY + 15, '공기실 작게', 't-s c-mute', 'middle');
s += L.text((X(0.3) + X(0.55)) / 2, dirY, '조리개율 0.8 전후', 't-s t-b c-ink', 'middle');
s += L.text((X(0.55) + X(0.8)) / 2, dirY, '조리개율 0.7', 't-s t-b c-ink', 'middle');
s += L.text((X(0.55) + X(0.8)) / 2, dirY + 15, '공기실 크게 · 다른 방식도 검토', 't-s c-mute', 'middle');

// 실례 점 [7][14][18] + 부록 A 예제(엔진 데이터시트 값)
var alp = E.unitById('alpair5v2').ts.qts;
var pts = [
  ['FE-208SS 0.15', 0.15, 2, 'end'], ['FE-208S 0.16', 0.16, 1, 'start'], ['FE-206Σ 0.26', 0.26, 2, 'middle'],
  ['FE126NV2 0.34', 0.34, 1, 'middle'], ['FE88-Sol 0.45', 0.45, 2, 'middle'], ['Alpair5v2 ' + alp + ' (부록 A 예제)', alp, 1, 'start']
];
pts.forEach(function (p) {
  var x = X(p[1]), ty = p[2] === 1 ? 344 : 328;
  var tx = p[3] === 'end' ? x + 4 : p[3] === 'start' ? x - 4 : x;
  s += L.line(x, ty + 4, x, bandY - 2, 'c-mute', ' stroke-width="1"');
  s += L.text(tx, ty, p[0], 't-s ' + (p[1] === alp ? 't-b ' : '') + 'c-ink', p[3]);
  s += p[1] === alp ? L.marker('star', x, bandY, 7, 'c-ink stroke-none') : L.marker('circle', x, bandY, 4.5, 'c-ink stroke-none');
});

// 꼬리표
var fy = dirY + 44;
s += L.tag(10, fy, '경험적 구분 — 절대 기준 아님 (Fostex는 Qts 0.45인 FE88-Sol로도 BH 예제를 냄)');
s += L.text(10, fy + 17, '경계 0.55: 이 사이트의 기준 — 부록 A 예제 Alpair5v2(★)가 "보통"에 들도록 잡음', 't-s c-mute');
s += L.text(710, fy + 17, '자료 [7][14][18], ★ 데이터시트', 't-s c-mute', 'end');

L.write('10-1', L.svg('10-1', 'T/S 파라미터 카드와 구동력 띠', fy + 28, s,
  'T/S 파라미터 일곱 가지의 뜻과 BH에서의 의미, 그리고 Qts 0.3과 0.55로 나눈 구동력 띠(강함·보통·약함)에 실제 유닛 여섯 개의 Qts를 찍은 그림.'));
