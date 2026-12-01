// 그림 9-2. 바닥과 벽이 개구를 넓힌다 (거울상) — 개념도
'use strict';
const { Fig, engine } = require('./team1-lib');

const d = engine().computeDesign({});
const fm = d.fMouth;   // 기본값 121cm² 자유 공간
const fig = new Fig('9-2', '그림 9-2. 바닥과 벽이 개구를 넓힌다 (거울상)', 560);
const panels = [
  { x: 8, y: 40, t: '① 공중 (자유 공간)', sa: '4π', img: 0, area: '1', fd: '×1', fv: fm },
  { x: 364, y: 40, t: '② 바닥 위', sa: '2π', img: 1, area: '½', fd: '÷√2', fv: fm / Math.SQRT2 },
  { x: 8, y: 280, t: '③ 바닥·벽 모서리', sa: 'π', img: 3, area: '¼', fd: '÷2', fv: fm / 2 },
  { x: 364, y: 280, t: '④ 방 구석 (바닥 + 벽 2면)', sa: 'π/2', img: 7, area: '⅛', fd: '÷2√2', fv: fm / (2 * Math.SQRT2) },
];
fig.text(8, 24, '경계면마다 거울상이 생겨 개구가 넓어진 것처럼 동작한다', { size: 't-m', bold: true });
const real = (x, y, s) => fig.rect(x, y, s, s, 'c-rear', { stroke: false });
const ghost = (x, y, s) => fig.rect(x, y, s, s, 'c-rear', { fo: 0.18, sw: 1.4, dash: '4 3' });

panels.forEach((p, i) => {
  fig.rect(p.x, p.y, 348, 228, 'c-grid', { fill: false, sw: 1, rx: 8 });
  fig.text(p.x + 12, p.y + 24, p.t, { size: 't-m', bold: true });
  const cx = p.x + 92, cy = p.y + 128, s = 34;   // 개구 그림 자리
  if (i === 0) {
    real(cx - s / 2, cy - s / 2, s);
    for (const r of [32, 46, 60]) fig.circle(cx, cy, r, 'c-rear', { fill: false, sw: 1, fo: 0 });
  } else if (i === 1) {
    real(cx - s / 2, cy - s, s);
    ghost(cx - s / 2, cy, s);
    fig.rect(cx - 70, cy - 2, 140, 4, 'c-board', { stroke: false });
    fig.text(cx - 74, cy + 4, '바닥', { size: 't-s', cls: 'c-mute', anchor: 'end' });
  } else if (i === 2) {
    real(cx, cy - s, s);
    ghost(cx - s, cy - s, s); ghost(cx, cy, s); ghost(cx - s, cy, s);
    fig.rect(cx - 70, cy - 2, 140, 4, 'c-board', { stroke: false });
    fig.rect(cx - 2, cy - 78, 4, 156, 'c-board', { stroke: false });
    fig.text(cx - 74, cy + 4, '바닥', { size: 't-s', cls: 'c-mute', anchor: 'end' });
    fig.text(cx + 6, cy - 66, '벽', { size: 't-s', cls: 'c-mute' });
  } else {
    // 등각 투영: 구석을 원점으로 2×2×2 칸
    const ux = [30, 6], uy = [-16, 16], uz = [0, -30];   // x: 오른쪽 앞, y: 왼쪽 앞, z: 위
    const P = (a, b, c) => [cx + a * ux[0] + b * uy[0] + c * uz[0], cy + a * ux[1] + b * uy[1] + c * uz[1]];
    // 경계면(바닥·벽 두 장)을 옅게
    let pk = 0; const plane = pts => fig.poly(pts, 'c-board', { stroke: false, fo: [0.26, 0.1, 0.16][pk++] });
    plane([P(0, 0, 0), P(2.4, 0, 0), P(2.4, 2.4, 0), P(0, 2.4, 0)]);
    plane([P(0, 0, 0), P(2.4, 0, 0), P(2.4, 0, 2.2), P(0, 0, 2.2)]);
    plane([P(0, 0, 0), P(0, 2.4, 0), P(0, 2.4, 2.2), P(0, 0, 2.2)]);
    const cube = (a, b, c, isReal) => {
      const q = 0.78, o = (1 - q) / 2;
      const A = [a + o, b + o, c + o];
      const f = (dx, dy, dz) => P(A[0] + dx * q, A[1] + dy * q, A[2] + dz * q);
      const faces = [[f(0, 1, 0), f(1, 1, 0), f(1, 1, 1), f(0, 1, 1)], [f(1, 0, 0), f(1, 1, 0), f(1, 1, 1), f(1, 0, 1)], [f(0, 0, 1), f(1, 0, 1), f(1, 1, 1), f(0, 1, 1)]];
      faces.forEach(fc => isReal ? fig.poly(fc, 'c-rear', { sw: 1, fo: 1 }) : fig.poly(fc, 'c-rear', { fo: 0.12, sw: 1, dash: '3 3' }));
    };
    // 뒤에서 앞 순서 (거울상 7개, 실제 1개 = 방 안쪽 칸)
    const cells = [];
    for (const a of [-1, 0]) for (const b of [-1, 0]) for (const c of [-1, 0]) cells.push([a, b, c]);
    cells.sort((u, v) => (u[0] + u[1] - u[2]) - (v[0] + v[1] - v[2]));
    cells.forEach(([a, b, c]) => cube(a, b, c, a === 0 && b === 0 && c === 0));
    const lp = (a, b, c, t) => { const [x, y] = P(a, b, c); fig.text(x, y, t, { size: 't-s', cls: 'c-mute', anchor: 'middle' }); };
    lp(1.9, 2.2, 0, '바닥'); lp(2.1, 0, 2.3, '벽'); lp(0, 2.3, 2.3, '벽');
  }
  const tx = p.x + 186;
  fig.text(tx, p.y + 66, `입체각 ${p.sa}`, { size: 't-m', bold: true });
  fig.text(tx, p.y + 88, `거울상 ${p.img}개`, { size: 't-m' });
  fig.text(tx, p.y + 110, `넓어진 효과 ×${[1, 2, 4, 8][i]}`, { size: 't-m' });
  fig.text(tx, p.y + 140, `필요 면적 ${p.area}`, { size: 't-m', bold: true, cls: 'c-rear' });
  fig.text(tx, p.y + 162, `f_mouth ${p.fd}`, { size: 't-m', bold: true, cls: 'c-rear' });
  fig.text(tx, p.y + 192, `(기본값 121cm²: ${Math.round(p.fv)}Hz)`, { size: 't-s', cls: 'c-mute' });
});
fig.text(8, 534, '주의: 바닥·벽 모서리는 π (π/2 아님). π/2는 바닥과 벽 2면이 만나는 방 구석', { size: 't-s', bold: true });
fig.tag(8, 552, '개념도(실측 아님) — 진한 주황 = 실제 개구, 점선 = 거울상');
fig.save();
