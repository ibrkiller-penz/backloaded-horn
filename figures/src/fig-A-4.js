// 그림 A-4. 점검 결과 화면 예시 — 설계 프로그램 v2 기본값의 실제 점검 목록(engine.computeDesign({}).checks)
// 순서·글자는 designer.js 와 같게: 등급순(고칠 것 → 주의 → 좋음 → 참고) 안정 정렬, 좋음 ✓ / 참고 i
'use strict';
var L = require('./_team3-lib.js');
var E = require(L.ENGINE);
var r = E.computeDesign({});
var inp = r.input;
var LEVEL = { ok: ['좋음', '✓', 'c-ok'], warn: ['주의', '!', 'c-warn'], bad: ['고칠 것', '✕', 'c-bad'], info: ['참고', 'i', 'c-dim'] };
var order = { bad: 0, warn: 1, ok: 2, info: 3 };
var checks = r.checks.slice().sort(function (a, b) { return order[a.level] - order[b.level]; });
var s = '';
// ---- 입력 패널 (일부) ----
s += L.rect(10, 8, 700, 104, 'c-ink fill-none', ' rx="8" stroke-width="1"');
s += L.text(22, 30, '① 입력 (일부)', 't-m t-b c-ink');
function field(x, y, label, val, badge, est) {
  var o = L.text(x, y, label, 't-s c-mute');
  o += L.rect(x, y + 6, 120, 26, 'c-ink fill-none', ' rx="4" stroke-width="1"');
  o += L.text(x + 8, y + 24, val, 't-m c-ink');
  if (badge) {
    var w = badge.length * 11 + 14;
    o += L.rect(x + 128, y + 10, w, 20, est ? 'c-warn' : 'c-ok', ' rx="10" fill-opacity="0.15" stroke-width="1.2"');
    o += L.text(x + 128 + w / 2, y + 24, badge, 't-s t-b c-ink', 'middle');
  }
  return o;
}
s += field(22, 52, '유닛', 'Alpair5 v2', '', false);
s += field(170, 52, '배플 구멍 지름 (mm)', String(inp.holeD), inp.estimated.holeD ? '추정값 · 실물/데이터시트 확인' : '데이터시트 값', !!inp.estimated.holeD);
s += field(520, 52, '판 두께 (mm)', String(inp.t), '', false);
// ---- 점검 목록 ----
var nb = r.checks.filter(function (c) { return c.level === 'bad'; }).length, nw = r.checks.filter(function (c) { return c.level === 'warn'; }).length;
var y = 140;
s += L.text(10, y, '② 점검 목록', 't-m t-b c-ink');
s += L.text(700, y, nb ? '고칠 것 ' + nb : nw ? '주의 ' + nw : '점검 통과 — 고칠 것 0 · 주의 0', 't-m t-b ' + (nb ? 'c-bad' : nw ? 'c-warn' : 'c-ok'), 'end');
y += 12;
var rh = 40;
checks.forEach(function (c, i) {
  var Lv = LEVEL[c.level], yy = y + i * rh;
  s += L.rect(10, yy, 700, rh - 4, Lv[2], ' rx="6" fill-opacity="0.08" stroke-opacity="0.5" stroke-width="1"');
  s += L.circle(30, yy + rh / 2 - 2, 10, Lv[2] + ' stroke-none');
  s += L.text(30, yy + rh / 2 + 3, Lv[1], 't-m t-b c-paper', 'middle');
  s += L.text(48, yy + 16, Lv[0], 't-s t-b ' + Lv[2]);
  s += L.text(88, yy + 16, c.label, 't-m c-ink');
  s += L.text(88, yy + 31, c.src || '', 't-s c-mute');
  s += L.text(700 - 10, yy + 23, c.value, 't-m t-b c-ink', 'end');
});
y += checks.length * rh + 18;
var cnt = {}; checks.forEach(function (c) { cnt[c.level] = (cnt[c.level] || 0) + 1; });
console.log(checks.map(function (c) { return c.level + ' ' + c.id + ' | ' + c.value; }).join('\n'));
s += L.text(10, y, '좋음 ' + (cnt.ok || 0) + '개 · 참고 ' + (cnt.info || 0) + '개. 무게(1개 약 ' + r.weight.one.toFixed(1) + 'kg)는 점검 목록이 아니라 핵심 수치 카드에 표시.', 't-s c-ink');
s += L.text(10, y + 18, '판 공진·공기실 안 공진은 근사 점검. 화면 모형 — 실제 화면에서는 각 줄 아래에 설명 글이 붙음.', 't-s c-mute');
L.write('A-4', L.svg('A-4', '점검 결과 화면 예시', y + 30, s,
  '설계 프로그램 기본값(Alpair5v2)의 점검 목록 모형. 배플 구멍 칸에 추정 꼬리표가 있고, 점검은 고칠 것·주의 없이 좋음 ' + (cnt.ok || 0) + '개, 참고 ' + (cnt.info || 0) + '개다.'));
