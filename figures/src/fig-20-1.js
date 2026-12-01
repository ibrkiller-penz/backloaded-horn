// 그림 20-1. 교체식 덕트판 (20장). 엔진 DDBH 기본값(Alpair5v2, 덕트 면적 Sd × 1.5, 길이 100mm)의 개구 부분 확대 단면.
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, P, PLN, SW, DASH, LN, arrow, dimH, dimV } = K;
const E = K.engine();
const r = E.computeDesign({ type: 'DDBH' });
const d = r.duct, t = r.input.t, Hi = r.Hi, Di = r.Di;
if (!d || !d.rect || d.len !== 100) throw new Error('DDBH 덕트 없음');

// 들어가는 최대 길이 (엔진 점검과 같은 조건: 덕트 끝 + hd/2 < 마지막 칸 꺾임 − 5)
const P5 = r.panels.find((p) => p.id === 'P5');
const turnLast = r.path[r.path.length - 4][0];
const maxLen = Math.floor(turnLast - 5 - d.h / 2);

const yCrop = P5.y0 - 16, s = 2.15;
const ox = 112, oy = 92 - (yCrop + t) * s;
const m = K.mapper(r, ox, oy, s);
const { X, Y } = m;
const b = [];
b.push(`<defs><clipPath id="clip-20-1"><rect x="0" y="84" width="720" height="${f(Y(Hi + t) - 84 + 2)}"/></clipPath></defs>`);
function f(v) { return Math.round(v * 10) / 10; }

// 단면 (덕트판 빼고 그림)
const r2 = Object.assign({}, r, { panels: r.panels.filter((p) => p.id !== 'duct') });
b.push(`<g clip-path="url(#clip-20-1)">${K.sectionSVG(r2, m, { unit: false, outline: false })}</g>`);

// 덕트판 3장: 5 / 15 cm 점선, 10 cm 실선(기본)
const y0 = d.rect.y0, y1 = d.rect.y1;
[50, 150].forEach((len) => b.push(R(X(0), Y(y0), len * s, t * s, 'c-ink fill-none', SW(1.4) + ' ' + DASH('5 4'))));
b.push(R(X(0), Y(y0), d.len * s, t * s, 'c-rear stroke-none'));
b.push(R(X(0), Y(y0), d.len * s, t * s, 'c-ink fill-none', SW(1)));
// 홈 / 고정 표시 (측판 안쪽에 판 두께 폭 홈 — 판을 밀어 넣고 빼는 방향)
b.push(L(X(0), Y(y0) - 4, X(176), Y(y0) - 4, 'c-mute fill-none', SW(1) + ' ' + DASH('2 3')), L(X(0), Y(y1) + 4, X(176), Y(y1) + 4, 'c-mute fill-none', SW(1) + ' ' + DASH('2 3')));
b.push(arrow(X(118), Y(y0 + t / 2), X(164), Y(y0 + t / 2), 'c-ink', 1.6, 8), arrow(X(112), Y(y0 + t / 2), X(106), Y(y0 + t / 2), 'c-ink', 1.6, 7));
b.push(T(X(152), Y(y0) - 10, '홈(또는 나사)으로 고정, 빼서 바꿈', { size: 's', b: true }));

// 길이 표시
b.push(dimH(X(0), X(50), Y(y0) - 34, '5cm'));
b.push(dimH(X(0), X(100), Y(y0) - 52, '10cm (기본)'));
b.push(dimH(X(0), X(150), Y(y0) - 70, '15cm'));
// 덕트 높이 hd
b.push(dimV(X(22), Y(y1), Y(Hi), '', {}));
b.push(T(X(26), Y(y1) + 18, `덕트 높이 hd ${d.h}mm 고정`, { size: 'm', b: true }));

// 소리 흐름 (마지막 칸 → 덕트판 끝을 돌아 → 덕트 → 개구)
const yc6 = (P5.y1 + y0) / 2, ycd = y1 + d.h * 0.72;
b.push(PLN([[X(200), Y(yc6)], [X(d.len + d.h / 2), Y(yc6)], [X(d.len + d.h / 2), Y(ycd)], [X(20), Y(ycd)]], 'c-rear fill-none', SW(2.2) + ' ' + DASH('6 4') + ' ' + LN));
b.push(arrow(X(20), Y(ycd), X(-12) - 44, Y(ycd), 'c-rear', 2.6, 10));
b.push(T(X(-12) - 48, Y(ycd) - 14, '개구', { size: 'm', b: true, cls: 'c-rear', a: 'end' }));
b.push(T(X(205), Y(yc6) + 5, '마지막 칸', { size: 's', cls: 'c-mute' }));
b.push(T(X(-12) - 6, Y(P5.y0) + 4, '배플', { size: 's', cls: 'c-mute', a: 'end' }));
b.push(T(X(130), Y(Hi + t) + 18, '지판', { size: 's', a: 'middle', cls: 'c-mute' }));

// 글
const yt = Y(Hi + t) + 46;
b.push(T(16, yt, '길이 0~20cm에서 들어 보며 조정 [3]', { size: 'm', b: true }));
b.push(T(16, yt + 22, '길게 → 첫 공진 ↓ 방향 (13장 해석, 정성적)', { size: 'm' }));
b.push(T(16, yt + 44, `이 상자(DDBH 기본값, 깊이 ${Di + 2 * t}mm)에는 약 ${Math.floor(maxLen / 10)}cm까지 들어감 — 프로그램 "덕트 크기" 점검으로 확인`, { size: 's', cls: 'c-mute' }));
b.push(K.TAG(704, 22, `DDBH 기본값 개구 부분 확대 · 덕트 면적 ${d.area.toFixed(1)}cm²`, 'end'));

K.write('20-1', K.svg('20-1', '그림 20-1. 교체식 덕트판', yt + 58, b,
  `DDBH 개구 부분 단면. 덕트 높이 hd ${d.h}mm는 그대로 두고, 길이 5·10·15cm 덕트판을 홈에 끼워 바꾸며 0~20cm 범위에서 조정한다. 길게 하면 첫 공진이 내려가는 방향.`));
