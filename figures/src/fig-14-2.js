// 그림 14-2. 기준 (가) 공진 피크 — 홀수배 (이상 계산)
// 한쪽 막힌 곧은 관: f = (2n−1)·c/(4L), c = 340 (spc 예와 맞춤). 20Hz~1kHz 안의 모든 공진을 그리고 겹침을 계산으로 찾음
'use strict';
var L = require('./_team3-lib.js');
var S = require('./_team3-stagger.js');
var c = L.C_RULE, s = '', y = 8;
var cases = [['3:5', 1.5, 2.5], ['1:2', 1.25, 2.5], ['4:5', 2.0, 2.5]];
cases.forEach(function (cs) {
  var fs = S.list(function (n) { return (2 * n - 1) * c / (4 * cs[1]); }, 1000);
  var fl = S.list(function (n) { return (2 * n - 1) * c / (4 * cs[2]); }, 1000);
  var title = cs[0] + '  (' + S.mL(cs[1]) + 'm, ' + S.mL(cs[2]) + 'm)';
  var p = S.panel({ title: title, Ls: cs[1], Ll: cs[2], fs: fs, fl: fl, y: y }, 420);
  if (p.overlaps.length) {
    var o = p.overlaps;
    p.svg = p.svg.replace(/✕ [^<]*/, '✕ ' + S.fmt(o[0]) + 'Hz에서 겹침 (이후 ' + o.slice(1).map(S.fmt).join(', ') + ')');
  }
  console.log(cs[0], 'short', fs.map(S.fmt).join(' '), '| long', fl.map(S.fmt).join(' '), '| overlap', p.overlaps.map(S.fmt).join(' '));
  s += p.svg; y += p.height;
});
s += S.axis(y);
y += 56;
s += L.text(10, y, '한쪽 막힌 관은 홀수배(1, 3, 5 …배)로만 공진 →', 't-s c-ink');
s += L.text(10, y + 17, '길이 비 p : q 가 둘 다 홀수면 한 번은 겹치고, 한쪽이 짝수면 겹치지 않음', 't-s c-ink');
y += 17;
s += L.tag(10, y + 18, '이상 계산 — 손실 없는 곧은 관, c = 340m/s (spc 예와 맞춤). 확대 혼·공기실이 있는 실제 혼은 정수배에서 벗어남');
L.write('14-2', L.svg('14-2', '기준 (가) 공진 피크 — 홀수배 (이상 계산)', y + 30, s,
  '이상 계산: 두 혼의 홀수배 공진 위치. 3:5(1.5m, 2.5m)는 170Hz에서 겹치고, 1:2(1.25m, 2.5m)와 4:5(2.0m, 2.5m)는 겹치지 않는다.'));
