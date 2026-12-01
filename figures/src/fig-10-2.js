// 그림 10-2. 공기실 안 공진 — Q에 따라 달라지는 앞소리 (근사 계산 곡선)
// 밀폐함 2차 하이패스 H = s²/(s² + s·ω0/Q + ω0²), fc_ch = 170Hz 로 셋 다 맞춤.
'use strict';
const { Fig, pd, logspace, freqPlot, clipRect } = require('./team1-lib');

const fc = 170;
const cases = [
  { Q: 0.46, cls: 'c-ok', dash: '10 5', lab: 'Qtc 0.46 ← Qo 0.25 유닛' },
  { Q: 0.73, cls: 'c-front', dash: null, lab: 'Qtc 0.73 ← FE88-Sol 예제' },
  { Q: 1.30, cls: 'c-bad', dash: '3 4', lab: 'Qtc 1.30 ← Qo 0.7 유닛 (같은 공기실, P-610 예 [9])' },
];
const H = (f, Q) => { const r = f / fc; return 20 * Math.log10(r * r / Math.sqrt((1 - r * r) ** 2 + (r / Q) ** 2)); };
const fig = new Fig('10-2', '그림 10-2. 공기실 안 공진 — Q에 따라 달라지는 앞소리', 500);
const x0 = 62, x1 = 700, y0 = 50, y1 = 320;
const P = freqPlot(fig, {
  x0, x1, y0, y1, fmin: 20, fmax: 2000, vmin: -24, vmax: 6,
  xticks: [20, 50, 100, 200, 500, 1000, 2000], yticks: [-24, -18, -12, -6, 0, 3, 6],
  xlabel: '주파수 (Hz, 로그 눈금)', ylabel: '앞소리 상대 레벨 (dB)', zeroStrong: true,
});
const clip = clipRect(fig, 'p', x0, y0, x1 - x0, y1 - y0);
fig.rect(P.X(150), y0, P.X(300) - P.X(150), y1 - y0, 'c-accent', { stroke: false, fo: 0.1 });
fig.text(P.X(212), y1 - 8, 'fx 권장 150~300Hz', { size: 't-s', cls: 'c-accent', bold: true, anchor: 'middle' });
fig.line(P.X(fc), y0, P.X(fc), y1, 'c-mute', 1, '2 3');
fig.text(P.X(fc) - 4, y0 + 14, `fc_ch ${fc}Hz`, { size: 't-s', cls: 'c-mute', anchor: 'end' });
const F = logspace(20, 2000, 400);
for (const c of cases) fig.path(pd(F.map(f => [P.X(f), P.Y(H(f, c.Q))])), c.cls, 2.8, c.dash, clip);
// Q 1.30 혹
{
  const Q = 1.3, fpk = fc / Math.sqrt(1 - 1 / (2 * Q * Q)), pk = H(fpk, Q);
  fig.circle(P.X(fpk), P.Y(pk), 4.5, 'c-bad', { stroke: false });
  fig.text(P.X(fpk) + 8, P.Y(pk) - 8, `+${pk.toFixed(1)}dB @ ${Math.round(fpk)}Hz (fc의 ${(fpk / fc).toFixed(2)}배)`, { size: 't-s', cls: 'c-bad', bold: true });
}
// 범례 (선 모양 + 글자)
const ly = 372;
cases.forEach((c, i) => {
  fig.line(x0, ly + i * 22 - 5, x0 + 36, ly + i * 22 - 5, c.cls, 2.8, c.dash);
  fig.text(x0 + 44, ly + i * 22, c.lab, { size: 't-m' });
});
fig.text(x0, ly + 70, 'Qtc_ch 1.2 초과 = 설계 프로그램 주황 표시 (fx 부근 피크 가능)', { size: 't-s', cls: 'c-warn', bold: true });
fig.text(x0, 26, '같은 공진 주파수라도 Q가 높으면 fx 부근에 앞소리 혹이 생긴다', { size: 't-m', bold: true });
fig.tag(8, 470, '근사 계산 곡선 — 공기실 완전 밀폐 가정(상한·최악), 혼 부하 무시 — 실제는 이보다 순함');
fig.tag(8, 488, `(밀폐함 2차 하이패스, 세 곡선 모두 fc_ch = ${fc}Hz로 맞춤)`);
fig.save();
