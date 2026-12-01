// 그림 8-1. 단면적 – 거리 그래프 (설계 프로그램 v2 기본값 출력)
'use strict';
const { Fig, pd, engine } = require('./team1-lib');

const d = engine().computeDesign({});
const steps = d.channels.map(c => ({ i: c.i, s0: c.s0 / 1000, s1: c.s1 / 1000, area: c.area, k10: c.k10 }));
const S1 = steps[0].area, SN = steps[steps.length - 1].area, Lm = d.Lm;
const m = Math.log(SN / S1) / Lm;
const K10 = Math.exp(m / 10);

const fig = new Fig('8-1', '그림 8-1. 단면적 – 거리 그래프', 480);
const x0 = 70, x1 = 690, y0 = 50, y1 = 370;
const X = s => x0 + s / 1.6 * (x1 - x0);
const Y = a => y1 - a / 130 * (y1 - y0);
for (let a = 0; a <= 130; a += 10) {
  fig.line(x0, Y(a), x1, Y(a), 'c-grid', a % 50 === 0 ? 1 : 0.5);
  if (a % 20 === 0) fig.text(x0 - 6, Y(a) + 4, String(a), { cls: 'c-mute', size: 't-s', anchor: 'end' });
}
for (let s = 0; s <= 1.6001; s += 0.2) {
  fig.line(X(s), y0, X(s), y1, 'c-grid', 0.6);
  fig.text(X(s), y1 + 17, s.toFixed(1), { cls: 'c-mute', size: 't-s', anchor: 'middle' });
}
fig.rect(x0, y0, x1 - x0, y1 - y0, 'c-ink', { fill: false });
fig.text((x0 + x1) / 2, y1 + 36, '스로트에서 중심선 거리 (m)', { cls: 'c-mute', size: 't-s', anchor: 'middle' });
fig.text(16, (y0 + y1) / 2, '단면적 (cm²)', { cls: 'c-mute', size: 't-s', anchor: 'middle', rot: -90 });

// 계단
const st = [];
steps.forEach(c => { st.push([X(c.s0), Y(c.area)], [X(c.s1), Y(c.area)]); });
const stPath = [[X(0), Y(0)]].concat(st, [[X(steps[steps.length - 1].s1), Y(0)]]);
fig.poly(stPath, 'c-rear', { stroke: false, fo: 0.15 });
fig.path(pd(st.concat()), 'c-rear', 2.8);
for (let k = 1; k < steps.length; k++) fig.line(X(steps[k].s0), Y(steps[k - 1].area), X(steps[k].s0), Y(steps[k].area), 'c-rear', 2.8);
// 지수 곡선
const curve = [];
for (let i = 0; i <= 120; i++) { const s = Lm * i / 120; curve.push([X(s), Y(S1 * Math.exp(m * s))]); }
fig.path(pd(curve), 'c-ink', 2, '6 5');
// 칸 이름과 K10
steps.forEach(c => {
  const xm = (X(c.s0) + X(c.s1)) / 2;
  fig.text(xm, y1 - 42, `칸 ${c.i}`, { size: 't-m', bold: true, anchor: 'middle' });
  fig.text(xm, y1 - 26, `${c.area.toFixed(1)}`, { size: 't-s', anchor: 'middle' });
  if (c.k10) fig.text(xm, y1 - 9, `K10 ${c.k10.toFixed(2)}`, { size: 't-s', anchor: 'middle', cls: 'c-rear' });
});
// 범례
const lx = 88, ly = 76;
fig.line(lx, ly - 5, lx + 30, ly - 5, 'c-rear', 2.8);
fig.text(lx + 38, ly, '계단 = 실제 칸 (단면 cm²)', { size: 't-m' });
fig.line(lx, ly + 17, lx + 30, ly + 17, 'c-ink', 2, '6 5');
fig.text(lx + 38, ly + 22, `점선 = 같은 시작·끝을 잇는 지수 혼`, { size: 't-m' });
fig.text(lx + 38, ly + 40, `(K10 ${K10.toFixed(3)}, m = ${m.toFixed(2)}/m)`, { size: 't-s' });
fig.text(lx + 38, ly + 58, '칸 K10 = 앞 칸 대비 배율을 10cm당으로 환산한 값', { size: 't-s', cls: 'c-rear' });

fig.text(x0, 30, `설계 프로그램 기본값 (Alpair5v2, 외형 D 310): 스로트 ${S1.toFixed(1)} → 개구 ${SN.toFixed(1)}cm², 혼 ${Lm.toFixed(3)}m`, { size: 't-m', bold: true });
fig.text(x0, 432, '칸 경계는 프로그램이 출력한 누적 중심선 거리. 가로축을 칸 번호가 아니라 거리로 잡아야 지수 곡선과 비교할 수 있다', { size: 't-s' });
fig.tag(8, 470, '설계 프로그램 v2 기본값 출력 — 지수 곡선 S1·e^(m·x)는 계산값');
fig.save();
console.log('m', m.toFixed(4), 'K10', K10.toFixed(4), steps.map(s => `${s.i}:${s.s0}-${s.s1}:${s.area}`).join(' '));
