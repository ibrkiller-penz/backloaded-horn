// 그림 B-2. 점검 색의 뜻 (부록 B.3)
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, C, PG, SW } = K;
const b = [];
const rows = [
  { cls: 'c-ok', name: '초록', mean: '근거 기준 안', ex: '예: fx 204Hz (150~300Hz 안)', sym: 'ok' },
  { cls: 'c-warn', name: '주황', mean: '기준 밖이지만 의도일 수 있음, 또는 확인 필요', ex: '예: D 280mm로 줄이면 혼 길이 1.33m → 기준 밖', sym: 'warn' },
  { cls: 'c-bad', name: '빨강', mean: '만들 수 없거나 부품이 서로 부딪힘', ex: '예: 프레임 외경 > 내폭, 자석이 공기실 뒷벽에 겹침', sym: 'bad' },
  { cls: 'c-mute', name: '정보 (색 없음)', mean: '판정 없이 참고 값만 표시', ex: '예: 공기실 실효 용적 1.08L', sym: 'info' },
];
const RH = 78;
rows.forEach((rw, i) => {
  const y = 12 + i * (RH + 10);
  b.push(R(16, y, 688, RH, 'c-ink fill-none', SW(1) + ' rx="10" stroke-opacity="0.45"'));
  b.push(R(16, y, 8, RH, rw.cls + ' stroke-none', 'rx="3"'));
  const cx = 58, cy = y + RH / 2;
  if (rw.sym === 'ok') { b.push(C(cx, cy, 18, rw.cls + ' fill-none', SW(2.4)), K.checkMark(cx, cy + 1, 16, 'c-ok')); }
  if (rw.sym === 'warn') { b.push(PG([[cx, cy - 19], [cx + 20, cy + 15], [cx - 20, cy + 15]], 'c-warn fill-none', SW(2.4) + ' stroke-linejoin="round"'), T(cx, cy + 11, '!', { size: 'l', b: true, a: 'middle', cls: 'c-warn' })); }
  if (rw.sym === 'bad') { b.push(R(cx - 17, cy - 17, 34, 34, 'c-bad fill-none', SW(2.4) + ' rx="4"'), K.xMark(cx, cy, 15, 'c-bad', 3)); }
  if (rw.sym === 'info') { b.push(C(cx, cy, 18, 'c-mute fill-none', SW(2) + ' stroke-dasharray="4 3"'), T(cx, cy + 7, 'i', { size: 'l', b: true, a: 'middle', cls: 'c-mute' })); }
  b.push(T(94, y + 30, rw.name, { size: 'l', b: true, cls: rw.cls === 'c-mute' ? 'c-ink' : rw.cls }));
  b.push(T(94, y + 54, rw.mean, { size: 'm' }));
  b.push(T(94, y + 71, rw.ex, { size: 's', cls: 'c-mute' }));
});
const y = 12 + 4 * (RH + 10) + 6;
b.push(R(16, y, 52, 22, 'c-accent fill-none', SW(1.4) + ' rx="11"'), T(42, y + 16, '근사', { size: 's', b: true, a: 'middle', cls: 'c-accent' }));
b.push(T(80, y + 16, ['꼬리표: 공기실 안 공진(Qtc_ch)과 판 공진은 단순화 모형의 근사 점검', '→ 상한·추정 지표로 읽기'], { size: 'm', lh: 20 }));
b.push(T(16, y + 66, '색만 보지 말고 표시(체크 · ! · × · i)와 글을 함께 읽으세요. 기준과 근거는 부록 B.3 표.', { size: 's', cls: 'c-mute' }));

K.write('B-2', K.svg('B-2', '그림 B-2. 점검 색의 뜻', y + 78, b,
  '점검 색: 초록 = 근거 기준 안, 주황 = 기준 밖이지만 의도일 수 있거나 확인 필요, 빨강 = 만들 수 없거나 부품 간섭, 정보 = 판정 없이 참고 값. 공기실 안 공진과 판 공진에는 근사 꼬리표.'));
