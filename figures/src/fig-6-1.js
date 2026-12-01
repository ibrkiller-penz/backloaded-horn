// 그림 6-1. 저역 지표 지도 (2부의 길잡이)
'use strict';
const { Fig, expHornF1, fMouth, engine, C_PHYS, C_RULE } = require('./team1-lib');

const d = engine().computeDesign({});
// FE88-Sol 예제: L 1.7m, S0 30, S_N 206, 공기실 1.2L
const fe = (() => {
  const L = 1.7, S0 = 30, SN = 206, Va = 1.2, m = Math.log(SN / S0) / L;
  return { fc: C_PHYS * m / (4 * Math.PI), fq: C_RULE / (4 * L), f1: expHornF1(L, m).f1, fmFree: fMouth(SN), fmFloor: fMouth(SN) / Math.SQRT2, fx: 10 * S0 / Va };
})();
const df = { fc: d.fcFlare, fq: d.fQuarter, f1: expHornF1(d.Lm, d.flareM).f1, fmFree: d.fMouth, fmFloor: d.fMouthFloor, fx: d.fx };
const R = v => Math.round(v);

const fig = new Fig('6-1', '그림 6-1. 저역 지표 지도', 484);
const x0 = 34, x1 = 700, fmin = 20, fmax = 1000;
const X = f => x0 + Math.log10(f / fmin) / Math.log10(fmax / fmin) * (x1 - x0);

fig.text(x0, 24, '같은 혼을 보는 다섯 가지 숫자 — 서로 섞지 말 것', { size: 't-m', bold: true });

// 세로 격자 + 아래 눈금
const gTop = 82, gBot = 282;
for (const f of [20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]) fig.line(X(f), gTop, X(f), gBot, 'c-grid', [20, 50, 100, 200, 500, 1000].includes(f) ? 1 : 0.5);
for (const f of [20, 50, 100, 200, 500, 1000]) fig.text(X(f), gBot + 16, f >= 1000 ? '1k' : String(f), { cls: 'c-mute', size: 't-s', anchor: 'middle' });
fig.text((x0 + x1) / 2, gBot + 34, '주파수 (Hz, 로그 눈금)', { cls: 'c-mute', size: 't-s', anchor: 'middle' });

function row(y, title, v, opt) {
  fig.text(x0, y - 56, title, { size: 't-s', bold: true });
  fig.line(x0, y, x1, y, 'c-ink', 1.5);
  // fx 세로선
  fig.line(X(v.fx), y - 40, X(v.fx), y + 30, 'c-accent', 2.4);
  fig.text(X(v.fx) + 5, y - 32, `fx ${R(v.fx)}Hz`, { cls: 'c-accent', size: 't-s', bold: true });
  // 표식
  fig.marker('tri', X(v.fc), y, 7, 'c-mute');
  fig.marker('circle', X(v.fq), y, 7, 'c-rear');
  fig.marker('dia', X(v.f1), y, 7, 'c-rear', { hollow: true, sw: 2.2 });
  fig.marker('sq', X(v.fmFloor), y, 7, 'c-ok');
  fig.marker('sq', X(v.fmFree), y, 7, 'c-ok', { fo: 0.35 });
  fig.marker('sq', X(v.fmFree), y, 7, 'c-ok', { hollow: true, sw: 1.5 });
  // 이름표: 위/아래 번갈아
  const up = y - 14, dn = y + 24;
  fig.text(X(v.fc), up, `fc_flare ${R(v.fc)}Hz`, { cls: 'c-mute', size: 't-s', anchor: 'middle' });
  fig.text(X(v.fq), dn, `f¼ ${R(v.fq)}Hz`, { cls: 'c-rear', size: 't-s', bold: true, anchor: 'middle' });
  fig.text(X(v.f1), up, `f1 ${opt.f1pre || ''}${R(v.f1)}Hz`, { cls: 'c-rear', size: 't-s', bold: true, anchor: 'middle' });
  fig.text(X(v.fmFloor), up, `f_mouth ${R(v.fmFloor)}Hz (바닥 위)`, { cls: 'c-ok', size: 't-s', bold: true, anchor: 'middle' });
  fig.text(Math.min(X(v.fmFree) + 30, x1), dn, `${R(v.fmFree)}Hz (자유 공간)`, { cls: 'c-ok', size: 't-s', anchor: 'end' });
}
row(130, `① Fostex FE88-Sol 예제 (혼 1.7m, 스로트 30 → 개구 206cm², 공기실 1.2L)`, fe, {});
row(244, `② 설계 프로그램 기본값 (Alpair5v2, 혼 ${d.Lm.toFixed(3)}m, 스로트 ${d.throatArea.toFixed(1)} → 개구 ${R(d.opening && d.opening.area || 121)}cm²)`, df, { f1pre: '약 ' });

// 범례 (기호 + 뜻)
const ly = 340, lx2 = 372;
const leg = [
  ['tri', 'c-mute', {}, 'fc_flare: 확대율로 정한 지수 혼 이론 컷오프'],
  ['circle', 'c-rear', {}, `f¼: 1/4파장 기준 (spc 경험칙 ${C_RULE}/4L)`],
  ['dia', 'c-rear', { hollow: true, sw: 2 }, 'f1: 실제 첫 공진 — 그림 값은 이상 계산'],
  ['sq', 'c-ok', {}, 'f_mouth: 개구 한계 (진한 = 바닥 위, 옅은 = 자유 공간)'],
];
leg.forEach((l, i) => {
  const yy = ly + i * 20;
  fig.marker(l[0], x0 + 7, yy - 4, 6, l[1], l[2]);
  fig.text(x0 + 20, yy, l[3], { size: 't-s' });
});
fig.line(x0 + 2, ly + 80 - 4, x0 + 12, ly + 80 - 4, 'c-accent', 3);
fig.text(x0 + 20, ly + 80, 'fx: 혼 크로스오버 (공기실·스로트가 정하는 혼 대역 위쪽 경계)', { size: 't-s' });

fig.text(x0, ly + 108, '실제 첫 공진은 공기실·개구 끝 보정으로 이상 계산보다 내려감 — 시뮬레이션·측정으로 확인', { size: 't-s', cls: 'c-mute' });
fig.tag(8, 476, `이상 계산 — f1: 스로트 막힌 이상 지수 혼(Webster), f_mouth: 자유 공간/바닥 위 기준, c = ${C_PHYS}`);
fig.save();
console.log('FE88', Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v.toFixed(1)])));
console.log('default', Object.fromEntries(Object.entries(df).map(([k, v]) => [k, v.toFixed(1)])));
