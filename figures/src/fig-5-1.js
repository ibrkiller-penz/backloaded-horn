// 그림 5-1. 공기실은 용수철, 스로트는 혼 입구 저항 — 개념도 + 등가 회로
'use strict';
const { Fig, pd } = require('./team1-lib');

const fig = new Fig('5-1', '그림 5-1. 공기실은 용수철, 스로트는 혼 입구 저항', 440);

// 선분 목록을 따라가는 사인 파형
function waveAlong(pts, lambda, amp) {
  const out = [];
  let s0 = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const n = Math.ceil(L / 2);
    for (let j = 0; j <= n; j++) {
      const s = L * j / n, ph = 2 * Math.PI * (s0 + s) / lambda;
      const a = amp * Math.sin(ph);
      out.push([x1 + ux * s - uy * a, y1 + uy * s + ux * a]);
    }
    s0 += L;
  }
  return pd(out);
}

// ── 왼쪽: 물리 그림 (왼쪽이 앞 = 배플) ──
fig.text(24, 26, '물리 그림 (옆에서 본 단면)', { size: 't-m', bold: true });
const top = 62, bot = 330, bx = 36, t = 12;
const wallX = 200, throatBot = 96;     // 공기실 뒷벽 위 끝 = 스로트 아래
// 혼 통로 (옅은 주황): 스로트에서 오른쪽으로 넓어짐
const hornLow = x => throatBot + (bot - throatBot) * Math.pow((x - wallX - t) / (366 - wallX - t), 1.6);
const hp = [[wallX, top + t], [366, top + t]];
for (let x = 366; x >= wallX + t; x -= 4) hp.push([x, Math.max(throatBot, hornLow(x))]);
hp.push([wallX + t, throatBot], [wallX, throatBot]);
fig.poly(hp, 'c-rear', { stroke: false, fo: 0.16 });
fig.path(pd(hp.slice(2, hp.length - 1)), 'c-rear', 1.2, '4 3');
// 공기실
fig.rect(bx + t, top + t, wallX - bx - t, bot - top - t, 'c-chamber', { stroke: false, fo: 0.75 });
// 판재: 배플, 천판, 바닥(공기실), 공기실 뒷벽
fig.rect(bx, top, t, bot - top + t, 'c-board', { stroke: false });
fig.rect(bx, top, 366 - bx, t, 'c-board', { stroke: false });
fig.rect(bx, bot, wallX + t - bx, t, 'c-board', { stroke: false });
fig.rect(wallX, throatBot, t, bot - throatBot, 'c-board', { stroke: false });
// 유닛 (배플에 붙은 콘 + 자석)
const uy = 205;
fig.poly([[bx + t, uy - 58], [bx + t + 36, uy - 18], [bx + t + 36, uy + 18], [bx + t, uy + 58]], 'c-ink', { fill: false, sw: 2 });
fig.rect(bx + t + 36, uy - 16, 20, 32, 'c-board', { stroke: false });
fig.text(bx + t + 4, 132, '유닛 콘', { size: 't-s', anchor: 'start' });
// 용수철 (콘 뒤 자석 → 공기실 뒷벽)
{
  const x1 = bx + t + 58, x2 = wallX - 2, y = uy, n = 9, amp = 11;
  const pts = [[x1, y], [x1 + 8, y]];
  const seg = (x2 - 8 - (x1 + 8)) / n;
  for (let i = 0; i < n; i++) pts.push([x1 + 8 + seg * (i + 0.5), y + (i % 2 ? amp : -amp)]);
  pts.push([x2 - 8, y], [x2, y]);
  fig.path(pd(pts), 'c-ink', 1.8);
}
fig.text(100, 236, '공기 용수철', { size: 't-s', bold: true });
fig.text(100, 252, 'C = V/ρc²', { size: 't-s' });
fig.text(150, 116, '공기실', { size: 't-m', bold: true, anchor: 'middle' });

// 낮은 음: 긴 파형(진한 주황)이 스로트를 지나 혼으로
fig.path(waveAlong([[96, 150], [150, 112], [206, 79], [270, 92], [340, 140]], 92, 7), 'c-rear', 3);
fig.arrow(330, 132, 352, 152, 'c-rear', 3, { head: 11 });
// 높은 음: 짧은 파형(옅은 주황)이 공기실 안에서 되돌아감
fig.parts.push('<g opacity="0.55">');
fig.path(waveAlong([[100, 298], [176, 298]], 13, 5), 'c-rear', 2.4);
fig.path('M176 298 C194 298 194 318 176 318 L112 318', 'c-rear', 2.4);
fig.parts.push('</g>');
fig.arrow(130, 318, 104, 318, 'c-rear', 2.4, { head: 9 });
fig.text(96, 282, '높은 음(짧은 파형)', { cls: 'c-rear', size: 't-s', bold: true });

// 스로트 꼬리표
fig.arrow(256, 44, 214, 76, 'c-ink', 1.2);
fig.text(214, 40, '스로트 = 혼 입구 저항  R = ρc/S0', { size: 't-s', bold: true });
// 혼 / 개구
fig.text(340, 200, '혼 통로', { cls: 'c-rear', size: 't-s', bold: true, anchor: 'middle' });
fig.text(340, 216, '→ 개구', { cls: 'c-rear', size: 't-s', anchor: 'middle' });
fig.text(216, 262, '낮은 음(긴 파형)', { cls: 'c-rear', size: 't-s', bold: true });
fig.text(216, 278, '스로트 지나 혼으로', { cls: 'c-rear', size: 't-s' });

// 설명 두 줄
fig.text(24, 370, '낮은 음: 공기가 스로트를 지나 혼으로 흘러 들어감 (진한 주황)', { size: 't-s' });
fig.text(24, 388, '높은 음: 공기실 안에서 눌렸다 펴지기만 함 (옅은 주황)', { size: 't-s' });

// ── 오른쪽: 등가 회로 ──
const X0 = 410;
fig.text(X0, 26, '등가 회로', { size: 't-m', bold: true });
const yT = 92, yB = 262, xs = 456, xc = 542, xr = 628;
fig.line(xs, yT, xr, yT, 'c-ink', 1.8);
fig.line(xs, yB, xr, yB, 'c-ink', 1.8);
// 콘 속도원
fig.line(xs, yT, xs, 158, 'c-ink', 1.8); fig.line(xs, 196, xs, yB, 'c-ink', 1.8);
fig.circle(xs, 177, 19, 'c-ink', { fill: false, sw: 1.8 });
fig.arrow(xs, 190, xs, 163, 'c-ink', 1.8, { head: 8 });
fig.text(xs, 288, '콘 속도원 U', { size: 't-s', anchor: 'middle' });
fig.text(xs, 304, '(콘이 미는 공기)', { size: 't-s', anchor: 'middle', cls: 'c-mute' });
// C (공기실)
fig.line(xc, yT, xc, 170, 'c-ink', 1.8); fig.line(xc, 184, xc, yB, 'c-ink', 1.8);
fig.line(xc - 18, 170, xc + 18, 170, 'c-ink', 3); fig.line(xc - 18, 184, xc + 18, 184, 'c-ink', 3);
fig.rect(xc - 34, 146, 68, 62, 'c-chamber', { stroke: false, fo: 0.35, rx: 6 });
fig.text(xc - 24, 136, 'C = V/ρc²', { size: 't-s', bold: true, anchor: 'start' });
fig.text(xc, 226, '공기실', { size: 't-s', anchor: 'middle' });
// R (혼)
{
  const pts = [[xr, yT], [xr, 150]];
  for (let i = 0; i < 6; i++) pts.push([xr + (i % 2 ? -10 : 10), 156 + i * 9]);
  pts.push([xr, 210], [xr, yB]);
  fig.path(pd(pts), 'c-rear', 2.2);
}
fig.text(xr + 20, 168, 'R = ρc/S0', { size: 't-s', bold: true });
fig.text(xr + 20, 184, '혼 (스로트)', { size: 't-s', cls: 'c-rear' });
fig.arrow(xr + 26, 200, xr + 26, 238, 'c-rear', 2, { head: 8 });
fig.text(xr + 34, 228, 'U_R', { size: 't-s', cls: 'c-rear', bold: true });
// 설명
fig.text(X0, 326, 'R에 흐르는 몫 U_R = 혼으로 가는 소리', { size: 't-s', bold: true });
fig.text(X0, 344, 'U_R / U = 1 / (1 + jωRC)  → 1차 로우패스', { size: 't-s' });
fig.text(X0, 362, '높은 음일수록 C(공기실) 쪽으로 흐름', { size: 't-s' });
fig.text(X0, 388, 'f = c·S0/(2πV) ≈ 5.5·S0/V', { size: 't-m', bold: true });
fig.text(X0 + 2, 406, '(이상화 꺾임, S0: cm², V: L)', { size: 't-s', cls: 'c-mute' });

fig.line(392, 16, 392, 410, 'c-grid', 1);
fig.tag(24, 430, '개념도(실측 아님)');
fig.save();
