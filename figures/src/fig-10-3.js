// 그림 10-3. 콘 진폭과 서브소닉 필터 (개념) — 모양만 보여 주는 개념 곡선
// 기준 위치: 설계 프로그램 기본값 f¼ 56Hz, 이상 계산 f1 ≈ 77Hz, 필터 = f¼/2 에서 −3dB 2차 버터워스.
'use strict';
const { Fig, pd, logspace, freqPlot, clipRect, expHornF1, engine } = require('./team1-lib');

const d = engine().computeDesign({});
const fq = d.fQuarter, f1 = expHornF1(d.Lm, d.flareM).f1, fsub = fq / 2;
const g = (f, f0, w) => Math.exp(-((Math.log(f / f0) / w) ** 2));
const raw = f => (1 / (1 + (f / 36) ** 2)) * (1 - 0.62 * g(f, f1, 0.2)) + 0.012;   // 개념 모양
const hp = f => { const r = (f / fsub) ** 2; return r / Math.sqrt(1 + r * r); };
const xmax = 0.62;

const fig = new Fig('10-3', '그림 10-3. 콘 진폭과 서브소닉 필터', 470);
const x0 = 62, x1 = 700, y0 = 50, y1 = 330;
const P = freqPlot(fig, {
  x0, x1, y0, y1, fmin: 10, fmax: 500, vmin: 0, vmax: 1.1,
  xticks: [10, 20, 50, 100, 200, 500], yticks: [],
  xlabel: '주파수 (Hz, 로그 눈금)', ylabel: '콘 진폭 (상대, 선형)',
});
const clip = clipRect(fig, 'p', x0, y0, x1 - x0, y1 - y0);
const F = logspace(10, 500, 400);
// Xmax
fig.line(x0, P.Y(xmax), x1, P.Y(xmax), 'c-bad', 1.6, '7 5');
fig.text(x1 - 6, P.Y(xmax) - 6, 'Xmax (일그러짐 없이 움직일 수 있는 한계)', { size: 't-s', cls: 'c-bad', bold: true, anchor: 'end' });
// 원래 / 필터 뒤
fig.path(pd(F.map(f => [P.X(f), P.Y(raw(f))])), 'c-mute', 3, null, clip);
fig.path(pd(F.map(f => [P.X(f), P.Y(raw(f) * hp(f))])), 'c-rear', 3, '9 4', clip);
// f1, 필터 표시
fig.line(P.X(f1), y0, P.X(f1), y1, 'c-accent', 1, '3 3');
fig.text(P.X(f1) + 6, P.Y(0.42), 'f1: 콘이 억눌림', { size: 't-m', bold: true, cls: 'c-accent' });
fig.text(P.X(f1) + 6, P.Y(0.42) + 17, '(혼이 붙잡음)', { size: 't-s', cls: 'c-accent' });
fig.line(P.X(fsub), y0, P.X(fsub), y1, 'c-rear', 1, '3 3');
fig.text(P.X(fsub) + 6, P.Y(0.86), `서브소닉 필터 ≈ f¼ ÷ 2 (출발점)`, { size: 't-s', cls: 'c-rear', bold: true });
fig.text(P.X(fsub) + 6, P.Y(0.86) + 16, `예: 기본값 f¼ ${Math.round(fq)}Hz → 약 ${Math.round(fsub)}Hz, 2차`, { size: 't-s', cls: 'c-rear' });
fig.text(P.X(10.5), P.Y(1.035), 'f1 아래: 진폭 급증 → Xmax를 넘음', { size: 't-m', bold: true });
// 범례
const ly = 392;
fig.line(x0, ly - 5, x0 + 36, ly - 5, 'c-mute', 3);
fig.text(x0 + 44, ly, '회색 실선: 같은 입력에서의 콘 진폭', { size: 't-m' });
fig.line(x0, ly + 17, x0 + 36, ly + 17, 'c-rear', 3, '9 4');
fig.text(x0 + 44, ly + 22, '주황 점선: 서브소닉 필터를 건 뒤 (Xmax 아래로 유지)', { size: 't-m' });
fig.text(x0, 26, '혼이 콘을 붙잡지 못하는 초저역에서는 콘이 크게 움직인다', { size: 't-m', bold: true });
fig.tag(8, 460, '개념도(실측 아님) — 실제 값은 Hornresp 진폭(Displacement) 그래프로');
fig.save();
console.log('fq', fq.toFixed(1), 'f1', f1.toFixed(1), 'fsub', fsub.toFixed(1), 'max filtered', Math.max(...F.map(f => raw(f) * hp(f))).toFixed(3), 'raw@20', raw(20).toFixed(2));
