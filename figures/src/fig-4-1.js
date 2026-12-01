// 그림 4-1. 상자 다섯 가지 나란히 — 개념도(실측 아님), 같은 축척의 측면 단면 5개 (왼쪽 = 앞)
'use strict';
const { Fig } = require('./_team2-lib');
const f = new Fig('4-1', '그림 4-1. 상자 다섯 가지 나란히', 330);
const T = 6, BW = 92, BH = 180, top = 60;
const B = (x, y, w, h) => f.rect(x, y, w, h, 'c-board', { w: 0.5 });
function box(x, opts = {}) {
  const y = top;
  B(x, y, BW, T); B(x, y + BH - T, BW, T);
  if (opts.backGap) B(x + BW - T, y, T, opts.backGap - y); else B(x + BW - T, y, T, BH);
  // 배플 (아래쪽 구멍이 있으면 비움)
  if (opts.frontGap) { B(x, y, T, opts.frontGap[0] - y); B(x, opts.frontGap[1], T, y + BH - opts.frontGap[1]); }
  else B(x, y, T, BH);
}
function unit(x, y) {
  f.rect(x - 3, y - 20, 3, 40, 'c-ink', { w: 0.4 });
  f.poly([[x, y - 18], [x + 12, y - 6], [x + 12, y + 6], [x, y + 18]], 'c-ink', { op: 0.15, w: 1 });
  f.rect(x + 12, y - 7, 8, 14, 'c-ink', { op: 0.8, w: 0.4 });
}
const name = (cx, a, b) => { f.text(cx, top + BH + 26, a, { size: 't-m', bold: true, anchor: 'middle' }); f.text(cx, top + BH + 44, b, { anchor: 'middle', cls: 'c-mute' }); };
const xs = [0, 1, 2, 3, 4].map(i => 26 + i * 140);
const uy = top + 44;

// ① 밀폐
{
  const x = xs[0]; box(x); unit(x + T, uy);
  f.path(`M ${x + 34} ${uy} C ${x + 70} ${uy - 10}, ${x + 76} ${uy + 70}, ${x + 46} ${uy + 80} C ${x + 26} ${uy + 86}, ${x + 24} ${uy + 50}, ${x + 40} ${uy + 44}`, 'c-rear fill-none', { w: 2 });
  f.head(x + 40, uy + 44, -0.4, 'c-rear', 9);
  name(x + BW / 2, '① 밀폐', '가둔다');
}
// ② 베이스리플렉스
{
  const x = xs[1], gy0 = top + BH - 44, gy1 = top + BH - 26;
  box(x, { frontGap: [gy0, gy1] }); unit(x + T, uy);
  B(x + T, gy0 - T, 34, T); B(x + T, gy1, 34, T); // 덕트
  f.arrowPath([[x + 40, uy + 10], [x + 64, uy + 60], [x + 50, (gy0 + gy1) / 2], [x - 24, (gy0 + gy1) / 2]], 'c-rear', { w: 2 });
  name(x + BW / 2, '② BR', '덕트 공진');
}
// ③ TL (접힌 일정 단면 관, 출구는 뒤 아래)
{
  const x = xs[2], y = top;
  box(x, { backGap: y + 128 }); unit(x + T, uy);
  B(x + T, y + 60, BW - 2 * T - 22, T);
  B(x + T + 22, y + 118, BW - 2 * T - 22, T);
  f.arrowPath([[x + 30, y + 30], [x + BW - T - 11, y + 30], [x + BW - T - 11, y + 92], [x + T + 11, y + 92], [x + T + 11, y + 150], [x + BW + 26, y + 150]], 'c-rear', { w: 2 });
  name(x + BW / 2, '③ TL', '1/4파장 관');
}
// ④ TQWP (위가 좁고 아래로 넓어지는 관, 유닛은 위쪽 옆면)
{
  const x = xs[3], y = top;
  box(x, { frontGap: [top + BH - T - 40, top + BH - T] });
  // 안쪽 경사판: 위는 좁고 아래로 넓어짐 (뒤쪽 공간을 깎음)
  f.poly([[x + 34, y + T], [x + BW - T, y + T], [x + BW - T, y + BH - T], [x + BW - T - 4, y + BH - T]], 'c-board', { op: 0.35, w: 0.5 });
  unit(x + T, uy - 10);
  f.arrowPath([[x + 20, uy], [x + 30, top + 90], [x + 40, top + 140], [x + 30, top + BH - 26], [x - 24, top + BH - 26]], 'c-rear', { w: 2 });
  name(x + BW / 2, '④ TQWP', '넓어지는 관, 유닛 옆면');
}
// ⑤ 백로디드 혼 (공기실 + 스로트 + 넓어지는 접힌 혼)
{
  const x = xs[4], y = top, cw = x + T + 30;
  box(x, { frontGap: [y + 106, y + BH - T] }); unit(x + T, y + 54);
  f.rect(x + T, y + T, 30, 94, 'c-chamber stroke-none');
  B(cw, y + 22, T, 78); // 공기실 뒷벽 (위 틈 = 스로트)
  B(cw + T, y + 22, x + BW - T - 14 - cw - T, T); // P1
  B(cw + T + 16, y + 54, x + BW - T - cw - T - 16, T); // P2
  B(x + T, y + 100, BW - 2 * T - 18, T); // P3 = 공기실 바닥
  f.arrowPath([[cw, y + 14], [x + BW - T - 7, y + 14], [x + BW - T - 7, y + 41], [cw + T + 8, y + 41], [cw + T + 8, y + 80], [x + BW - T - 9, y + 80], [x + BW - T - 9, y + 140], [x - 24, y + 140]], 'c-rear', { w: 2 });
  name(x + BW / 2, '⑤ 백로디드 혼', '공기실 + 넓어지는 관');
}
f.text(10, 26, '주황 화살표 = 뒷소리가 가는 길 (유닛은 모두 왼쪽 배플에)', { size: 't-m' });
f.tag('개념도(실측 아님) · 왼쪽 = 앞', 710, 26, 'end');
f.save();
