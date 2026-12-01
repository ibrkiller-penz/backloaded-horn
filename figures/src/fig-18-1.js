// 그림 18-1. 흡음재 위치 지도 (18장). 단면은 엔진 기본값(부록 A, 그림 2-1 과 같은 설계) 축척.
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, C, SW, badge, arrow } = K;
const E = K.engine();
const r = E.computeDesign({});

const b = [];
b.push(`<defs><pattern id="absorb-18-1" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" class="c-absorb"/></pattern>` +
  `<pattern id="absorb-18-1-felt" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.05" class="c-absorb"/></pattern></defs>`);

const s = 0.98, ox = 26, oy = 52;
const m = K.mapper(r, ox, oy, s);
const { X, Y } = m;
b.push(K.sectionSVG(r, m));

const cw = r.panels.find((p) => p.id === 'cwall');
const P1 = r.panels.find((p) => p.id === 'P1');
const P3 = r.panels.find((p) => p.id === 'P3');
const P5 = r.panels.find((p) => p.id === 'P5');
const Hi = r.Hi;
// 흡음재 띠 (내부 좌표, 두께는 보이게 과장)
const zones = [
  { n: 1, pat: 'absorb-18-1', rects: [[cw.x0 - 7, 22, 7, cw.y1 - 22], [24, P3.y0 - 7, cw.x0 - 7 - 24, 7]] },
  { n: 2, pat: 'absorb-18-1', rects: [[110, 0, 150, 5], [140, P1.y1, 120, 5]] },
  { n: 3, pat: 'absorb-18-1-felt', rects: [[0, P5.y1, 110, 8], [0, Hi - 8, 110, 8]] },
];
zones.forEach((z) => z.rects.forEach(([x, y, w, h]) => {
  b.push(R(X(x), Y(y), w * s, h * s, 'c-paper stroke-none'));
  b.push(R(X(x), Y(y), w * s, h * s, '', `fill="url(#${z.pat})"`).replace(' class=""', ''));
  b.push(R(X(x), Y(y), w * s, h * s, 'c-mute fill-none', SW(0.8)));
}));
b.push(badge(X(50), Y(70), 1, 'c-ink', 11));
b.push(badge(X(200), Y(14), 2, 'c-ink', 11));
b.push(badge(X(60), Y(300), 3, 'c-ink', 11));
// 스로트 막지 않기
b.push(arrow(X(150), Y(-40), X(93), Y(6), 'c-bad', 1.6, 8));
b.push(T(X(154), Y(-38), '스로트는 막지 않기', { size: 'm', b: true, cls: 'c-bad' }));
b.push(T(X(-12), Y(344) + 18, '← 앞(배플)', { size: 's', cls: 'c-mute' }), T(X(298), Y(344) + 18, '뒤 →', { size: 's', a: 'end', cls: 'c-mute' }));

// 오른쪽: 위치별 효과 / 대가
const tx = 362, tw = 344;
const rows = [
  ['공기실 벽 (얇은 울)', '중고음 누설 ↓', '지나치면 저음 ↓'],
  ['칸 1~2 벽 (얇은 흡음재)', '150~400Hz 요철 ↓', '과도 응답 ↓'],
  ['개구 근처 벽 (펠트)', '개구 쪽 잔향 ↓', '저음 약간 ↓'],
];
rows.forEach(([where, gain, cost], i) => {
  const y = 52 + i * 92;
  b.push(R(tx, y, tw, 82, 'c-ink fill-none', SW(1.2) + ' rx="8"'));
  b.push(badge(tx + 20, y + 22, i + 1, 'c-ink', 11));
  b.push(T(tx + 40, y + 27, where, { size: 'm', b: true }));
  b.push(T(tx + 16, y + 52, '효과', { size: 's', b: true, cls: 'c-ok' }), T(tx + 52, y + 52, gain, { size: 'm' }));
  b.push(T(tx + 16, y + 72, '대가', { size: 's', b: true, cls: 'c-warn' }), T(tx + 52, y + 72, cost, { size: 'm' }));
});
// 무늬 범례
const ly = 338;
[['absorb-18-1', '얇은 울·흡음재'], ['absorb-18-1-felt', '펠트(굵게)']].forEach(([id, lab], i) => {
  const x = tx + i * 170;
  b.push(R(x, ly, 30, 14, '', `fill="url(#${id})"`).replace(' class=""', ''), R(x, ly, 30, 14, 'c-mute fill-none', SW(0.8)));
  b.push(T(x + 38, ly + 12, lab, { size: 's' }));
});
b.push(T(tx, ly + 40, ['흡음재는 공기실을 넓힌 것처럼 동작: 부록 A', '예제 fx 204 → 약 189Hz(8%) ~ 170Hz(20%) (계산)', '→ 흡음재 양을 먼저 정하고 다른 튜닝'], { size: 's', cls: 'c-mute', lh: 16 }));
b.push(K.TAG(tx, 424, '흡음재 두께는 보이게 과장한 개념도(실측 아님)'));

K.write('18-1', K.svg('18-1', '그림 18-1. 흡음재 위치 지도', 436, b,
  '부록 A 단면에 흡음재 위치 세 곳: ① 공기실 벽(얇은 울) ② 칸 1~2 벽(얇은 흡음재) ③ 개구 근처 벽(펠트). 위치별 효과와 대가, 스로트는 막지 않는다.'));
