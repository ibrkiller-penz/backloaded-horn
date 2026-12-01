// 그림 A-3. 판재 배치도 (참고용) — 설계 프로그램 판재 배치(선반식, 톱날 3mm) 출력 그대로, 1조 분량
'use strict';
const { Fig, loadEngine } = require('./_team2-lib');
const E = loadEngine();
const r = E.computeDesign({ unitId: 'alpair5v2', type: 'BH', t: 12 });
const L = r.sheetLayout, cut = r.cutListPair;
const s = 680 / L.sheetW, ox = 20, oy = 70;
const sheetH = L.sheetH * s;
const rows = Math.ceil(cut.length / 2);
const f = new Fig('A-3', '그림 A-3. 판재 배치도 (참고용)', Math.round(oy + sheetH * L.count + 30 * (L.count - 1) + 60 + rows * 22 + 40));

f.text(ox, 26, `판재 ${L.sheetH} × ${L.sheetW}mm, 판 ${r.input.t}mm — 1조(2개) 분량, ${L.count}장`, { size: 't-m', bold: true });
f.text(ox, 46, `톱날 두께 ${L.kerf}mm 간격 · 사용률 약 ${Math.round(L.sheets[0].usage * 100)}% · 칸 안 숫자 = 재단표 부품 번호`, { cls: 'c-mute' });

L.sheets.forEach((sh, k) => {
  const y0 = oy + k * (sheetH + 30);
  f.rect(ox, y0, L.sheetW * s, sheetH, 'c-paper stroke-none');
  f.rect(ox, y0, L.sheetW * s, sheetH, 'c-ink fill-none', { w: 1.4 });
  sh.placements.forEach(p => {
    f.rect(ox + p.x * s, y0 + p.y * s, p.w * s, p.h * s, 'c-board', { op: 0.28, w: 0.8 });
    f.text(ox + (p.x + p.w / 2) * s, y0 + (p.y + p.h / 2) * s + 5, p.label, { size: 't-m', bold: true, anchor: 'middle' });
  });
  // 판재 치수
  f.text(ox + L.sheetW * s, y0 + sheetH + 16, `${L.sheetW}`, { cls: 'c-dim', anchor: 'end' });
});
const ly0 = oy + sheetH * L.count + 30 * (L.count - 1) + 44;
f.text(ox, ly0 - 6, '부품 (가로 × 세로 mm, 1조 수량)', { size: 't-m', bold: true });
cut.forEach((c, i) => {
  const col = i < rows ? 0 : 1, row = i % rows;
  const x = ox + col * 350, y = ly0 + 18 + row * 22;
  f.text(x, y, `${i + 1}`, { bold: true });
  f.text(x + 24, y, `${c.name}  ${c.w} × ${c.h}  × ${c.qty}`);
});
f.tag('참고용 — 실제 배치는 목재상과 협의 (설계 프로그램 배치 출력)', ox, f.h - 10);
f.save();
