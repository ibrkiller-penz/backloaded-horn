// 그림 23-3. 같은 부피의 기본 백로디드 혼과 꼬리관 혼 비교 (근사 계산)
'use strict';
var K = require('./_tail-lib.js'), L = K.L, TF = K.TF;
var b = TF.metrics(TF.sysBase(2)), q = TF.metrics(TF.sysTail(2));
var P = K.plot({ x0: 60, x1: 700, y0: 24, y1: 330, d0: 60, d1: 108, yticks: [60, 70, 80, 90, 100] });
var s = L.rect(P.X(70), P.Y(b.ref + 3), P.X(400) - P.X(70), P.Y(b.ref - 3) - P.Y(b.ref + 3), 'c-ok stroke-none', ' fill-opacity="0.12"');
s += P.s;
s += L.line(60, P.Y(b.ref), 700, P.Y(b.ref), 'c-ok', ' stroke-width="1" stroke-dasharray="4 3"');
s += L.text(P.X(70) + 4, P.Y(b.ref - 3) + 14, '기준 ±3dB (70~400Hz)', 't-s c-ok');
s += P.curve(b.r, 'spl', 'c-mute', ' stroke-width="1.8" stroke-dasharray="5 3"');
s += P.curve(q.r, 'spl', 'c-rear', ' stroke-width="2.6"');
var ly = 390;
s += L.line(60, ly, 96, ly, 'c-rear', ' stroke-width="2.6"') + L.text(102, ly + 4, '꼬리관 혼 160×395×280 (' + TF.G.volume.toFixed(1) + 'L)', 't-s c-ink');
s += L.line(370, ly, 406, ly, 'c-mute', ' stroke-width="1.8" stroke-dasharray="5 3"') + L.text(412, ly + 4, '기본 6칸 백로디드 혼 160×356×310 (' + TF.d0.outerVolume.toFixed(1) + 'L)', 't-s c-ink');
function f(v) { return v.toFixed(1); }
var ty = ly + 30, cols = [60, 190, 340, 520];
s += L.text(cols[0], ty, '70~400Hz', 't-s t-b c-ink') + L.text(cols[1], ty, '굴곡(표준편차)', 't-s t-b c-ink') + L.text(cols[2], ty, '가장 깊은 골', 't-s t-b c-ink') + L.text(cols[3], ty, '60~150Hz 평균', 't-s t-b c-ink');
s += L.text(cols[0], ty + 18, '기본 백로디드 혼', 't-s c-mute') + L.text(cols[1], ty + 18, f(b.sd) + 'dB', 't-s c-mute') + L.text(cols[2], ty + 18, f(b.min.spl) + 'dB (' + Math.round(b.min.f) + 'Hz)', 't-s c-mute') + L.text(cols[3], ty + 18, f(b.bass) + 'dB', 't-s c-mute');
s += L.text(cols[0], ty + 36, '꼬리관 혼', 't-s c-ink') + L.text(cols[1], ty + 36, f(q.sd) + 'dB', 't-s c-ink') + L.text(cols[2], ty + 36, f(q.min.spl) + 'dB (' + Math.round(q.min.f) + 'Hz)', 't-s c-ink') + L.text(cols[3], ty + 36, f(q.bass) + 'dB', 't-s c-ink');
s += L.tag(60, ty + 60, '근사 계산 곡선 — 1차원 평면파 모형, 같은 유닛(Alpair5 v2, Qms 3 가정)·같은 손실 가정. 실측 아님');
s += L.text(60, ty + 76, '날카로운 봉우리는 실제 상자에서는 꺾임 손실과 흡음재로 더 무뎌진다.', 't-s c-mute');
L.write('23-3', L.svg('23-3', '같은 부피의 기본 백로디드 혼과 꼬리관 혼 비교 (근사 계산)', ty + 88, s,
  '가로 주파수, 세로 음압. 점선은 기본 6칸 백로디드 혼, 굵은 선은 꼬리관 혼. 기본 백로디드 혼은 150~230Hz 와 350~430Hz 에 깊은 골이 있고, 꼬리관 혼은 깊은 골이 메워져 봉우리와 골 사이 차가 절반쯤이지만 160Hz, 250Hz, 314Hz 에 봉우리가 남는다. 60~150Hz 평균은 약 2dB 낮다.'));
console.log(JSON.stringify({ b: { sd: b.sd, min: b.min.spl, minf: b.min.f, bass: b.bass, f6: b.f6, below: b.belowOct, max: b.max.spl, maxf: b.max.f }, q: { sd: q.sd, min: q.min.spl, minf: q.min.f, bass: q.bass, f6: q.f6, below: q.belowOct, max: q.max.spl, maxf: q.max.f } }));
