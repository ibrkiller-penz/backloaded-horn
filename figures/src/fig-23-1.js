// 그림 23-1. 기본 6칸 백로디드 혼의 앞소리·개구 소리·합 (근사 계산) — 역상 대역 표시
'use strict';
var K = require('./_tail-lib.js'), L = K.L, TF = K.TF;
var m = TF.metrics(TF.sysBase(2)), r = m.r;
var P = K.plot({ x0: 60, x1: 700, y0: 24, y1: 330, d0: 60, d1: 108, yticks: [60, 70, 80, 90, 100] });
var s = '';
// 역상 띠: 개구 소리가 앞소리와 90° 넘게 어긋난 구간 (55Hz 이상)
var runs = [], cur = null;
r.forEach(function (v) { var anti = Math.abs(v.phaseDeg) > 90 && v.f > 55; if (anti && !cur) cur = [v.f, v.f]; else if (anti) cur[1] = v.f; else if (cur) { runs.push(cur); cur = null; } });
if (cur) runs.push(cur);
runs.forEach(function (q) { if (q[1] / q[0] > 1.04) s += L.rect(P.X(q[0]), 24, P.X(q[1]) - P.X(q[0]), 306, 'c-bad stroke-none', ' fill-opacity="0.10"'); });
s += P.s;
s += P.curve(r, 'splFront', 'c-front', ' stroke-width="1.6" stroke-dasharray="6 3"');
s += P.curve(r, 'splMouth', 'c-rear', ' stroke-width="1.6" stroke-dasharray="2 3"');
s += P.curve(r, 'spl', 'c-ink', ' stroke-width="2.4"');
var big = runs.filter(function (q) { return q[0] > 120 && q[0] < 200; })[0] || runs[0];
s += L.text(P.X(Math.sqrt(big[0] * big[1])), 44, '역상', 't-m t-b c-bad', 'middle');
s += L.text(P.X(Math.sqrt(big[0] * big[1])), 60, Math.round(big[0]) + '~' + Math.round(big[1]) + 'Hz', 't-s c-bad', 'middle');
s += L.text(P.X(95), 44, '동상(보강)', 't-s c-mute', 'middle');
var ly = 390;
s += L.line(60, ly, 96, ly, 'c-ink', ' stroke-width="2.4"') + L.text(102, ly + 4, '합(앞 + 개구)', 't-s c-ink');
s += L.line(230, ly, 266, ly, 'c-front', ' stroke-width="1.6" stroke-dasharray="6 3"') + L.text(272, ly + 4, '유닛 앞소리', 't-s c-ink');
s += L.line(390, ly, 426, ly, 'c-rear', ' stroke-width="1.6" stroke-dasharray="2 3"') + L.text(432, ly + 4, '개구 소리', 't-s c-ink');
s += L.rect(540, ly - 7, 22, 14, 'c-bad stroke-none', ' fill-opacity="0.18"') + L.text(568, ly + 4, '개구가 앞소리와 역상', 't-s c-ink');
s += L.tag(60, ly + 26, '근사 계산 곡선 — 1차원 평면파 모형, 설계 프로그램 기본값(Alpair5 v2, 6칸), 흡음재 없음');
s += L.text(60, ly + 44, '가장 깊은 골 ' + m.min.spl.toFixed(0) + 'dB(' + Math.round(m.min.f) + 'Hz), 100~400Hz 에서 기준(' + m.ref.toFixed(0) + 'dB)보다 3dB 넘게 꺼진 폭 ' + m.belowOct.toFixed(2) + '옥타브 (계산)', 't-s c-mute');
console.log('runs', JSON.stringify(runs.map(function (q) { return [Math.round(q[0]), Math.round(q[1])]; })));
L.write('23-1', L.svg('23-1', '기본 6칸 백로디드 혼의 앞소리·개구 소리·합 (근사 계산)', ly + 56, s,
  '가로 주파수 30Hz~1kHz 로그 축, 세로 음압. 유닛 앞소리, 개구 소리, 둘의 합 세 곡선. 개구 소리가 앞소리와 역상인 대역을 붉은 띠로 표시했고, 그 띠 안에서 합 곡선에 깊은 골이 생긴다.'));
