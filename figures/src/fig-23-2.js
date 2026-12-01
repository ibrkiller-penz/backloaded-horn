// 그림 23-2. 꼬리관 혼 단면과 소리 길 (확정 치수 축척)
'use strict';
var K = require('./_tail-lib.js'), L = K.L, G = K.G;
var sc = 1.2, A = K.section({ s: sc, ox: 60, oy: 40, id: '23-2', absorb: true }), X = A.X, Y = A.Y, F = K.flows();
var s = A.svg;
s += K.pathOf(F.main, X, Y, 'c-rear', ' stroke-width="2.4"') + K.arrowEnd(F.main, X, Y, 'c-rear', 2.4);
s += K.pathOf(F.tail, X, Y, 'c-accent', ' stroke-width="2" stroke-dasharray="5 3"') + K.arrowEnd(F.tail, X, Y, 'c-accent', 2);
s += K.pathOf(F.throat, X, Y, 'c-ink', ' stroke-width="2"') + K.arrowEnd(F.throat, X, Y, 'c-ink', 2);
s += L.circle(X(F.J[0]), Y(F.J[1]), 4, 'c-ink stroke-none');
s += L.arrow(X(-12) - 8, Y(54), X(-12) - 40, Y(54), 'c-front', 2.4);
s += L.text(X(-12) - 26, Y(54) - 10, '앞소리', 't-s t-b c-front', 'middle');
s += L.text(X(-12) - 26, Y(323) + 20, '개구', 't-s t-b c-rear', 'middle');
s += L.text(X(52), Y(100), '공기실', 't-s t-b c-ink', 'middle');
var lx = 430; // 오른쪽 설명
function lab(n, y, title, lines, cls) {
  s += L.circle(lx + 10, y - 4, 10, cls + ' stroke-none') + L.text(lx + 10, y, String(n), 't-s t-b c-paper', 'middle');
  s += L.text(lx + 28, y, title, 't-m t-b c-ink') + L.texts(lx + 28, y + 18, lines, 't-s c-mute', 'start', 16);
}
function num(n, x, y, cls) { s += L.circle(X(x), Y(y), 9, cls + ' stroke-none') + L.text(X(x), Y(y) + 4, String(n), 't-s t-b c-paper', 'middle'); }
num(1, 86, 66.5, 'c-ink'); num(2, 180, 23.5, 'c-accent'); num(3, 170, 97.5, 'c-rear'); num(4, 130, 153.5, 'c-rear'); num(5, 120, 323, 'c-rear');
lab(1, 62, '스로트 틈 (높이 ' + G.p.th + 'mm)', ['공기실 뒷벽의 위·아래 판 사이 틈.', '스로트 ' + G.throatArea.toFixed(1) + 'cm² = Sd × ' + (G.throatArea / K.TF.TS.sd).toFixed(2)], 'c-ink');
lab(2, 132, '꼬리관 (막힌 곁가지)', ['좁은 목 T2(' + G.p.hT2 + 'mm) → 넓은 끝 T1(' + G.p.hT1 + 'mm).', '끝은 막혀 있고 솜을 가볍게 채움.', '약 ' + Math.round(K.TF.tailResonance()) + 'Hz 에서 합류부 압력을 끌어내려', '혼으로 가는 소리를 줄인다 (계산).'], 'c-accent');
lab(3, 236, '혼 첫 칸 M1 (' + G.p.h[0] + 'mm)', ['합류부에서 틈(' + G.gJ + 'mm)으로 내려와 뒤로.'], 'c-rear');
lab(4, 290, '혼 M2·M3 (' + G.p.h[1] + ' · ' + G.p.h[2] + 'mm)', ['앞으로, 다시 뒤로.', '혼 길이 ' + (G.Lmain / 1000).toFixed(2) + 'm (합류부~개구).'], 'c-rear');
lab(5, 360, '개구 M4 (' + G.p.h[3] + 'mm)', ['개구 ' + G.mouthArea.toFixed(1) + 'cm² = 스로트 × ' + (G.mouthArea / G.throatArea).toFixed(1) + '.'], 'c-rear');
s += L.texts(lx, 430, ['외형 ' + G.W + ' × ' + G.H + ' × ' + G.D + 'mm (' + G.volume.toFixed(1) + 'L)', '12mm 자작합판, 공기실 ' + G.Va.toFixed(2) + 'L', '꼬리관 길이 ' + (G.Ltail / 1000).toFixed(2) + 'm', '유닛 MarkAudio Alpair5 v2'], 't-s c-ink', 'start', 17);
var by = Y(G.Hi + 12) + 28;
s += L.line(60, by, 96, by, 'c-rear', ' stroke-width="2.4"') + L.text(102, by + 4, '혼(뒷소리 길)', 't-s c-ink');
s += L.line(220, by, 256, by, 'c-accent', ' stroke-width="2" stroke-dasharray="5 3"') + L.text(262, by + 4, '꼬리관(막힌 길)', 't-s c-ink');
s += L.tag(60, by + 24, '확정 치수 축척 단면(왼쪽이 배플). 점무늬 = 흡음재');
L.write('23-2', L.svg('23-2', '꼬리관 혼 단면과 소리 길', by + 36, s,
  '측면 단면도. 왼쪽 위 공기실에서 뒷벽의 틈(스로트)으로 나간 소리가 합류부에서 둘로 갈린다. 하나는 위쪽 두 층으로 된 막힌 꼬리관으로, 하나는 아래로 내려가 네 칸의 혼을 지나 앞면 아래 개구로 나간다.'));
