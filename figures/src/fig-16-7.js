// 그림 16-7. 배플 모서리와 그릴 틀 (16장 "배플 모서리와 그릴", 유닛 장착의 플랜지 걸침)
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, P, C, PG, SW, DASH, LN, arrow } = K;
const b = [];

// ---- 왼쪽: 상자 스케치 (사투상, 부록 A 외형 160 × 356 × 310 비율)
const k = 0.66, fx = 110, fy = 132;
const W = 160 * k, H = 356 * k, dd = 310 * k * 0.42; // 깊이 45° 방향
const X = (x) => fx + x * k, Y = (y) => fy + y * k;
b.push(PG([[fx, fy], [fx + dd, fy - dd], [fx + W + dd, fy - dd], [fx + W, fy]], 'c-paper stroke-none'));
b.push(PG([[fx + W, fy], [fx + W + dd, fy - dd], [fx + W + dd, fy + H - dd], [fx + W, fy + H]], 'c-grid stroke-none'));
b.push(R(fx, fy, W, H, 'c-paper stroke-none'));
b.push(PG([[fx, fy], [fx + dd, fy - dd], [fx + W + dd, fy - dd], [fx + W, fy]], 'c-ink fill-none', SW(1.2)));
b.push(PG([[fx + W, fy], [fx + W + dd, fy - dd], [fx + W + dd, fy + H - dd], [fx + W, fy + H]], 'c-ink fill-none', SW(1.2)));
b.push(R(fx, fy, W, H, 'c-ink fill-none', SW(1.2)));
// 유닛 (구멍 중심 바깥 위면 64, 프레임 φ100) · 개구 (바깥 y 255~344, 폭 136)
b.push(C(X(80), Y(64), 50 * k, 'c-ink fill-none', SW(1.4)), C(X(80), Y(64), 36 * k, 'c-ink fill-none', SW(1)), C(X(80), Y(64), 9 * k, 'c-ink fill-none', SW(1)));
b.push(R(X(12), Y(255), 136 * k, 89 * k, 'c-rear stroke-none', 'fill-opacity="0.35"'));
b.push(T(X(80), Y(306), '개구', { size: 's', a: 'middle', cls: 'c-rear', b: true }));
// 옆 모서리 (라운드·모따기 대상)
b.push(L(fx, fy + 3, fx, fy + H, 'c-accent fill-none', SW(5) + ' ' + LN), L(fx + W, fy + 3, fx + W, fy + H, 'c-accent fill-none', SW(5) + ' ' + LN));
b.push(L(fx - 4, fy + 150, fx - 26, fy + 150, 'c-ink fill-none', SW(1)));
b.push(T(fx - 30, fy + 146, ['옆 모서리', '라운드 또는', '모따기'], { size: 'm', a: 'end', b: true }));
// 천판 앞 모서리 (예외)
b.push(L(fx + 3, fy, fx + W - 3, fy, 'c-warn fill-none', SW(4) + ' ' + DASH('6 4')));
b.push(L(fx + W / 2, fy - 3, fx - 20, fy - 60, 'c-ink fill-none', SW(1)));
b.push(T(16, 22, ['천판 앞 모서리: 프로그램이', '"플랜지 걸침"을 표시하면 제외', '(부록 A 예제는 R10 이하로 작게만)'], { size: 's', cls: 'c-warn' }));
b.push(T(fx + W / 2, fy + H + 24, '앞에서 본 상자', { size: 's', a: 'middle', cls: 'c-mute' }));

// ---- 오른쪽: 위에서 본 모서리 단면 (2 × 2)
const s = 3.4; // px/mm
const cells = [[316, 40], [520, 40], [316, 262], [520, 262]];
function frame(cx, cy, title) {
  b.push(R(cx, cy, 194, 208, 'c-ink fill-none', SW(1) + ' rx="8" stroke-opacity="0.4"'));
  b.push(T(cx + 10, cy + 22, title, { size: 'm', b: true }));
}
function corner(cx, cy, kind) {
  const x0 = cx + 28, y0 = cy + 56, tw = 12 * s, len = 34 * s;
  const r = 10 * s;
  let side;
  if (kind === 'round') side = `M${x0} ${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} H${x0 + tw} V${y0 + len} H${x0} Z`;
  else side = `M${x0} ${y0 + r} L${x0 + r} ${y0} H${x0 + tw} V${y0 + len} H${x0} Z`;
  // 깎이기 전 모서리 (점선)
  b.push(P(`M${x0} ${y0 + r} V${y0} H${x0 + r}`, 'c-mute fill-none', SW(1) + ' ' + DASH('3 3')));
  b.push(P(side, 'c-board stroke-none'));
  b.push(R(x0 + tw, y0, 120, tw, 'c-board stroke-none'));                  // 배플 (측판 사이)
  b.push(L(x0 + tw, y0, x0 + tw, y0 + tw, 'c-paper fill-none', SW(1.2)));   // 이음선
  b.push(T(x0 + tw + 60, y0 + tw + 18, '배플', { size: 's', a: 'middle', cls: 'c-mute' }));
  b.push(T(x0 + tw / 2, y0 + len + 16, '측판', { size: 's', a: 'middle', cls: 'c-mute' }));
  b.push(arrow(x0 + 120, y0 - 6, x0 + 120, y0 - 26, 'c-mute', 1.2, 6));
  b.push(T(x0 + 128, y0 - 14, '앞', { size: 's', cls: 'c-mute' }));
  if (kind === 'round') { b.push(L(x0 + r * 0.29, y0 + r * 0.29, x0 + r * 0.29 - 14, y0 + r * 0.29 + 30, 'c-ink fill-none', SW(1))); b.push(T(x0 - 18, y0 + r + 26, 'R', { size: 'l', b: true })); }
  else b.push(T(x0 - 22, y0 + r * 0.45, '45°', { size: 'm', b: true }));
}
frame(...cells[0], '(가) 라운드');
corner(...cells[0], 'round');
frame(...cells[1], '(나) 모따기 45°');
corner(...cells[1], 'chamfer');

// (다) 그릴 틀 단면: 배플 앞에 틀, 안쪽(유닛 쪽) 모서리 모따기
(function () {
  const [cx, cy] = cells[2];
  frame(cx, cy, '(다) 그릴 틀 단면');
  const x0 = cx + 22, yB = cy + 132; // 배플 앞면
  b.push(R(x0, yB, 160, 12 * s * 0.8, 'c-board stroke-none'));
  b.push(T(x0 + 120, yB + 22, '배플', { size: 's', a: 'middle', cls: 'c-paper' }));
  b.push(PG([[x0, yB - 40], [x0 + 22, yB - 40], [x0 + 62, yB], [x0, yB]], 'c-ink stroke-none', 'fill-opacity="0.55"'));
  b.push(L(x0, yB - 44, x0 + 160, yB - 44, 'c-ink fill-none', SW(1.4) + ' ' + DASH('2 3')));
  b.push(T(x0 + 160, yB - 50, '그릴 천', { size: 's', a: 'end', cls: 'c-mute' }));
  b.push(L(x0 + 46, yB - 20, x0 + 78, yB - 70, 'c-ink fill-none', SW(1)));
  b.push(T(x0 + 82, yB - 72, '안쪽 모따기', { size: 's', b: true }));
  b.push(T(x0 + 6, yB - 50, '틀', { size: 's', b: true }));
  b.push(arrow(x0 + 150, yB - 20, x0 + 100, yB - 20, 'c-mute', 1.2, 6));
  b.push(T(x0 + 120, yB - 26, '유닛 쪽', { size: 's', a: 'middle', cls: 'c-mute' }));
  b.push(T(cx + 10, cy + 192, '위에서 본 단면', { size: 's', cls: 'c-mute' }));
})();

// (라) 메모
(function () {
  const [cx, cy] = cells[3];
  frame(cx, cy, '그릴 틀도 모서리');
  b.push(T(cx + 12, cy + 54, ['3~6kHz 딥 사례', '(최대 약 4dB) [28]'], { size: 'm', lh: 20 }));
  b.push(R(cx + 12, cy + 108, 170, 72, 'c-warn fill-none', SW(1.6) + ' rx="8"'));
  b.push(T(cx + 24, cy + 138, ['측정·튜닝 때는', '그릴 제거'], { size: 'm', b: true, lh: 20, cls: 'c-warn' }));
})();
b.push(K.TAG(16, 470, '개념도(실측 아님) — 모서리 확대는 위에서 본 단면'));

K.write('16-7', K.svg('16-7', '그림 16-7. 배플 모서리와 그릴 틀', 482, b,
  '상자 앞 옆 모서리는 라운드나 45° 모따기, 천판 앞 모서리는 프로그램이 플랜지 걸침을 표시하면 제외. 그릴 틀은 안쪽을 모따기하고, 3~6kHz 딥 사례가 있으므로 측정·튜닝 때는 그릴을 뗀다.'));
