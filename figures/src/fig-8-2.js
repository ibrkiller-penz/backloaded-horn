// 그림 8-2. 확대율에 따른 혼 모양 — 스로트 30cm², 길이 1.7m, S = 30·K10^(x/10)
'use strict';
const { Fig, pd, fcFlareK10, C_PHYS } = require('./team1-lib');

const S0 = 30, Lcm = 170;
const Ks = [1.05, 1.08, 1.12, 1.15];
const fig = new Fig('8-2', '그림 8-2. 확대율에 따른 혼 모양', 534);
const x0 = 40, sx = 400 / Lcm, sy = sx * 2;   // 세로 2배 과장
fig.text(x0, 26, `같은 스로트 ${S0}cm², 같은 길이 ${Lcm / 100}m — 확대율 K10만 다르게`, { size: 't-m', bold: true });
fig.text(x0, 46, '(높이 = 같은 면적의 정사각 단면 한 변, 세로 2배 과장)', { size: 't-s', cls: 'c-mute' });
const rows = [100, 200, 304, 418];
Ks.forEach((K, i) => {
  const yc = rows[i], up = [], dn = [];
  for (let j = 0; j <= 100; j++) {
    const x = Lcm * j / 100, S = S0 * Math.pow(K, x / 10), h = Math.sqrt(S) * sy / 2;
    up.push([x0 + x * sx, yc - h]); dn.push([x0 + x * sx, yc + h]);
  }
  const fe = Math.abs(K - 1.12) < 1e-9;
  fig.poly(up.concat(dn.reverse()), 'c-rear', { fo: fe ? 0.45 : 0.2, sw: fe ? 2.4 : 1.4 });
  fig.rect(x0 - 8, yc - Math.sqrt(S0) * sy / 2 - 3, 8, Math.sqrt(S0) * sy + 6, 'c-board', { stroke: false });
  const SN = S0 * Math.pow(K, Lcm / 10), fc = fcFlareK10(K);
  const tx = 470;
  fig.text(tx, yc - 14, `K10 ${K.toFixed(2)}`, { size: 't-l', bold: true });
  fig.text(tx, yc + 6, `개구 ${Math.round(SN)}cm²`, { size: 't-m' });
  fig.text(tx, yc + 25, `fc_flare ${Math.round(fc)}Hz`, { size: 't-m', cls: 'c-rear', bold: true });
  if (fe) fig.text(tx, yc + 44, '= Fostex FE88-Sol 예제', { size: 't-s', cls: 'c-rear', bold: true });
  console.log(K, SN.toFixed(1), fc.toFixed(2));
});
// 길이 치수
const yd = 478;
fig.arrow(x0, yd, x0 + Lcm * sx, yd, 'c-dim', 1, { both: true, head: 7 });
fig.text(x0 + Lcm * sx / 2, yd - 6, `${Lcm / 100}m`, { size: 't-s', cls: 'c-dim', anchor: 'middle' });
fig.text(x0 - 10, yd + 20, '스로트', { size: 't-s', cls: 'c-mute' });
fig.text(x0 + Lcm * sx, yd + 20, '개구', { size: 't-s', cls: 'c-mute', anchor: 'end' });
fig.text(470, 64, '넓어질수록 fc_flare가 높아진다', { size: 't-s', bold: true });
fig.tag(8, 526, `이상 계산 — 지수 혼, c = ${C_PHYS}`);
fig.save();
