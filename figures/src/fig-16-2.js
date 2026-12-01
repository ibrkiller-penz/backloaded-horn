// 그림 16-2. 접착 순서도 (16장 접착 순서, 부록 A.6). 부록 A 예제(엔진 기본값)의 판 좌표를 등각으로 투영.
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, P, C, PG, PLN, SW, DASH, LN, useIcon, badge, arrow } = K;
const E = K.engine();
const r = E.computeDesign({});
const t = r.input.t, Wi = r.Wi;
const ol = r.outline;

// 판 상자: x(앞→뒤), y(위→아래, 상자 기준), z(측판 A 안쪽 면에서 위로)
const pan = (id) => r.panels.find((p) => p.id === id);
const box = (id, z0 = 0, z1 = Wi) => { const p = pan(id); return { id, x0: p.x0, x1: p.x1, y0: p.y0, y1: p.y1, z0, z1 }; };
const sideA = { id: 'sideA', x0: ol.x0, x1: ol.x1, y0: ol.y0, y1: ol.y1, z0: -t, z1: 0 };
const parts = {
  sideA, top: box('top'), bottom: box('bottom'), back: box('back'), baffle: box('baffle'),
  cwall: box('cwall'), P1: box('P1'), P2: box('P2'), P3: box('P3'), P4: box('P4'), P5: box('P5'),
};

const steps = [
  { add: ['sideA'], head: '측판 A를 바닥에 눕힘', sub: '안쪽 면이 위로, 금긋기 끝난 상태' },
  { add: ['top', 'bottom', 'back'], head: '+ 천판·지판·뒷판', sub: '세워 붙이고 직각자로 직각 확인' },
  { add: ['P2', 'P4'], head: '+ P2·P4 (뒷판 쪽 칸막이)', sub: '뒷판에 붙는 칸막이부터' },
  { add: ['P3', 'cwall', 'P1', 'P5'], head: '+ P3 → 뒷벽 → P1 → P5', sub: '뒷벽은 P3 위에, 천판과 17mm 띄움', order: true },
  { add: [], head: '배선 통과·구멍 메움 + 필렛', sub: '측판 A 쪽 안쪽 모서리에 본드 필렛', wire: true },
  { add: ['baffle'], head: '+ 배플 → 측판 B 덮고 클램프', sub: '모든 이음 본드 확인 후 덮기', lid: true },
];

// 투영 (보는 쪽: 앞(-x)·아래(+y)·위(+z) 쪽에서)
function proj(ox, oy, s) {
  return (x, y, z) => [ox + s * (0.92 * x + 0.55 * y), oy + s * (-0.18 * x + 0.42 * y - 0.9 * z)];
}
function faces(bx, pr) {
  const { x0, x1, y0, y1, z0, z1 } = bx;
  return {
    mx: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]].map((p) => pr(...p)),
    py: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]].map((p) => pr(...p)),
    pz: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]].map((p) => pr(...p)),
  };
}
// 그리는 순서: 먼 것부터 (분리 축 기준 위상 정렬)
function order(list) {
  const eps = 0.01;
  const before = (a, b) => { // a 를 먼저 그려야 하면 true
    if (a.y1 <= b.y0 + eps) return true; if (b.y1 <= a.y0 + eps) return false;
    if (a.z1 <= b.z0 + eps) return true; if (b.z1 <= a.z0 + eps) return false;
    if (b.x1 <= a.x0 + eps) return true; if (a.x1 <= b.x0 + eps) return false;
    return false;
  };
  const n = list.length, indeg = new Array(n).fill(0), adj = list.map(() => []);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && before(list[i], list[j])) { adj[i].push(j); indeg[j]++; }
  const out = [], q = []; indeg.forEach((d, i) => { if (!d) q.push(i); });
  while (q.length) { const i = q.shift(); out.push(list[i]); adj[i].forEach((j) => { if (!--indeg[j]) q.push(j); }); }
  if (out.length !== n) throw new Error('순서 정렬 실패');
  return out;
}

const b = [];
const CW = 232, CHh = 262, X0 = 12, Y0 = 8;
const placed = [];
steps.forEach((st, si) => {
  const col = si % 3, row = si / 3 | 0;
  const cx = X0 + col * (CW + 6), cy = Y0 + row * CHh;
  const s = 0.44;
  const pr = proj(cx + 22, cy + 132, s);
  st.add.forEach((id) => placed.push(id));
  const list = order(placed.map((id) => Object.assign({ isNew: st.add.includes(id) }, parts[id])));
  const g = [];
  list.forEach((bx) => {
    const f = faces(bx, pr);
    const side = bx.isNew ? 'c-rear stroke-none' : 'c-grid stroke-none';
    const topc = bx.isNew ? 'c-rear-light stroke-none' : 'c-paper stroke-none';
    const big = bx.id === 'sideA';
    g.push(PG(f.mx, side), PG(f.py, side), PG(f.pz, big && !bx.isNew ? 'c-paper stroke-none' : topc));
    [f.mx, f.py, f.pz].forEach((fc) => g.push(PG(fc, 'c-ink fill-none', SW(0.7) + ' stroke-linejoin="round"')));
  });
  b.push(...g);
  // ④ 붙이는 차례 (작은 숫자)
  if (st.order) {
    ['P3', 'cwall', 'P1', 'P5'].forEach((id, k) => {
      const p = parts[id]; const [x, y] = pr((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, p.z1);
      b.push(C(x, y, 8, 'c-paper stroke-none'), C(x, y, 8, 'c-ink fill-none', SW(1.2)), T(x, y + 4, String(k + 1), { size: 's', b: true, a: 'middle' }));
    });
  }
  // ⑤ 배선과 필렛
  if (st.wire) {
    const zc = Wi / 2;
    const wpts = [[284, 40], [282, 4], [92, 4], [92, 30], [40, 60]].map(([x, y]) => pr(x, y, zc));
    b.push(PLN(wpts, 'c-ink fill-none', SW(1.6) + ' ' + DASH('4 3') + ' ' + LN));
    const [tx, ty] = pr(298, 40, zc);
    b.push(C(tx, ty, 4, 'c-ink stroke-none'));
    ['top', 'bottom', 'back', 'cwall', 'P1', 'P2', 'P3', 'P4', 'P5'].forEach((id) => {
      const p = parts[id];
      b.push(PLN([pr(p.x0, p.y0, 0), pr(p.x0, p.y1, 0), pr(p.x1, p.y1, 0)], 'c-rear fill-none', SW(3) + ' ' + LN));
    });
    const [lx, ly] = pr(140, 4, zc);
    b.push(T(lx + 4, ly - 6, '배선', { size: 's', b: true }));
  }
  // ⑥ 측판 B (떼어 그림) + 클램프
  if (st.lid) {
    const lift = 40;
    const lid = { x0: ol.x0, x1: ol.x1, y0: ol.y0, y1: ol.y1, z0: Wi + lift, z1: Wi + lift + t };
    const f = faces(lid, pr);
    [f.mx, f.py, f.pz].forEach((fc) => b.push(PG(fc, 'c-rear fill-none', SW(1.6) + ' ' + DASH('5 3') + ' stroke-linejoin="round"')));
    const [ax, ay] = pr(150, 170, Wi + lift - 4), [bx2, by2] = pr(150, 170, Wi + 12);
    b.push(arrow(ax, ay, bx2, by2, 'c-ink', 1.8, 8));
    const [lx, ly] = pr(ol.x1, ol.y0, Wi + lift + t);
    b.push(T(lx - 4, ly + 16, '측판 B', { size: 's', b: true, a: 'end', cls: 'c-rear' }));
    b.push(useIcon('clamp', cx + 2, cy + 150, 0.55));
  }
  // 글자
  b.push(badge(cx + 14, cy + 218, si + 1));
  b.push(T(cx + 30, cy + 223, st.head, { size: 'm', b: true }));
  b.push(T(cx + 4, cy + 243, st.sub, { size: 's', cls: 'c-mute' }));
  if (si > 0) {
    b.push(useIcon('clock', cx, cy + 2, 0.36));
    b.push(T(cx + 26, cy + 18, '30분~1시간', { size: 's', cls: 'c-mute' }));
  }
});

// 아래: 범례와 경화
const yb = Y0 + 2 * CHh + 6;
b.push(R(12, yb, 22, 14, 'c-rear stroke-none'), T(40, yb + 12, '이번 단계에 새로 붙는 판', { size: 's' }));
b.push(R(200, yb, 22, 14, 'c-grid stroke-none'), R(200, yb, 22, 14, 'c-ink fill-none', SW(0.7)), T(228, yb + 12, '이미 붙은 판', { size: 's' }));
b.push(L(330, yb + 7, 356, yb + 7, 'c-ink fill-none', SW(1.6) + ' ' + DASH('4 3')), T(362, yb + 12, '배선', { size: 's' }));
b.push(L(410, yb + 7, 436, yb + 7, 'c-rear fill-none', SW(3)), T(442, yb + 12, '필렛', { size: 's' }));
b.push(useIcon('clock', 12, yb + 26, 0.5));
b.push(T(52, yb + 46, '각 단계: 클램프 30분~1시간 유지', { size: 'm' }));
b.push(T(330, yb + 46, '⑥ 뒤: 완전 경화 하루 → 유닛 장착은 그다음', { size: 'm', b: true }));
b.push(K.TAG(708, yb + 12, '부록 A 예제 비율 · 측판 B 는 떼어 그림', 'end'));

K.write('16-2', K.svg('16-2', '그림 16-2. 접착 순서도', yb + 62, b,
  '측판 A를 눕히고 천판·지판·뒷판, P2·P4, P3→공기실 뒷벽→P1→P5 순서로 세워 붙인 뒤 배선과 필렛, 배플과 측판 B를 덮는 6단계. 각 단계 클램프 30분~1시간, 마지막에 완전 경화 하루.'));
