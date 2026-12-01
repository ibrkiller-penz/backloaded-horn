// 그림 8-3. 두 가지 "K" (용어 충돌 해소) — 같은 혼을 칸 단위와 10cm 단위로 눈금 매기기
'use strict';
const { Fig, pd } = require('./team1-lib');

const K10 = 1.12, chLen = 25, nCh = 4, Ltot = chLen * nCh, S0 = 30;
const Kch = Math.pow(K10, chLen / 10);
const fig = new Fig('8-3', '그림 8-3. 두 가지 K', 470);
const x0 = 70, x1 = 650, sx = (x1 - x0) / Ltot, yc = 196, sy = 6.2;
const X = cm => x0 + cm * sx;

fig.text(x0 - 50, 26, `위: spc 「ビックリ係数」 K칸 — 칸이 바뀔 때마다 면적 ×K칸 (보통 1.3~1.5)`, { size: 't-m', bold: true, cls: 'c-accent' });

// 칸 계단 (각 칸 면적 일정) + 매끈한 지수 곡선
const up = [], dn = [];
for (let k = 0; k < nCh; k++) {
  const S = S0 * Math.pow(Kch, k), h = Math.sqrt(S) * sy;
  up.push([X(k * chLen), yc - h], [X((k + 1) * chLen), yc - h]);
  dn.push([X(k * chLen), yc + h], [X((k + 1) * chLen), yc + h]);
}
fig.poly(up.concat(dn.slice().reverse()), 'c-rear', { fo: 0.22, sw: 2 });
const eu = [], ed = [];
for (let i = 0; i <= 100; i++) { const x = Ltot * i / 100, h = Math.sqrt(S0 * Math.pow(K10, x / 10)) * sy; eu.push([X(x), yc - h]); ed.push([X(x), yc + h]); }
fig.path(pd(eu), 'c-ink', 1.2, '4 4'); fig.path(pd(ed), 'c-ink', 1.2, '4 4');
for (let k = 1; k < nCh; k++) fig.line(X(k * chLen), yc - 70, X(k * chLen), yc + 70, 'c-accent', 1.2, '2 3');
for (let k = 0; k < nCh; k++) fig.text(X((k + 0.5) * chLen), yc + 5, `칸 ${k + 1}`, { size: 't-m', bold: true, anchor: 'middle' });
fig.rect(x0 - 8, yc - Math.sqrt(S0) * sy - 3, 8, 2 * Math.sqrt(S0) * sy + 6, 'c-board', { stroke: false });
fig.text(x1 + 8, yc - 4, '점선 =', { size: 't-s', cls: 'c-mute' });
fig.text(x1 + 8, yc + 12, '지수 곡선', { size: 't-s', cls: 'c-mute' });

// 위: 칸 → 칸 화살표 ×K칸
const ya = 70;
for (let k = 0; k < nCh - 1; k++) {
  const a = X((k + 0.5) * chLen), b = X((k + 1.5) * chLen);
  fig.path(`M${a} ${ya + 22} Q${(a + b) / 2} ${ya - 8} ${b - 4} ${ya + 20}`, 'c-accent', 1.8);
  fig.poly([[b, ya + 24], [b - 10, ya + 19], [b - 3, ya + 13]], 'c-accent', { stroke: false });
  fig.text((a + b) / 2, ya - 2, `×${Kch.toFixed(2)}`, { size: 't-m', bold: true, cls: 'c-accent', anchor: 'middle' });
}

// 아래: 10cm 눈금 ×K10
const yt = 284;
fig.line(x0, yt, x1, yt, 'c-ink', 1.2);
for (let i = 0; i <= Ltot / 10; i++) {
  fig.line(X(i * 10), yt - 6, X(i * 10), yt + 6, 'c-ink', 1.2);
  if (i % 2 === 0) fig.text(X(i * 10), yt - 10, `${i * 10}`, { size: 't-s', cls: 'c-mute', anchor: 'middle' });
}
for (let i = 0; i < Ltot / 10; i++) {
  const a = X(i * 10) + 6, b = X((i + 1) * 10) - 6;
  fig.arrow(a, yt + 16, b, yt + 16, 'c-rear', 1.4, { head: 6 });
  fig.text((a + b) / 2, yt + 34, `×${K10}`, { size: 't-s', bold: true, cls: 'c-rear', anchor: 'middle' });
}
fig.text(x1 + 8, yt + 4, 'cm', { size: 't-s', cls: 'c-mute' });
fig.text(x0 - 50, yt + 62, `아래: 나가오카·Fostex K10 — 10cm마다 면적 ×K10 (보통 1.05~1.12)`, { size: 't-m', bold: true, cls: 'c-rear' });

// 가운데 상자: 환산
const by = 372;
fig.rect(x0 - 50, by, 600, 66, 'c-ink', { fill: false, sw: 1.4, rx: 8 });
fig.text(x0 - 34, by + 26, 'K칸 = K10^(칸 길이 cm ÷ 10)', { size: 't-l', bold: true });
fig.text(x0 - 34, by + 50, `예: 칸 길이 ${chLen}cm, K10 ${K10} → K칸 = ${K10}^${chLen / 10} = ${Kch.toFixed(2)}`, { size: 't-m' });
fig.tag(8, 462, '개념도(실측 아님) — 같은 혼, 눈금만 다름');
fig.save();
