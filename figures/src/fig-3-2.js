// 그림 3-2. 장단점 카드 (3장 본문 장점·단점 목록)
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, SW, useIcon, wrap } = K;

const cols = [
  { x: 16, head: '장점', sign: '+', color: 'c-ok', cards: [
    { ic: [['bolt', 0, 0, 1]], title: '빠른 저음', desc: '혼다운 빠른 반응과 펀치 있는 저음이라는 평이 많음' },
    { ic: [['amp', 0, 0, 1]], title: '높은 능률', desc: '작은 출력의 앰프로도 충분한 음량' },
    { ic: [['unit', 0, 0, 1]], title: '간단한 구성', desc: '풀레인지 유닛 하나 중심, 복잡한 네트워크 없음 (고음은 슈퍼트위터 + 콘덴서 하나 정도)' },
  ] },
  { x: 370, head: '단점', sign: '−', color: 'c-warn', cards: [
    { ic: [['bigbox', 0, 0, 1]], title: '크고 무거움', desc: '상자가 크고 무거워 비용도 큼' },
    { ic: [['saw', -4, 4, 0.8], ['clamp', 36, 18, 0.62]], title: '복잡한 구조', desc: '판이 많고 접힌 통로라 만들기 어려움' },
    { ic: [['jagged', 0, 0, 1]], title: '고르지 않은 특성', desc: '혼 공진·간섭 때문에 피크·딥(요철)이 생김' },
  ] },
];

const W = 334, CH = 100, GAP = 12, Y0 = 60;
const b = [];
cols.forEach((col) => {
  const x = col.x;
  // 머리 (색 + 기호 + 글자)
  b.push(R(x, 14, W, 34, col.color + ' fill-none', SW(2) + ' rx="8"'));
  b.push(T(x + 18, 37, col.sign, { size: 'l', b: true, cls: col.color }));
  b.push(T(x + 38, 37, col.head, { size: 'l', b: true }));
  col.cards.forEach((c, i) => {
    const y = Y0 + i * (CH + GAP);
    b.push(R(x, y, W, CH, col.color + ' fill-none', SW(1.4) + ' rx="10"'));
    b.push(L(x + 92, y + 14, x + 92, y + CH - 14, 'c-grid fill-none', SW(1)));
    c.ic.forEach(([n, dx, dy, k]) => b.push(useIcon(n, x + 14 + dx, y + 18 + dy, k)));
    b.push(T(x + 106, y + 34, c.title, { size: 'l', b: true }));
    b.push(T(x + 106, y + 58, wrap(c.desc, W - 120, 12), { size: 's', cls: 'c-mute', lh: 17 }));
    b.push(T(x + W - 14, y + 26, col.sign, { size: 'l', b: true, a: 'end', cls: col.color }));
  });
});
b.push(T(360, Y0 + 3 * (CH + GAP) + 14, '단점을 줄이려는 변형: DDBH(13장), 스태거드(14장)', { size: 's', a: 'middle', cls: 'c-mute' }));

K.write('3-2', K.svg('3-2', '그림 3-2. 장단점 카드', Y0 + 3 * (CH + GAP) + 24, b,
  '장점: 빠른 저음, 높은 능률, 간단한 구성. 단점: 크고 무거움, 복잡한 구조, 고르지 않은 주파수 특성.'));
