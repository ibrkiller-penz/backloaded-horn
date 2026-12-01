// 그림 18-2. 공기실 용적 줄이기 (18장). 공기실 부분 확대, 엔진 기본값(부록 A) 축척.
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, SW, DASH, arrow, dimH, dimV } = K;
const E = K.engine();
const r = E.computeDesign({});

const Wi = r.Wi, S0 = r.throatArea, Va0 = r.chamberActual;
const cw = r.panels.find((p) => p.id === 'cwall');
const P3 = r.panels.find((p) => p.id === 'P3');
// 블록: 공기실 뒤 아래 구석, 0.23L 정도 (Va 1.13 → 0.90L)
const blk = { x0: cw.x0 - 40, x1: cw.x0, y0: P3.y0 - 42, y1: P3.y0 };
const Vblk = (blk.x1 - blk.x0) * (blk.y1 - blk.y0) * Wi / 1e6;
const Va1 = 0.9;
const fx0 = S0 / Va0 * 10, fx1 = S0 / Va1 * 10;
if (Math.abs(Va0 - Vblk - Va1) > 0.02) throw new Error('블록 부피 확인: ' + Vblk);
if (Math.round(fx0) !== 204 || Math.round(fx1) !== 257) throw new Error('fx 값이 원고와 다름: ' + fx0 + ' ' + fx1);

const b = [];
b.push(`<defs><pattern id="sand-18-2" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.9" class="c-ink stroke-none"/></pattern>` +
  `<clipPath id="clip-18-2-a"><rect x="16" y="40" width="330" height="300"/></clipPath>` +
  `<clipPath id="clip-18-2-b"><rect x="374" y="40" width="330" height="300"/></clipPath></defs>`);

const s = 2.35;
function panel(px, clip, after) {
  const m = K.mapper(r, px + 26, 52, s);
  const g = [K.sectionSVG(r, m)];
  if (after) {
    g.push(R(m.X(blk.x0), m.Y(blk.y0), (blk.x1 - blk.x0) * s, (blk.y1 - blk.y0) * s, 'c-paper stroke-none'));
    g.push(R(m.X(blk.x0), m.Y(blk.y0), (blk.x1 - blk.x0) * s, (blk.y1 - blk.y0) * s, '', 'fill="url(#sand-18-2)" rx="8"').replace(' class=""', ''));
    g.push(R(m.X(blk.x0), m.Y(blk.y0), (blk.x1 - blk.x0) * s, (blk.y1 - blk.y0) * s, 'c-ink fill-none', SW(1.6) + ' rx="8"'));
  }
  b.push(`<g clip-path="url(#${clip})">${g.join('')}</g>`);
  b.push(R(px, 40, 330, 300, 'c-ink fill-none', SW(1) + ' rx="6" stroke-opacity="0.4"'));
  return m;
}
const ma = panel(16, 'clip-18-2-a', false);
const mb = panel(374, 'clip-18-2-b', true);
[ma, mb].forEach((m) => {
  b.push(T(m.X(cw.x0 / 2) + 10, m.Y(36), '공기실', { size: 'm', b: true, a: 'middle', cls: 'c-chamber' }));
  b.push(T(m.X(101), m.Y(12), '← 스로트', { size: 's', b: true }));
});
// 블록 설명
b.push(L(mb.X(blk.x0 + 20), mb.Y(blk.y0 + 20), mb.X(blk.x0 + 20), 362, 'c-ink fill-none', SW(1)));
b.push(T(mb.X(blk.x0 + 20) - 8, 368, '나무 블록 또는 모래 주머니 (약 0.23L)', { size: 'm', b: true, a: 'end' }));

// 제목과 수치
b.push(T(16, 26, '전', { size: 'l', b: true }), T(46, 26, `Va ${Va0.toFixed(2)}L → fx ${Math.round(fx0)}Hz`, { size: 'l' }));
b.push(T(374, 26, '후', { size: 'l', b: true }), T(404, 26, `Va 약 ${Va1.toFixed(1)}L → fx 약 ${Math.round(fx1)}Hz`, { size: 'l', b: true, cls: 'c-rear' }));
b.push(arrow(336, 20, 366, 20, 'c-ink', 1.8, 8));
b.push(T(16, 396, `fx = 10 × S0 ÷ Va, S0 = ${S0.toFixed(1)}cm² 기준 (계산)`, { size: 'm' }));
b.push(T(16, 420, '공기실을 줄이면 fx가 오르고, 공기실 안 공진(10장)도 오릅니다. 흡음재 양을 정한 뒤에 조정합니다.', { size: 'm', b: true }));
b.push(K.TAG(16, 442, '부록 A 예제 공기실 확대 · 블록 크기는 예'));

K.write('18-2', K.svg('18-2', '그림 18-2. 공기실 용적 줄이기', 454, b,
  '공기실 아래 뒤 구석에 나무 블록이나 모래 주머니를 넣어 Va를 1.13L에서 약 0.9L로 줄이면 fx가 204Hz에서 약 257Hz로 오른다(S0 23.1cm² 기준).'));
