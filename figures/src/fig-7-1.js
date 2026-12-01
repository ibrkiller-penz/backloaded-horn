// 그림 7-1. 앞소리 + 늦고 뒤집힌 뒷소리 — 모델 1(극성 반전 + 지연) 파형
'use strict';
const { Fig, pd } = require('./team1-lib');

const fig = new Fig('7-1', '그림 7-1. 앞소리 + 늦고 뒤집힌 뒷소리', 482);
const cols = [
  { x0: 140, title: '보강: f = c/(2L)', sub: '뒷소리가 ½주기 늦게 도착', delay: 0.5, res: '2배 (+6dB)' },
  { x0: 432, title: '상쇄: f = c/L', sub: '뒷소리가 1주기 늦게 도착', delay: 1.0, res: '거의 0 (서로 지움)' },
];
const W = 270, T = W / 2, A = 20;
const rows = [
  { y: 112, name: '앞소리', sub: '(유닛 앞면)', cls: 'c-front' },
  { y: 206, name: '뒷소리', sub: '(개구에서)', cls: 'c-rear' },
  { y: 318, name: '합', sub: '(듣는 소리)', cls: 'c-ink' },
];
rows.forEach(r => {
  fig.text(10, r.y - 2, r.name, { size: 't-m', bold: true, cls: r.cls === 'c-ink' ? 'c-ink' : r.cls });
  fig.text(10, r.y + 16, r.sub, { size: 't-s', cls: 'c-mute' });
});
const wave = (x0, y, amp, fn) => {
  const pts = [];
  for (let i = 0; i <= 200; i++) { const t = i / 200 * W; pts.push([x0 + t, y - amp * fn(2 * Math.PI * t / T)]); }
  return pd(pts);
};
cols.forEach(c => {
  fig.text(c.x0 + W / 2, 30, c.title, { size: 't-l', bold: true, anchor: 'middle' });
  fig.text(c.x0 + W / 2, 50, c.sub, { size: 't-s', anchor: 'middle', cls: 'c-mute' });
  rows.forEach(r => fig.line(c.x0, r.y, c.x0 + W, r.y, 'c-grid', 1));
  // 1단 앞소리
  fig.path(wave(c.x0, rows[0].y, A, p => Math.sin(p)), 'c-front', 2.6);
  // 2단: 뒤집기만 한 모양(옅은 점선) → 늦어진 실제 뒷소리(주황)
  fig.path(wave(c.x0, rows[1].y, A, p => -Math.sin(p)), 'c-mute', 1.4, '3 4');
  fig.path(wave(c.x0, rows[1].y, A, p => -Math.sin(p - 2 * Math.PI * c.delay)), 'c-rear', 2.6);
  const tPk = 0.75 * T;   // 뒤집힌 파형의 꼭대기
  fig.arrow(c.x0 + tPk, rows[1].y - A - 10, c.x0 + tPk + c.delay * T, rows[1].y - A - 10, 'c-rear', 1.6, { head: 7 });
  fig.text(c.x0 + tPk + c.delay * T / 2, rows[1].y - A - 16, c.delay === 0.5 ? '늦음 ½주기' : '늦음 1주기', { size: 't-s', cls: 'c-rear', anchor: 'middle' });
  // 3단 합
  const sumFn = p => Math.sin(p) - Math.sin(p - 2 * Math.PI * c.delay);
  fig.path(wave(c.x0, rows[2].y, A, sumFn), 'c-ink', 3);
  fig.text(c.x0 + W / 2, rows[2].y + 2 * A + 26, c.res, { size: 't-m', bold: true, anchor: 'middle' });
});
fig.text(140, 256, '점선 = 뒤집기만 한 모양(늦기 전)', { size: 't-s', cls: 'c-mute' });

const fy = 416;
fig.text(10, fy, '보강 f = (2n−1)·c/(2L)', { size: 't-m', bold: true });
fig.text(250, fy, '상쇄 f = n·c/L', { size: 't-m', bold: true });
fig.text(10, fy + 20, '뒷소리는 처음부터 극성이 반대 · 모델 1: 반사 없는 관 가정 (L = 실효 혼 길이)', { size: 't-s' });
fig.tag(8, 472, '개념도(실측 아님) — 앞·뒤 크기가 같다고 본 파형');
fig.save();
