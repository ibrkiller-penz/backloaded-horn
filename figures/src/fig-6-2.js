// 그림 6-2. 한쪽 막힌 관의 정재파 — 이상 계산(손실 없는 곧은 관, 끝 보정 무시)
'use strict';
const { Fig, pd } = require('./team1-lib');

const fig = new Fig('6-2', '그림 6-2. 한쪽 막힌 관의 정재파', 460);
const tx0 = 176, tx1 = 500, th = 64;   // 관 안쪽 (왼쪽 막힘, 오른쪽 열림)
const modes = [
  { n: 1, y: 92, lab: 'L = λ/4 → f₁', name: '1차' },
  { n: 3, y: 202, lab: 'L = 3λ/4 → 3f₁', name: '3차' },
  { n: 5, y: 312, lab: 'L = 5λ/4 → 5f₁', name: '5차' },
];
fig.text(tx0 - 14, 30, '막힌 끝', { size: 't-m', bold: true, anchor: 'middle' });
fig.text(tx1, 30, '열린 끝', { size: 't-m', bold: true, anchor: 'middle' });

for (const m of modes) {
  const yc = m.y, top = yc - th / 2, bot = yc + th / 2, A = th / 2 - 5;
  // 관 벽
  fig.rect(tx0 - 14, top - 8, 14, th + 16, 'c-board', { stroke: false });
  fig.rect(tx0 - 14, top - 8, tx1 - tx0 + 14, 8, 'c-board', { stroke: false });
  fig.rect(tx0 - 14, bot, tx1 - tx0 + 14, 8, 'c-board', { stroke: false });
  fig.line(tx0, yc, tx1, yc, 'c-grid', 1);
  const k = m.n * Math.PI / 2;   // kL
  const N = 160, pU = [], pL = [], vU = [], vL = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, x = tx0 + s * (tx1 - tx0);
    const p = Math.abs(Math.cos(k * s)), v = Math.abs(Math.sin(k * s));
    pU.push([x, yc - A * p]); pL.push([x, yc + A * p]);
    vU.push([x, yc - A * v]); vL.push([x, yc + A * v]);
  }
  fig.path(pd(vU), 'c-front', 2, '5 4'); fig.path(pd(vL), 'c-front', 2, '5 4');
  fig.path(pd(pU), 'c-rear', 2.8); fig.path(pd(pL), 'c-rear', 2.8);
  fig.text(16, yc - 6, `${m.name} 모드`, { size: 't-m', bold: true });
  fig.text(16, yc + 14, m.lab, { size: 't-m' });
}
// 범례
const ly = 384;
fig.line(16, ly - 5, 50, ly - 5, 'c-rear', 2.8);
fig.text(58, ly, '주황 실선: 압력 진폭 (막힌 끝 최대, 열린 끝 0)', { size: 't-m' });
fig.line(16, ly + 17, 50, ly + 17, 'c-front', 2, '5 4');
fig.text(58, ly + 22, '파랑 점선: 공기 속도 진폭 (막힌 끝 0, 열린 끝 최대)', { size: 't-m' });

// 오른쪽 상자
fig.rect(528, 62, 180, 96, 'c-bad', { fill: false, sw: 1.5, rx: 8 });
fig.text(618, 90, '짝수배(2f₁, 4f₁)는', { size: 't-m', bold: true, anchor: 'middle' });
fig.text(618, 110, '생기지 않음', { size: 't-m', bold: true, anchor: 'middle' });
fig.text(618, 136, '홀수배(1, 3, 5…)만 울림', { size: 't-s', anchor: 'middle', cls: 'c-mute' });

// 작은 삽화: 팬파이프 (아래가 막힌 관 묶음)
const px0 = 560, pTop = 210, w = 18;
const lens = [130, 112, 96, 82, 70, 60];
lens.forEach((L, i) => {
  const x = px0 + i * (w + 2);
  fig.rect(x, pTop, w, L, 'c-rear', { fo: 0.18, sw: 1.4 });
  fig.rect(x - 1, pTop + L - 6, w + 2, 6, 'c-board', { stroke: false });
});
fig.text(618, pTop - 12, '팬파이프', { size: 't-m', bold: true, anchor: 'middle' });
fig.text(618, pTop + 152, '위가 열리고 아래가 막힌 관', { size: 't-s', anchor: 'middle' });
fig.text(618, pTop + 168, '짧을수록 높은 음', { size: 't-s', anchor: 'middle' });
fig.arrow(548, pTop + 6, 548, pTop - 20, 'c-rear', 1.6, { head: 7 });

fig.tag(8, 452, '이상 계산 — 손실 없는 곧은 관, 끝 보정 무시 (관 안 진폭 분포)');
fig.save();
