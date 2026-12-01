// 그림 19-1. 개구 위치 네 가지 (19장 spc 표 [4])
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, C, PG, SW, DASH, arrow, wrap } = K;

const k = 0.4, BW = 160 * k, BH = 356 * k, dep = 310 * k * 0.55, dx = dep * 0.72, dy = dep * 0.62;
const cases = [
  { key: 'front', name: '전면 아래', text: '다이내믹, 혼 버릇도 잘 들림, 벽 영향이 적어 설치 쉬움' },
  { key: 'back', name: '배면 아래', text: '혼 울림 적음, 클래식에 추천, 뒷벽 영향 큼' },
  { key: 'bottom', name: '바닥', text: '띄우기를 잘하면 만능, 바닥 울림 주의' },
  { key: 'side', name: '측면', text: '무난, 퍼짐 연출 쉬움' },
];
const b = [];
const CW = 172;
cases.forEach((c, i) => {
  const cx = 16 + i * (CW + 4);
  const fx = cx + 34, floor = 236;
  const lift = c.key === 'bottom' ? 16 : 0;
  const fy = floor - lift - BH;
  // 점 (z: 0 앞 → 1 뒤), 사투상
  const p = (x, y, z) => [fx + x * k + z * dx, fy + y * k - z * dy];
  const zof = (mm) => mm / 310;
  // 바닥선
  b.push(L(cx + 6, floor, cx + CW - 6, floor, 'c-mute fill-none', SW(1.4)));
  if (lift) [[8, 0.12], [152, 0.12], [152, 0.88]].forEach(([x, z]) => { const [a, bb] = p(x, 356, z); b.push(L(a, bb, a, bb + lift, 'c-ink fill-none', SW(3))); });
  // 숨은 면의 개구 (점선) 먼저
  if (c.key === 'back') {
    const q = [p(12, 255, 1), p(148, 255, 1), p(148, 344, 1), p(12, 344, 1)];
    b.push(PG(q, 'c-rear fill-none', SW(1.6) + ' ' + DASH('4 3')));
  }
  if (c.key === 'bottom') {
    const q = [p(12, 356, zof(30)), p(148, 356, zof(30)), p(148, 356, zof(140)), p(12, 356, zof(140))];
    b.push(PG(q, 'c-rear fill-none', SW(1.6) + ' ' + DASH('4 3')));
  }
  // 상자 면
  const top = [p(0, 0, 0), p(160, 0, 0), p(160, 0, 1), p(0, 0, 1)];
  const side = [p(160, 0, 0), p(160, 356, 0), p(160, 356, 1), p(160, 0, 1)];
  b.push(PG(top, 'c-paper stroke-none', 'fill-opacity="0.6"'), PG(side, 'c-grid stroke-none', 'fill-opacity="0.6"'));
  b.push(R(fx, fy, BW, BH, 'c-paper stroke-none', 'fill-opacity="0.6"'));
  [top, side].forEach((q) => b.push(PG(q, 'c-ink fill-none', SW(1.2) + ' stroke-linejoin="round"')));
  b.push(R(fx, fy, BW, BH, 'c-ink fill-none', SW(1.2)));
  // 숨은 모서리 (점선)
  b.push(L(...p(0, 356, 1), ...p(160, 356, 1), 'c-mute fill-none', SW(0.8) + ' ' + DASH('3 3')), L(...p(0, 0, 1), ...p(0, 356, 1), 'c-mute fill-none', SW(0.8) + ' ' + DASH('3 3')), L(...p(0, 356, 0), ...p(0, 356, 1), 'c-mute fill-none', SW(0.8) + ' ' + DASH('3 3')));
  // 유닛
  b.push(C(fx + 80 * k, fy + 64 * k, 50 * k, 'c-ink fill-none', SW(1.2)), C(fx + 80 * k, fy + 64 * k, 12 * k, 'c-ink fill-none', SW(1)));
  // 보이는 개구 + 소리 화살표
  if (c.key === 'front') {
    b.push(R(fx + 12 * k, fy + 255 * k, 136 * k, 89 * k, 'c-rear stroke-none'));
    b.push(arrow(fx + 20 * k, fy + 300 * k, fx - 28, fy + 300 * k, 'c-rear', 2.4, 9));
  }
  if (c.key === 'back') {
    const [ax, ay] = p(80, 300, 1);
    b.push(arrow(ax, ay, ax + 30, ay - 28, 'c-rear', 2.4, 9));
    b.push(T(ax + 6, ay - 34, '뒤쪽', { size: 's', cls: 'c-rear', a: 'end' }));
  }
  if (c.key === 'bottom') {
    const [ax, ay] = p(80, 356, zof(85));
    b.push(arrow(ax, ay + 2, ax - 44, floor - 3, 'c-rear', 2.4, 9), arrow(ax + 10, ay + 2, ax + 52, floor - 3, 'c-rear', 2.4, 9));
  }
  if (c.key === 'side') {
    const q = [p(160, 255, zof(40)), p(160, 255, zof(270)), p(160, 344, zof(270)), p(160, 344, zof(40))];
    b.push(PG(q, 'c-rear stroke-none'));
    const [ax, ay] = p(160, 300, zof(155));
    b.push(arrow(ax, ay, ax + 32, ay + 4, 'c-rear', 2.4, 9));
  }
  // 글자
  b.push(K.badge(cx + 14, 266, i + 1));
  b.push(T(cx + 30, 271, c.name, { size: 'm', b: true }));
  b.push(T(cx + 4, 294, wrap(c.text, CW - 10, 14), { size: 'm', lh: 19 }));
});
b.push(T(16, 360, '주황 = 개구 (점선 = 뒤나 바닥에 있어 안 보이는 개구). 개구를 바닥·벽 가까이 둘수록 저음이 늘지만 방의 영향도 커집니다.', { size: 's', cls: 'c-mute' }));
b.push(T(16, 378, '설계 프로그램은 칸 수가 짝수면 전면 아래, 홀수면 배면 아래에 개구를 둡니다. 경향은 spc 정리 [4].', { size: 's', cls: 'c-mute' }));
b.push(K.TAG(704, 22, '개념도(실측 아님)', 'end'));

K.write('19-1', K.svg('19-1', '그림 19-1. 개구 위치 네 가지', 390, b,
  '같은 상자에 개구를 전면 아래, 배면 아래, 바닥, 측면에 둔 네 가지와 각각의 소리 경향.'));
