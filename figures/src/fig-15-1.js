// 그림 15-1. 재료·도구 한 장 정리 (15장 재료·도구, 16장 안전)
'use strict';
const K = require('./_team4-lib.js');
const { T, R, L, SW, DASH, useIcon } = K;
const b = [];

function tile(x, y, w, h, ic, name, sub, o = {}) {
  b.push(R(x, y, w, h, (o.frame || 'c-ink') + ' fill-none', SW(o.sw || 1.3) + ' rx="8"' + (o.dash ? ' ' + DASH('5 4') : '')));
  const k = o.k || 0.88;
  b.push(useIcon(ic, x + w / 2 - 32 * k, y + 8, k));
  if (o.no) b.push(useIcon('grayX', x + w / 2 - 32 * k, y + 8, k));
  b.push(T(x + w / 2, y + h - 26, name, { size: 'm', b: true, a: 'middle', cls: o.no ? 'c-mute' : 'c-ink' }));
  if (sub) b.push(T(x + w / 2, y + h - 9, sub, { size: 's', a: 'middle', cls: 'c-mute' }));
}

// 1) 필수
b.push(T(16, 32, '필수', { size: 'l', b: true }));
b.push(T(60, 32, '— 이것만 있으면 만들 수 있음 (직선 재단은 업체에 맡김)', { size: 's', cls: 'c-mute' }));
const must = [
  ['clamp', 'F형 클램프', '6개 이상이면 편함'], ['square', '직각자', '단계마다 직각 확인'], ['ruler', '쇠자·줄자', '연필·칼금 도구와 함께'], ['drill', '드릴·작은 비트', '파일럿 홀(φ2.5~3)'],
  ['trimmer', '트리머 + 원형 지그', '유닛 구멍 가공'], ['glue', '목공 본드', '이음마다 연속으로'], ['sand', '사포', '100~400방'], ['gasket', '유닛 가스켓', '유닛과 배플 사이 기밀'],
];
const tw4 = (720 - 32 - 30) / 4;
must.forEach((m, i) => tile(16 + (i % 4) * (tw4 + 10), 44 + (i / 4 | 0) * 122, tw4, 112, m[0], m[1], m[2]));

// 2) 있으면 좋음 / 3) 비권장
const y2 = 312, tw5 = (720 - 32 - 40 - 14) / 5;
b.push(T(16, y2, '있으면 좋음', { size: 'l', b: true }));
b.push(T(16 + 3 * (tw5 + 10) + 14, y2, '비권장', { size: 'l', b: true, cls: 'c-mute' }));
const nice = [['chamfer', '45° 면취 비트', '구멍 뒤쪽 면취'], ['roundbit', '라운드 비트', '배플 모서리'], ['insert', '인서트 너트', '+ 볼트로 유닛 고정']];
nice.forEach((m, i) => tile(16 + i * (tw5 + 10), y2 + 12, tw5, 112, m[0], m[1], m[2], { frame: 'c-mute', dash: true }));
const xs = 16 + 3 * (tw5 + 10) + 14;
b.push(L(xs - 12, y2 + 12, xs - 12, y2 + 124, 'c-grid fill-none', SW(1.5)));
tile(xs, y2 + 12, tw5, 112, 'circleCutter', '서클커터', '위험 — 쓰지 않기', { frame: 'c-mute', no: true });
tile(xs + tw5 + 10, y2 + 12, tw5, 112, 'jigsaw', '지그소로 원 따기', '원이 거칠게 나옴', { frame: 'c-mute', no: true });

// 4) 안전 띠
const y3 = 452;
b.push(R(16, y3, 688, 92, 'c-bad fill-none', SW(2) + ' rx="10"'));
b.push(T(34, y3 + 52, '안전', { size: 'l', b: true, cls: 'c-bad' }));
b.push(useIcon('glove', 92, y3 + 14, 1));
b.push(useIcon('noSign', 92, y3 + 14, 1));
b.push(T(168, y3 + 42, '트리머 회전부 근처 장갑 금지', { size: 'm', b: true }));
b.push(T(168, y3 + 62, '장갑이 회전부에 말려들 수 있음', { size: 's', cls: 'c-mute' }));
b.push(useIcon('steps', 412, y3 + 16, 1));
b.push(T(488, y3 + 42, '구멍은 여러 번 나눠 가공', { size: 'm', b: true }));
b.push(T(488, y3 + 62, '한 번에 깊게 말고 1 → 2 → 3 조금씩', { size: 's', cls: 'c-mute' }));
b.push(T(16, y3 + 114, '그 밖에: 보안경·분진 마스크·청력 보호구, 접착제·마감재는 환기되는 곳에서', { size: 's', cls: 'c-mute' }));

K.write('15-1', K.svg('15-1', '그림 15-1. 재료·도구 한 장 정리', y3 + 126, b,
  '필수 도구 8가지, 있으면 좋은 도구 3가지, 비권장 2가지(서클커터, 지그소로 원 따기)와 안전 수칙 2가지.'));
