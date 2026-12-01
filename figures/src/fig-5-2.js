// 그림 5-2. 공기실 크기에 따른 fx (근사 계산 곡선)
// 모양: 1차 RC 로우패스(−6dB/oct). 꺾임(−3dB) 위치: 나가오카 fx = 10·S0/Va. S0 = 설계 프로그램 기본값 실제 스로트.
'use strict';
const { Fig, pd, logspace, freqPlot, clipRect, engine, C_PHYS } = require('./team1-lib');

const E = engine();
const d = E.computeDesign({});
const S0 = Math.round(d.throatArea * 10) / 10;   // 23.1 cm² (엔진 23.12 의 표기값)
const VaDef = Math.round(d.Vc * 100) / 100;      // 1.13 L
const cases = [
  { Va: 0.6, dash: '3 4', sw: 2.2 },
  { Va: VaDef, dash: null, sw: 3.4, def: true },
  { Va: 2.3, dash: '10 5', sw: 2.2 },
];
const rcK = C_PHYS * 1e-4 / (2 * Math.PI * 1e-3);   // 5.46
cases.forEach(c => { c.fx = 10 * S0 / c.Va; c.rc = rcK * S0 / c.Va; });

const fig = new Fig('5-2', '그림 5-2. 공기실 크기에 따른 fx (근사 계산 곡선)', 470);
const x0 = 62, x1 = 700, y0 = 64, y1 = 340;
const P = freqPlot(fig, {
  x0, x1, y0, y1, fmin: 20, fmax: 2000, vmin: -24, vmax: 0,
  xticks: [20, 50, 100, 200, 500, 1000, 2000], yticks: [-24, -18, -12, -6, -3, 0],
  xlabel: '주파수 (Hz, 로그 눈금)', ylabel: '혼으로 가는 비율 (dB)',
  yfmt: v => (v === 0 ? '0' : String(v).replace('-', '−')),
});
const clip = clipRect(fig, 'p', x0, y0, x1 - x0, y1 - y0);

// 권장 띠 150~300Hz
fig.rect(P.X(150), y0, P.X(300) - P.X(150), y1 - y0, 'c-ok', { stroke: false, fo: 0.14 });
fig.text((P.X(150) + P.X(300)) / 2, y1 - 8, '권장 150~300Hz', { cls: 'c-ok', size: 't-s', bold: true, anchor: 'middle' });

const lp = (f, fc) => -10 * Math.log10(1 + (f / fc) ** 2);
const F = logspace(20, 2000, 300);
for (const c of cases) fig.path(pd(F.map(f => [P.X(f), P.Y(lp(f, c.fx))])), 'c-rear', c.sw, c.dash, clip);
// 꺾임 점과 이름표
const lab = {
  0: { dx: 8, dy: -10 },
  1: null,
  2: { dx: -8, dy: -10, anchor: 'end' },
};
cases.forEach((c, i) => {
  const X = P.X(c.fx), Y = P.Y(-3);
  fig.circle(X, Y, c.def ? 6 : 5, 'c-rear', { stroke: false });
  const L = lab[i];
  if (!L) return;
  fig.text(X + L.dx, Y + L.dy, `${c.def ? '1.13' : c.Va.toFixed(1)}L → fx ${Math.round(c.fx)}Hz`, { cls: 'c-ink', size: 't-s', bold: true, anchor: L.anchor || 'start' });
});
{
  const tx = P.X(26), ty = P.Y(-8.2);
  const w = fig.text(tx, ty, `1.13L → fx ${Math.round(cases[1].fx)}Hz`, { cls: 'c-ink', size: 't-s', bold: true });
  fig.text(tx, ty + 16, '(1.13L = 설계 프로그램 기본값)', { cls: 'c-rear', size: 't-s' });
  fig.line(tx + w + 4, ty - 4, P.X(cases[1].fx) - 6, P.Y(-3) + 4, 'c-ink', 1);
}
// −3dB 기준선 이름
fig.text(x0 + 6, P.Y(-3) - 5, '−3dB (꺾임)', { cls: 'c-mute', size: 't-s' });
// 곡선 구분(선 모양)
fig.text(P.X(22), P.Y(-15.5), '점선 0.6L · 굵은 실선 1.13L · 긴 점선 2.3L', { cls: 'c-mute', size: 't-s' });
fig.text(P.X(22), P.Y(-17.5), '세 곡선 모두 −6dB/oct (1차 RC 모형)', { cls: 'c-mute', size: 't-s' });

// 위쪽 설명
fig.text(x0, 24, `fx = 10·S0/Va (나가오카)   S0 = ${S0}cm² 고정`, { size: 't-m', bold: true });
fig.text(x0, 44, '공기실이 클수록 fx가 내려간다', { size: 't-s', cls: 'c-mute' });
// 아래 설명
fig.text(x0, 396, `전문가 메모: 이상화 RC 꺾임(5.5·S0/V)은 ${cases.map(c => Math.round(c.rc)).join(' / ')}Hz로, 경험식 fx의 약 ${(rcK / 10).toFixed(2)}배`, { size: 't-s' });
fig.tag(8, 420, '근사 계산 곡선 — 모양은 1차 RC 모형, 위치는 나가오카 경험식 fx = 10·S0/Va');
fig.tag(8, 438, `(S0 ${S0}cm² = 설계 프로그램 v2 기본값의 실제 스로트, Va ${cases.map(c => c.def ? c.Va.toFixed(2) : c.Va.toFixed(1)).join(' / ')}L)`);
fig.save();
console.log('fx', cases.map(c => c.fx.toFixed(1)), 'rc', cases.map(c => c.rc.toFixed(1)));
