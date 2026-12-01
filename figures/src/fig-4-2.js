// 그림 4-2. 테이퍼 방향 비교 — 개념도(실측 아님). 관 3개를 펼침: 닫힌 끝 왼쪽, 열린 끝 오른쪽
'use strict';
const { Fig } = require('./_team2-lib');
const f = new Fig('4-2', '그림 4-2. 테이퍼 방향 비교', 400);
const x0 = 150, x1 = 560;

function tube(cy, xs, hL, hR, curve, label, sub, open) {
  const N = 40, top = [], bot = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = xs + (x1 - xs) * u;
    const h = curve ? hL * Math.pow(hR / hL, u) : hL + (hR - hL) * u;
    top.push([x, cy - h / 2]); bot.push([x, cy + h / 2]);
  }
  f.poly(top.concat(bot.slice().reverse()), 'c-rear stroke-none', { op: 0.22 });
  f.pline(top, 'c-board', { w: 5, cap: 'square' });
  f.pline(bot, 'c-board', { w: 5, cap: 'square' });
  if (!open) f.line(xs, cy - hL / 2 - 2.5, xs, cy + hL / 2 + 2.5, 'c-board', { w: 6 }); // 닫힌 끝
  f.arrow(xs + (open ? -50 : 30), cy, x1 + 40, cy, 'c-rear', { w: 2, dash: '7 4' });
  f.text(20, cy - 2, label, { size: 't-m', bold: true });
  f.text(20, cy + 16, sub, { cls: 'c-mute' });
  return { top, bot };
}
function unitCircle(cx, cy) {
  f.circle(cx, cy, 11, 'c-front', { op: 0.25, w: 2 });
  f.text(cx, cy - 16, '유닛', { anchor: 'middle', bold: true });
}

const yA = 92, yB = 202, yC = 318;
tube(yA, x0, 74, 22, false, '테이퍼드 TL', '좁아지는 관');
f.text(x0 + 160, yA + 54, '왼쪽 넓음 → 오른쪽 좁음 (백로디드 혼과 반대 방향)', { cls: 'c-ink' });

const tq = tube(yB, x0, 20, 82, false, 'TQWP', '넓어지는 관');
unitCircle(x0 + 34, tq.top[3][1] - 13);
f.text(x0 + 52, tq.top[3][1] - 20, '관 옆면(닫힌 끝 근처)', { cls: 'c-mute' });

// 백로디드 혼: 공기실 + 유닛이 왼쪽 끝 앞에
const bx = x0 + 70;
tube(yC, bx, 14, 82, true, '백로디드 혼', '공기실 + 관', true);
f.rect(x0, yC - 30, bx - x0 - 4, 60, 'c-chamber stroke-none');
f.pline([[bx - 4, yC - 30], [x0, yC - 30], [x0, yC + 30], [bx - 4, yC + 30]], 'c-board', { w: 4 });
f.line(bx - 4, yC - 30, bx - 4, yC - 9, 'c-board', { w: 5 });
f.line(bx - 4, yC + 9, bx - 4, yC + 30, 'c-board', { w: 5 });
f.text((x0 + bx) / 2 - 2, yC + 46, '공기실', { anchor: 'middle', cls: 'c-ink' });
unitCircle(x0 - 16, yC);
f.text(bx + 4, yC - 24, '스로트', { cls: 'c-mute' });

// 같은 방향 묶음
const bxr = x1 + 50;
f.pline([[bxr, yB - 34], [bxr + 8, yB - 34], [bxr + 8, yC + 34], [bxr, yC + 34]], 'c-accent', { w: 1.6 });
f.text(bxr + 14, (yB + yC) / 2 - 40, 'TQWP와', { size: 't-m', bold: true });
f.text(bxr + 14, (yB + yC) / 2 - 22, '백로디드 혼은', { size: 't-m', bold: true });
f.text(bxr + 14, (yB + yC) / 2 - 4, '같은 방향으로', { size: 't-m', bold: true });
f.text(bxr + 14, (yB + yC) / 2 + 14, '넓어짐', { size: 't-m', bold: true });
f.text(bxr + 14, (yB + yC) / 2 + 36, '차이: 유닛 결합', { cls: 'c-ink' });
f.text(bxr + 14, (yB + yC) / 2 + 52, '위치·확대율', { cls: 'c-ink' });

f.text(x0, 30, '왼쪽 = 닫힌 끝, 오른쪽 = 열린 끝 · 주황 점선 = 뒷소리 진행', { size: 't-m' });
f.tag('개념도(실측 아님)', 710, 30, 'end');
f.save();
