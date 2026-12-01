// 그림 16-4. 유닛 장착 상세 — 나사 배치·고정 방식·천판 앞 모서리. 숫자는 설계 프로그램 기본값(부록 A), 모양은 개략
'use strict';
const { Fig, loadEngine } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const inp = r.input, t = inp.t;
const fmt = v => (Math.round(v * 10) / 10).toString();
const f = new Fig('16-4', '그림 16-4. 유닛 장착 상세', 560);

// ── 왼쪽 위: 나사 배치 정면 삽화 2개 ──
function screwView(cx, topY, rot45, ok) {
  const s = 0.95, yc = r.holeCenter.fromBaffleTop;
  const cy = topY + yc * s, W = r.Wi * s;
  f.rect(cx - W / 2, topY, W, (r.hc + 6) * s, 'c-board', { op: 0.12, w: 0.8 });
  f.line(cx - W / 2, topY, cx + W / 2, topY, 'c-ink', { w: 2 });
  f.circle(cx, cy, inp.holeD / 2 * s, 'c-chamber', { w: 1 });
  f.circle(cx, cy, inp.pcd / 2 * s, 'c-mute fill-none', { w: 0.7, dash: '6 2 2 2' });
  const R = inp.pcd / 2 * s;
  const angs = rot45 ? [45, 135, 225, 315] : [0, 90, 180, 270];
  angs.forEach(a => {
    const x = cx + R * Math.sin(a * Math.PI / 180), y = cy - R * Math.cos(a * Math.PI / 180);
    f.circle(x, y, 3, 'c-ink stroke-none');
  });
  const topScrew = rot45 ? r.screwTop45 : r.screwTop12;
  const sy = cy - (rot45 ? R * Math.SQRT1_2 : R);
  const dx = rot45 ? cx - R * Math.SQRT1_2 : cx;
  f.dimV(topY, sy, dx - 12, null, { ext: [dx - 4, dx - 4] });
  f.text(cx, topY - 26, rot45 ? '45° 돌려 배치' : '12시 배치', { size: 't-m', bold: true, anchor: 'middle' });
  f.text(cx, topY - 9, `윗 나사: 윗변에서 ${fmt(topScrew)}mm`, { anchor: 'middle', cls: ok ? 'c-ok' : 'c-bad' });
  if (ok) f.pline([[cx + 44, cy + 50], [cx + 50, cy + 57], [cx + 62, cy + 42]], 'c-ok', { w: 3 });
  else { f.line(cx - 7, sy - 7, cx + 7, sy + 7, 'c-bad', { w: 2.5 }); f.line(cx - 7, sy + 7, cx + 7, sy - 7, 'c-bad', { w: 2.5 }); }
}
screwView(95, 70, true, true);
screwView(265, 70, false, false);
f.text(180, 196, `판 두께 ${t}mm보다 가까우면 쪼개지기 쉬움 (약 10mm 안)`, { anchor: 'middle', cls: 'c-mute' });

// ── 왼쪽 아래: 고정 방식 단면 2개 (왼쪽 = 앞) ──
function fixing(ox, title, insert) {
  const s = 4, oy = 250, by0 = oy, by1 = oy + 150; // 배플 세로 구간
  const bx0 = ox + 40, bx1 = bx0 + t * s;
  f.rect(bx0, by0, t * s, by1 - by0, 'c-board', { op: 0.5, w: 0.8 });
  // 가스켓(검정 띠) + 플랜지
  f.rect(bx0 - 2.5, by0 + 30, 2.5, 90, 'c-ink', { w: 0 });
  f.rect(bx0 - 2.5 - 3 * s, by0 + 30, 3 * s, 90, 'c-ink', { op: 0.25, w: 1 });
  const sy = by0 + 75;
  if (!insert) {
    // 파일럿 홀 + 목나사
    f.rect(bx0, sy - 5, 10 * s, 10, 'c-paper stroke-none');
    f.rect(bx0, sy - 5, 10 * s, 10, 'c-mute fill-none', { w: 0.6, dash: '2 2' });
    f.rect(bx0 - 2.5 - 3 * s - 6, sy - 9, 6, 18, 'c-ink', { w: 0 }); // 나사 머리
    f.poly([[bx0 - 16, sy - 4], [bx0 + 9 * s, sy - 4], [bx0 + 10 * s, sy], [bx0 + 9 * s, sy + 4], [bx0 - 16, sy + 4]], 'c-ink', { op: 0.9, w: 0 });
    for (let x = bx0 + 4; x < bx0 + 9 * s; x += 6) f.line(x, sy - 6, x + 3, sy + 6, 'c-paper', { w: 1 });
  } else {
    // 인서트 너트 + 볼트
    f.rect(bx0, sy - 9, 10 * s, 18, 'c-mute', { op: 0.6, w: 0.8 });
    f.rect(bx0 - 2.5 - 3 * s - 6, sy - 9, 6, 18, 'c-ink', { w: 0 });
    f.rect(bx0 - 16, sy - 4, 10 * s + 14, 8, 'c-ink', { op: 0.9, w: 0 });
  }
  f.text(ox + 70, oy - 14, title, { size: 't-m', bold: true, anchor: 'middle' });
  f.dimH(bx0, bx1, by1 + 14, `배플 ${t}`, { ext: [by1 + 2, by1 + 2], out: 'right' });
}
fixing(20, '파일럿 홀 + 목나사', false);
fixing(190, '인서트 너트 + 볼트', true);
f.text(20, 448, '플랜지', { cls: 'c-ink' }); f.line(48, 444, 62, 380, 'c-ink', { w: 0.5 });
f.text(20, 466, '가스켓(검은 띠)', { cls: 'c-ink' });
f.line(108, 462, 117, 330, 'c-ink', { w: 0.5 });
f.lines(20, 492, [
  'M4 목나사면 파일럿 홀 φ2.5~3 먼저 뚫기',
  '떼었다 붙일 일이 많으면 인서트 너트'
], { lh: 17, cls: 'c-mute' });

// ── 오른쪽: 천판 앞 모서리 확대 2컷 ──
function corner(ox, oy, flangeTop, R, ok, title, lines) {
  const s = 2.6, Lb = 52, depth = 45;
  const P = v => v * s;
  // 천판 (앞 모서리 라운드 R)
  const r0 = P(R);
  f.path(`M ${ox + r0} ${oy} L ${ox + P(Lb)} ${oy} L ${ox + P(Lb)} ${oy + P(t)} L ${ox} ${oy + P(t)} L ${ox} ${oy + r0} A ${r0} ${r0} 0 0 1 ${ox + r0} ${oy} Z`, 'c-board', { op: 0.55, w: 0.8 });
  // 배플
  f.rect(ox, oy + P(t), P(t), P(depth - t), 'c-board', { op: 0.35, w: 0.8 });
  // 가스켓 + 플랜지
  const fy = oy + P(flangeTop);
  f.rect(ox - 2.5, fy, 2.5, oy + P(depth) - fy, 'c-ink', { w: 0 });
  f.rect(ox - 2.5 - P(3), fy, P(3), oy + P(depth) - fy, 'c-ink', { op: 0.25, w: 1 });
  // 치수: 플랜지 윗단, 판 두께
  f.dimV(oy, fy, ox - P(3) - 18, `${fmt(flangeTop)}`, { ext: [ox - P(3) - 4, ox - P(3) - 4], side: 'left' });
  f.dimV(oy, oy + P(t), ox + P(Lb) + 12, `천판 ${t}`, { ext: [ox + P(Lb) + 2, ox + P(Lb) + 2] });
  if (!ok) {
    // 라운드로 생긴 틈
    const gy = fy + 3;
    f.circle(ox - 1, gy, 6, 'c-bad fill-none', { w: 2 });
    f.line(ox + 50, oy + 50, ox + 66, oy + 66, 'c-bad', { w: 3 }); f.line(ox + 50, oy + 66, ox + 66, oy + 50, 'c-bad', { w: 3 });
  } else {
    f.pline([[ox + 50, oy + 62], [ox + 58, oy + 70], [ox + 74, oy + 52]], 'c-ok', { w: 3 });
  }
  f.text(ox - 40, oy - 36, title, { size: 't-m', bold: true });
  f.lines(ox - 40, oy + P(depth) + 22, lines, { lh: 17, cls: ok ? 'c-ok' : 'c-bad' });
}
corner(450, 84, 8, 7, false, '(가) 플랜지가 천판에 걸칠 때', ['라운드 금지 (프로그램이', '정보로 표시) — 플랜지 밑 틈']);
corner(450, 330, r.flangeTop, 10, true, `(나) 부록 A 예제: 윗단 ${fmt(r.flangeTop)}mm`, [`천판(0~${t}) 아래 배플에만 놓임`, `여유 ${fmt(r.flangeTop - t)}mm → 작은 라운드(R10 이하)만`]);
f.text(400, 26, '치수 mm, 바깥 위면 기준 · 왼쪽 = 앞', { cls: 'c-mute' });
f.text(10, 26, '나사 배치 (정면)', { size: 't-l', bold: true });
f.text(10, 216, '고정 방식 (단면)', { size: 't-l', bold: true });
f.tag('개념도(실측 아님) — 숫자는 설계 프로그램 기본값', 710, 552, 'end');
f.save();
