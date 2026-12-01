// 그림 21-1. 슈퍼트위터 연결도 (21장). 1차(콘덴서 하나) 하이패스 + 풀레인지 직결.
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, P, C, PG, PLN, SW, DASH, LN } = K;
const W = 'c-ink fill-none', w2 = SW(2) + ' ' + LN;
const b = [];
const yP = 96, yM = 226; // + 선, − 선

// 스피커 기호: 자석 사각 + 콘 사다리꼴, 단자는 왼쪽 위·아래
function spk(x, yc, lab) {
  b.push(R(x, yc - 16, 12, 32, W, SW(1.8)));
  b.push(PG([[x + 12, yc - 10], [x + 32, yc - 26], [x + 32, yc + 26], [x + 12, yc + 10]], W, SW(1.8) + ' stroke-linejoin="round"'));
  b.push(L(x - 22, yc - 10, x, yc - 10, W, w2), L(x - 22, yc + 10, x, yc + 10, W, w2));
  b.push(T(x - 6, yc - 16, '+', { size: 'm', b: true, a: 'end' }), T(x - 6, yc + 26, '−', { size: 'm', b: true, a: 'end' }));
  if (lab) b.push(T(x + 16, yc + 46, lab, { size: 'm', b: true, a: 'middle' }));
}
const dot = (x, y) => C(x, y, 3.6, 'c-ink stroke-none');

// 앰프
b.push(R(18, 70, 96, 182, W, SW(1.8) + ' rx="6"'));
b.push(T(66, 156, '앰프', { size: 'l', b: true, a: 'middle' }), T(66, 176, '(한 채널)', { size: 's', a: 'middle', cls: 'c-mute' }));
b.push(C(114, yP, 6, 'c-paper stroke-none'), C(114, yP, 6, W, SW(1.8)), C(114, yM, 6, 'c-paper stroke-none'), C(114, yM, 6, W, SW(1.8)));
b.push(T(100, yP + 5, '+', { size: 'l', b: true, a: 'end' }), T(100, yM + 5, '−', { size: 'l', b: true, a: 'end' }));

// 선
b.push(L(120, yP, 330, yP, W, w2), L(120, yM, 452, yM, W, w2));
// 풀레인지 (직결)
const fx = 236, fy = 161;
b.push(PLN([[200, yP], [200, fy - 10], [fx - 22, fy - 10]], W, w2), PLN([[200, yM], [200, fy + 10], [fx - 22, fy + 10]], W, w2));
b.push(dot(200, yP), dot(200, yM));
spk(fx, fy, '풀레인지 (직결)');
// 콘덴서
const cx = 350;
b.push(L(cx - 20, yP, cx - 6, yP, W, w2), L(cx - 6, yP - 16, cx - 6, yP + 16, W, SW(3)), L(cx + 6, yP - 16, cx + 6, yP + 16, W, SW(3)), L(cx + 6, yP, 430, yP, W, w2));
b.push(T(cx, yP - 24, 'C', { size: 'l', b: true, a: 'middle' }), T(cx, yP + 36, '콘덴서', { size: 's', a: 'middle', cls: 'c-mute' }));
// 슈퍼트위터
const tx = 474, ty = 161;
b.push(PLN([[430, yP], [430, ty - 10], [tx - 22, ty - 10]], W, w2), PLN([[452, yM], [452, ty + 10], [tx - 22, ty + 10]], W, w2));
spk(tx, ty, '슈퍼트위터');

// 극성 바꾸기 (오른쪽 작은 그림)
const ix = 640, iy = 161;
b.push(R(562, 92, 150, 140, 'c-accent fill-none', SW(1.4) + ' rx="8" ' + DASH('5 4')));
b.push(T(637, 82, '극성 바꿔 들어 보기', { size: 'm', b: true, a: 'middle', cls: 'c-accent' }));
b.push(T(574, iy - 18, 'C 쪽', { size: 's', cls: 'c-mute' }), T(574, iy + 30, '− 쪽', { size: 's', cls: 'c-mute' }));
b.push(L(570, iy - 10, 586, iy - 10, W, w2), L(570, iy + 10, 586, iy + 10, W, w2));
b.push(L(586, iy - 10, ix - 22, iy + 10, 'c-accent fill-none', SW(2) + ' ' + DASH('4 3')), L(586, iy + 10, ix - 22, iy - 10, 'c-accent fill-none', SW(2) + ' ' + DASH('4 3')));
b.push(R(ix, iy - 16, 12, 32, W, SW(1.8)), PG([[ix + 12, iy - 10], [ix + 32, iy - 26], [ix + 32, iy + 26], [ix + 12, iy + 10]], W, SW(1.8)));
b.push(T(ix - 6, iy - 16, '+', { size: 'm', b: true, a: 'end' }), T(ix - 6, iy + 26, '−', { size: 'm', b: true, a: 'end' }));
b.push(T(637, 222, '+/− 를 서로 바꿔 연결', { size: 's', a: 'middle' }));
// 휜 화살표
b.push(P('M512 132 Q540 108 560 118', 'c-accent fill-none', SW(1.8)), K.arrowHead(566, 122, 0.8, 0.6, 'c-accent', 8));

// 글
let y = 300;
b.push(T(16, y, 'f = 1 ÷ (2π × R × C)  (R = 슈퍼트위터 임피던스)', { size: 'l', b: true }));
y += 28;
b.push(T(16, y, 'C 예: FE166E + T90A는 0.68~0.33µF, FE208EΣ + T900A는 1µF (Fostex 예제)', { size: 'm' }));
y += 24;
const tbl = [['C', '0.33µF', '0.68µF', '1µF', '1.5µF'], ['꺾임(8Ω)', '약 60kHz', '약 29kHz', '약 20kHz', '약 13kHz']];
tbl.forEach((row, i) => row.forEach((c, j) => {
  const x = 16 + (j ? 96 + (j - 1) * 100 : 0);
  b.push(T(x + (j ? 50 : 0), y + 22 + i * 24, c, { size: 'm', b: i === 0 || j === 0, a: j ? 'middle' : 'start' }));
}));
b.push(R(14, y + 4, 494, 50, W, SW(1) + ' rx="4" stroke-opacity="0.5"'));
b.push(L(14, y + 29, 508, y + 29, 'c-grid fill-none', SW(1)));
b.push(T(520, y + 34, ['(계산) 표는 출발점,', '들으며 고름'], { size: 's', cls: 'c-mute', lh: 16 }));
y += 80;
b.push(T(16, y, '슈퍼트위터 데이터시트의 권장 크로스오버 하한보다 꺾임을 낮추지 말고, 큰 음량이면 작은 값부터.', { size: 's', cls: 'c-mute' }));

K.write('21-1', K.svg('21-1', '그림 21-1. 슈퍼트위터 연결도', y + 14, b,
  '앰프 +와 −에 풀레인지를 직접 연결하고, 같은 단자에서 콘덴서 C를 거쳐 슈퍼트위터를 연결한다. 슈퍼트위터의 극성을 바꿔 연결해 들어 보고 자연스러운 쪽을 고른다. 꺾임 주파수 f = 1/(2πRC).'));
