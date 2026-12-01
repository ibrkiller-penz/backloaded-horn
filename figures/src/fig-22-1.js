// 그림 22-1. 마이크 배치도 (22장). 옆에서 본 그림, 왼쪽이 앞.
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, P, C, PG, PLN, SW, DASH, LN, arrow, badge } = K;
const W = 'c-ink fill-none';
const b = [];

const floor = 420, k = 0.56;
// 상자 (부록 A 외형 비율, 전면 개구)
const bx = 452, bw = 310 * k, bh = 356 * k;
const standTop = floor - 84, by = standTop - bh;
const Y = (mm) => by + mm * k;
b.push(R(bx, by, bw, bh, 'c-paper stroke-none'), R(bx, by, bw, bh, W, SW(1.6)));
b.push(R(bx, Y(255), 7, 89 * k, 'c-rear stroke-none'));       // 개구 (앞 아래)
b.push(R(bx - 5, Y(14), 5, 100 * k, 'c-ink stroke-none'));      // 유닛 플랜지
b.push(PLN([[bx, Y(25)], [bx + 18, Y(52)], [bx + 18, Y(76)], [bx, Y(103)]], W, SW(1.4)));
b.push(T(bx + bw / 2, by + bh / 2, '상자', { size: 'm', a: 'middle', cls: 'c-mute' }));
b.push(T(bx + 12, Y(300) + 4, '개구', { size: 's', b: true, cls: 'c-rear' }));
// 스탠드: 윗판이 배플보다 뒤로
b.push(R(bx + 14, standTop, bw - 14, 10, 'c-board stroke-none'), R(bx + bw / 2 - 6, standTop + 10, 12, floor - standTop - 10, 'c-board stroke-none'), R(bx + 30, floor - 8, bw - 44, 8, 'c-board stroke-none'));
b.push(L(bx + 14, standTop + 26, bx - 20, standTop + 54, W, SW(1)));
b.push(T(bx - 24, standTop + 60, ['스탠드 윗판은', '배플보다 뒤로'], { size: 's', a: 'end', lh: 15 }));
// 바닥
b.push(L(16, floor, 704, floor, 'c-mute fill-none', SW(1.6)));

// 마이크: 막대 끝 캡슐 (오른쪽을 향함)
function mic(x, y, rodTo) {
  b.push(L(rodTo, y, x - 24, y, W, SW(1.2)));
  b.push(R(x - 24, y - 4, 24, 8, 'c-ink stroke-none', 'rx="3"'));
}
const yU = Y(64), yM = Y(300);
mic(bx - 9, yU, 300);   // ① 콘 앞 1~2cm
mic(bx - 9, yM, 300);   // ② 개구 앞 1~2cm
b.push(L(300, yU, 300, floor, W, SW(1.2)), L(300, yM, 300, yM, W, SW(1.2)));
b.push(L(286, floor, 314, floor - 0.1, W, SW(3)));
b.push(badge(bx - 60, yU - 18, 1), T(bx - 76, yU - 14, '콘 앞 1~2cm', { size: 'm', b: true, a: 'end' }));
b.push(badge(bx - 60, yM - 18, 2), T(bx - 76, yM - 14, '개구 앞 1~2cm', { size: 'm', b: true, a: 'end' }));
// ③ 청취축 1m (축척 아님)
const x3 = 70;
mic(x3 + 24, yU, x3 + 24);
b.push(L(x3, yU, x3, floor, W, SW(1.2)), L(x3 - 14, floor, x3 + 14, floor - 0.1, W, SW(3)));
b.push(L(x3 + 26, yU, 280, yU, 'c-front fill-none', SW(1.2) + ' ' + DASH('6 4')));
b.push(L(322, yU, bx - 36, yU, 'c-front fill-none', SW(1.2) + ' ' + DASH('6 4')));
b.push(badge(x3 + 10, yU - 30, 3), T(x3 + 26, yU - 25, '청취축 1m', { size: 'm', b: true }));
// 1m 치수 (끊김 표시)
const yd = yU + 40;
b.push(L(x3 + 24, yd, 200, yd, 'c-dim fill-none', SW(1)), L(220, yd, bx, yd, 'c-dim fill-none', SW(1)));
b.push(PLN([[196, yd + 8], [204, yd - 8]], 'c-dim fill-none', SW(1.4)), PLN([[216, yd + 8], [224, yd - 8]], 'c-dim fill-none', SW(1.4)));
b.push(L(x3 + 24, yd - 5, x3 + 24, yd + 5, 'c-dim fill-none', SW(1)), L(bx, yd - 5, bx, yd + 5, 'c-dim fill-none', SW(1)));
b.push(T(130, yd - 6, '1m (축척 아님)', { size: 's', a: 'middle', cls: 'c-dim' }));
b.push(T(x3 + 30, yd + 44, ['마이크는 가는 막대 끝에,', '주변에 큰 물체 없게'], { size: 's', lh: 15 }));

// 그릴 떼기
const gx = 672, gy = by + 20;
b.push(R(gx, gy, 12, 100 * k * 1.6, 'c-mute fill-none', SW(1.6) + ' ' + DASH('4 3')));
b.push(K.xMark(gx + 6, gy - 14, 10, 'c-mute', 2));
b.push(T(704, by - 14, '그릴은 떼고 측정', { size: 'm', b: true, a: 'end' }));

// 삽입: 배면 개구
const ix = 16, iy = 16;
b.push(R(ix, iy, 246, 112, W, SW(1) + ' rx="8" stroke-opacity="0.5"'));
const sk = 0.22, sx = ix + 150, sy = iy + 26;
b.push(R(sx, sy, 310 * sk, 356 * sk, 'c-paper stroke-none'), R(sx, sy, 310 * sk, 356 * sk, W, SW(1.2)));
b.push(R(sx + 310 * sk - 5, sy + 255 * sk, 5, 89 * sk, 'c-rear stroke-none'));
b.push(arrow(sx + 310 * sk + 2, sy + 300 * sk, sx + 310 * sk + 28, sy + 300 * sk, 'c-rear', 2, 7));
b.push(mic2(sx - 26, sy + 64 * sk));
function mic2(x, y) { return L(x - 10, y, x - 10, sy + 356 * sk, W, SW(1)) + R(x - 10, y - 3, 16, 6, 'c-ink stroke-none', 'rx="2"') + L(x + 8, y, sx - 4, y, 'c-front fill-none', SW(1) + ' ' + DASH('4 3')); }
b.push(T(ix + 12, iy + 22, '배면 개구 상자', { size: 's', b: true }));
b.push(T(ix + 12, iy + 44, ['근접 측정이', '어려워 1m', '측정 (spc) [4]'], { size: 's', lh: 16 }));
b.push(T(sx + 310 * sk + 4, sy + 300 * sk - 12, '뒤', { size: 's', cls: 'c-rear' }));

b.push(K.TAG(704, floor + 20, '개념도(실측 아님) · 왼쪽이 앞', 'end'));
K.write('22-1', K.svg('22-1', '그림 22-1. 마이크 배치도', floor + 30, b,
  '마이크 위치 세 곳: ① 유닛 콘 앞 1~2cm ② 개구 앞 1~2cm ③ 청취축 1m. 마이크는 가는 막대 끝, 스탠드 윗판은 배플보다 뒤로, 그릴은 떼고 측정. 배면 개구 상자는 근접 측정이 어려워 1m에서 잰다.'));
