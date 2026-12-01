// 그림 23-4. 꼬리관이 하는 일 — 같은 상자에서 꼬리를 막았을 때와 열었을 때의 개구 소리 (근사 계산)
'use strict';
var K = require('./_tail-lib.js'), L = K.L, TF = K.TF;
var on = TF.metrics(TF.sysTail(2)), off = TF.metrics(TF.sysTail(2, { noTail: true })), fr = Math.round(TF.tailResonance());
var P = K.plot({ x0: 60, x1: 700, y0: 24, y1: 300, d0: 60, d1: 108, yticks: [60, 70, 80, 90, 100], ylabel: '음압 (dB, 계산값)' });
var s = P.s;
s += L.line(P.X(fr), 24, P.X(fr), 300, 'c-accent', ' stroke-width="1.5" stroke-dasharray="3 3"');
s += L.text(P.X(fr) + 5, 40, '꼬리관 공명 약 ' + fr + 'Hz', 't-s t-b c-accent');
s += P.curve(on.r, 'splFront', 'c-front', ' stroke-width="1.4" stroke-dasharray="6 3"');
s += P.curve(off.r, 'splMouth', 'c-mute', ' stroke-width="1.6" stroke-dasharray="2 3"');
s += P.curve(on.r, 'splMouth', 'c-rear', ' stroke-width="2.4"');
var ly = 360;
s += L.line(60, ly, 96, ly, 'c-rear', ' stroke-width="2.4"') + L.text(102, ly + 4, '개구 소리 (꼬리관 있음)', 't-s c-ink');
s += L.line(270, ly, 306, ly, 'c-mute', ' stroke-width="1.6" stroke-dasharray="2 3"') + L.text(312, ly + 4, '개구 소리 (꼬리관 입구를 막음)', 't-s c-ink');
s += L.line(530, ly, 566, ly, 'c-front', ' stroke-width="1.4" stroke-dasharray="6 3"') + L.text(572, ly + 4, '유닛 앞소리', 't-s c-ink');
// 아래: 위상 띠 (꼬리관 있음)
var y0 = ly + 30, runs = [], cur = null;
on.r.forEach(function (v) {
  if (v.f < 55) return;
  var a = Math.abs(v.phaseDeg) > 90;
  if (!cur || cur.a !== a) { if (cur) cur.f1 = v.f; cur = { a: a, f0: v.f, f1: v.f }; runs.push(cur); } else cur.f1 = v.f;
});
s += L.text(60, y0 - 4, '개구 소리의 위상 (꼬리관 있음)', 't-s t-b c-ink');
runs.forEach(function (q) {
  var x0 = P.X(q.f0), w = P.X(q.f1) - x0;
  s += L.rect(x0, y0 + 2, w, 16, (q.a ? 'c-bad' : 'c-ok') + ' stroke-none', ' fill-opacity="' + (q.a ? 0.5 : 0.3) + '"');
  if (w > 26) s += L.text(x0 + w / 2, y0 + 14, q.a ? '반대' : '같음', 't-s c-ink', 'middle');
});
s += L.text(60, y0 + 38, '같음 = 앞소리와 같은 쪽(보강), 반대 = 반대쪽(상쇄). 꼬리관 공명 부근은 개구 소리가 작아 상쇄가 얕다.', 't-s c-mute');
s += L.tag(60, y0 + 60, '근사 계산 곡선 — 1차원 평면파 모형, 꼬리관 혼 확정 치수, 꼬리 끝 가벼운 흡음');
L.write('23-4', L.svg('23-4', '꼬리관이 하는 일 — 개구 소리 비교 (근사 계산)', y0 + 72, s,
  '꼬리관 입구를 막았을 때와 열었을 때의 개구 소리 곡선. 꼬리관이 있으면 약 175~215Hz 에서 개구 소리가 10dB 넘게 줄고, 190Hz 의 큰 봉우리가 160Hz 와 250Hz 의 작은 봉우리 둘로 갈린다. 아래 띠는 개구 소리가 앞소리와 같은 쪽인지 반대쪽인지를 색과 글자로 보인다.'));
