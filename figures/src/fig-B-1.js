// 그림 B-1. 화면 안내도 (부록 B). designer.html 화면 구성(머리글 · 왼쪽 입력 · 오른쪽 결과)을 단순화한 모형.
// 결과 쪽 단면·정면·숫자는 엔진 기본값(Alpair5 v2) 그대로.
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, C, PLN, SW, DASH, LN, badge } = K;
const E = K.engine();
const r = E.computeDesign({});
const W = 'c-ink fill-none';
const b = [];
const frame = (x, y, w, h, extra = '') => b.push(R(x, y, w, h, 'c-paper stroke-none'), R(x, y, w, h, 'c-mute fill-none', SW(1) + ' rx="5" ' + extra));
const ball = (x, y, n) => b.push(C(x, y, 13, 'c-paper stroke-none'), C(x, y, 13, 'c-accent fill-none', SW(2.2)), T(x, y + 5, String(n), { size: 'm', b: true, a: 'middle', cls: 'c-accent' }));

// 바깥 창
b.push(R(16, 10, 688, 520, 'c-ink fill-none', SW(1.6) + ' rx="10"'));
// 머리글
b.push(R(16, 10, 688, 36, 'c-grid stroke-none', 'rx="10"'), R(16, 30, 688, 16, 'c-grid stroke-none'));
b.push(T(30, 34, '백로디드 혼 설계기', { size: 'm', b: true }));
[['설계 링크 복사', 520], ['인쇄', 640]].forEach(([s, x]) => { b.push(R(x, 18, s.length > 3 ? 108 : 52, 22, W, SW(1) + ' rx="11"')); b.push(T(x + (s.length > 3 ? 54 : 26), 33, s, { size: 's', a: 'middle' })); });

// 왼쪽 입력
const ix = 26, iw = 190;
frame(ix, 56, iw, 196);
b.push(T(ix + 24, 76, '1. 유닛', { size: 's', b: true }));
b.push(R(ix + 10, 84, iw - 20, 20, W, SW(1) + ' rx="3"'), T(ix + 16, 98, 'MarkAudio Alpair5 v2  ▾', { size: 's' }));
[['프레임 외경', '100'], ['배플 구멍', '80'], ['유닛 깊이', '33']].forEach(([lab, v], i) => {
  const y = 114 + i * 24;
  b.push(T(ix + 10, y + 13, lab, { size: 's', cls: 'c-mute' }), R(ix + 96, y, 48, 18, W, SW(1) + ' rx="3"'), T(ix + 138, y + 13, v, { size: 's', a: 'end' }));
  if (i === 1) { b.push(R(ix + 148, y + 1, 32, 16, 'c-warn fill-none', SW(1.2) + ' rx="8"'), T(ix + 164, y + 13, '추정', { size: 's', a: 'middle', cls: 'c-warn', b: true })); }
});
b.push(T(ix + 10, 202, '▸ 유닛 T/S 값 (fs, Qts, Vas …)', { size: 's' }));
b.push(T(ix + 10, 226, '2. 방식과 혼', { size: 's', b: true }));
b.push(R(ix + 10, 232, 80, 16, 'c-accent fill-none', SW(1.2) + ' rx="3"'), T(ix + 50, 244, '백로디드 혼', { size: 's', a: 'middle', b: true }), R(ix + 90, 232, 80, 16, W, SW(1) + ' rx="3"'), T(ix + 130, 244, 'DDBH', { size: 's', a: 'middle' }));
frame(ix, 260, iw, 110);
b.push(T(ix + 10, 280, '칸 수 N 6 · K칸 1.4', { size: 's' }), T(ix + 10, 300, '조리개율 0.8 · 공기실 1.0', { size: 's' }));
b.push(T(ix + 10, 324, '3. 상자와 판재', { size: 's', b: true }));
b.push(T(ix + 10, 346, '판 두께', { size: 's', cls: 'c-mute' }), R(ix + 62, 333, 48, 18, 'c-accent fill-none', SW(1.6) + ' rx="3"'), T(ix + 104, 346, '12', { size: 's', a: 'end', b: true }), T(ix + 116, 346, 'mm', { size: 's', cls: 'c-mute' }));
b.push(T(ix + 10, 364, '외형 W 160 · D 자동', { size: 's' }));
frame(ix, 378, iw, 40);
b.push(T(ix + 10, 402, '처음 값으로', { size: 's', cls: 'c-mute' }));

// 오른쪽 결과
const rx = 228, rw = 466;
// ② 카드
const cards = [['혼 크로스오버 fx', `${Math.round(r.fx)} Hz`, `물리 꺾임 ${Math.round(r.fxPhys)}Hz`], ['혼 길이', `${(r.L / 1000).toFixed(2)} m`, ''], ['개구', `${Math.round(r.opening.area)} cm²`, ''], ['무게 (1개)', `${r.weight.one.toFixed(1)} kg`, '1조 ' + r.weight.pair.toFixed(1) + ' kg']];
cards.forEach(([a, v, sub], i) => {
  const x = rx + i * 118;
  frame(x, 56, 112, 62);
  b.push(T(x + 8, 72, a, { size: 's', cls: 'c-mute' }), T(x + 8, 94, v, { size: 'm', b: true }));
  if (sub) b.push(T(x + 8, 111, sub, { size: 's', cls: 'c-mute' }));
});
// ⑤ 점검
frame(rx, 126, rw, 92);
b.push(T(rx + 22, 144, '점검', { size: 's', b: true }));
const chk = r.checks.filter((c) => ['ok', 'info'].includes(c.level)).slice(0, 4);
chk.forEach((c, i) => {
  const y = 152 + i * 16;
  b.push(R(rx + 10, y, 4, 13, (c.level === 'ok' ? 'c-ok' : 'c-mute') + ' stroke-none'));
  if (c.level === 'ok') b.push(K.checkMark(rx + 24, y + 7, 9, 'c-ok'));
  b.push(T(rx + 34, y + 11, `${c.label}  ${c.value}`, { size: 's' }));
});
// ③ 측면 단면도
frame(rx, 226, 300, 142);
b.push(T(rx + 22, 244, '측면 단면도', { size: 's', b: true }));
const ms = K.mapper(r, rx + 110, 248, 0.33);
b.push(K.sectionSVG(r, ms, { outline: false }));
b.push(PLN(r.path.map(([x, y]) => [ms.X(x), ms.Y(y)]), 'c-rear fill-none', SW(1) + ' ' + DASH('3 2')));
// ④ 정면도
const fxx = rx + 308;
frame(fxx, 226, 158, 142);
b.push(T(fxx + 22, 244, '정면도', { size: 's', b: true }));
const fs = 0.33, f0x = fxx + 52, f0y = 250, ucx = f0x + 80 * fs, ucy = f0y + 64 * fs;
b.push(R(f0x, f0y, 160 * fs, 356 * fs, W, SW(1)));
b.push(C(ucx, ucy, 40 * fs, W, SW(1)), C(ucx, ucy, 50 * fs, 'c-mute fill-none', SW(0.8) + ' ' + DASH('2 2')));
[45, 135, 225, 315].forEach((a) => b.push(C(ucx + Math.cos(a * Math.PI / 180) * 45.25 * fs, ucy + Math.sin(a * Math.PI / 180) * 45.25 * fs, 1.4, 'c-ink stroke-none')));
b.push(R(f0x + 12 * fs, f0y + 255 * fs, 136 * fs, 89 * fs, 'c-rear stroke-none', 'fill-opacity="0.5"'));
b.push(T(fxx + 112, 290, ['나사 원', '45°'], { size: 's', cls: 'c-mute', lh: 14 }));
// ⑥ 칸 표·그래프
frame(rx, 376, 230, 66);
b.push(T(rx + 22, 394, '혼 단면적 변화 · 칸 표', { size: 's', b: true }));
const steps = r.channels.map((c) => c.area);
let sx = rx + 14; const base = 436;
steps.forEach((a) => { b.push(R(sx, base - a / 4, 30, a / 4, 'c-rear stroke-none', 'fill-opacity="0.35"')); sx += 32; });
// ⑦ 재단표 · 금긋기 · 인쇄
frame(rx + 238, 376, 228, 66);
b.push(T(rx + 260, 394, '재단표(비고) · 금긋기 표', { size: 's', b: true }));
[0, 1, 2].forEach((i) => b.push(L(rx + 248, 406 + i * 11, rx + 454, 406 + i * 11, 'c-grid fill-none', SW(2))));
frame(rx, 450, rw, 30);
b.push(T(rx + 10, 470, '판재 배치도 (참고용) · 계산식 보기', { size: 's', cls: 'c-mute' }));

// 풍선
ball(30, 66, 1); ball(ix + iw - 2, 340, 1);
ball(rx + 112, 56, 2); ball(rx + 2, 134, 5); ball(rx + 2, 234, 3); ball(fxx + 2, 234, 4); ball(rx + 2, 384, 6); ball(rx + 240, 384, 7);
ball(704, 29, 7);

// 설명
const notes = [
  [1, '유닛·T/S 입력: 고르면 치수 자동, "추정" 칸만 실물 확인. 판 두께는 실측값'],
  [2, '핵심 수치 카드: fx와 작은 글씨 물리 꺾임, 혼 길이, 무게'],
  [3, '측면 단면도: 칸막이·공기실·혼 경로(점선)'],
  [4, '정면도: 구멍 위치, 나사 원, 45° 회전 안내'],
  [5, '점검 목록: 색과 표시로 판정 (그림 B-2)'],
  [6, '칸 표·단면적 그래프: 칸 높이와 넓어지는 모습'],
  [7, '재단표(비고)·금긋기 표 → 머리글의 인쇄 버튼'],
];
notes.forEach(([n, s], i) => {
  const y = 556 + i * 24;
  b.push(C(30, y - 5, 10, 'c-accent fill-none', SW(1.8)), T(30, y - 1, String(n), { size: 's', b: true, a: 'middle', cls: 'c-accent' }));
  b.push(T(48, y, s, { size: 'm' }));
});
b.push(K.TAG(704, 548 + 7 * 24 + 8, '실제 화면을 단순화한 모형 · 숫자는 기본값(Alpair5 v2)', 'end'));

K.write('B-1', K.svg('B-1', '그림 B-1. 화면 안내도', 548 + 7 * 24 + 18, b,
  '설계 프로그램 화면: 왼쪽 입력(유닛·T/S, 방식, 상자와 판재), 오른쪽 결과(핵심 수치 카드, 점검 목록, 측면 단면도, 정면도, 칸 표·그래프, 재단표·금긋기 표), 머리글에 인쇄 버튼.'));
