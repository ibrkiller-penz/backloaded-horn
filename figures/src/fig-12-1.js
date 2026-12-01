// 그림 12-1. 세 갈래 설계 규칙 대조표 (그래픽 표) — 원고 12.1 표 그대로
'use strict';
var L = require('./_team3-lib.js');
var s = '';
var COLS = [[118, 192, 'spc 간단 설계식'], [316, 192, '나가오카'], [514, 196, 'Fostex 예제 (FE88-Sol)']];
var lx = 10, y = 10;
// 머리
COLS.forEach(function (c) {
  s += L.rect(c[0], y, c[1], 30, 'c-ink stroke-none', ' rx="4" fill-opacity="0.08"');
  s += L.text(c[0] + c[1] / 2, y + 20, c[2], 't-m t-b c-ink', 'middle');
});
y += 38;
var rows = [
  { name: ['공기실 Va'], kind: 'same', merged: ['spc Sd ÷ 25 L [1]  =  나가오카 Va = 10·S0/fx [8][9]',
    '(SR 0.8 · fx 200Hz이면 두 식이 같은 값, 계산) · Fostex 1.2L = Sd ÷ 30.7 [14]'] },
  { name: ['크로스오버 fx'], kind: 'same', merged: ['fx = 스로트 면적 ÷ 공기실 용적 × 10 — 세 자료가 같은 식',
    'spc 150~300Hz [3] · 나가오카 200Hz 전후 [8] · Fostex 250Hz [14]'] },
  { name: ['조리개율 SR'], kind: 'diff', cells: [['0.7~0.9 [1]', '구동력 약하면 작게,', '강하면 크게'],
    ['SR = 1/(5·Qo) [7]', '실용 0.3~0.7 [7]', '또는 0.5~0.9 [9]'], ['0.81 (계산)', 'Qo 0.45인데 1/(5Qo)', '= 0.44와 다름']] },
  { name: ['확대'], kind: 'plain', cells: [['칸당 K칸 [1]', '직관 5개 1.5 · 6개 1.4', '· 7개 1.3'],
    ['10cm당 K10 [7]', '1.05~1.1'], ['확대 계수 1.12', '(10cm당) [14]']] },
  { name: ['혼 길이'], kind: 'diff', cells: [['1.2~2.6m [2]', '유닛별 표 [4]'], ['2.5m 안팎이', '대부분 [8]'], ['170cm [14]']] },
  { name: ['개구/스로트'], kind: 'diff', cells: [['1.2m → 약 5배', '2.6m → 약 8배 [2]'],
    ['약 10배 [8]', 'D-55 11.4 · D-58 8.8', '· D-101s 9.3 (계산)'], ['6.9 (계산)']] }
];
rows.forEach(function (rw) {
  var h = rw.kind === 'same' ? 50 : 60;
  s += L.text(lx, y + 22, rw.name[0], 't-m t-b c-ink');
  if (rw.kind === 'same') {
    s += L.rect(118, y, 592, h, 'c-ok', ' rx="5" fill-opacity="0.13" stroke-width="1"');
    s += L.rect(lx, y + 30, 66, 18, 'c-ok stroke-none', ' rx="9" fill-opacity="0.25"');
    s += L.text(lx + 33, y + 43, '같은 뿌리', 't-s t-b c-ink', 'middle');
    s += L.text(130, y + 21, rw.merged[0], 't-s t-b c-ink');
    s += L.text(130, y + 39, rw.merged[1], 't-s c-ink');
  } else {
    COLS.forEach(function (c, i) {
      s += L.rect(c[0], y, c[1], h, rw.kind === 'diff' ? 'c-warn fill-none' : 'c-mute fill-none', ' rx="5" stroke-width="' + (rw.kind === 'diff' ? 2 : 1) + '"');
      rw.cells[i].forEach(function (tx, j) { s += L.text(c[0] + 10, y + 19 + j * 16, tx, 't-s ' + (j === 0 ? 't-b ' : '') + 'c-ink'); });
    });
    if (rw.kind === 'diff') {
      s += L.rect(lx, y + 30, 40, 18, 'c-warn fill-none', ' rx="9" stroke-width="1.5"');
      s += L.text(lx + 20, y + 43, '차이', 't-s t-b c-ink', 'middle');
    }
  }
  y += h + 8;
});
// 범례
y += 16;
s += L.rect(10, y - 11, 22, 14, 'c-ok', ' rx="3" fill-opacity="0.13" stroke-width="1"');
s += L.text(38, y, '같은 뿌리: 세 자료가 사실상 같은 식 — 설계 프로그램 기본값이 따르는 공통 부분', 't-s c-ink');
y += 20;
s += L.rect(10, y - 11, 22, 14, 'c-warn fill-none', ' rx="3" stroke-width="2"');
s += L.text(38, y, '차이: 자료마다 숫자가 다름 (조리개율 하한, 혼 길이, 개구를 넓히는 정도)', 't-s c-ink');
y += 20;
s += L.text(10, y, '"(계산)"은 출처의 숫자로 이 사이트가 계산한 값.', 't-s c-mute');
y += 17;
s += L.text(10, y, '개구비 범위 밖 판정은 나가오카식 넓은 개구라면 의도된 선택일 수 있음.', 't-s c-mute');

L.write('12-1', L.svg('12-1', '세 갈래 설계 규칙 대조표', y + 12, s,
  'spc, 나가오카, Fostex 예제의 설계 규칙을 여섯 행으로 비교한 표. 공기실과 fx는 같은 식이라 한 띠로 합쳤고, 조리개율·혼 길이·개구/스로트는 자료마다 달라 주황 테두리로 표시했다.'));
