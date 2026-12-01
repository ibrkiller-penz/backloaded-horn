// 그림 7-3. 첫 공진을 지나면 위상이 뒤집힌다 (이상 계산)
// 막힌 끝을 U_in 으로 미는 곧은 관, 열린 끝 압력 0: U_out = U_in / cosh(γL), γ = α + jk (손실을 조금 넣음).
// 뒷소리는 극성이 반대 → 앞소리 대비 개구 출력 = −1/cosh(γL). 손실: αL = 0.1·√(f/f1).
'use strict';
const { Fig, pd, logspace, freqPlot, clipRect } = require('./team1-lib');

// 복소수 도우미
const cosh = (a, b) => [Math.cosh(a) * Math.cos(b), Math.sinh(a) * Math.sin(b)]; // cosh(a + jb)
const model2 = r => {           // r = f/f1, 곧은 관: kL = (π/2)·r
  const aL = 0.1 * Math.sqrt(r), kL = Math.PI / 2 * r;
  const [cr, ci] = cosh(aL, kL);
  const mag = 1 / Math.hypot(cr, ci);
  const ph = Math.PI - Math.atan2(ci, cr);     // arg(−1/cosh) = π − arg(cosh)
  return { mag, ph };
};
const wrap = p => { let d = p * 180 / Math.PI; while (d > 180) d -= 360; while (d <= -180) d += 360; return d; };

const fig = new Fig('7-3', '그림 7-3. 첫 공진을 지나면 위상이 뒤집힌다', 660);
const x0 = 70, x1 = 700, rmin = 0.3, rmax = 6;
const xt = [0.3, 0.5, 1, 2, 3, 5, 6];
const xfmt = r => (r === 1 ? 'f1' : `${r}f1`);
fig.text(x0, 24, '개구 출력 (곧은 관, f1 = 첫 공진)', { size: 't-m', bold: true });
const A = freqPlot(fig, {
  x0, x1, y0: 40, y1: 220, fmin: rmin, fmax: rmax, vmin: -10, vmax: 25, minor: false,
  xticks: xt, xfmt, yticks: [-10, 0, 10, 20], ylabel: '|1/cos kL| (dB)',
});
const B = freqPlot(fig, {
  x0, x1, y0: 286, y1: 466, fmin: rmin, fmax: rmax, vmin: -180, vmax: 180, minor: false,
  xticks: xt, xfmt, yticks: [-180, -90, 0, 90, 180], ylabel: '앞소리 대비 위상 (°)',
  yfmt: v => (v > 0 ? '+' + v : String(v).replace('-', '−')),
  xlabel: '주파수 (f1 의 배수, 로그 눈금)',
});
fig.text(x0, 276, '앞소리 대비 개구 출력의 위상 (뒷소리 극성 반전 포함)', { size: 't-m', bold: true });

// 띠: 역상(빨강) / 동상(초록) — 곧은 관 경계 f1, 3f1, 5f1
const bands = [[rmin, 1, 'bad', '역상'], [1, 3, 'ok', '동상'], [3, 5, 'bad', '역상'], [5, rmax, 'ok', '동상']];
for (const [a, b, k, name] of bands) {
  fig.rect(B.X(a), 286, B.X(b) - B.X(a), 180, `c-${k}`, { stroke: false, fo: 0.12 });
  fig.text((B.X(a) + B.X(b)) / 2, 302, name, { cls: `c-${k}`, size: 't-m', bold: true, anchor: 'middle' });
}
const clipA = clipRect(fig, 'a', x0, 40, x1 - x0, 180), clipB = clipRect(fig, 'b', x0, 286, x1 - x0, 180);
const R = logspace(rmin, rmax, 1600);
fig.path(pd(R.map(r => [A.X(r), A.Y(20 * Math.log10(model2(r).mag))])), 'c-rear', 2.6, null, clipA);
// 위상: ±180 에서 접히는 곳은 끊어 그림
const phasePath = fn => {
  const pts = []; let prev = null;
  for (const r of R) {
    const d = wrap(fn(r));
    if (prev !== null && Math.abs(d - prev) > 180) pts.push(null);
    pts.push([B.X(r), B.Y(d)]); prev = d;
  }
  return pd(pts);
};
fig.path(phasePath(r => Math.PI - Math.PI / 2 * r), 'c-mute', 1.6, '5 4', clipB);   // 모델 1: −e^(−jωτ), ωτ = kL
fig.path(phasePath(r => model2(r).ph), 'c-rear', 2.8, null, clipB);
// 공진 표시
for (const n of [1, 3, 5]) {
  fig.line(A.X(n), 40, A.X(n), 466, 'c-accent', 1, '3 3');
}
fig.text(A.X(1) + 6, 56, 'f1: 공진 피크', { size: 't-s', cls: 'c-accent', bold: true });
fig.text(A.X(3) + 6, 56, '3f1', { size: 't-s', cls: 'c-accent', bold: true });
fig.text(A.X(5) - 6, 56, '5f1', { size: 't-s', cls: 'c-accent', bold: true, anchor: 'end' });
fig.text(A.X(0.32), A.Y(-6), 'f1 아래: 크기는 앞소리와 비슷', { size: 't-s', cls: 'c-mute' });
// 위상 그래프 설명
fig.text(B.X(0.32), B.Y(-110), 'f1 아래: 역상', { size: 't-m', bold: true });
fig.text(B.X(0.32), B.Y(-110) + 18, '(서로 지움)', { size: 't-s' });
fig.text(B.X(1) + 8, B.Y(125), 'f1에서 ±90°', { size: 't-s', bold: true });
fig.text(B.X(1.1), B.Y(-55), 'f1~3f1: 동상', { size: 't-m', bold: true });
fig.text(B.X(1.1), B.Y(-55) + 18, '(저음 보강)', { size: 't-s' });
fig.line(500, 254, 530, 254, 'c-rear', 2.8);
fig.text(536, 258, '모델 2 (공진)', { size: 't-s' });
fig.line(620, 254, 650, 254, 'c-mute', 1.6, '5 4');
fig.text(656, 258, '모델 1', { size: 't-s', cls: 'c-mute' });

// 아래 설명
const ny = 528;
fig.text(10, ny, 'f1 = 실제 첫 공진 (곧은 관이면 c/4L). f1에서는 관 입력 임피던스가 커져 콘 움직임이 억눌림', { size: 't-s' });
fig.text(10, ny + 20, '실제 백로디드 혼: f1은 f¼(340/4L)의 약 1.35~1.55배 (이상 지수 혼, 그림 6-3)', { size: 't-m', bold: true });
fig.text(10, ny + 40, '확대 혼은 공진 간격이 홀수배(3f1, 5f1)에서 벗어남. 위상 +180°와 −180°는 같은 역상', { size: 't-s' });
fig.tag(8, 616, '이상 계산 — 손실을 조금 넣은 곧은 관 (U_out = U_in / cos kL, αL = 0.1·√(f/f1))');
fig.tag(8, 634, '실제 백로디드 혼은 시뮬레이션(Hornresp)·측정으로 확인');
fig.save();
// 점검: f1 바로 아래·위 위상
console.log([0.5, 0.98, 1, 1.02, 2, 2.98, 3, 3.02, 4.5, 5.5].map(r => `${r}:${wrap(model2(r).ph).toFixed(0)}`).join(' '));
