// 그림 1-2. 뒷소리의 길 — 백로디드 혼 한눈에 (개념도, 단순화한 측면 단면: 칸 4개, 꺾임 3번)
'use strict';
const { Fig } = require('./_team2-lib');
const f = new Fig('1-2', '그림 1-2. 뒷소리의 길 — 백로디드 혼 한눈에', 360);
const T = 8, x0 = 180, x1 = 460, y0 = 40, y1 = 320;
const ix0 = x0 + T, ix1 = x1 - T, iy0 = y0 + T, iy1 = y1 - T;
// 칸 (y 범위), 칸막이
const C = [[iy0, iy0 + 26], [iy0 + 34, iy0 + 76], [iy0 + 84, iy0 + 148], [iy0 + 156, iy1]];
const cwX = ix0 + 72; // 공기실 뒷벽 앞면
const op = [0.16, 0.24, 0.33, 0.44];
// 공기
f.rect(ix0, iy0, cwX - ix0, C[2][1] - iy0, 'c-chamber stroke-none');
C.forEach((c, i) => {
  const fl = i < 3 ? cwX + T : ix0;
  f.rect(fl, c[0], ix1 - fl, c[1] - c[0], 'c-rear stroke-none', { op: op[i] });
  if (i < 3) f.rect(i < 2 ? cwX + T : ix0, c[1], ix1 - (i < 2 ? cwX + T : ix0), T, 'c-rear stroke-none', { op: op[i] });
});
// 판
const B = (x, y, w, h) => f.rect(x, y, w, h, 'c-board', { w: 0.6 });
B(x0, y0, x1 - x0, T); B(x0, y1 - T, x1 - x0, T); B(ix1, iy0, T, iy1 - iy0);
B(x0, iy0, T, 52); B(x0, iy0 + 132, T, C[3][0] - iy0 - 132); // 배플 (유닛 자리 비움)
B(cwX, C[0][1], T, C[2][1] - C[0][1]); // 공기실 뒷벽
B(cwX + T, C[0][1], ix1 - 34 - cwX - T, T); // P1 (뒤 틈)
B(cwX + T + 36, C[1][1], ix1 - cwX - T - 36, T); // P2 (앞 틈)
B(ix0, C[2][1], ix1 - 46 - ix0, T); // P3 = 공기실 바닥 (뒤 틈)
// 유닛
const ucy = iy0 + 92;
f.rect(x0 - 4, ucy - 42, 4, 84, 'c-ink', { w: 0.5 });
f.poly([[x0, ucy - 38], [x0 + 26, ucy - 10], [x0 + 26, ucy + 10], [x0, ucy + 38]], 'c-ink', { op: 0.15, w: 1.2 });
f.rect(x0 + 26, ucy - 14, 18, 28, 'c-ink', { op: 0.8, w: 0.5 });
// 뒷소리 경로
const yc = c => (c[0] + c[1]) / 2;
f.arrowPath([[cwX, yc(C[0])], [ix1 - 17, yc(C[0])], [ix1 - 17, yc(C[1])], [cwX + T + 18, yc(C[1])], [cwX + T + 18, yc(C[2])], [ix1 - 23, yc(C[2])], [ix1 - 23, yc(C[3])], [x0 - 60, yc(C[3])]], 'c-rear', { w: 2.6, dash: '8 5' });
// 앞소리
f.arrow(x0 - 8, ucy, x0 - 90, ucy, 'c-front', { w: 3.5 });
f.arrow(x0 - 8, ucy - 14, x0 - 70, ucy - 40, 'c-front', { w: 2 });
f.arrow(x0 - 8, ucy + 14, x0 - 70, ucy + 40, 'c-front', { w: 2 });
// 이름표
f.text(x0 - 12, ucy - 56, '앞소리 → 중·고음', { size: 't-m', bold: true, anchor: 'end', cls: 'c-front' });
f.text(x0 - 12, yc(C[3]) - 16, '뒷소리 → 혼 →', { size: 't-m', bold: true, anchor: 'end', cls: 'c-rear' });
f.text(x0 - 12, yc(C[3]) + 26, '저음 보강', { size: 't-m', bold: true, anchor: 'end', cls: 'c-rear' });
f.text((ix0 + cwX) / 2 + 6, iy0 + 30, '공기실', { size: 't-m', bold: true, anchor: 'middle' });
f.text(x0 - 12, ucy + 66, '유닛', { size: 't-m', bold: true, anchor: 'end' });
const lx = x1 + 22;
f.line(cwX + 4, iy0 + 10, lx - 4, 64, 'c-ink', { w: 0.6 });
f.text(lx, 68, '스로트 (좁은 입구)', { size: 't-m', bold: true });
f.text(lx, 150, '혼: 3번 꺾이며', { size: 't-m', bold: true });
f.text(lx, 168, '점점 넓어지는 통로', { size: 't-m', bold: true });
f.text(lx, 188, '(주황 점선 = 뒷소리 길)', { cls: 'c-mute' });
f.text(x0 - 12, yc(C[3]) + 46, '개구(출구, 앞 아래)에서', { anchor: 'end', cls: 'c-mute' });
f.tag('개념도(실측 아님) · 왼쪽 = 앞', 706, 20, 'end');
f.save();
