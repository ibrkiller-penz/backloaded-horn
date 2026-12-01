// 그림 16-3. 새는 곳 지도와 필렛 (16장 기밀). 왼쪽 단면은 엔진 기본값(부록 A) 축척.
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, P, C, PG, SW, DASH, LN, arrow, badge } = K;
const E = K.engine();
const r = E.computeDesign({});

const b = [];
b.push(T(16, 26, '틈 = 소리 지름길 → 연속 본드·필렛·실리콘', { size: 'l', b: true }));

// 왼쪽: 측면 단면
const s = 0.92, ox = 34, oy = 48;
const m = K.mapper(r, ox, oy, s);
b.push(K.sectionSVG(r, m));
b.push(T(m.X(-12), m.Y(344) + 18, '← 앞(배플)', { size: 's', cls: 'c-mute' }), T(m.X(298), m.Y(344) + 18, '뒤 →', { size: 's', a: 'end', cls: 'c-mute' }));

const pts = [
  { n: 1, at: [[206, 58], [170, 161]], text: '칸막이와 측판 이음 (띠 전체, 양쪽 측판)' },
  { n: 2, at: [[92, 97], [98, 23]], text: '공기실 뒷벽 아래(P3)·위쪽(P1 맞댐)' },
  { n: 3, at: [[-6, 243]], text: '배플 아래 끝 (P5와 만나는 곳)' },
  { n: 4, at: [[292, 40]], text: '터미널 둘레' },
  { n: 5, at: [[292, 64]], text: '배선 구멍 (선 통과 뒤 메움)' },
  { n: 6, at: [[-15, 100]], text: '유닛 가스켓 (유닛과 배플 사이)' },
];
pts.forEach((p) => p.at.forEach(([x, y]) => {
  b.push(C(m.X(x), m.Y(y), 5.5, 'c-bad stroke-none'));
  b.push(C(m.X(x), m.Y(y), 8.5, 'c-bad fill-none', SW(1.4)));
}));
// 번호 붙이기 (점 옆)
const lab = { 1: [[16, -12], [16, -12]], 2: [[-16, 14], [14, -12]], 3: [[-14, 18]], 4: [[18, 4]], 5: [[18, 6]], 6: [[-14, 18]] };
pts.forEach((p) => p.at.forEach(([x, y], i) => { const d = lab[p.n][i]; b.push(badge(m.X(x) + d[0], m.Y(y) + d[1], p.n, 'c-bad', 9)); }));

// 오른쪽 위: 목록
const lx = 360;
b.push(T(lx, 62, '틈 생기기 쉬운 곳', { size: 'm', b: true }));
pts.forEach((p, i) => { b.push(badge(lx + 11, 84 + i * 26, p.n, 'c-bad', 10)); b.push(T(lx + 28, 89 + i * 26, p.text, { size: 'm' })); });
b.push(T(lx, 252, '지름 몇 mm 틈도 공기실·혼 압력을 빼서 저음을 잃음', { size: 's', cls: 'c-mute' }));

// 오른쪽 아래: 모서리 확대 (나쁜 예 / 좋은 예)
const yb = 284;
b.push(R(lx - 6, yb - 18, 360, 196, 'c-ink fill-none', SW(1) + ' rx="8" stroke-opacity="0.4"'));
b.push(T(lx + 6, yb, '모서리 확대 단면', { size: 'm', b: true }));
// 나쁜 예
const bx = lx + 20, by = yb + 104;
b.push(R(bx - 10, by, 140, 26, 'c-board stroke-none'));              // 측판(아래)
b.push(R(bx + 50, by - 84, 26, 77, 'c-board stroke-none'));          // 칸막이 (7 띄움 = 틈)
b.push(arrow(bx - 4, by - 3.5, bx + 128, by - 3.5, 'c-bad', 2, 9));
b.push(T(bx + 60, by + 50, '나쁜 예: 이음에 틈', { size: 'm', a: 'middle', cls: 'c-bad', b: true }));
b.push(K.xMark(bx + 112, by - 66, 12, 'c-bad', 3));
// 좋은 예
const gx = lx + 196, gy = yb + 104;
b.push(R(gx - 10, gy, 150, 26, 'c-board stroke-none'));
b.push(R(gx + 52, gy - 84, 26, 84, 'c-board stroke-none'));
b.push(L(gx + 52, gy, gx + 78, gy, 'c-ok fill-none', SW(4)));                  // 연속 본드선
b.push(P(`M${gx + 52} ${gy - 18} Q${gx + 51} ${gy - 1} ${gx + 34} ${gy} L${gx + 52} ${gy} Z`, 'c-ok stroke-none'));   // 필렛 (안쪽 모서리)
b.push(P(`M${gx + 78} ${gy - 18} Q${gx + 79} ${gy - 1} ${gx + 96} ${gy} L${gx + 78} ${gy} Z`, 'c-ok stroke-none'));
b.push(L(gx + 94, gy - 8, gx + 110, gy - 34, 'c-ink fill-none', SW(1)), T(gx + 98, gy - 38, '필렛', { size: 'm', b: true }));
b.push(L(gx + 34, gy - 6, gx + 12, gy - 34, 'c-ink fill-none', SW(1)), T(gx + 22, gy - 38, '연속 본드', { size: 's', a: 'end' }));
b.push(T(gx + 64, gy + 50, '좋은 예', { size: 'm', a: 'middle', cls: 'c-ok', b: true }));
b.push(K.checkMark(gx + 124, gy - 66, 14, 'c-ok'));
b.push(K.TAG(lx + 346, yb, '개념도(실측 아님)', 'end'));

b.push(T(16, 496, '측판 B를 덮기 전에 측판 A 쪽 안쪽 모서리에 필렛을 먼저 남겨 둡니다. 조립 뒤에는 밖에서 이음매를 따라 틈을 확인합니다.', { size: 's', cls: 'c-mute' }));

K.write('16-3', K.svg('16-3', '그림 16-3. 새는 곳 지도와 필렛', 508, b,
  '측면 단면에 틈이 생기기 쉬운 여섯 곳(칸막이와 측판 이음, 공기실 뒷벽 위아래, 배플 아래 끝, 터미널, 배선 구멍, 유닛 가스켓)을 빨간 점으로 표시하고, 모서리 확대 단면으로 틈 난 이음과 연속 본드·필렛을 비교.'));
