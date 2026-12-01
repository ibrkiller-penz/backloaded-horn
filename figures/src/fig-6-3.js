// 그림 6-3. 같은 길이, 다른 확대율 → 다른 첫 공진 (이상 계산)
'use strict';
const { Fig, pd, expHornF1, C_PHYS } = require('./team1-lib');

const L = 1.7, S0 = 30, SN = 206;
const m = Math.log(SN / S0) / L;
const fStraight = C_PHYS / (4 * L);
const fHorn = expHornF1(L, m).f1;
const ratios = [5, 6.9, 11.4].map(r => ({ r, q: expHornF1(L, Math.log(r) / L).ratio }));

const fig = new Fig('6-3', '그림 6-3. 같은 길이, 다른 확대율 → 다른 첫 공진', 470);
const x0 = 40, x1 = 380, tl = x1 - x0;
fig.text(x0 - 12, 26, '펼친 관 (왼쪽 막힘, 오른쪽 열림)', { size: 't-m', bold: true });

// 곧은 관
const yA = 84, h0 = 30;
fig.rect(x0 - 10, yA - h0 / 2 - 4, 10, h0 + 8, 'c-board', { stroke: false });
fig.rect(x0, yA - h0 / 2, tl, h0, 'c-rear', { fo: 0.2, sw: 1.6 });
fig.text(x0, yA - h0 / 2 - 10, '곧은 관 (단면 일정)', { size: 't-m' });
// 지수 혼 (높이 ∝ √S, 축척 동일 비율)
const yB = 196;
const up = [], dn = [];
for (let i = 0; i <= 100; i++) {
  const s = i / 100, hh = h0 / 2 * Math.sqrt(Math.exp(m * L * s));
  up.push([x0 + s * tl, yB - hh]); dn.push([x0 + s * tl, yB + hh]);
}
const hornPoly = up.concat(dn.slice().reverse());
fig.poly(hornPoly, 'c-rear', { fo: 0.2, sw: 1.6 });
fig.rect(x0 - 10, yB - h0 / 2 - 4, 10, h0 + 8, 'c-board', { stroke: false });
fig.text(x0, yB - 56, `지수 혼 (m ${m.toFixed(3)}/m, 개구/스로트 ${(SN / S0).toFixed(1)})`, { size: 't-m' });
// 길이 치수
const yd = 262;
fig.arrow(x0, yd, x1, yd, 'c-dim', 1, { both: true, head: 7 });
fig.line(x0, yd - 8, x0, yd + 8, 'c-dim', 1); fig.line(x1, yd - 8, x1, yd + 8, 'c-dim', 1);
fig.text((x0 + x1) / 2, yd + 18, `길이 ${L}m 동일`, { cls: 'c-dim', size: 't-m', anchor: 'middle' });

// 오른쪽 막대: 첫 공진 주파수
const bx = 430, bw = 250, fmax = 80;
fig.text(bx, 26, '첫 공진 f1', { size: 't-m', bold: true });
const bar = (y, f, lab, cls, fo) => {
  fig.rect(bx, y - 13, bw * f / fmax, 26, cls, { stroke: false, fo });
  fig.text(bx + bw * f / fmax + 6, y + 5, `${Math.round(f)}Hz`, { size: 't-l', bold: true });
  fig.text(bx, y - 20, lab, { size: 't-s' });
};
bar(yA + 6, fStraight, 'c/4L (곧은 관)', 'c-mute', 0.6);
bar(yB + 6, fHorn, 'Webster 식 (이상 지수 혼)', 'c-rear', 0.85);
for (const f of [0, 20, 40, 60, 80]) {
  const x = bx + bw * f / fmax;
  fig.line(x, 236, x, 242, 'c-mute', 1);
  fig.text(x, 256, String(f), { cls: 'c-mute', size: 't-s', anchor: 'middle' });
}
fig.line(bx, 236, bx + bw, 236, 'c-mute', 1);
fig.text(bx + bw / 2, 274, 'Hz', { cls: 'c-mute', size: 't-s', anchor: 'middle' });
fig.arrow(bx + bw * fStraight / fmax, 124, bx + bw * fHorn / fmax, 168, 'c-rear', 2, { head: 9 });
fig.text(bx + bw * fStraight / fmax - 8, 146, '확대될수록', { cls: 'c-rear', size: 't-m', bold: true, anchor: 'end' });
fig.text(bx + bw * fStraight / fmax - 8, 163, '첫 공진이 올라감', { cls: 'c-rear', size: 't-m', bold: true, anchor: 'end' });

// 아래 표
const ty = 310, cx = [40, 230, 340, 450];
fig.text(cx[0], ty, '개구/스로트 면적비', { size: 't-m', bold: true });
fig.text(cx[0], ty + 30, 'f1 / f¼ (이상 계산)', { size: 't-m', bold: true });
ratios.forEach((r, i) => {
  fig.text(cx[i + 1] + 40, ty, String(r.r), { size: 't-m', anchor: 'middle' });
  fig.text(cx[i + 1] + 40, ty + 30, r.q.toFixed(2), { size: 't-m', bold: true, anchor: 'middle', cls: 'c-rear' });
});
fig.line(cx[0], ty + 10, 560, ty + 10, 'c-grid', 1);
fig.text(cx[0], ty + 56, '(f¼ = c/4L 기준. 6.9 = FE88-Sol 예제, 11.4 = 나가오카 D-55)', { size: 't-s', cls: 'c-mute' });

fig.text(cx[0], ty + 88, '반대로 공기실의 컴플라이언스와 개구 끝 보정은 실제 첫 공진을 다시 내린다', { size: 't-m' });
fig.text(cx[0], ty + 108, '→ 실제 값은 시뮬레이션(Hornresp)·측정으로 확인', { size: 't-m' });
fig.tag(8, 460, `이상 계산 — 손실 없음, 스로트 막힘(속도 0)·개구 압력 0, 끝 보정 없음, c = ${C_PHYS}`);
fig.save();
console.log('straight', fStraight.toFixed(1), 'horn', fHorn.toFixed(1), ratios.map(r => r.q.toFixed(3)));
