// 그림 14-1. 스태거드 구조 개념도 — 개념도(실측 아님), 특정 원 도면을 따르지 않은 일반화 배치
'use strict';
const { Fig } = require('./_team2-lib');
const f = new Fig('14-1', '그림 14-1. 스태거드 구조 개념도', 490);
const T = 7, X0 = 206, X1 = 466, Y0 = 37, Y1 = 434, cwX = X0 + 70;
const B = (x, y, w, h) => f.rect(x, y, w, h, 'c-board', { w: 0.5 });
const air = (x0, y0, x1, y1, cls, op) => f.rect(x0, y0, x1 - x0, y1 - y0, cls + ' stroke-none', { op });

// 혼 A (위, 3칸): A3 37..81, PA2 81..88, A2 88..124, PA1 124..131, A1 131..161
// 혼 B (아래, 5칸): B1 168..198, PB1 198..205, B2 205..243, PB2 243..250, B3 250..296, PB3 296..303, B4 303..359, PB4 359..366, B5 366..434
air(X0, 37, X1, 88, 'c-rear-light', 0.55); air(X0, 88, X1, 131, 'c-rear-light', 0.4); air(cwX, 131, X1, 168, 'c-rear-light', 0.3);
air(cwX, 168, X1, 205, 'c-rear', 0.18); air(X0, 205, X1, 250, 'c-rear', 0.24); air(X0, 250, X1, 303, 'c-rear', 0.3);
air(X0, 303, X1, 366, 'c-rear', 0.36); air(X0, 366, X1, 434, 'c-rear', 0.42);
air(X0, 131, cwX, 198, 'c-chamber', 1);
// 판
B(X0 - T, Y0 - T, X1 - X0 + 2 * T, T); B(X0 - T, Y1, X1 - X0 + 2 * T, T);
B(X0 - T, Y0, T, 140 - Y0); B(X0 - T, 190, T, Y1 - 190);               // 배플 (유닛 자리 비움)
B(X1, 81, T, 366 - 81);                                                 // 뒷판 (위·아래 개구)
B(X0 + 32, 81, X1 - X0 - 32, T);  // PA2 (앞 틈)
B(X0, 124, X1 - X0 - 28, T);      // PA1 = 공기실 천장 (뒤 틈)
B(cwX, 161, X1 - cwX, T);         // 가름판 (혼 A | 혼 B)
B(cwX, 141, T, 47);               // 공기실 뒷벽 (위·아래 틈 = 스로트 A, B)
B(X0, 198, X1 - X0 - 28, T);      // PB1 = 공기실 바닥 (뒤 틈)
B(X0 + 32, 243, X1 - X0 - 32, T); // PB2
B(X0, 296, X1 - X0 - 36, T);      // PB3
B(X0 + 40, 359, X1 - X0 - 40, T); // PB4
// 유닛
const uy = 164.5;
f.rect(X0 - T - 4, uy - 30, 4, 60, 'c-ink', { w: 0.4 });
f.poly([[X0 - T, uy - 26], [X0 + 14, uy - 8], [X0 + 14, uy + 8], [X0 - T, uy + 26]], 'c-ink', { op: 0.15, w: 1 });
f.rect(X0 + 14, uy - 10, 14, 20, 'c-ink', { op: 0.8, w: 0.4 });
// 중심선 (무늬 다르게)
f.arrowPath([[cwX - 14, 136], [cwX + 12, 136], [cwX + 12, 146], [X1 - 14, 146], [X1 - 14, 106], [X0 + 16, 106], [X0 + 16, 59], [X1 + 44, 59]], 'c-rear', { w: 2.4, dash: '10 5' });
f.arrowPath([[cwX - 14, 193], [cwX + 12, 193], [cwX + 12, 183], [X1 - 14, 183], [X1 - 14, 224], [X0 + 16, 224], [X0 + 16, 273], [X1 - 18, 273], [X1 - 18, 331], [X0 + 20, 331], [X0 + 20, 400], [X1 + 44, 400]], 'c-rear', { w: 2.6, dash: '2 4', cap: 'round' });
// 이름표
const rx = X1 + 52;
f.text(rx, 100, '혼 A: L_A', { size: 't-m', bold: true });
f.text(rx, 117, '짧은 혼 (3칸)', { cls: 'c-mute' });
f.line(rx, 129, rx + 40, 129, 'c-rear', { w: 2.4, dash: '10 5' });
f.text(rx, 340, '혼 B: L_B', { size: 't-m', bold: true });
f.text(rx, 357, '긴 혼 (5칸)', { cls: 'c-mute' });
f.line(rx, 369, rx + 40, 369, 'c-rear', { w: 2.6, dash: '2 4', cap: 'round' });
f.text(rx, 220, 'L_A : L_B', { size: 't-l', bold: true });
f.text(rx, 242, '= 3 : 5', { size: 't-l', bold: true });
f.text(rx, 262, '(spc 경험칙 예)', { cls: 'c-mute' });
f.text(X0 - 20, uy - 40, '유닛', { size: 't-m', bold: true, anchor: 'end' });
f.text(X0 - 20, uy + 50, '공기실 하나', { size: 't-m', bold: true, anchor: 'end' });
f.text(X0 - 20, uy + 66, '스로트 둘로 갈라짐', { anchor: 'end' });
f.line(X0 - 18, uy + 46, X0 + 30, uy + 20, 'c-ink', { w: 0.6 });
f.text(X0 - 20, 140, '스로트 A ↗', { anchor: 'end', cls: 'c-mute' });
f.line(X0 - 18, 136, cwX + 2, 136, 'c-ink', { w: 0.5, dash: '2 2' });
f.text(X0 - 20, 290, '스로트 B: 공기실 뒷벽', { anchor: 'end', cls: 'c-mute' });
f.text(X0 - 20, 306, '아래 틈 → 혼 B', { anchor: 'end', cls: 'c-mute' });
f.text(X0 - 20, 30, '← 앞 (배플)', { cls: 'c-mute', anchor: 'end' });
f.text(10, 472, '혼 A는 위 개구, 혼 B는 아래 개구로 각자 나감 · 옅은 주황 = 혼 A, 진한 주황 = 혼 B', { cls: 'c-ink' });
f.tag('개념도(실측 아님) · 일반화 배치', 710, 20, 'end');
f.save();
