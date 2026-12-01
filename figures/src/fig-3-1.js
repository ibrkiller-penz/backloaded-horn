// 그림 3-1. 대역 분담 (개념 곡선) — 개념도(실측 아님)
'use strict';
const { Fig, pd, logspace, freqPlot, clipRect } = require('./team1-lib');

const fig = new Fig('3-1', '그림 3-1. 대역 분담 (개념 곡선)', 420);
const P = freqPlot(fig, {
  x0: 62, x1: 700, y0: 56, y1: 326, fmin: 20, fmax: 20000, vmin: -30, vmax: 6,
  xticks: [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000], yticks: [-30, -24, -18, -12, -6, 0, 6],
  xlabel: '주파수 (Hz, 로그 눈금)', ylabel: '상대 레벨 (dB)', zeroStrong: true,
});
const clip = clipRect(fig, 'plot', 62, 56, 638, 270);

// 개념 모양: 앞소리 = 2차 하이패스(저역 −12dB/oct), 개구 소리 = fx 1차 로우패스 × 저역 혹 × 초저역 하이패스
const db = v => 20 * Math.log10(v);
const hp2 = (f, fc, Q) => { const r = f / fc; return r * r / Math.sqrt((1 - r * r) ** 2 + (r / Q) ** 2); };
const lp1 = (f, fc) => 1 / Math.sqrt(1 + (f / fc) ** 2);
const g = (f, f0, w) => Math.exp(-((Math.log(f / f0) / w) ** 2));
const front = f => db(hp2(f, 170, 0.6)) - 0.5;
const rear = f => db(lp1(f, 200)) + db(hp2(f, 38, 0.9)) + 3.2 * g(f, 58, 0.13) + 2.4 * g(f, 128, 0.11) - 2.2 * g(f, 90, 0.1) - 1.0;
const sum = f => {
  const p = 10 * Math.log10(10 ** (front(f) / 10) + 10 ** (rear(f) / 10));
  // 간섭으로 생기는 요철(개념): 겹치는 대역에서만
  const ripple = 1.6 * Math.sin(2 * Math.PI * Math.log2(f / 60) * 1.15) * g(f, 140, 0.9);
  return p + ripple;
};
const fs_ = logspace(20, 20000, 500);
const fx = 200;

// fx 세로 점선
fig.line(P.X(fx), 56, P.X(fx), 326, 'c-accent', 1.6, '6 4');
fig.text(P.X(fx) + 6, 74, 'fx ≈ 200Hz', { cls: 'c-accent', size: 't-m', bold: true });
fig.text(P.X(fx) + 6, 91, '(나가오카 작품에서 가장 흔한 값)', { cls: 'c-accent', size: 't-s' });

fig.path(pd(fs_.map(f => [P.X(f), P.Y(rear(f))])), 'c-rear', 2.6, '9 5', clip);
fig.path(pd(fs_.map(f => [P.X(f), P.Y(front(f))])), 'c-front', 2.6, null, clip);
fig.path(pd(fs_.map(f => [P.X(f), P.Y(sum(f))])), 'c-ink', 3.4, null, clip);

// 곡선 이름표 (색 + 글자)
fig.text(P.X(2400), P.Y(front(2400)) + 22, '파랑 실선: 유닛 앞소리', { cls: 'c-front', size: 't-m', bold: true });
fig.text(P.X(2000), P.Y(sum(2000)) - 10, '굵은 선: 합 (요철 있음)', { cls: 'c-ink', size: 't-m', bold: true });
fig.text(P.X(760), P.Y(-6), '주황 점선: 개구 소리(혼)', { cls: 'c-rear', size: 't-m', bold: true });
fig.text(P.X(760), P.Y(-6) + 17, 'fx 위에서 완만히 줄어듦 (−6dB/oct 정도)', { cls: 'c-rear', size: 't-s' });
fig.text(P.X(21), P.Y(3.6), '개구 소리: 저역에 혹 2~3개', { cls: 'c-rear', size: 't-s' });
fig.text(P.X(62), P.Y(-27), '앞소리 −12dB/oct', { cls: 'c-front', size: 't-s' });

fig.text(62, 30, '유닛 앞소리는 중고음, 혼(개구)은 fx 아래 저음을 맡는다', { size: 't-m', bold: true });
fig.tag(8, 406, '개념도(실측 아님)');
fig.save();
