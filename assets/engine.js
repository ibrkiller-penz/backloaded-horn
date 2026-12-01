/*
 * 백로디드 혼 설계 엔진 (계산 전용, DOM 없음)
 * 근거: design-spec.md v1, research-notes.md, research-notes-2.md, review-1 반영
 *
 * 좌표계 (측면 단면): 원점 = 내부 공간의 앞·위 모서리.
 *   x: 앞(배플 안쪽 면 = 0) → 뒤(뒷판 안쪽 면 = Di)
 *   y: 위(천판 안쪽 면 = 0) → 아래(지판 안쪽 면 = Hi)
 *   외형은 x∈[-t, Di+t], y∈[-t, Hi+t]
 * 단위: 길이 mm, 면적 cm², 용적 L
 *
 * 브라우저: 전역 BHEngine / Node: module.exports
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BHEngine = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /*
   * 유닛 목록. 치수 단위 mm.
   *   frameD   : 프레임 외경 (사각 프레임은 한 변 □, square:true). 정면에 붙는 플랜지 크기.
   *   holeD    : 배플 구멍 지름
   *   unitDepth: 장착면(배플 앞면 = 플랜지 뒷면)부터 자석 끝까지
   *   pcd      : 고정 나사 원 지름 (사각 프레임은 나사가 모서리 쪽)
   *   est      : 데이터시트에 없어 보수적으로 잡은 값 (화면에 "추정" 표시)
   *   ts       : T/S 값 { fs Hz, qts, vas L, spl dB, xmax mm 한쪽 }. 데이터시트에 없으면 null → 해당 계산 생략
   * Sd 는 spc.jpn.org/driver-diameter.htm 표 또는 제조사 실효 반경 a 로 πa².
   *
   * Fostex 치수표 읽는 법 (key drawing https://www.fostex.jp/cms/wp-content/uploads/2015/09/Full_renge_size-800x480.jpg):
   *   B = 앞 플랜지 크기(표에는 φ로 적혀도 E > B 라 사각), E = 나사 원(PCD), C = 전체 깊이,
   *   G = 장착면(플랜지 뒷면)부터 깊이 (C − G ≈ 2~3.7mm = 플랜지 두께). 이 엔진은 G 를 씀.
   * Fostex 는 Q0(=Qts)·fs 를 규격표에 싣고, Vas·Xmax 는 T/S 표가 있는 Sol·NV2 계열에만 있음.
   * FE88-Sol·FE108-Sol 은 규격표 fs(100/70Hz) 와 T/S 표 fs(105.5/76.3Hz) 가 다름 → Vas 와 같은 T/S 표 값 사용.
   * Fostex Xmax 행은 "Voice Coil Overhang" 표기. MarkAudio SPLo 는 1W/2.83V 기준 표기가 없음.
   *
   * 출처 (2026-12 확인):
   *  Alpair5 v2   https://www.Lautsprechershop.de/pdf/markaudio/markaudio_alpair5_gen2.pdf  (MarkAudio 원본 PDF, 판매점 게시)
   *               φ100, 깊이 39(플랜지 6 → 뒤 33), PCD 90.5(나사 위치 비대칭). 구멍 미기재: 뒤 바스켓 φ78 → 80 추정
   *               fs 101.22, Qts 0.502, Vas 1.324L, SPLo 84.6dB, Xmax 3.0
   *  FE83En       https://www.fostex.jp/products/fe83en/   □83, 구멍 φ73, G 43.3, E 86. fs 165, Q0 0.84, 88dB/W. Vas·Xmax 없음
   *  FF85WK       https://www.fostex.jp/products/ff85wk/   □83, 구멍 φ73(노치), G 43.3, E 86. fs 115, Q0 0.55, 86.5dB. Vas·Xmax 없음
   *  W3-881SJF    https://www.tb-speaker.com/products/w3-881sjf
   *               PDF https://www.tb-speaker.com/uploads/files/1ac5b60d6146ddd033c9e395a2608793.pdf
   *               프레임 φ93, 플랜지 뒤 53, 바스켓 φ75, PCD 85. 치수는 도면 그림에만 있어 spc BH_sekkei 실측(φ94/76/53)으로 교차 확인 → 94 사용
   *               fs 100, Qts 0.39, Vas 1.89L, 88dB(1W/1m), Xmax 0.5
   *  FE88-Sol     https://www.fostex.jp/products/fe88-sol/  (도면 https://www.fostex.jp/cms/wp-content/uploads/2017/01/FE88-Sol_size.jpg)
   *               φ112, 구멍 φ90, 플랜지 뒤 57(도면 그림 값, 글자 확인 못 함), PCD 100, a=3.425cm
   *               T/S https://www.fostex.jp/cms/wp-content/uploads/2017/01/FE88Sol_OM_J.pdf : fs 105.5, Qts 0.45, Vas 2L, 87.5dB/W, Xmax 1.1
   *  Alpair6M v2  https://www.Lautsprechershop.de/pdf/markaudio/markaudio_alpair6m_gen2.pdf  φ114, 뒤 φ100 → 구멍 102 추정,
   *               깊이 51.6 기준면 불명 → 큰 쪽(51.6 + 플랜지 6.2 = 58). fs 63, Qts 0.38, Vas 4.8L, SPLo 85.4dB, Xmax 4
   *  5F/8422T01   https://www.scan-speak.dk/datasheet/pdf/5f-8422t01.pdf  φ67, 뒤 φ53.6 → 구멍 56 추정, 깊이 30, PCD 60.5
   *               (spc 표의 T03 은 잡지 부록판으로 데이터시트 없음 → T01 로 교체). fs 93, Qts 0.61, Vas 0.50L, 80dB(2.83V/1m), Xmax ±2
   *  FE103En      https://www.fostex.jp/products/fe103en/   □107, 구멍 φ93, G 43, E 115. fs 83, Q0 0.33, 89dB/W
   *  FE103NV2     https://www.fostex.jp/products/fe103nv2/  □107, 구멍 φ93, G 43.2, E 115. fs 91.8, Qts 0.46, Vas 4.3L, 88.5dB(1W/1m)
   *  FF105WK      https://www.fostex.jp/products/ff105wk/   □107, 구멍 φ93, G 48.8, E 115. fs 75, Q0 0.41, 88dB
   *  FE108-Sol    https://www.fostex.jp/products/fe108-sol/ φ128, 구멍 φ103, 깊이 46.5, PCD 115, a=4.0cm
   *               T/S https://www.fostex.jp/cms/wp-content/uploads/FE108SOL_OM_20200423_J.pdf : fs 76.3, Qts 0.34, Vas 5.36L, 90dB/W, Xmax 0.9
   *  Alpair7 MS   https://www.markaudio.com/wp-content/uploads/2019/06/Alpair-7MS-spec-final.pdf  φ122, 깊이 62.1(플랜지 4 → 58), PCD 112,
   *               구멍 미기재: 뒤 φ99 → 101 추정. fs 74.7, Qts 0.565, Vas 4.968L, SPLo 86.3dB, Xmax 4.5
   *  FE126En      https://www.fostex.jp/products/fe126en/   □117, 구멍 φ104, G 58.4, E 126. fs 83, Q0 0.30, 93dB/W
   *  FE126NV2     https://www.fostex.jp/products/fe126nv2/  □117, 구멍 φ104, G 57.5, E 126, a=4.6cm. fs 79.1, Qts 0.34, Vas 8.5L, 92dB
   *  FE166En      https://www.fostex.jp/products/fe166en/   □166, 구멍 φ146, G 72, E 174. fs 53, Q0 0.25, 94dB/W
   *  FE206En      https://www.fostex.jp/products/fe206en/   □208, 구멍 φ185, G 84.4, E 220. fs 45, Q0 0.19, 96dB/W
   */
  function ts(fs, qts, vas, spl, xmax) { return { fs: fs, qts: qts, vas: vas, spl: spl, xmax: xmax }; }
  var UNITS = [
    { id: 'alpair5v2', name: 'MarkAudio Alpair5 v2', sd: 28.27, frameD: 100, holeD: 80, unitDepth: 33, pcd: 90.5, est: { holeD: true }, ts: ts(101.22, 0.502, 1.324, 84.6, 3.0) },
    { id: 'fe83en', name: 'Fostex FE83En', sd: 28.27, frameD: 83, holeD: 73, unitDepth: 44, pcd: 86, square: true, ts: ts(165, 0.84, null, 88, null) },
    { id: 'ff85wk', name: 'Fostex FF85WK', sd: 28.27, frameD: 83, holeD: 73, unitDepth: 44, pcd: 86, square: true, ts: ts(115, 0.55, null, 86.5, null) },
    { id: 'w3-881sjf', name: 'TangBand W3-881SJF', sd: 32.0, frameD: 94, holeD: 76, unitDepth: 53, pcd: 85, ts: ts(100, 0.39, 1.89, 88, 0.5) },
    { id: 'alpair6m', name: 'MarkAudio Alpair6M v2', sd: 36.3, frameD: 114, holeD: 102, unitDepth: 58, est: { holeD: true }, ts: ts(63, 0.38, 4.8, 85.4, 4) },
    { id: 'fe88sol', name: 'Fostex FE88-Sol', sd: 36.85, frameD: 112, holeD: 90, unitDepth: 57, pcd: 100, ts: ts(105.5, 0.45, 2, 87.5, 1.1) },
    { id: '5f8422t01', name: 'ScanSpeak 5F/8422T01', sd: 15.2, frameD: 67, holeD: 56, unitDepth: 30, pcd: 60.5, est: { holeD: true }, ts: ts(93, 0.61, 0.5, 80, 2) },
    { id: 'fe103en', name: 'Fostex FE103En', sd: 50.27, frameD: 107, holeD: 93, unitDepth: 43, pcd: 115, square: true, ts: ts(83, 0.33, null, 89, null) },
    { id: 'fe103nv2', name: 'Fostex FE103NV2', sd: 50.27, frameD: 107, holeD: 93, unitDepth: 44, pcd: 115, square: true, ts: ts(91.8, 0.46, 4.3, 88.5, null) },
    { id: 'ff105wk', name: 'Fostex FF105WK', sd: 50.27, frameD: 107, holeD: 93, unitDepth: 49, pcd: 115, square: true, ts: ts(75, 0.41, null, 88, null) },
    { id: 'fe108sol', name: 'Fostex FE108-Sol', sd: 50.27, frameD: 128, holeD: 103, unitDepth: 47, pcd: 115, ts: ts(76.3, 0.34, 5.36, 90, 0.9) },
    { id: 'alpair7ms', name: 'MarkAudio Alpair7 MS', sd: 50.27, frameD: 122, holeD: 101, unitDepth: 58, pcd: 112, est: { holeD: true }, ts: ts(74.7, 0.565, 4.968, 86.3, 4.5) },
    { id: 'fe126en', name: 'Fostex FE126En', sd: 66.48, frameD: 117, holeD: 104, unitDepth: 59, pcd: 126, square: true, ts: ts(83, 0.30, null, 93, null) },
    { id: 'fe126nv2', name: 'Fostex FE126NV2', sd: 66.48, frameD: 117, holeD: 104, unitDepth: 58, pcd: 126, square: true, ts: ts(79.1, 0.34, 8.5, 92, null) },
    { id: 'fe166en', name: 'Fostex FE166En', sd: 132.73, frameD: 166, holeD: 146, unitDepth: 72, pcd: 174, square: true, ts: ts(53, 0.25, null, 94, null) },
    // 20cm 는 6칸이면 공기실·꺾임이 커서 깊이 부족/혼 과다 → 기본 5칸
    { id: 'fe206en', name: 'Fostex FE206En', sd: 206.12, frameD: 208, holeD: 185, unitDepth: 85, pcd: 220, square: true, N: 5, ts: ts(45, 0.19, null, 96, null) },
    { id: 'custom', name: '직접 입력', sd: null }
  ];
  // 예전 링크 호환 (목록에서 바뀐 이름)
  var UNIT_ALIASES = { alpair6: 'alpair6m', '5f8422t03': '5f8422t01', alpair7: 'alpair7ms' };

  // 칸당 K 기본값. 5·6·7칸은 spc kantan_kousiki 원문, 8칸은 원문에 없어 추정
  // (1.25 는 개구/스로트 비가 목표보다 작아 경고가 나므로 1.3 사용: 1.3^7 ≈ 6.3배)
  var K_DEFAULTS = { 5: 1.5, 6: 1.4, 7: 1.3, 8: 1.3 };
  var K_ESTIMATED = { 8: true };
  var THICKNESSES = [9, 12, 15, 18];
  var SHEETS = { '1220x2440': [1220, 2440], '910x1820': [910, 1820] };
  var KERF = 3;
  var C_RULE = 340;   // spc 1/4파장 경험칙에 쓰인 음속
  var C_PHYS = 343;   // 물리식(확대율 fc, 개구 한계, fx 물리 꺾임)에 쓰는 음속 (20℃). 총괄 지시로 343 통일
  // 자작나무 합판 추정 물성 (engineering-check §3, 보수적): 영률 9 GPa, 밀도 680 kg/m³, 푸아송비 0.3
  var PLY = { E: 9e9, rho: 680, nu: 0.3 };

  var RANGES = {
    sd: [5, 500], t: [8, 25], N: [5, 8], K: [1.15, 1.7], throat: [0.6, 1.0],
    chamber: [0.6, 1.6], ductRatio: [1.0, 2.0], ductLen: [0, 200],
    W: [60, 1200], D: [80, 1500], frameD: [20, 400], holeD: [15, 380], unitDepth: [5, 300],
    sheetW: [300, 3000], sheetH: [300, 3000],
    fs: [10, 500], qts: [0.05, 3], vas: [0.01, 500], spl: [60, 115], xmax: [0.1, 30]
  };
  var TS_KEYS = ['fs', 'qts', 'vas', 'spl', 'xmax'];
  var NAMES = {
    sd: ['실효 진동판 면적 Sd', 'cm²'], t: ['판 두께', 'mm'], N: ['칸 수 N', '칸'], K: ['확대 계수 K', ''],
    throat: ['스로트 조리개율', ''], chamber: ['공기실 배율', ''], ductRatio: ['덕트 면적 배율', ''], ductLen: ['덕트 길이', 'mm'],
    W: ['외형 폭 W', 'mm'], D: ['외형 깊이 D', 'mm'], frameD: ['프레임 외경', 'mm'], holeD: ['배플 구멍 지름', 'mm'],
    unitDepth: ['유닛 깊이', 'mm'], sheetW: ['판재 가로', 'mm'], sheetH: ['판재 세로', 'mm'],
    fs: ['공진 주파수 fs', 'Hz'], qts: ['Qts', ''], vas: ['Vas', 'L'], spl: ['능률', 'dB'], xmax: ['Xmax', 'mm']
  };

  function unitById(id) {
    id = UNIT_ALIASES[id] || id;
    for (var i = 0; i < UNITS.length; i++) if (UNITS[i].id === id) return UNITS[i];
    return null;
  }

  /** a (cm) = √(Sd/π) */
  function radiusCm(sd) { return Math.sqrt(sd / Math.PI); }

  /**
   * 직접 입력 유닛의 치수 추정 (보수적 = 실제보다 크게). 계수는 구경에 따라 줄어듦.
   *   8~9cm 실측(2.5a ≈ 80~86mm): W3-881SJF 프레임 94/79.8 = 1.18, FE88-Sol 112/85.6 = 1.31, 깊이 0.66~0.67
   *   16~20cm 실측(2.5a ≈ 162~203mm): FE166En 프레임 166/162.5 = 1.02, 깊이 72/162.5 = 0.44, 구멍 0.90; FE206En 1.03 / 0.42 / 0.91
   *   → 2.5a ≤ 85mm: 프레임 1.32, 구멍 1.08, 깊이 0.72 / 2.5a ≥ 160mm: 1.10, 0.95, 0.50 / 사이는 직선 보간
   */
  function estimateUnit(sd) {
    var d = 25 * radiusCm(sd); // 2.5a cm = 25a mm
    var u = Math.min(1, Math.max(0, (d - 85) / (160 - 85)));
    function lerp(a, b) { return a + (b - a) * u; }
    return { frameD: Math.ceil(d * lerp(1.32, 1.10)), holeD: Math.ceil(d * lerp(1.08, 0.95)), unitDepth: Math.ceil(d * lerp(0.72, 0.50)) };
  }

  /**
   * 배플 구멍 위에 남겨야 할 판 띠(내부 윗면 ~ 구멍 윗끝, mm).
   * 근거: 이 띠는 배플 윗변(천판 이음)과 구멍 사이에 남는 판으로, 홀쏘·지그소 가공 때 부러지지 않고
   * 천판과의 접착면이 남도록 판 두께 이상(최소 9mm). 구멍 아래쪽은 공기실 바닥(칸막이 P_k)이 배플 뒤를
   * 받치므로 띠가 필요 없고, 바닥 윗면과 3mm 만 띄움(HOLE_BOTTOM).
   */
  var HOLE_BOTTOM = 3;
  function holeMargin(t) { return Math.max(9, t); }
  /** 공기실 필요 높이 = max(구멍 + 위 띠 + 3, 프레임 − 2t + 6) */
  function chamberNeed(holeD, frameD, t) { return Math.max(holeD + holeMargin(t) + HOLE_BOTTOM, frameD - 2 * t + 6); }
  /**
   * 구멍 중심 높이(배플 윗변 = 내부 윗면에서). 허용 범위 [위 띠 + 구멍/2, hc − 3 − 구멍/2] 안에서 hc/2 에 가장 가까운 값.
   */
  function holeCenterY(hc, holeD, t) {
    var lo = holeMargin(t) + holeD / 2, hi = hc - HOLE_BOTTOM - holeD / 2;
    var y = hc / 2;
    if (y < lo) y = lo;
    if (y > hi) y = hi;
    return y;
  }

  /** 외형 폭 W 기본값: 진동판 기준 크기(2.5a)로 정하고, 프레임 + 양옆 판 + 여유 20mm 이상 */
  function defaultW(sd, frameD, t) {
    var nominal = 25 * radiusCm(sd) * 1.05;
    var w = Math.ceil((nominal * 1.7 + 2 * t) / 10) * 10;
    var minW = Math.ceil((frameD + 2 * t + 20) / 10) * 10;
    return Math.max(w, minW);
  }

  function num(v) {
    if (v === null || v === undefined || v === '') return NaN;
    return typeof v === 'number' ? v : parseFloat(v);
  }
  function fmtNum(v) { return String(Math.round(v * 100) / 100); }

  /** 입력을 정리하고 빈 칸은 기본값으로 채움. 범위 밖이면 범위 안으로 맞추고 notes 에 적음. D 가 비면 null (computeDesign 이 탐색) */
  function normalizeInput(raw) {
    raw = raw || {};
    var notes = [];
    var unitId = raw.unitId || 'alpair5v2';
    var unit = unitById(unitId);
    if (!unit) { unitId = 'custom'; unit = unitById('custom'); }
    unitId = unit.id;
    var sd = num(raw.sd);
    if (!(sd > 0)) sd = unit.sd || 28.27;
    // 목록 유닛이고 Sd 를 바꾸지 않았으면 데이터시트 치수 사용
    var useData = !!unit.sd && Math.abs(sd - unit.sd) < 0.006;
    var t = num(raw.t); if (!(t > 0)) t = 12;
    var est = estimateUnit(sd);
    var estimated = { frameD: false, holeD: false, unitDepth: false };
    var source = {};
    ['frameD', 'holeD', 'unitDepth'].forEach(function (k) {
      var v = num(raw[k]);
      if (v > 0) { source[k] = 'user'; estimated[k] = false; return; }
      if (useData) { v = unit[k]; source[k] = 'data'; estimated[k] = !!(unit.est && unit.est[k]); }
      else { v = est[k]; source[k] = 'estimate'; estimated[k] = true; }
      raw = Object.assign({}, raw); raw['_' + k] = v;
    });
    var frameD = num(raw.frameD) > 0 ? num(raw.frameD) : raw._frameD;
    var holeD = num(raw.holeD) > 0 ? num(raw.holeD) : raw._holeD;
    var unitDepth = num(raw.unitDepth) > 0 ? num(raw.unitDepth) : raw._unitDepth;
    var tsv = {}, tsSource = {};
    TS_KEYS.forEach(function (k) {
      var x = num(raw[k]);
      if (x > 0) { tsv[k] = x; tsSource[k] = 'user'; }
      else if (useData && unit.ts && unit.ts[k] != null) { tsv[k] = unit.ts[k]; tsSource[k] = 'data'; }
      else { tsv[k] = null; tsSource[k] = null; }
    });
    var N = Math.round(num(raw.N)); if (!(N > 0)) N = (useData && unit.N) || 6;
    N = Math.min(RANGES.N[1], Math.max(RANGES.N[0], N));
    var K = num(raw.K); var autoK = false;
    if (!(K > 0)) { K = K_DEFAULTS[N]; autoK = true; }
    var throat = num(raw.throat); if (!(throat > 0)) throat = 0.8;
    var chamber = num(raw.chamber); if (!(chamber > 0)) chamber = 1.0;
    var W = num(raw.W), autoW = false; if (!(W > 0)) { W = defaultW(sd, frameD, t); autoW = true; }
    var D = num(raw.D); if (!(D > 0)) D = null;
    var type = raw.type === 'DDBH' ? 'DDBH' : 'BH';
    var ductRatio = num(raw.ductRatio); if (!(ductRatio > 0)) ductRatio = 1.5;
    var ductLen = num(raw.ductLen); if (!(ductLen >= 0)) ductLen = 100;
    var sheetW = num(raw.sheetW), sheetH = num(raw.sheetH);
    if (!(sheetW > 0) || !(sheetH > 0)) { sheetW = 1220; sheetH = 2440; }
    var kerf = num(raw.kerf); if (!(kerf >= 0)) kerf = KERF;

    var v = { unitId: unitId, unitName: unit.name, square: !!(useData && unit.square), sd: sd, t: t,
      frameD: frameD, holeD: holeD, unitDepth: unitDepth,
      type: type, N: N, K: K, throat: throat, chamber: chamber, W: W, D: D,
      ductRatio: ductRatio, ductLen: ductLen, sheetW: sheetW, sheetH: sheetH, kerf: kerf,
      pcd: useData && unit.pcd ? unit.pcd : null,
      fs: tsv.fs, qts: tsv.qts, vas: tsv.vas, spl: tsv.spl, xmax: tsv.xmax };
    Object.keys(RANGES).forEach(function (key) {
      if (v[key] === null || v[key] === undefined) return;
      var r = RANGES[key], nm = NAMES[key];
      if (v[key] < r[0]) { notes.push(nm[0] + '은(는) ' + r[0] + nm[1] + ' 이상이어야 해서 ' + r[0] + nm[1] + '에 맞춰 계산했습니다.'); v[key] = r[0]; }
      if (v[key] > r[1]) { notes.push(nm[0] + '은(는) ' + r[1] + nm[1] + ' 이하여야 해서 ' + r[1] + nm[1] + '에 맞춰 계산했습니다.'); v[key] = r[1]; }
    });
    v.estimated = estimated;
    v.source = source;
    v.tsSource = tsSource;
    v.auto = { W: autoW, D: D === null, K: autoK };
    v.kEstimated = !!K_ESTIMATED[N] && Math.abs(v.K - K_DEFAULTS[N]) < 1e-9;
    v.notes = notes;
    return v;
  }

  function r2s(x) { return (Math.round(x * 100) / 100).toFixed(2); }

  /** 혼 길이 권장 범위 (m) — 유닛 구경(cm) ≈ round(2.5a) */
  function hornLengthRange(diamCm, type) {
    if (type === 'DDBH') return [1.0, 2.0];
    if (diamCm <= 6) return [1.0, 1.8];
    if (diamCm <= 9) return [1.4, 2.2];
    if (diamCm <= 11) return [1.5, 2.4];
    return [1.6, 2.6];
  }

  /** 단순 선반(shelf) 배치. pieces: [{label, w, h}] (w,h mm). 판재는 긴 변을 가로로 눕힘 */
  function shelfLayout(pieces, sheetA, sheetB, kerf) {
    var SW = Math.max(sheetA, sheetB), SH = Math.min(sheetA, sheetB);
    var items = pieces.map(function (p) {
      return { label: p.label, name: p.name, L: Math.max(p.w, p.h), S: Math.min(p.w, p.h) };
    });
    var tooBig = [];
    items = items.filter(function (it) {
      if (it.L <= SW && it.S <= SH) return true;
      tooBig.push(it); return false;
    });
    items.sort(function (p, q) { return (q.S - p.S) || (q.L - p.L); });
    var sheets = [];
    items.forEach(function (it) {
      var placed = false;
      for (var s = 0; s < sheets.length && !placed; s++) {
        var sh = sheets[s];
        for (var r = 0; r < sh.shelves.length && !placed; r++) {
          var row = sh.shelves[r];
          if (it.S <= row.h && row.xUsed + it.L <= SW) {
            sh.placements.push({ label: it.label, name: it.name, x: row.xUsed, y: row.y, w: it.L, h: it.S });
            row.xUsed += it.L + kerf; placed = true;
          }
        }
        if (!placed && sh.yNext + it.S <= SH) {
          var nr = { y: sh.yNext, h: it.S, xUsed: it.L + kerf };
          sh.shelves.push(nr); sh.yNext += it.S + kerf;
          sh.placements.push({ label: it.label, name: it.name, x: 0, y: nr.y, w: it.L, h: it.S });
          placed = true;
        }
      }
      if (!placed) {
        sheets.push({ shelves: [{ y: 0, h: it.S, xUsed: it.L + kerf }], yNext: it.S + kerf,
          placements: [{ label: it.label, name: it.name, x: 0, y: 0, w: it.L, h: it.S }] });
      }
    });
    var sheetArea = SW * SH;
    var out = sheets.map(function (sh) {
      var used = sh.placements.reduce(function (s, p) { return s + p.w * p.h; }, 0);
      return { placements: sh.placements, usage: used / sheetArea };
    });
    return { sheetW: SW, sheetH: SH, kerf: kerf, sheets: out, count: out.length, tooBig: tooBig };
  }

  function rectsOverlap(a, b, eps) {
    eps = eps || 1e-6;
    return a.x0 < b.x1 - eps && b.x0 < a.x1 - eps && a.y0 < b.y1 - eps && b.y0 < a.y1 - eps;
  }

  /** 축 정렬 선분이 사각형의 열린 내부(경계 제외)를 지나는지 */
  function segmentHitsRect(p, q, r, eps) {
    eps = eps || 1e-6;
    var x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]);
    var y0 = Math.min(p[1], q[1]), y1 = Math.max(p[1], q[1]);
    return x0 < r.x1 - eps && x1 > r.x0 + eps && y0 < r.y1 - eps && y1 > r.y0 + eps;
  }

  /**
   * 외형 깊이 D 기본값 탐색: 10mm 씩 늘려 가며
   *   빨강 없음 + 혼 길이 ≥ 권장 하한 + 0.05m + 주황 없음(추정 치수 확인 경고 제외) 인 가장 작은 D.
   * 없으면 빨강 없음 + 혼 길이 조건만 맞는 가장 작은 D, 그것도 없으면 빨강 없는 가장 작은 D.
   */
  function searchDepth(inp) {
    var lo = hornLengthRange(Math.round(2.5 * radiusCm(inp.sd)), inp.type)[0] + 0.05;
    var fallbackLen = null, fallbackAny = null;
    var start = Math.max(RANGES.D[0], Math.ceil((inp.frameD + 2 * inp.t) / 10) * 10);
    for (var D = start; D <= RANGES.D[1]; D += 10) {
      var r = core(Object.assign({}, inp, { D: D }), true);
      if (r.fatal) continue;
      var bad = r.checks.some(function (c) { return c.level === 'bad'; });
      if (bad) continue;
      if (fallbackAny === null) fallbackAny = D;
      if (r.Lm < lo) continue;
      if (fallbackLen === null) fallbackLen = D;
      var warn = r.checks.some(function (c) { return c.level === 'warn' && !c.estOnly && !c.searchIgnore; });
      if (!warn) { inp.depthFound = true; return D; }
      if (r.Lm > lo + 1.5) break;
    }
    inp.depthFound = false;
    return fallbackLen || fallbackAny || Math.ceil((inp.frameD * 3.2 + 2 * inp.t) / 10) * 10;
  }

  /** 공기실이 차지하는 칸 수 k (core 와 같은 규칙). 못 만들면 0 */
  function chamberK(inp, W) {
    var t = inp.t, Wi = W - 2 * t, y = 0, need = chamberNeed(inp.holeD, inp.frameD, t);
    for (var i = 1; i < inp.N; i++) {
      var h = Math.max(1, Math.round(inp.sd * inp.throat * Math.pow(inp.K, i - 1) * 100 / Wi));
      if (i >= 3 && i % 2 === 1 && y + h >= need) return i;
      y += h + t;
    }
    return 0;
  }

  /**
   * 외형 폭 W 자동값: 기본식 값에서 시작해, 공기실이 칸 3개(k=3) 안에 들어가지 않으면
   * 10mm 씩 줄여 봄(폭이 좁을수록 칸이 높아짐). 하한 = max(프레임, 구멍) + 2t (유닛이 안 폭에 들어가는 최소).
   */
  function searchWidth(inp) {
    var minW = Math.ceil((Math.max(inp.frameD, inp.holeD) + 2 * inp.t) / 10) * 10;
    for (var W = inp.W; W >= minW; W -= 10) if (chamberK(inp, W) === 3) return W;
    return inp.W;
  }

  function mm1(x) { return String(Math.round(x * 10) / 10); }

  /** 공기실을 밀폐 상자로 본 유닛 공진 상승 (근사): fc = fs√(1+Vas/Va), Qtc = Qts√(1+Vas/Va) */
  function closedBoxRise(fs, qts, vas, va) {
    var k = Math.sqrt(1 + vas / va);
    return { ratio: vas / va, factor: k, fc: fs * k, qtc: qts * k };
  }

  /**
   * 단순 지지 직사각형 판의 첫 공진 (근사, engineering-check §3)
   *   f = (π/2)(1/a² + 1/b²)√(D/(ρh)),  D = E h³ / (12(1−ν²))
   * a, b, h: mm. 물성은 자작합판 추정값 PLY.
   */
  function plateFreq(aMm, bMm, hMm, mat) {
    mat = mat || PLY;
    var a = aMm / 1000, b = bMm / 1000, h = hMm / 1000;
    var Dflex = mat.E * h * h * h / (12 * (1 - mat.nu * mat.nu));
    return Math.PI / 2 * (1 / (a * a) + 1 / (b * b)) * Math.sqrt(Dflex / (mat.rho * h));
  }

  /**
   * 세 변 단순 지지 + 한 변 자유(SS-SS-SS-F) 직사각형 판의 첫 진동수 (Lévy 해, 정확해를 수치로 풂).
   *   aMm: 마주 보는 두 단순 지지 변 사이 거리(칸막이에서는 측판 사이 = 안 폭 Wi)
   *   bMm: 나머지 방향 길이(한쪽 끝 단순 지지, 다른 끝 자유)
   * W = sin(πx/a)·Y(y), Ω² = ω²ρh/D, k = π/a. y=0 단순 지지(Y = Y'' = 0), y=b 자유
   * (Y'' − νk²Y = 0, Y''' − (2−ν)k²Y' = 0). 특성식의 가장 작은 근을 이분법으로 찾음.
   * 검증: 정사각형(ν = 0.3) λ = ωa²√(ρh/D) = 11.68 — A. W. Leissa, "Vibration of Plates", NASA SP-160 (1969),
   *   SS-SS-SS-F 정사각형 표값 11.68 과 같음(engine.test.js 에서 확인). 아주 긴 판은 π²(띠) 근처로 수렴.
   */
  function plateFreqSSSF(aMm, bMm, hMm, mat) {
    mat = mat || PLY;
    var a = aMm / 1000, b = bMm / 1000, h = hMm / 1000, nu = mat.nu;
    var Dflex = mat.E * h * h * h / (12 * (1 - nu * nu));
    var k = Math.PI / a, k2 = k * k;
    function det(Om) {
      var al = Math.sqrt(Om + k2), ch = Math.cosh(al * b), th = Math.tanh(al * b);
      if (Om > k2) {
        var be = Math.sqrt(Om - k2), P = Om - (1 - nu) * k2, Q = Om + (1 - nu) * k2;
        // α P² sinβb coshαb − β Q² sinhαb cosβb, coshαb 로 나눔
        return al * P * P * Math.sin(be * b) - be * Q * Q * th * Math.cos(be * b);
      }
      var ga = Math.sqrt(Math.max(1e-12, k2 - Om));
      // (α²−νk²)sinhαb·γ(γ²−(2−ν)k²)coshγb − (γ²−νk²)sinhγb·α(α²−(2−ν)k²)coshαb, coshαb 로 나눔
      return (al * al - nu * k2) * th * ga * (ga * ga - (2 - nu) * k2) * Math.cosh(ga * b) -
        (ga * ga - nu * k2) * Math.sinh(ga * b) * al * (al * al - (2 - nu) * k2);
    }
    var lo = 0.3 * k2, step = 0.002 * k2, prev = det(lo), x = lo, root = null;
    for (var i = 0; i < 20000 && root === null; i++) {
      var nx = x + step, v = det(nx);
      if (isFinite(prev) && isFinite(v) && prev * v <= 0) {
        var l = x, r = nx, fl = prev;
        for (var it = 0; it < 60; it++) { var m = (l + r) / 2, fm = det(m); if (fl * fm <= 0) r = m; else { l = m; fl = fm; } }
        root = (l + r) / 2;
      }
      x = nx; prev = v;
    }
    if (root === null) return plateFreq(aMm, bMm, hMm, mat); // 안전장치
    return root * Math.sqrt(Dflex / (mat.rho * h)) / (2 * Math.PI); // ω = Ω·√(D/ρh)
  }

  /** 구간 [lo,hi] 에서 지지 구간(supports: [[s0,s1]...]) 을 뺀 자유 구간 목록 */
  function freeSpans(lo, hi, supports) {
    var s = supports.filter(function (p) { return p[1] > lo && p[0] < hi; }).sort(function (p, q) { return p[0] - q[0]; });
    var out = [], cur = lo;
    s.forEach(function (p) { if (p[0] > cur) out.push([cur, p[0]]); cur = Math.max(cur, p[1]); });
    if (hi > cur) out.push([cur, hi]);
    return out;
  }

  /**
   * 각 판의 가장 큰 무지지 구간과 첫 공진(근사).
   *  측판: 접착된 판(천·지판, 배플, 뒷판, 칸막이, 공기실 뒷벽, 덕트판)을 장애물로 보고, 장애물과 겹치지 않는 사각형 중 공진이 가장 낮은 것.
   *  배플·뒷판: 맞닿은 칸막이 줄 사이 띠(폭 Wi), 네 변 단순 지지. 천·지판: Wi × Di, 네 변 단순 지지.
   *  칸막이·공기실 뒷벽·덕트판: 양옆(측판)과 붙은 한쪽 끝은 단순 지지, 꺾임 틈(또는 스로트·덕트 입구) 쪽 끝은 자유 → SS-SS-SS-F.
   *  칸막이 등 내부 판의 울림은 상자 밖보다 혼 안으로 나가지만, 소리를 탁하게 하므로 판정에 넣음.
   *  측판의 개구 쪽 끝(자유 변)은 지지로 보므로 그 부분은 실제보다 조금 높게 나올 수 있음(근사).
   */
  function plateAnalysis(r, inp) {
    var t = inp.t, Wi = r.Wi, Di = r.Di, Hi = r.Hi, out = [];
    function add(name, a, b) { if (a > 1 && b > 1) out.push({ name: name, a: Math.max(a, b), b: Math.min(a, b), f: plateFreq(a, b, t), edges: '네 변 지지' }); }
    function addF(name, width, len) { if (width > 1 && len > 1) out.push({ name: name, a: width, b: len, f: plateFreqSSSF(width, len, t), edges: '한 끝 자유' }); }
    // 측판
    var obs = r.panels.map(function (p) { return { x0: p.x0 + t, x1: p.x1 + t, y0: p.y0 + t, y1: p.y1 + t }; });
    var W0 = inp.D, H0 = r.H;
    var xs = [0, W0], ys = [0, H0];
    obs.forEach(function (o) { xs.push(o.x0, o.x1); ys.push(o.y0, o.y1); });
    function uniq(a, max) { return a.map(function (v) { return Math.min(max, Math.max(0, v)); }).sort(function (p, q) { return p - q; }).filter(function (v, i, arr) { return i === 0 || v !== arr[i - 1]; }); }
    xs = uniq(xs, W0); ys = uniq(ys, H0);
    var best = null;
    for (var i = 0; i < xs.length; i++) for (var j = i + 1; j < xs.length; j++) {
      for (var u = 0; u < ys.length; u++) for (var v = u + 1; v < ys.length; v++) {
        var rc = { x0: xs[i], x1: xs[j], y0: ys[u], y1: ys[v] };
        var a = rc.x1 - rc.x0, b = rc.y1 - rc.y0;
        var f = plateFreq(a, b, t);
        if (best && f >= best.f) continue;
        var hit = false;
        for (var o = 0; o < obs.length && !hit; o++) if (rectsOverlap(rc, obs[o])) hit = true;
        if (hit) break; // 위로 더 키워도 같은 장애물에 걸림
        best = { a: a, b: b, f: f };
      }
    }
    if (best) out.push({ name: '측판', a: Math.max(best.a, best.b), b: Math.min(best.a, best.b), f: best.f, edges: '접착선 사이' });
    // 배플·뒷판 (가로 Wi 띠)
    var frontOpen = r.opening.side === 'front' ? r.opening.height : 0, backOpen = r.opening.side === 'back' ? r.opening.height : 0;
    var bSup = [], kSup = [];
    r.panels.forEach(function (p) {
      if (p.id === 'baffle' || p.id === 'back' || p.id === 'top' || p.id === 'bottom') return;
      if (p.x0 === 0) bSup.push([p.y0, p.y1]);
      if (p.x1 === Di) kSup.push([p.y0, p.y1]);
    });
    freeSpans(0, Hi - frontOpen, bSup).forEach(function (s) { add('배플', Wi, s[1] - s[0]); });
    freeSpans(0, Hi - backOpen, kSup).forEach(function (s) { add('뒷판', Wi, s[1] - s[0]); });
    add('천판', Wi, Di); add('지판', Wi, Di);
    r.partitions.forEach(function (p) { addF('칸막이 P' + p.i + ' (내부)', Wi, p.len); });
    addF('공기실 뒷벽 (내부)', Wi, r.hc - r.channels[0].yB);
    if (r.duct && r.duct.rect) addF('덕트판 (내부)', Wi, r.duct.rect.x1 - r.duct.rect.x0);
    // 판마다 가장 낮은 값만 남김
    var byName = {};
    out.forEach(function (p) { var key = p.name.replace(/ P\d+/, ''); if (!byName[key] || p.f < byName[key].f) byName[key] = p; });
    return Object.keys(byName).map(function (k2) { return byName[k2]; }).sort(function (p, q) { return p.f - q.f; });
  }

  function computeDesign(rawInput) {
    var inp = normalizeInput(rawInput);
    if (inp.auto.W) inp.W = searchWidth(inp);
    if (inp.D === null) inp.D = searchDepth(inp); else inp.depthFound = null;
    return core(inp, false);
  }

  function core(inp, quick) {
    var t = inp.t, sd = inp.sd, N = inp.N, K = inp.K;
    var res = {
      input: inp, ok: true, fatal: false, errors: [], checks: [], notes: inp.notes.slice()
    };
    function fatal(msg) { res.ok = false; res.fatal = true; res.errors.push(msg); return res; }
    var C = res.checks;

    var a = radiusCm(sd);
    res.a = a;
    res.diameterCm = Math.round(2.5 * a);
    var Wi = inp.W - 2 * t, Di = inp.D - 2 * t;
    res.Wi = Wi; res.Di = Di;
    if (Wi <= 20) return fatal('외형 폭 W가 너무 작습니다. 판 두께 2장을 빼면 안 폭이 거의 없습니다.');
    if (Di <= 40) return fatal('외형 깊이 D가 너무 작습니다.');

    // 1) 칸 높이
    var S1n = sd * inp.throat;
    res.S1nominal = S1n;
    var ch = [];
    var y = 0, i;
    for (i = 1; i <= N; i++) {
      var Sn = S1n * Math.pow(K, i - 1);
      var h = Math.max(1, Math.round(Sn * 100 / Wi));
      var c = { i: i, nominal: Sn, h: h, area: h * Wi / 100, yT: y, yB: y + h };
      c.yc = (c.yT + c.yB) / 2;
      c.dir = (i % 2 === 1) ? 'back' : 'front';
      ch.push(c);
      y = c.yB + t;
    }
    for (i = 0; i < N; i++) ch[i].ratio = i === 0 ? null : ch[i].area / ch[i - 1].area;
    var Hi = ch[N - 1].yB, H = Hi + 2 * t;
    res.channels = ch; res.Hi = Hi; res.H = H;
    res.throatArea = ch[0].area;

    // 2) 공기실
    var Vc = sd / 25 * inp.chamber;
    res.Vc = Vc;
    // 필요 높이 = max(구멍 + 위 띠 max(9,t) + 아래 3, 프레임 − 2t + 6)  (chamberNeed 참고)
    var need = chamberNeed(inp.holeD, inp.frameD, t);
    res.chamberNeed = need;
    res.holeMargin = holeMargin(t);
    var k = 0;
    // 사양 변경: k 는 3 이상 (k=1 이면 스로트와 공기실 사이 벽이 없어짐)
    for (var j = 3; j <= N; j += 2) { if (ch[j - 1].yB >= need) { k = j; break; } }
    if (!k || k >= N) {
      return fatal('유닛을 달 공기실 높이(' + need + 'mm 이상)를 칸 ' + (N - 1) + '개 안에서 만들 수 없습니다. 칸들이 너무 낮기 때문입니다. ' +
        '외형 폭 W를 줄이거나(칸이 높아짐), 칸 수 N·확대 계수 K·조리개율을 키우세요.');
    }
    var hc = ch[k - 1].yB;
    var dc = Math.round(Vc * 1e6 / (Wi * hc));
    res.k = k; res.hc = hc; res.dc = dc;
    res.chamberActual = dc * hc * Wi / 1e6;
    if (dc + t >= Di) return fatal('외형 깊이 D가 공기실 깊이(' + dc + 'mm)보다 충분히 크지 않습니다. 깊이를 늘리세요.');

    // 3) 크로스오버 (반올림 뒤 실제 스로트 면적 사용)
    res.fx = res.throatArea / Vc * 10;                       // 나가오카 경험식 10·S0/Va
    res.fxPhys = C_PHYS * (res.throatArea / 1e4) / (2 * Math.PI * Vc / 1000); // 물리 꺾임 c·S0/(2πV) (physics-check)

    // 4) 꺾임 간격, 칸막이
    var g = [];
    for (i = 1; i < N; i++) g[i] = Math.round((ch[i - 1].h + ch[i].h) / 2);
    res.gaps = g;
    var fl = function (n) { return n <= k ? dc + t : 0; };
    var parts = [];
    for (i = 1; i < N; i++) {
      var x0, x1, odd = i % 2 === 1;
      if (i < k) { if (odd) { x0 = dc + t; x1 = Di - g[i]; } else { x0 = dc + t + g[i]; x1 = Di; } }
      else if (i === k) { x0 = 0; x1 = Di - g[i]; }
      else { if (odd) { x0 = 0; x1 = Di - g[i]; } else { x0 = g[i]; x1 = Di; } }
      parts.push({ i: i, x0: x0, x1: x1, y0: ch[i - 1].yB, y1: ch[i - 1].yB + t, len: x1 - x0, gap: g[i],
        gapSide: odd ? 'back' : 'front' });
    }
    res.partitions = parts;
    for (i = 0; i < N; i++) ch[i].gap = i < N - 1 ? g[i + 1] : null;

    // 5) 개구, 덕트
    var last = ch[N - 1];
    var side = N % 2 === 0 ? 'front' : 'back';
    var opening = { side: side, mouthArea: last.area, height: last.h, area: last.area };
    var duct = null;
    if (inp.type === 'DDBH') {
      var Ad = Math.min(sd * inp.ductRatio, last.area * 0.5);
      var hd = Math.max(1, Math.round(Ad * 100 / Wi));
      duct = { targetArea: Ad, h: hd, area: hd * Wi / 100, len: inp.ductLen, rect: null };
      if (inp.ductLen > 0) {
        duct.rect = side === 'front'
          ? { x0: 0, x1: inp.ductLen, y0: Hi - hd - t, y1: Hi - hd }
          : { x0: Di - inp.ductLen, x1: Di, y0: Hi - hd - t, y1: Hi - hd };
      }
      opening.height = hd; opening.area = duct.area;
    }
    opening.y0 = Hi - opening.height; opening.y1 = Hi;
    res.opening = opening; res.duct = duct;

    // 6) 판 (측면 단면 사각형)
    var frontOpen = side === 'front' ? opening.height : 0;
    var backOpen = side === 'back' ? opening.height : 0;
    var panels = [
      { id: 'top', name: '천판', x0: -t, x1: Di + t, y0: -t, y1: 0 },
      { id: 'bottom', name: '지판', x0: -t, x1: Di + t, y0: Hi, y1: Hi + t },
      { id: 'baffle', name: '배플', x0: -t, x1: 0, y0: 0, y1: Hi - frontOpen },
      { id: 'back', name: '뒷판', x0: Di, x1: Di + t, y0: 0, y1: Hi - backOpen },
      { id: 'cwall', name: '공기실 뒷벽', x0: dc, x1: dc + t, y0: ch[0].yB, y1: hc }
    ];
    parts.forEach(function (p) {
      panels.push({ id: 'P' + p.i, name: '칸막이 P' + p.i, x0: p.x0, x1: p.x1, y0: p.y0, y1: p.y1 });
    });
    if (duct && duct.rect) panels.push({ id: 'duct', name: '덕트판', x0: duct.rect.x0, x1: duct.rect.x1, y0: duct.rect.y0, y1: duct.rect.y1 });
    res.panels = panels;
    res.outline = { x0: -t, x1: Di + t, y0: -t, y1: Hi + t };

    // 7) 혼 경로 (중심선)
    var pts = [[dc, ch[0].yc]];
    var turnX = [];
    for (i = 1; i < N; i++) {
      var tx = (i % 2 === 1) ? Di - g[i] / 2 : fl(i) + g[i] / 2;
      turnX[i] = tx;
      pts.push([tx, ch[i - 1].yc]); pts.push([tx, ch[i].yc]);
    }
    var outerX = side === 'front' ? -t : Di + t;
    if (duct) {
      // 사양 변경: DDBH 는 배플(뒷판)이 덕트 높이까지 내려오므로, 덕트판 끝을 돌아 덕트 중심 높이로 내려간 뒤 밖으로 나감
      var xd = side === 'front' ? inp.ductLen + duct.h / 2 : Di - inp.ductLen - duct.h / 2;
      var yd = Hi - duct.h / 2;
      pts.push([xd, last.yc]); pts.push([xd, yd]); pts.push([outerX, yd]);
      duct.turnX = xd;
    } else {
      pts.push([outerX, last.yc]);
    }
    var cum = [0], L = 0;
    for (i = 1; i < pts.length; i++) {
      L += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
      cum.push(L);
    }
    res.path = pts; res.pathCum = cum; res.L = L; res.Lm = L / 1000;
    res.turnX = turnX;

    // 칸별 직선 통로 길이 (위·아래 판이 모두 있는 구간) + 중심선 구간
    for (i = 1; i <= N; i++) {
      var up = i === 1 ? { x0: 0, x1: Di } : parts[i - 2];
      var dn = i === N ? { x0: 0, x1: Di } : parts[i - 1];
      var c2 = ch[i - 1];
      c2.straight = Math.min(up.x1, dn.x1) - Math.max(up.x0, dn.x0);
      c2.s0 = i === 1 ? 0 : (cum[2 * i - 3] + cum[2 * i - 2]) / 2;
      c2.s1 = i === N ? L : (cum[2 * i - 1] + cum[2 * i]) / 2;
      c2.centerLen = c2.s1 - c2.s0;
      c2.sMid = (c2.s0 + c2.s1) / 2;
      // 칸별 10cm당 확대 계수 환산 (앞 칸 중심 → 이 칸 중심)
      c2.k10 = i === 1 ? null : Math.pow(c2.area / ch[i - 2].area, 100 / (c2.sMid - ch[i - 2].sMid));
    }

    // 8) 외형
    res.outer = { W: inp.W, H: H, D: inp.D };
    res.outerVolume = inp.W * H * inp.D / 1e6;
    var yc = holeCenterY(hc, inp.holeD, t);
    res.unitCenter = { x: inp.W / 2, y: t + yc }; // 정면도 외형 좌표(위에서)
    res.holeCenter = { fromBaffleTop: yc, fromOuterTop: t + yc, fromBaffleSide: Wi / 2 };

    // 9) 저역 지표, 확대율
    var Lm = res.Lm;
    var mouthRatio = last.area / ch[0].area;
    res.mouthRatio = mouthRatio;
    res.fQuarter = C_RULE / (4 * Lm);                 // 1/4파장 기준 (spc 경험칙)
    res.fLow = res.fQuarter;                          // 예전 이름 호환
    res.flareM = Math.log(mouthRatio) / Lm;           // 1/m (양끝 기준)
    res.fcFlare = C_PHYS * res.flareM / (4 * Math.PI);
    res.k10 = Math.pow(mouthRatio, 1 / (L / 100));    // 10cm당 확대 계수
    res.k10Range = [1.05, 1.12];
    var SNm2 = last.area / 1e4;
    res.fMouth = C_PHYS / (2 * Math.sqrt(Math.PI * SNm2));   // 개구 둘레 = 파장 (자유 공간 4π)
    res.fMouthFloor = res.fMouth / Math.SQRT2;              // 바닥 위 (2π)
    // 단면적 그래프: 계단 + 양끝(S1, S_N, L) 기준 지수 곡선
    var curve = [];
    for (i = 0; i <= 60; i++) { var s = L * i / 60; curve.push([s, ch[0].area * Math.exp(res.flareM * s / 1000)]); }
    res.areaProfile = {
      steps: ch.map(function (c3) { return { i: c3.i, s0: c3.s0, s1: c3.s1, mid: c3.sMid, area: c3.area }; }),
      curve: curve, flare: res.flareM / 1000
    };

    // 10) 점검 (src: 근거 표시)
    var estF = inp.estimated.frameD, estDp = inp.estimated.unitDepth;
    var sqNote = inp.square ? ' 사각 프레임(한 변 ' + inp.frameD + 'mm)이며 고정 나사는 모서리 쪽' + (inp.pcd ? ' 나사 원 φ' + inp.pcd + ' 위' : '') + '에 있습니다.' : '';
    if (inp.frameD > Wi) {
      C.push({ id: 'frame', level: 'bad', src: '제작', label: '유닛이 상자 폭 안에 들어가는가', value: inp.frameD + ' / ' + Wi + ' mm',
        msg: '유닛 프레임(' + inp.frameD + 'mm)이 안 폭(' + Wi + 'mm)보다 큽니다. 외형 폭 W를 늘리세요.' + sqNote });
    } else if (estF) {
      C.push({ id: 'frame', level: 'warn', estOnly: true, src: '제작', label: '유닛이 상자 폭 안에 들어가는가', value: inp.frameD + ' / ' + Wi + ' mm (추정)',
        msg: '추정 치수로는 들어갑니다. 프레임 외경을 실제 유닛이나 데이터시트로 확인해 넣으세요.' });
    } else {
      C.push({ id: 'frame', level: 'ok', src: '제작', label: '유닛이 상자 폭 안에 들어가는가', value: inp.frameD + ' / ' + Wi + ' mm',
        msg: '유닛 프레임이 안 폭 안에 들어갑니다.' + sqNote });
    }
    if (inp.holeD > Wi) {
      C.push({ id: 'hole', level: 'bad', src: '제작', label: '배플 구멍 크기', value: '구멍 ' + inp.holeD + ' / 안 폭 ' + Wi + ' mm', msg: '구멍이 상자 안 폭보다 커서 측판을 파고듭니다. 구멍 지름을 확인하거나 외형 폭 W를 늘리세요.' });
    } else if (inp.holeD >= inp.frameD) {
      C.push({ id: 'hole', level: 'warn', src: '제작', label: '배플 구멍 크기', value: '구멍 ' + inp.holeD + ' ≥ 프레임 ' + inp.frameD + ' mm', msg: '구멍이 프레임보다 크면 유닛을 고정할 수 없습니다. 입력값(구멍 지름·프레임 외경)을 확인하세요.' });
    } else {
      C.push({ id: 'hole', level: 'ok', src: '제작', label: '배플 구멍 크기', value: '구멍 φ' + inp.holeD + ' (위 띠 ' + mm1(res.holeCenter.fromBaffleTop - inp.holeD / 2) + ' mm · 아래 ' + mm1(hc - res.holeCenter.fromBaffleTop - inp.holeD / 2) + ' mm)', msg: '구멍이 프레임보다 작고 안 폭 안에 들어갑니다. 구멍 위로 판 ' + holeMargin(t) + 'mm 이상이 남고, 아래는 공기실 바닥이 받칩니다.' });
    }
    var room = dc - (inp.unitDepth - t);
    res.magnetRoom = room;
    var estTag = estDp ? ' (추정 깊이 기준 — 실측을 넣으세요)' : '';
    C.push(room < 0
      ? { id: 'magnet', level: 'bad', src: '제작', label: '유닛 자석과 공기실 뒷벽 간격', value: (-room) + ' mm 겹침' + (estDp ? ' (추정)' : ''),
        msg: '자석이 공기실 뒷벽에 닿습니다: ' + (-room) + 'mm 겹침' + estTag + '. 외형 폭 W를 줄여 공기실을 칸 3개 안에 넣거나, 공기실 배율을 키우세요.' }
      : room < 5
      ? { id: 'magnet', level: 'warn', src: '제작', label: '유닛 자석과 공기실 뒷벽 간격', value: room + ' mm' + (estDp ? ' (추정)' : ''),
        msg: '자석과 뒷벽 사이가 5mm 미만입니다' + estTag + '. 공기실 배율을 키우거나 유닛 깊이를 확인하세요.' }
      : estDp
        ? { id: 'magnet', level: 'warn', estOnly: true, src: '제작', label: '유닛 자석과 공기실 뒷벽 간격', value: room + ' mm 여유 (추정)',
          msg: '추정 깊이로는 닿지 않습니다. 유닛 깊이를 데이터시트로 확인하세요.' }
        : { id: 'magnet', level: 'ok', src: '제작', label: '유닛 자석과 공기실 뒷벽 간격', value: room + ' mm 여유',
          msg: '유닛 뒤쪽이 공기실 뒷벽에 닿지 않습니다.' });
    if (k >= 5) C.push({ id: 'chamberShape', level: 'info', src: '제작', label: '공기실 모양', value: '칸 ' + k + '개 높이, 깊이 ' + dc + 'mm',
      msg: '공기실이 칸 ' + k + '개에 걸쳐 높고 얕습니다. 외형 폭 W를 10~20mm 줄이면 칸이 높아져 칸 3개 안에 들어갈 수 있습니다.' });
    var flangeTop = t + res.holeCenter.fromBaffleTop - inp.frameD / 2; // 외형 윗면에서 플랜지 윗끝까지
    // 안전장치: 구멍 중심은 언제나 hc/2 이상이고 hc ≥ 프레임 − 2t + 6 이므로 규칙상 flangeTop ≥ 3 (생기지 않음)
    if (flangeTop < 0) C.push({ id: 'flangeOut', level: 'bad', src: '제작', label: '플랜지가 외형 윗면 안에 있는가', value: mm1(-flangeTop) + ' mm 넘침',
      msg: '유닛 플랜지 윗끝이 상자 윗면보다 ' + mm1(-flangeTop) + 'mm 위로 나갑니다. 공기실을 높이거나(칸 수 N·K) 외형 폭 W를 줄이세요.' });
    res.flangeTop = flangeTop;
    res.holeTopGap = res.holeCenter.fromBaffleTop - inp.holeD / 2;          // 배플 윗변에서 구멍 윗끝까지
    res.holeBottomGap = hc - res.holeCenter.fromBaffleTop - inp.holeD / 2;   // 구멍 아랫끝에서 공기실 바닥 윗면까지
    if (flangeTop < t) C.push({ id: 'flange', level: 'info', src: '제작', label: '플랜지가 천판 앞 모서리에 걸침', value: '외형 윗면에서 ' + mm1(flangeTop) + ' mm',
      msg: '유닛 플랜지가 천판 앞 모서리(두께 ' + t + 'mm)에 ' + mm1(t - flangeTop) + 'mm 걸칩니다. 천판 앞 모서리는 라운드·모따기하지 마세요(플랜지가 뜨고 공기가 샙니다). 나사가 배플 윗변 10mm 안에 오면 유닛을 돌려 다세요.' });
    if (inp.pcd) {
      var yC = res.holeCenter.fromBaffleTop;
      res.screwTop12 = yC - inp.pcd / 2;                       // 12시 나사: 배플 윗변에서
      res.screwTop45 = yC - inp.pcd / 2 * Math.SQRT1_2;        // 45° 배치 윗 나사
      res.screwBottom12 = hc - (yC + inp.pcd / 2);             // 6시 나사: 공기실 바닥 윗면까지
      var tight = res.screwTop12 < t || res.screwBottom12 < 3;
      C.push({ id: 'screw', level: tight ? 'info' : 'ok', src: '제작', label: '고정 나사 위치', value: '나사 원 φ' + inp.pcd + (tight ? ' · 45° 배치 권장' : ''),
        msg: tight ? '12시·6시에 나사를 두면 배플 윗변에서 ' + mm1(res.screwTop12) + 'mm(또는 공기실 바닥 이음에 걸림)라 너무 가깝습니다. 유닛을 45° 돌려 장착하세요(윗 나사가 윗변에서 ' + mm1(res.screwTop45) + 'mm).'
          : '나사가 배플 윗변·공기실 바닥 이음에서 충분히 떨어져 있습니다.' });
    }
    res.holeSideGap = (Wi - inp.holeD) / 2;
    if (inp.holeD <= Wi && res.holeSideGap < holeMargin(t)) C.push({ id: 'holeSide', level: 'info', src: '제작', label: '구멍 옆 남는 판', value: mm1(res.holeSideGap) + ' mm',
      msg: '배플 구멍 양옆 판이 ' + mm1(res.holeSideGap) + 'mm 로 좁습니다. 배플을 측판에 붙인 뒤 구멍을 뚫으세요.' });
    var h1 = ch[0].h;
    C.push(h1 < 10
      ? { id: 'throatH', level: 'warn', src: '제작', label: '스로트 높이 (제작성)', value: h1 + ' mm',
        msg: '스로트 틈이 10mm 미만이라 재단·조립 오차 1mm 가 면적을 10% 넘게 바꿉니다. 외형 폭 W를 줄이거나 조리개율을 키우세요.' }
      : { id: 'throatH', level: 'ok', src: '제작', label: '스로트 높이 (제작성)', value: h1 + ' mm', msg: '10mm 이상이라 만들 때 오차 영향이 작습니다.' });
    var fx = res.fx;
    var fxSrc = '나가오카 경험식·spc DDBH';
    C.push(fx < 150
      ? { id: 'fx', level: 'warn', src: fxSrc, label: '혼 크로스오버', value: Math.round(fx) + ' Hz', msg: '150Hz 미만: 혼이 맡는 대역이 낮아 중저음이 얇게 들릴 수 있음. 조리개율을 키우거나 공기실 배율을 줄이세요.' }
      : fx > 300
        ? { id: 'fx', level: 'warn', src: fxSrc, label: '혼 크로스오버', value: Math.round(fx) + ' Hz', msg: '300Hz 초과: 혼에서 중음이 새어 소리가 탁해질 수 있음. 조리개율을 줄이거나 공기실 배율을 키우세요.' }
        : { id: 'fx', level: 'ok', src: fxSrc, label: '혼 크로스오버', value: Math.round(fx) + ' Hz', msg: '권장 범위(150~300Hz) 안입니다.' });
    // 조리개율·공기실 조합 (diyloudspeakers: 좁은 스로트 + 작은 공기실 = 배압·왜곡)
    C.push(inp.throat < 0.7 && inp.chamber < 0.9
      ? { id: 'combo', level: 'warn', src: '경험칙', label: '조리개율과 공기실 조합', value: '조리개 ' + r2s(inp.throat) + ' · 공기실 ×' + r2s(inp.chamber),
        msg: '스로트를 좁히고 공기실도 작게 하면 유닛 뒤 압력이 커져 일그러짐이 늘 수 있습니다. 둘 중 하나는 기본값 쪽으로 돌리세요.' }
      : { id: 'combo', level: 'ok', src: '경험칙', label: '조리개율과 공기실 조합', value: '조리개 ' + r2s(inp.throat) + ' · 공기실 ×' + r2s(inp.chamber),
        msg: '좁은 스로트에 작은 공기실을 겹친 조합이 아닙니다. 조리개율을 줄일 때는 공기실을 줄이지 않는 것이 좋습니다.' });
    var lr = hornLengthRange(res.diameterCm, inp.type);
    res.hornRange = lr;
    var hlSrc = inp.type === 'DDBH' ? 'spc DDBH' : 'spc';
    C.push(Lm < lr[0]
      ? { id: 'hornlen', level: 'warn', src: hlSrc, label: '혼 길이', value: r2s(Lm) + ' m', msg: '권장(' + lr[0] + '~' + lr[1] + 'm)보다 짧음: 저역이 덜 내려갑니다(대신 혼 버릇은 적음). 깊이 D나 칸 수 N을 늘려 보세요.' }
      : Lm > lr[1]
        ? { id: 'hornlen', level: 'warn', src: hlSrc, label: '혼 길이', value: r2s(Lm) + ' m', msg: '권장(' + lr[0] + '~' + lr[1] + 'm)보다 긺: 유닛 힘이 모자라 저역이 퍼지고 늦게 들릴 수 있습니다. 깊이 D나 칸 수 N을 줄여 보세요.' }
        : { id: 'hornlen', level: 'ok', src: hlSrc, label: '혼 길이', value: r2s(Lm) + ' m', msg: '유닛 구경(약 ' + res.diameterCm + 'cm)에 맞는 권장 범위(' + lr[0] + '~' + lr[1] + 'm) 안입니다.' });
    var refNote = ' 참고: Fostex 예제 약 5.6~6.9배, 나가오카 작품 약 9~11배(더 넓힘).';
    if (inp.type === 'BH') {
      // 사양 변경: 근거 범위(1.2~2.6m → 5~8배) 밖으로 외삽하지 않도록 5~8 로 제한
      var target = Math.min(8, Math.max(5, 5 + (Lm - 1.2) / 1.4 * 3));
      res.mouthRatioTarget = target;
      C.push(Math.abs(mouthRatio - target) <= 1.5
        ? { id: 'mouth', level: 'ok', src: 'spc', label: '개구/스로트 면적비', value: mouthRatio.toFixed(1) + '배 (목표 ' + target.toFixed(1) + ')', msg: '혼 길이에 맞게 잘 벌어집니다.' + refNote }
        : { id: 'mouth', level: 'warn', src: 'spc', label: '개구/스로트 면적비', value: mouthRatio.toFixed(1) + '배 (목표 ' + target.toFixed(1) + ')',
          msg: (mouthRatio < target ? '개구(출구)가 덜 벌어짐: 저역 울림이 약할 수 있음. K를 키우세요.' : '개구(출구)가 너무 벌어짐: 상자가 커지고 혼 효과가 흐려질 수 있음. K를 줄이세요.') + refNote });
    } else {
      var mr = last.area / sd;
      C.push(mr >= 3 && mr <= 6
        ? { id: 'mouth', level: 'ok', src: 'spc DDBH', label: '혼 개구 면적 (DDBH)', value: last.area.toFixed(1) + ' cm² = Sd×' + mr.toFixed(1), msg: 'DDBH 권장(Sd×3~6) 안입니다.' }
        : { id: 'mouth', level: 'warn', src: 'spc DDBH', label: '혼 개구 면적 (DDBH)', value: last.area.toFixed(1) + ' cm² = Sd×' + mr.toFixed(1), msg: mr < 3 ? '개구가 작음: K나 칸 수를 늘리세요.' : '개구가 큼: K나 칸 수를 줄이세요.' });
      var vOpt = sd * 2 / 3 * Math.cbrt(t / 15);
      res.volumeRange = [vOpt * 0.85, vOpt, vOpt * 1.15];
      var ov = res.outerVolume;
      C.push(ov >= vOpt * 0.85 && ov <= vOpt * 1.15
        ? { id: 'volume', level: 'ok', src: 'spc DDBH', label: '외형 용적 (DDBH)', value: ov.toFixed(1) + ' L (최적 ' + vOpt.toFixed(1) + ')', msg: '권장 범위(' + (vOpt * 0.85).toFixed(1) + '~' + (vOpt * 1.15).toFixed(1) + 'L) 안입니다.' }
        : { id: 'volume', level: 'warn', src: 'spc DDBH', label: '외형 용적 (DDBH)', value: ov.toFixed(1) + ' L (최적 ' + vOpt.toFixed(1) + ')',
          msg: ov < vOpt * 0.85 ? '상자가 작음: 이 크기면 밀폐·베이스리플렉스가 더 나을 수 있습니다. 깊이나 칸 수를 늘리세요.' : '상자가 큼: 덕트 동작점이 낮아집니다. 깊이나 칸 수를 줄이세요.' });
      if (last.h <= duct.h + t) {
        C.push({ id: 'duct', level: 'bad', src: '제작', label: '덕트가 마지막 칸에 들어가는가', value: '칸 ' + last.h + ' / 덕트 ' + duct.h + '+' + t + ' mm', msg: '마지막 칸이 덕트보다 낮습니다. 덕트 면적 배율을 줄이거나 K를 키우세요.' });
      } else {
        var turnLast = turnX[N - 1];
        var fits = side === 'front' ? duct.turnX < turnLast - 5 : duct.turnX > turnLast + 5;
        C.push(fits
          ? { id: 'duct', level: 'ok', src: 'spc DDBH', label: '덕트 크기', value: duct.area.toFixed(1) + ' cm² × ' + inp.ductLen + ' mm', msg: '마지막 칸 안에 덕트가 들어갑니다.' }
          : { id: 'duct', level: 'bad', src: '제작', label: '덕트 크기', value: inp.ductLen + ' mm', msg: '덕트 길이가 마지막 칸보다 깁니다. 덕트 길이를 줄이세요.' });
      }
    }
    var shortCh = ch.filter(function (c4) { return c4.straight < 30; });
    var badPart = parts.filter(function (p) { return p.len <= 0; });
    if (shortCh.length || badPart.length) {
      C.push({ id: 'depth', level: 'bad', src: '제작', label: '각 칸 통로 길이 (30mm 이상)',
        value: shortCh.map(function (c5) { return '칸' + c5.i + ' ' + c5.straight + 'mm'; }).join(', ') || '칸막이 길이 0',
        msg: '깊이 부족: 칸막이 사이 통로가 너무 짧아 혼이 꺾이기만 합니다. 외형 깊이 D를 늘리거나 공기실 배율을 줄이세요.' });
    } else {
      var minS = Math.min.apply(null, ch.map(function (c6) { return c6.straight; }));
      C.push({ id: 'depth', level: 'ok', src: '제작', label: '각 칸 통로 길이 (30mm 이상)', value: '가장 짧은 칸 ' + minS + ' mm', msg: '모든 칸에 곧은 통로가 충분합니다.' });
    }
    // 유닛이 공기실 안에서 차지하는 부피 (참고, BH_sekkei 는 "무시해도 됨")
    var inside = Math.max(0, inp.unitDepth - t);
    var unitVol = Math.PI * Math.pow(inp.holeD / 2, 2) * inside * 0.5 / 1e6;
    res.unitVolume = unitVol;
    res.chamberEffective = res.chamberActual - unitVol;
    C.push({ id: 'unitvol', level: 'info', src: 'spc BH_sekkei', label: '유닛 부피를 뺀 공기실', value: r2s(res.chamberEffective) + ' L (유닛 약 ' + r2s(unitVol) + ' L)',
      msg: '공기실 안에 들어간 유닛 뒷부분(어림)을 빼면 이만큼입니다. 원문은 무시해도 된다고 하지만, 큰 자석이면 공기실 배율을 조금 키워 보세요.' });

    // 12) 유닛 T/S 기반 (engineering-check §1, §2) — 값이 없으면 생략
    if (inp.qts) {
      var q = inp.qts;
      res.drive = q < 0.3 ? '강함' : q <= 0.55 ? '보통' : '약함';
      res.srNagaoka = 1 / (5 * q);
      C.push(q > 0.55
        ? { id: 'drive', level: 'info', src: '경험적 구분', label: '구동력 (Qts ' + q + ')', value: '약함 · 나가오카 SR 참고 ' + r2s(res.srNagaoka),
          msg: 'Qts 0.55 초과: 구동력이 약한 편이라 백로디드 혼에 불리할 수 있습니다. 공기실을 크게, 조리개율을 작게(0.7) 하거나 다른 방식도 검토하세요. 경험적 구분이며 절대 기준은 아닙니다.' }
        : { id: 'drive', level: 'ok', src: '경험적 구분', label: '구동력 (Qts ' + q + ')', value: res.drive + ' · 나가오카 SR 참고 ' + r2s(Math.min(res.srNagaoka, 9.99)),
          msg: (q < 0.3 ? '구동력 강함: 공기실 작게, 조리개율 크게(0.85~0.9)가 어울립니다.' : '구동력 보통(0.3~0.55): 조리개율 0.8 전후가 무난합니다.') + ' 경험적 구분이며 절대 기준은 아닙니다(나가오카 SR = 1/(5Qts) 는 참고식).' });
    }
    if (inp.fs && inp.qts && inp.vas) {
      var cb = closedBoxRise(inp.fs, inp.qts, inp.vas, res.chamberActual);
      res.chamberRes = cb;
      cb.belowRC = cb.fc < res.fxPhys;
      var weak = cb.belowRC ? ' fc_ch(' + Math.round(cb.fc) + 'Hz)가 RC 꺾임(' + Math.round(res.fxPhys) + 'Hz)보다 낮아 이 근사의 의미가 약합니다.' : '';
      var upper = ' 공기실을 완전 밀폐로 본 상한(최악) 지표입니다. 실제로는 스로트로 공기가 빠져 공진과 Q 가 이보다 낮습니다.';
      C.push(cb.qtc > 1.2
        ? { id: 'qtc', level: 'warn', searchIgnore: true, src: '밀폐형 상한 근사', label: '공기실 안 유닛 공진 (상한)', value: 'fc_ch ' + Math.round(cb.fc) + ' Hz · Qtc ' + r2s(cb.qtc),
          msg: 'Qtc 1.2 초과: 혼 크로스오버(' + Math.round(res.fx) + 'Hz) 부근에 앞소리 피크가 생길 수 있습니다. 공기실을 키우거나 Qts 가 낮은 유닛을 고르세요.' + upper + weak }
        : { id: 'qtc', level: 'info', searchIgnore: true, src: '밀폐형 상한 근사', label: '공기실 안 유닛 공진 (상한)', value: 'fc_ch ' + Math.round(cb.fc) + ' Hz · Qtc ' + r2s(cb.qtc) + ' · RC 꺾임 ' + Math.round(res.fxPhys) + ' Hz',
          msg: 'Qtc 1.2 이하라 피크 걱정이 크지 않습니다.' + upper + weak });
    }
    // 13) 판 공진 (engineering-check §3, 단순 지지 판 근사)
    res.plates = plateAnalysis(res, inp);
    res.plateMin = res.plates.reduce(function (m, p) { return !m || p.f < m.f ? p : m; }, null);
    if (res.plateMin) {
      var pm = res.plateMin, lim = 2 * res.fx;
      C.push(pm.f < lim
        ? { id: 'plate', level: 'warn', searchIgnore: true, src: '판 이론 근사', label: '판 공진 (가장 낮은 곳)', value: '≈ ' + Math.round(pm.f) + ' Hz · ' + pm.name,
          msg: pm.name + '의 지지 없는 ' + Math.round(pm.a) + '×' + Math.round(pm.b) + 'mm 구간(' + pm.edges + ')이 약 ' + Math.round(pm.f) + 'Hz 로 fx 의 2배(' + Math.round(lim) + 'Hz)보다 낮습니다. ' + (t <= 12 ? '15~18mm 판 또는 보강목을 권장합니다.' : t < 18 ? '18mm 판 또는 보강목을 권장합니다.' : '보강목을 추가하세요.') + ' 합판 물성은 추정값입니다.' }
        : { id: 'plate', level: 'ok', searchIgnore: true, src: '판 이론 근사', label: '판 공진 (가장 낮은 곳)', value: '≈ ' + Math.round(pm.f) + ' Hz · ' + pm.name,
          msg: 'fx 의 2배(' + Math.round(lim) + 'Hz) 이상이라 상자 울림 걱정이 적습니다. 합판 물성(E 9GPa, 680kg/m³)은 추정값입니다.' });
    }
    if (duct) res.ductSpeedRatio = sd / duct.area; // 덕트 공기 속도 ≤ 콘 속도 × Sd/Ad (근사)

    if (quick) return res; // 깊이 탐색용: 재단·배치 생략

    // 11) 재단표 + 조립 위치
    var hcStr = mm1(res.holeCenter.fromBaffleTop);
    var cut = [];
    cut.push({ name: '측판', w: inp.D, h: H, qty: 2, note: '외형 그대로. 안쪽 면에 칸막이 위치 금긋기(아래 표)' });
    cut.push({ name: '천판', w: Wi, h: inp.D, qty: 1, note: '측판 사이에 끼움' });
    cut.push({ name: '지판', w: Wi, h: inp.D, qty: 1, note: '측판 사이에 끼움' });
    cut.push({ name: '배플', w: Wi, h: Hi - frontOpen, qty: 1, note: '구멍 φ' + inp.holeD + ', 중심: 배플 윗변에서 ' + hcStr + 'mm, 가로 가운데(' + (Wi / 2) + 'mm). 구멍 위 남는 판 ' + mm1(res.holeTopGap) + 'mm' + (flangeTop < t ? '. 플랜지가 천판 앞 모서리에 걸침 → 천판 모서리 라운드 금지' : '') + (frontOpen ? '. 아래 개구 ' + frontOpen + 'mm' : '') });
    cut.push({ name: '뒷판', w: Wi, h: Hi - backOpen, qty: 1, note: backOpen ? '아래 개구 ' + backOpen + 'mm' : '' });
    parts.forEach(function (p) {
      cut.push({ name: '칸막이 P' + p.i + (p.i === k ? ' (공기실 바닥)' : ''), w: Wi, h: p.len, qty: 1, note: '' });
    });
    cut.push({ name: '공기실 뒷벽', w: Wi, h: hc - ch[0].yB, qty: 1, note: '위쪽 ' + ch[0].h + 'mm 틈 = 스로트' });
    if (duct && inp.ductLen > 0) cut.push({ name: '덕트판', w: Wi, h: inp.ductLen, qty: 1, note: '지판에서 ' + duct.h + 'mm 위' });
    res.cutList = cut;
    res.cutListPair = cut.map(function (c7) { return { name: c7.name, w: c7.w, h: c7.h, qty: c7.qty * 2, note: c7.note }; });

    // 측판 금긋기 표 (외형 기준: 측판 윗변에서 y, 앞변에서 x)
    var mark = [];
    parts.forEach(function (p) {
      var front, back;
      if (p.x0 === 0) front = '배플에 맞댐';
      else if (p.x0 === dc + t) front = '공기실 뒷벽에 맞댐';
      else front = (p.i <= k ? '공기실 뒷벽' : '배플') + '에서 ' + p.gap + 'mm 띄움(꺾임 틈)';
      back = p.x1 === Di ? '뒷판에 맞댐' : '뒷판에서 ' + p.gap + 'mm 띄움(꺾임 틈)';
      mark.push({ name: '칸막이 P' + p.i + (p.i === k ? ' (공기실 바닥)' : ''), yTop: t + p.y0, yBot: t + p.y1, xFrom: t + p.x0, xTo: t + p.x1,
        gap: p.gap, attach: '앞: ' + front + ' / 뒤: ' + back });
    });
    mark.push({ name: '공기실 뒷벽 (세움)', yTop: t + ch[0].yB, yBot: t + hc, xFrom: t + dc, xTo: t + dc + t, gap: ch[0].h,
      attach: '아래: P' + k + ' 위에 얹음 / 위: 천판에서 ' + ch[0].h + 'mm 띄움(스로트)' });
    if (duct && duct.rect) mark.push({ name: '덕트판', yTop: t + duct.rect.y0, yBot: t + duct.rect.y1, xFrom: t + duct.rect.x0, xTo: t + duct.rect.x1, gap: duct.h,
      attach: (side === 'front' ? '배플' : '뒷판') + '에 맞댐, 지판에서 ' + duct.h + 'mm 위' });
    res.marking = mark;

    var pieces = [];
    res.cutListPair.forEach(function (c8, idx) {
      for (var q = 0; q < c8.qty; q++) pieces.push({ name: c8.name, label: String(idx + 1), w: c8.w, h: c8.h });
    });
    pieces = pieces.filter(function (p) { return p.w > 0 && p.h > 0; });
    res.sheetLayout = shelfLayout(pieces, inp.sheetW, inp.sheetH, inp.kerf);
    if (res.sheetLayout.tooBig.length) {
      C.push({ id: 'sheet', level: 'bad', src: '제작', label: '판재 크기', value: res.sheetLayout.tooBig.length + '장 안 들어감', msg: '판재보다 큰 부품이 있습니다: ' + res.sheetLayout.tooBig.map(function (p) { return p.name; }).join(', ') });
    }

    // 무게 추정 (engineering-check §7): 판 면적 합 × 두께 × 680 kg/m³ (구멍 뺌)
    var area1 = cut.reduce(function (s, c11) { return s + Math.max(0, c11.w) * Math.max(0, c11.h) * c11.qty; }, 0) - Math.PI * Math.pow(inp.holeD / 2, 2);
    res.weight = { one: area1 * t / 1e9 * PLY.rho, pair: 2 * area1 * t / 1e9 * PLY.rho };
    C.forEach(function (c9) { if (c9.level === 'bad') { res.ok = false; res.errors.push(c9.msg); } });
    res.buildable = res.ok;
    res.warnCount = C.filter(function (c10) { return c10.level === 'warn'; }).length;
    return res;
  }

  return {
    UNITS: UNITS, K_DEFAULTS: K_DEFAULTS, K_ESTIMATED: K_ESTIMATED, THICKNESSES: THICKNESSES, SHEETS: SHEETS, RANGES: RANGES, NAMES: NAMES,
    KERF: KERF, C_RULE: C_RULE, C_PHYS: C_PHYS, PLY: PLY, TS_KEYS: TS_KEYS,
    closedBoxRise: closedBoxRise, plateFreq: plateFreq, plateFreqSSSF: plateFreqSSSF, chamberNeed: chamberNeed, holeMargin: holeMargin, holeCenterY: holeCenterY, HOLE_BOTTOM: HOLE_BOTTOM,
    unitById: unitById, radiusCm: radiusCm, estimateUnit: estimateUnit, defaultW: defaultW, searchDepth: searchDepth,
    normalizeInput: normalizeInput, hornLengthRange: hornLengthRange, shelfLayout: shelfLayout,
    rectsOverlap: rectsOverlap, segmentHitsRect: segmentHitsRect, computeDesign: computeDesign, r2s: r2s, fmtNum: fmtNum
  };
});
