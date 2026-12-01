// 그림 16-5. 유닛 테: 얹기 / 턱 가공 / 이중 배플 (단면) — 같은 축척, 부록 A 값(배플 12, 구멍 φ80, 테 φ100)
// 테(플랜지) 두께·가스켓 두께는 유닛마다 달라 개략값으로 그림(테 4mm + 가스켓 1mm).
'use strict';
const { Fig, loadEngine } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const inp = r.input, t = inp.t, yc = r.holeCenter.fromOuterTop;
const TF = 4, GK = 1, REC = TF + GK, FP = 6; // 개략: 테 두께, 가스켓, 턱 깊이, 앞판 두께
const pocket = inp.frameD + 1;
const f = new Fig('16-5', '그림 16-5. 유닛 테: 얹기 / 턱 가공 / 이중 배플 (단면)', 560);
const s = 2.0, oy = 92, Ymax = 122;

function cut(cx, mode) {
  const X = x => cx + x * s, Y = y => oy + y * s;
  const hTop = yc - inp.holeD / 2, hBot = yc + inp.holeD / 2;
  const pTop = yc - pocket / 2, pBot = yc + pocket / 2;
  // 천판
  f.rect(X(0), Y(0), 46 * s, t * s, 'c-board', { op: 0.5, w: 0.8 });
  // 배플 (구멍 위쪽 / 아래쪽)
  if (mode === 'recess') {
    f.poly([[X(0), Y(t)], [X(t), Y(t)], [X(t), Y(hTop)], [X(REC), Y(hTop)], [X(REC), Y(pTop)], [X(0), Y(pTop)]], 'c-board', { op: 0.35, w: 0.8 });
    f.poly([[X(REC), Y(hBot)], [X(t), Y(hBot)], [X(t), Y(Ymax)], [X(0), Y(Ymax)], [X(0), Y(pBot)], [X(REC), Y(pBot)]], 'c-board', { op: 0.35, w: 0.8 });
  } else {
    f.rect(X(0), Y(t), t * s, (hTop - t) * s, 'c-board', { op: 0.35, w: 0.8 });
    f.rect(X(0), Y(hBot), t * s, (Ymax - hBot) * s, 'c-board', { op: 0.35, w: 0.8 });
  }
  // 앞판 (이중 배플)
  if (mode === 'double') {
    f.rect(X(-FP), Y(0), FP * s, (pTop) * s, 'c-board', { op: 0.6, w: 0.8 });
    f.rect(X(-FP), Y(pBot), FP * s, (Ymax - pBot) * s, 'c-board', { op: 0.6, w: 0.8 });
  }
  // 장착면 x (테 뒷면 위치)
  const mount = mode === 'recess' ? REC : 0;
  const fTop = yc - inp.frameD / 2, fBot = yc + inp.frameD / 2;
  f.rect(X(mount - GK), Y(fTop), GK * s, (fBot - fTop) * s, 'c-ink', { w: 0 }); // 가스켓
  f.rect(X(mount - GK - TF), Y(fTop), TF * s, (fBot - fTop) * s, 'c-ink', { op: 0.3, w: 1 }); // 테
  // 콘·자석 (장착면에서 깊이 33)
  const d = inp.unitDepth, m0 = mount - GK - TF + d * 0.55;
  f.poly([[X(mount - GK - TF + 1), Y(hTop + 3)], [X(m0), Y(yc - 10)], [X(m0), Y(yc + 10)], [X(mount - GK - TF + 1), Y(hBot - 3)]], 'c-ink', { op: 0.1, w: 1 });
  f.rect(X(m0), Y(yc - 16), (mount + d - (mount - GK - TF) - d * 0.55 - TF - GK) * s, 32 * s, 'c-ink', { op: 0.75, w: 0.5 });
  return { X, Y, fTop, mount };
}

const cols = [86, 326, 566];
// ① 얹기
{
  const c = cut(cols[0], 'flat');
  f.text(cols[0] - 70, 50, '① 얹기 (프로그램 기본)', { size: 't-m', bold: true });
  f.arrow(c.X(-22), 78, c.X(-TF - GK) - 1, c.Y(c.fTop) + 1, 'c-bad', { w: 2 });
  f.text(cols[0] - 70, 74, '단차 → 고음 회절', { cls: 'c-bad', bold: true });
}
// ② 턱 가공
{
  const c = cut(cols[1], 'recess');
  f.text(cols[1] - 70, 50, '② 턱 가공', { size: 't-m', bold: true });
  const left = c.Y(yc - pocket / 2) - c.Y(t);
  f.line(c.X(1), c.Y(t) + left / 2, c.X(-14), 79, 'c-warn', { w: 1.2 });
  f.circle(c.X(1), c.Y(t) + left / 2, 2.5, 'c-warn stroke-none');
  f.text(cols[1] - 70, 74, `턱 위 배플 약 ${Math.round(r.flangeTop - t)}mm (부록 A)`, { cls: 'c-warn', bold: true });
  f.dimH(c.X(0), c.X(REC), c.Y(Ymax) + 12, '턱 깊이', { ext: [c.Y(Ymax) + 2, c.Y(Ymax) + 2], out: 'right' });
  f.text(c.X(-30), c.Y(Ymax) + 34, `자석 여유 ${r.magnetRoom} → ${r.magnetRoom - REC}mm (턱 깊이만큼 줄어듦)`, { cls: 'c-warn' });
}
// ③ 이중 배플
{
  const c = cut(cols[2], 'double');
  f.text(cols[2] - 70, 50, '③ 이중 배플', { size: 't-m', bold: true });
  f.text(c.X(-FP) - 4, c.Y(Ymax) + 22, `앞판 구멍 φ${pocket}`, { anchor: 'start' });
  f.text(c.X(-FP) - 4, c.Y(Ymax) + 38, `원래 배플 구멍 φ${inp.holeD}`, { anchor: 'start' });
  f.dimH(c.X(-FP), c.X(0), c.Y(0) - 10, null, {});
  f.text(c.X(-FP) - 4, c.Y(0) - 16, '앞판', { anchor: 'end' });
}
f.lines(cols[2] - 70, 400, ['외형 깊이 + 앞판 두께', '개구 자리도 앞판에서 비움', '자석 여유 그대로'], { lh: 17, cls: 'c-ink' });
f.lines(cols[0] - 70, 400, ['유닛 위치 계산의 기준', `(부록 A: 플랜지 윗단 ${r.flangeTop}mm)`], { lh: 17, cls: 'c-mute' });
f.text(10, 24, `같은 축척 · 배플 ${t} · 구멍 φ${inp.holeD} · 테 φ${inp.frameD} · 테·가스켓 두께는 개략`, { cls: 'c-mute' });
f.text(470, 24, '부록 A 예제는 ③ 권장', { size: 't-m', bold: true, cls: 'c-ok' });

// 아래: 3k~20kHz 개념 곡선
const px0 = 90, px1 = 600, py = 490, ph = 60;
const lx = fr => px0 + (Math.log10(fr) - Math.log10(3000)) / (Math.log10(20000) - Math.log10(3000)) * (px1 - px0);
f.line(px0, py + ph / 2, px1, py + ph / 2, 'c-grid', { w: 1 });
[3000, 5000, 10000, 20000].forEach(fr => {
  f.line(lx(fr), py - ph / 2, lx(fr), py + ph / 2, 'c-grid', { w: 0.6 });
  f.text(lx(fr), py + ph / 2 + 14, fr >= 1000 ? (fr / 1000) + 'k' : String(fr), { anchor: 'middle', cls: 'c-mute' });
});
const ptsA = [], ptsB = [];
for (let i = 0; i <= 120; i++) {
  const fr = 3000 * Math.pow(20000 / 3000, i / 120), u = i / 120;
  ptsA.push([lx(fr), py - 4 + 11 * Math.sin(u * 23) * (0.5 + u) + 4 * Math.sin(u * 61)]);
  ptsB.push([lx(fr), py - 4 + 2 * Math.sin(u * 9)]);
}
f.pline(ptsA, 'c-mute', { w: 1.6 });
f.pline(ptsB, 'c-rear', { w: 2.4 });
f.text(px1 + 8, py - 14, '얹기: 들쭉날쭉', { cls: 'c-mute' });
f.text(px1 + 8, py + 4, '매립: 평탄', { cls: 'c-rear', bold: true });
f.text(px0, py - ph / 2 - 10, '풀레인지 = 트위터와 같은 조건 (3kHz 위)', { size: 't-m', bold: true });
f.text(px0 - 6, py + 4, 'dB', { cls: 'c-mute', anchor: 'end' });
f.tag('개념도(실측 아님)', 710, py + ph / 2 + 30, 'end');
f.save();
