// 그림 16-6. 유닛 구멍 뒤쪽 45° 면취 (단면) — 개념도. 배플 12mm·구멍 위치는 부록 A 값, 유닛 모양은 개략
'use strict';
const { Fig, loadEngine } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const inp = r.input, t = inp.t, yc = r.holeCenter.fromOuterTop;
const hTop = yc - inp.holeD / 2, fTop = yc - inp.frameD / 2;
const CH = Math.round(t * 0.6); // 면취 깊이 (판 두께의 절반~2/3)
const f = new Fig('16-6', '그림 16-6. 유닛 구멍 뒤쪽 45° 면취 (단면)', 470);
const s = 3.0, Ymax = 74, Xmax = 62;

function cut(ox, oy, chamfer) {
  const X = x => ox + x * s, Y = y => oy + y * s;
  // 공기실 (배플 뒤, 천판 아래)
  f.rect(X(t), Y(t), (Xmax - t) * s, (Ymax - t) * s, 'c-chamber stroke-none');
  // 천판
  f.rect(X(0), Y(0), Xmax * s, t * s, 'c-board', { op: 0.5, w: 0.8 });
  // 배플 (구멍 위쪽 조각)
  if (chamfer) f.poly([[X(0), Y(t)], [X(t), Y(t)], [X(t), Y(hTop - CH)], [X(t - CH), Y(hTop)], [X(0), Y(hTop)]], 'c-board', { op: 0.5, w: 0.8 });
  else f.rect(X(0), Y(t), t * s, (hTop - t) * s, 'c-board', { op: 0.5, w: 0.8 });
  // 유닛: 테, 바스켓 다리, 콘, 자석 (개략)
  f.rect(X(-5), Y(fTop), 4 * s, (Ymax - fTop) * s, 'c-ink', { op: 0.3, w: 1 });
  f.rect(X(-1), Y(fTop), 1 * s, (Ymax - fTop) * s, 'c-ink', { w: 0 });
  f.line(X(-1), Y(fTop + 2), X(20), Y(Ymax - 22), 'c-ink', { w: 3 });      // 프레임 다리
  f.line(X(-3), Y(hTop + 4), X(13), Y(Ymax - 6), 'c-ink', { w: 1.6, dash: '5 3' }); // 콘(뒤 모습)
  f.rect(X(18), Y(Ymax - 22), 15 * s, 22 * s, 'c-ink', { op: 0.75, w: 0.5 }); // 자석
  return { X, Y };
}

// 전
const A = cut(120, 90, false);
f.text(30, 58, '전: 구멍 가장자리가 직각', { size: 't-m', bold: true });
f.arrow(A.X(6), A.Y(hTop + 9), A.X(19), A.Y(hTop + 1), 'c-rear', { w: 1.2, hs: 7 });
f.text(A.X(Xmax) - 4, A.Y(Ymax) + 22, '통로 좁음', { cls: 'c-rear', anchor: 'end', bold: true });
// 후
const Bc = cut(470, 90, true);
f.text(380, 58, '후: 배플 뒷면 구멍 둘레 45° 면취', { size: 't-m', bold: true });
f.arrow(Bc.X(4), Bc.Y(hTop + 10), Bc.X(22), Bc.Y(hTop - 2), 'c-rear', { w: 4.5, hs: 12 });
f.text(Bc.X(Xmax) - 4, Bc.Y(Ymax) + 22, '통로 넓어짐', { cls: 'c-rear', anchor: 'end', bold: true });
f.dimV(Bc.Y(hTop - CH), Bc.Y(hTop), Bc.X(t) + 14, `${CH}`, { ext: [Bc.X(t) + 2, Bc.X(t - CH) + 2] });
f.text(330, 356, `면취 깊이 ${CH}mm = 판 두께의 절반~2/3 (12mm면 6~8)`, { cls: 'c-dim' });

// 이름표 (전 그림 기준)
f.text(A.X(-5) - 6, A.Y(fTop) + 30, '테', { anchor: 'end' });
f.text(A.X(t / 2), A.Y(t) - 46, '천판', { anchor: 'middle', cls: 'c-ink' });
f.text(A.X(-5) - 6, A.Y(t + 4), `배플 ${t}`, { anchor: 'end' });
f.text(A.X(36), A.Y(t + 10), '공기실', { size: 't-m', bold: true });
f.text(A.X(8), A.Y(Ymax) + 22, '프레임 다리', { cls: 'c-ink' });
f.text(A.X(-5), A.Y(Ymax) + 40, '점선 = 콘 뒷면', { cls: 'c-mute' });

// 뒤에서 본 모습: 면취 띠와 남긴 나사 자리
const cx = 640, cy = 412, R = 30, Rc = 42;
f.circle(cx, cy, Rc, 'c-board', { op: 0.18, w: 0.8 });
f.circle(cx, cy, R, 'c-chamber', { w: 0.8 });
[45, 135, 225, 315].forEach(a => {
  const ar = a * Math.PI / 180, mx = cx + (R + Rc) / 2 * Math.cos(ar), my = cy + (R + Rc) / 2 * Math.sin(ar);
  f.rect(mx - 7, my - 7, 14, 14, 'c-board', { op: 0.65, w: 0.6, extra: `transform="rotate(${a} ${mx} ${my})"` });
});
f.text(cx - Rc - 12, cy - 18, '뒤(공기실 쪽)에서 본 모습', { anchor: 'end', bold: true });
f.text(cx - Rc - 12, cy, '옅은 띠 = 45° 면취', { anchor: 'end' });
f.text(cx - Rc - 12, cy + 18, '진한 네모 = 남긴 나사 자리', { anchor: 'end' });

f.text(30, 408, '공기실 쪽(배플 뒷면)만 면취', { size: 't-m', bold: true });
f.text(30, 428, '콘 뒤 공기 → 공기실 통로 확보', { size: 't-m', bold: true });
f.text(10, 24, `왼쪽 = 앞 · 구멍 φ${inp.holeD}, 위쪽 단면만 확대 (구멍 윗끝: 바깥 위면에서 ${hTop}mm)`, { cls: 'c-mute' });
f.tag('개념도(실측 아님)', 710, 462, 'end');
f.save();
