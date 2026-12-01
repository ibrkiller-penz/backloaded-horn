// 그림 1-1. 앞소리와 뒷소리 — 개념도(실측 아님), 2프레임(순간 A / 순간 B)
'use strict';
const { Fig } = require('./_team2-lib');
const f = new Fig('1-1', '그림 1-1. 앞소리와 뒷소리', 330);

function frame(px, forward) {
  const cx = px + 170, cy = 165, H = 62;
  const shift = forward ? -9 : 9;
  // 공기 줄무늬: 압축 = 촘촘·진하게, 희박 = 성기게·옅게
  function stripes(x0, x1, dense, cls) {
    const step = dense ? 7 : 17;
    for (let x = x0; x <= x1; x += step) f.line(x, cy - H - 8, x, cy + H + 8, cls, { w: dense ? 2 : 1.4 });
  }
  const frontDense = forward, rearDense = !forward;
  stripes(px + 14, cx + shift - 14, frontDense, frontDense ? 'c-front' : 'c-front-light');
  stripes(cx + 86, px + 330, rearDense, rearDense ? 'c-rear' : 'c-rear-light');
  // 유닛 (상자 없음): 정지 위치 점선 + 움직인 콘
  f.poly([[cx, cy - H], [cx + 40, cy - 14], [cx + 40, cy + 14], [cx, cy + H]], 'c-ink fill-none', { w: 1, dash: '3 3', extra: 'stroke-opacity="0.5"' });
  f.poly([[cx + shift, cy - H], [cx + 40 + shift * 0.6, cy - 14], [cx + 40 + shift * 0.6, cy + 14], [cx + shift, cy + H]], 'c-ink', { op: 0.15, w: 1.8 });
  f.line(cx - 3, cy - H - 6, cx - 3, cy + H + 6, 'c-ink', { w: 4 }); // 프레임(테)
  f.pline([[cx - 3, cy - H - 6], [cx + 46, cy - 26]], 'c-ink', { w: 1 });
  f.pline([[cx - 3, cy + H + 6], [cx + 46, cy + 26]], 'c-ink', { w: 1 });
  f.rect(cx + 44, cy - 26, 32, 52, 'c-ink', { op: 0.8, w: 1 }); // 자석
  f.text(cx + 60, cy + 46, '자석', { anchor: 'middle', cls: 'c-mute' });
  // 콘 움직임 화살표
  const ay = cy - H - 20;
  if (forward) f.arrow(cx + 20, ay, cx - 18, ay, 'c-ink', { w: 2 });
  else f.arrow(cx - 10, ay, cx + 28, ay, 'c-ink', { w: 2 });
  f.text(cx + 5, ay - 10, forward ? '콘이 앞으로' : '콘이 뒤로', { anchor: 'middle', bold: true });
  // + / −
  const fx = (px + 14 + cx - 14) / 2, rx = (cx + 86 + px + 330) / 2;
  f.text(fx, cy + H + 40, forward ? '+' : '−', { size: 't-l', bold: true, anchor: 'middle', cls: 'c-front' });
  f.text(rx, cy + H + 40, forward ? '−' : '+', { size: 't-l', bold: true, anchor: 'middle', cls: 'c-rear' });
  f.text(fx, cy + H + 58, forward ? '압축 (촘촘)' : '희박 (성김)', { anchor: 'middle', cls: 'c-mute' });
  f.text(rx, cy + H + 58, forward ? '희박 (성김)' : '압축 (촘촘)', { anchor: 'middle', cls: 'c-mute' });
  f.text(fx, 72, '앞소리', { size: 't-m', bold: true, anchor: 'middle', cls: 'c-front' });
  f.text(rx, 72, '뒷소리', { size: 't-m', bold: true, anchor: 'middle', cls: 'c-rear' });
}
f.text(18, 28, '순간 A', { size: 't-l', bold: true });
f.text(372, 28, '순간 B (반 주기 뒤)', { size: 't-l', bold: true });
frame(14, true);
frame(368, false);
f.line(360, 44, 360, 300, 'c-grid', { w: 1 });
f.text(360, 318, '같은 순간 앞은 +, 뒤는 − (극성 반대)', { size: 't-m', bold: true, anchor: 'middle' });
f.tag('개념도(실측 아님) · 왼쪽 = 앞', 706, 28, 'end');
f.save();
