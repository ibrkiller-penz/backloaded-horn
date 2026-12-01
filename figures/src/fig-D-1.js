// 그림 D-1. 연표 (부록 D 의 연도·항목만 사용)
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, C, P, SW, DASH, arrow } = K;
const b = [];
const X = (yr) => 60 + (yr - 1920) * 6.3;

// 시간축
const ya = 44;
b.push(L(X(1920), ya, X(2020) + 8, ya, 'c-ink fill-none', SW(1.6)));
for (let yr = 1920; yr <= 2020; yr += 10) {
  b.push(L(X(yr), ya - 5, X(yr), ya + 5, 'c-ink fill-none', SW(1.4)));
  b.push(T(X(yr), ya - 10, String(yr), { size: 's', a: 'middle', cls: 'c-mute' }));
  b.push(L(X(yr), ya + 6, X(yr), 430, 'c-grid fill-none', SW(1)));
}

// 위쪽 띠: 혼 이론
b.push(T(16, 74, '혼 이론', { size: 'm', b: true }));
function node(x, y, guess, cls = 'c-rear') {
  if (guess) return C(x, y, 8, 'c-paper stroke-none') + C(x, y, 8, cls + ' fill-none', SW(2) + ' ' + DASH('3 2'));
  return C(x, y, 7, cls + ' stroke-none');
}
b.push(node(X(1924), 92, false, 'c-ink'), T(X(1924) + 14, 97, '1924 지수 혼의 장점 발표 (Hanna & Slepian) [19]', { size: 'm' }));
b.push(node(X(1934), 120, false, 'c-ink'), T(X(1934) + 14, 125, '1934 Voigt 파이프 (테이퍼드 1/4파장 파이프) [20]', { size: 'm' }));

// BH 계보 나무
b.push(T(16, 160, 'BH 형식 계보 (spc 정리 [5])', { size: 'm', b: true }));
const yM = 196, y1 = 256, y2 = 316, y3 = 372;
const n = {
  std: [X(1950), yM, true], dumped: [X(1970), yM, false], ddbh: [X(1980), yM, false],
  blbr: [X(2000), y1, true], twin: [X(1990), y2, false], stag3: [X(2000), y2, false], sddbh: [X(2010), y3, false],
};
const link = (a, c) => { const [x1, yy1] = n[a], [x2, yy2] = n[c]; const d = yy1 === yy2 ? `M${x1} ${yy1} H${x2}` : `M${x1} ${yy1} C${x1 + 30} ${yy1}, ${x1 + 20} ${yy2}, ${x1 + 50} ${yy2} H${x2}`; return P(d, 'c-rear fill-none', SW(2.2)); };
b.push(link('std', 'dumped'), link('dumped', 'ddbh'), link('std', 'blbr'), link('std', 'twin'), link('twin', 'stag3'), link('twin', 'sddbh'));
Object.values(n).forEach(([x, y, g]) => b.push(node(x, y, g)));
// 이름표
const lab = (key, lines, dx, dy, a = 'middle', o = {}) => { const [x, y] = n[key]; b.push(T(x + dx, y + dy, lines, Object.assign({ size: 'm', a, lh: 17 }, o))); };
lab('std', ['표준형 BH', '1950년대?'], 0, -30);
lab('dumped', ['덤프드 BH', '1970년대'], 0, 26);
lab('ddbh', ['댐프 덕트 BH', '1980년대'], 6, -30, 'start');
b.push(T(X(1960), yM + 20, '정상 진화', { size: 's', a: 'middle', cls: 'c-mute' }));
lab('blbr', ['① 백로드 바스레프', '2000년대?'], 14, 5, 'start');
b.push(R(X(2000) + 14, y1 + 26, 84, 20, 'c-mute fill-none', SW(1) + ' rx="10"'), T(X(2000) + 56, y1 + 40, '더블 BR 요소', { size: 's', a: 'middle', cls: 'c-mute' }));
lab('twin', '② 트윈로드 혼 (1990년대)', -14, -8, 'end');
b.push(T(n.twin[0] - 14, y2 + 20, 'Technics SST-1', { size: 's', a: 'end', cls: 'c-mute' }));
lab('stag3', ['스태거드 트리플 BH', '2000년대'], 14, 5, 'start');
lab('sddbh', ['③ 스태거 댐프 덕트 BH', '2010년대'], -10, 26);

// 아래 띠: 사람·사이트
const yb = 446;
b.push(R(X(1980), yb, X(1990) - X(1980), 16, 'c-accent stroke-none', 'fill-opacity="0.35" rx="3"'));
b.push(T(X(1980) - 6, yb + 13, '1980~90년대 나가오카 테츠오의 BH 작품이 자작계에 퍼짐 [13]', { size: 'm', a: 'end' }));
b.push(R(X(2001), yb + 28, X(2020) - X(2001), 16, 'c-accent stroke-none', 'fill-opacity="0.35" rx="3"'), arrow(X(2019), yb + 36, X(2020) + 12, yb + 36, 'c-accent', 2, 8));
b.push(T(X(2001) - 6, yb + 41, '2001~ spc.jpn.org: 계보를 정리하고 DDBH·스태거드를 자작 설계로 응용', { size: 'm', a: 'end' }));

// 범례
const yl = yb + 76;
b.push(C(24, yl - 4, 7, 'c-rear stroke-none'), T(38, yl, '연대', { size: 's' }));
b.push(C(90, yl - 4, 8, 'c-rear fill-none', SW(2) + ' ' + DASH('3 2')), T(104, yl, '"?" = 원문 표기(연대 불확실)', { size: 's' }));
b.push(T(704, yl, 'spc는 정리·응용한 쪽이며 덤프드·DDBH의 시작점이 아님', { size: 's', a: 'end', cls: 'c-mute' }));

K.write('D-1', K.svg('D-1', '그림 D-1. 연표', yl + 14, b,
  '1924 지수 혼, 1934 Voigt 파이프. BH 계보: 표준형(1950년대?) → 덤프드(1970년대) → 댐프 덕트(1980년대), 갈래 ① 백로드 바스레프(2000년대?), ② 트윈로드 혼(1990년대, Technics SST-1) → 스태거드 트리플(2000년대), ③ 트윈로드 → 스태거 댐프 덕트(2010년대). 1980~90년대 나가오카 작품, 2001년부터 spc가 계보 정리·자작 응용.'));
