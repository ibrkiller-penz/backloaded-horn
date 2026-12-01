// 그림 22-2. 측정 흐름도 (22장)
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, P, SW, DASH, arrow, badge } = K;
const b = [];

function box(x, y, w, h, n, title, sub, cls = 'c-ink') {
  b.push(R(x, y, w, h, cls + ' fill-none', SW(1.8) + ' rx="10"'));
  b.push(badge(x + 20, y + 24, n, cls));
  b.push(T(x + 38, y + 29, title, { size: 'm', b: true }));
  if (sub) b.push(T(x + 14, y + 54, sub, { size: 'm', cls: 'c-mute', lh: 19 }));
}
b.push(T(16, 26, '준비: 그릴 떼기 · 측정 마이크 + 오디오 인터페이스 + REW', { size: 'm', b: true }));

box(16, 46, 196, 76, 1, '근접 측정 (유닛)', '콘 바로 앞 1~2cm');
box(16, 140, 196, 76, 2, '근접 측정 (개구)', '개구 바로 앞 1~2cm');
box(262, 86, 206, 96, 3, 'REW 합치기', ['Trace Arithmetic', '위상 포함 합산/병합 [23]'], 'c-accent');
box(518, 86, 186, 96, 4, '1m 측정과 비교', ['청취축 1m', '(비교의 기준)']);
box(518, 254, 186, 96, 5, '조정', ['흡음재·덕트', '한 번에 하나만'], 'c-rear');
box(262, 254, 206, 96, 6, '다시 측정', ['같은 위치·같은 음량', '전후 비교 기록']);

b.push(arrow(212, 84, 258, 118, 'c-ink', 2, 10), arrow(212, 178, 258, 150, 'c-ink', 2, 10));
b.push(T(235, 140, '+', { size: 'l', b: true, a: 'middle' }));
b.push(arrow(468, 134, 514, 134, 'c-ink', 2, 10));
b.push(arrow(611, 182, 611, 250, 'c-ink', 2, 10));
b.push(arrow(518, 302, 472, 302, 'c-ink', 2, 10));
// 되돌아가기
b.push(P('M262 302 H114 V220', 'c-ink fill-none', SW(2) + ' ' + DASH('7 5')), K.arrowHead(114, 220, 0, -1, 'c-ink', 10));
b.push(T(124, 296, '반복', { size: 'm', b: true }));

b.push(T(16, 380, '근접 측정은 저음 공진 위치 확인용, 판단은 1m 측정 기준 (22장). 배면 개구는 1m 측정만.', { size: 's', cls: 'c-mute' }));
b.push(T(16, 398, '임피던스 곡선(저역 두 피크 사이 골 = f1 단서)도 조정 전후에 함께 비교합니다.', { size: 's', cls: 'c-mute' }));

K.write('22-2', K.svg('22-2', '그림 22-2. 측정 흐름도', 410, b,
  '유닛 근접 측정과 개구 근접 측정을 REW Trace Arithmetic으로 위상까지 포함해 합치고, 1m 측정과 비교한 뒤 흡음재·덕트를 조정하고 다시 측정하는 반복 순서.'));
