// 그림 15-3. 재단 의뢰서 예시 레이아웃 (부록 A.3 재단표 = 설계 프로그램 v2 기본값 출력)
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, SW, DASH, wrap } = K;
const E = K.engine();
const r = E.computeDesign({});
const t = r.input.t;

// 부록 A.3 순서 (공기실 뒷벽이 6번). 치수는 엔진 재단표에서 가져와 원고와 같은지 확인.
const byName = (n) => r.cutList.find((c) => c.name.startsWith(n));
const hc = r.holeCenter;
const rows = [
  ['측판', '측판', '안쪽 면에 금긋기 (A.4 좌표)'],
  ['천판', '천판', ''],
  ['지판', '지판', ''],
  ['배플', '배플', `구멍 φ${r.input.holeD}(추정, 실물 확인), 중심: 배플 윗변에서 ${hc.fromBaffleTop} · 가로 ${hc.fromBaffleSide}. 나사는 PCD φ${r.input.pcd} 원 위, 45° 돌려 배치`],
  ['뒷판', '뒷판', '터미널 구멍: 뒷판 윗변에서 40 · 가로 68'],
  ['공기실 뒷벽', '공기실 뒷벽', `위쪽 ${r.channels[0].h}mm 틈 = 스로트. 구멍 없음`],
  ['칸막이 P1', '칸막이 P1', ''],
  ['칸막이 P2', '칸막이 P2', ''],
  ['칸막이 P3 (공기실 바닥 겸용)', '칸막이 P3', ''],
  ['칸막이 P4', '칸막이 P4', ''],
  ['칸막이 P5', '칸막이 P5', ''],
].map(([label, key, note], i) => { const c = byName(key); return { no: i + 1, label, w: c.w, h: c.h, q1: c.qty, q2: c.qty * 2, note }; });

// 원고 A.3 값과 대조 (어긋나면 멈춤)
const A3 = [[310, 356, 2], [136, 310, 1], [136, 310, 1], [136, 243, 1], [136, 332, 1], [136, 80, 1], [136, 168, 1], [136, 160, 1], [136, 246, 1], [136, 231, 1], [136, 209, 1]];
rows.forEach((rw, i) => { const a = A3[i]; if (rw.w !== a[0] || rw.h !== a[1] || rw.q1 !== a[2]) throw new Error('A.3 와 다름: ' + rw.label); });

const b = [];
// 머리: 양식 칸
b.push(R(16, 10, 688, 92, 'c-ink fill-none', SW(1.6) + ' rx="6"'));
b.push(T(30, 36, '재단 의뢰서 (예시)', { size: 'l', b: true }));
b.push(T(690, 36, '부록 A 예제 · 1조(2개)', { size: 'm', a: 'end', cls: 'c-mute' }));
const fields = [
  [30, 64, '판재: 자작합판 12mm (실측 ______ mm)'], [380, 64, '재단 공차: ± ______ mm'],
  [30, 88, '결 방향: 지정 □  상관없음 □'], [380, 88, '수량: 1조 = 2개 분량'],
];
fields.forEach(([x, y, s]) => b.push(T(x, y, s, { size: 'm' })));

// 표
const cols = [
  { k: 'no', x: 16, w: 38, h: '번호', a: 'middle' }, { k: 'label', x: 54, w: 140, h: '부품' },
  { k: 'w', x: 194, w: 66, h: '가로(mm)', a: 'end' }, { k: 'h', x: 260, w: 66, h: '세로(mm)', a: 'end' },
  { k: 'q1', x: 326, w: 48, h: '수량 1개', a: 'middle' }, { k: 'q2', x: 374, w: 48, h: '수량 1조', a: 'middle' },
  { k: 'note', x: 422, w: 282, h: '비고' },
];
let y = 116;
const HH = 30;
b.push(R(16, y, 688, HH, 'c-grid stroke-none'));
cols.forEach((c) => b.push(T(c.a === 'middle' ? c.x + c.w / 2 : c.a === 'end' ? c.x + c.w - 8 : c.x + 8, y + 20, c.h, { size: 's', b: true, a: c.a })));
y += HH;
const yTop = y;
rows.forEach((rw, i) => {
  const lab = wrap(rw.label, 126, 14);
  const note = rw.note ? wrap(rw.note, 268, 12) : [];
  const h = Math.max(28, lab.length * 18 + 10, note.length * 16 + 12);
  if (i % 2 === 1) b.push(R(16, y, 688, h, 'c-grid stroke-none', 'fill-opacity="0.45"'));
  cols.forEach((c) => {
    if (c.k === 'note') { if (note.length) b.push(T(c.x + 8, y + 18, note, { size: 's', lh: 16, cls: rw.no === 6 ? 'c-rear' : 'c-ink' })); return; }
    if (c.k === 'label') { b.push(T(c.x + 8, y + 19, lab, { size: 'm', lh: 18, b: true })); return; }
    const v = String(rw[c.k]);
    b.push(T(c.a === 'middle' ? c.x + c.w / 2 : c.x + c.w - 8, y + 19, v, { size: 'm', a: c.a, b: c.k === 'q2' }));
  });
  y += h;
  b.push(L(16, y, 704, y, 'c-grid fill-none', SW(1)));
});
// 표 테두리와 세로줄
b.push(R(16, yTop - HH, 688, y - yTop + HH, 'c-ink fill-none', SW(1.4)));
cols.slice(1).forEach((c) => b.push(L(c.x, yTop - HH, c.x, y, 'c-grid fill-none', SW(1))));

// 아래 줄
y += 26;
const w1 = r.weight.one, w2 = r.weight.pair;
b.push(T(16, y, `무게 추정: 1개 약 ${w1.toFixed(1)}kg, 1조 약 ${w2.toFixed(1)}kg (유닛 제외, 근사)`, { size: 'm', b: true }));
y += 22;
b.push(T(16, y, '좌표·치수는 모두 mm. 판 두께를 실측값으로 바꾸면 숫자가 달라지므로 실제 의뢰는 프로그램 재단표를 그대로 보냅니다.', { size: 's', cls: 'c-mute' }));
y += 18;
b.push(T(16, y, '받으면 바로 모든 부품 치수를 재서 이 표와 맞춰 봅니다 — 칸막이 1~2mm 차이도 꺾임 간격을 바꿉니다.', { size: 's', cls: 'c-mute' }));

K.write('15-3', K.svg('15-3', '그림 15-3. 재단 의뢰서 예시 레이아웃', y + 14, b,
  '부록 A 예제(Alpair5v2, 12mm 판) 재단 부품 11가지의 가로·세로·수량과 비고, 무게 추정 1개 약 4.3kg·1조 약 8.6kg.'));
