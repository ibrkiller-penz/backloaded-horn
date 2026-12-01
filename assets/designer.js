/* 백로디드 혼 설계기 — 화면 (입력, 그림, 표). 계산은 engine.js (BHEngine) */
(function () {
  'use strict';
  var E = window.BHEngine;
  function $(id) { return document.getElementById(id); }

  // ------------------------------------------------------------------ 상태
  var DEFAULT = {
    unitId: 'alpair5v2', sd: 28.27, frameD: null, holeD: null, unitDepth: null,
    type: 'BH', N: 6, K: 1.4, throat: 0.8, chamber: 1.0, t: 12, W: null, D: null,
    ductRatio: 1.5, ductLen: 100, sheet: '1220x2440', sheetW: 1220, sheetH: 2440,
    fs: null, qts: null, vas: null, spl: null, xmax: null
  };
  var TS = ['fs', 'qts', 'vas', 'spl', 'xmax'];
  var AUTO = ['frameD', 'holeD', 'unitDepth', 'W', 'D'].concat(TS);
  var NUMERIC = ['sd', 'frameD', 'holeD', 'unitDepth', 'N', 'K', 'throat', 'chamber', 't', 'W', 'D', 'ductRatio', 'ductLen', 'sheetW', 'sheetH'].concat(TS);
  var prevAutoD = null, dChangeNote = '', tCustomMode = false;
  var state = Object.assign({}, DEFAULT);
  var last = null; // 마지막 계산 결과
  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduceMotion() { return !!(mqReduce && mqReduce.matches); }

  function clampKey(k, v) {
    var r = E.RANGES[k];
    return r ? Math.min(r[1], Math.max(r[0], v)) : v;
  }

  /** URL 해시 → 상태. 값은 범위·목록으로 검증 */
  function readHash() {
    var s = Object.assign({}, DEFAULT);
    var h = location.hash.replace(/^#/, '');
    if (!h) return s;
    var q = new URLSearchParams(h);
    var hasSd = false, hasK = false;
    q.forEach(function (v, k) {
      if (!(k in DEFAULT)) return;
      if (NUMERIC.indexOf(k) >= 0) {
        var n = parseFloat(v);
        if (!isFinite(n)) return;
        if (AUTO.indexOf(k) >= 0 && n <= 0) { s[k] = null; return; } // 0·음수는 자동
        s[k] = clampKey(k, n);
        if (k === 'sd') hasSd = true;
        if (k === 'K') hasK = true;
      } else s[k] = v;
    });
    var u = E.unitById(s.unitId);
    s.unitId = u ? u.id : 'custom';
    if (u && u.sd && !hasSd) s.sd = u.sd;                 // 목록 유닛인데 Sd 가 없으면 유닛 값
    if (s.type !== 'DDBH') s.type = 'BH';
    s.N = Math.round(clampKey('N', s.N));
    if (!q.has('N') && u && u.N) s.N = u.N;
    if (!hasK) s.K = E.K_DEFAULTS[s.N];
    // 판 두께는 목록 중 가장 가까운 값
    s.t = Math.round(clampKey('t', s.t) * 10) / 10; // 9/12/15/18 외 실측 두께(예 11.6)도 허용
    s.ductLen = Math.round(s.ductLen);
    if (!E.SHEETS[s.sheet] && s.sheet !== 'custom') s.sheet = '1220x2440';
    if (E.SHEETS[s.sheet]) { s.sheetW = E.SHEETS[s.sheet][0]; s.sheetH = E.SHEETS[s.sheet][1]; }
    return s;
  }
  function writeHash() {
    var q = new URLSearchParams();
    Object.keys(DEFAULT).forEach(function (k) {
      var v = state[k];
      if (v === null || v === undefined || v === DEFAULT[k]) return;
      if ((k === 'sheetW' || k === 'sheetH') && state.sheet !== 'custom') return;
      q.set(k, String(v));
    });
    var str = q.toString();
    var url = location.pathname + location.search + (str ? '#' + str : '');
    if (url !== location.pathname + location.search + location.hash) history.replaceState(null, '', url);
  }

  function engineInput() {
    var sheet = state.sheet === 'custom' ? [state.sheetW, state.sheetH] : E.SHEETS[state.sheet];
    return {
      unitId: state.unitId, sd: state.sd, frameD: state.frameD, holeD: state.holeD, unitDepth: state.unitDepth,
      type: state.type, N: state.N, K: state.K, throat: state.throat, chamber: state.chamber, t: state.t,
      W: state.W, D: state.D, ductRatio: state.ductRatio, ductLen: state.ductLen,
      sheetW: sheet[0], sheetH: sheet[1], kerf: E.KERF,
      fs: state.fs, qts: state.qts, vas: state.vas, spl: state.spl, xmax: state.xmax
    };
  }

  // ------------------------------------------------------------------ 폼
  function buildForm() {
    $('unitId').innerHTML = E.UNITS.map(function (u) {
      return '<option value="' + u.id + '">' + esc(u.name) + (u.sd ? ' (' + u.sd + ' cm²)' : '') + '</option>';
    }).join('');
    TS.forEach(function (k) { var el = $(k), r = E.RANGES[k]; if (el && r) { el.min = r[0]; el.max = r[1]; } });
  }

  /** 계산 결과(r.input)로 화면 값 맞춤. 자동 칸은 엔진이 정한 값을 보여 줌 */
  function syncForm(r) {
    var inp = r.input;
    var active = document.activeElement;
    function setVal(id, v) { var el = $(id); if (el !== active && String(el.value) !== String(v)) el.value = v; }
    setVal('unitId', state.unitId);
    setVal('sd', state.sd);
    AUTO.forEach(function (k) {
      var isAuto = state[k] == null;
      setVal(k, isAuto ? (inp[k] == null ? '' : inp[k]) : state[k]);
      var f = document.querySelector('.auto-field[data-key="' + k + '"]');
      f.classList.toggle('is-auto', isAuto);
      var b = f.querySelector('.badge-est');
      if (b) {
        var isTs = TS.indexOf(k) >= 0;
        var est = !isTs && inp.estimated && inp.estimated[k] && isAuto;
        var data = isAuto && !est && (isTs ? inp.tsSource[k] === 'data' : inp.source && inp.source[k] === 'data');
        var none = isTs && isAuto && inp[k] == null;
        b.hidden = !(est || data || none);
        b.textContent = est ? '추정값 · 실물/데이터시트 확인' : none ? '자료 없음 · 넣으면 계산' : '데이터시트 값';
        b.classList.toggle('is-data', !!data);
        b.classList.toggle('is-none', !!none);
      }
    });
    document.querySelectorAll('input[name="type"]').forEach(function (rr) { rr.checked = rr.value === state.type; });
    setVal('N', state.N);
    setVal('K', state.K); $('Kout').textContent = (+state.K).toFixed(2) + (inp.kEstimated ? ' (추정)' : '');
    setVal('throat', state.throat); $('throatOut').textContent = (+state.throat).toFixed(2);
    setVal('chamber', state.chamber); $('chamberOut').textContent = '×' + (+state.chamber).toFixed(2);
    setVal('ductRatio', state.ductRatio); $('ductRatioOut').textContent = '×' + (+state.ductRatio).toFixed(2);
    setVal('ductLen', state.ductLen);
    var tStd = E.THICKNESSES.indexOf(+state.t) >= 0;
    if (!tCustomMode) setVal('t', tStd ? state.t : 'custom');
    else setVal('t', 'custom');
    $('tCustomWrap').hidden = !(tCustomMode || !tStd);
    setVal('tCustom', state.t);
    setVal('sheet', state.sheet);
    $('sheetCustom').hidden = state.sheet !== 'custom';
    setVal('sheetW', state.sheetW); setVal('sheetH', state.sheetH);
    $('ddbhSet').hidden = state.type !== 'DDBH';
    $('kEstNote').hidden = !inp.kEstimated;
    $('btnFixD').hidden = state.D != null;
  }

  var debounceTimer = null;
  function onInput(ev) {
    var el = ev.target, name = el.name;
    if (!name) return;
    var v = el.value;
    var isTyping = el.type === 'number' && ev.type === 'input';
    if (name === 'unitId') {
      state.unitId = v;
      var u = E.unitById(v);
      if (u && u.sd) state.sd = u.sd;
      AUTO.forEach(function (k) { state[k] = null; });
      state.N = (u && u.N) || 6;
      state.K = E.K_DEFAULTS[state.N];
    } else if (name === 'sd') {
      var n = parseFloat(v);
      if (!(n > 0)) { if (!isTyping) el.value = state.sd; return; } // 빈칸이면 포커스가 나갈 때 이전 값으로
      state.sd = clampKey('sd', n);
      var cur = E.unitById(state.unitId);
      if (!cur || cur.sd !== state.sd) state.unitId = 'custom';
    } else if (AUTO.indexOf(name) >= 0) {
      var a = parseFloat(v);
      state[name] = (v === '' || !(a > 0)) ? null : a;
    } else if (name === 'type') {
      state.type = v; // 깊이 자동값은 방식에 따라 다시 탐색됨
    } else if (name === 'N') {
      state.N = parseInt(v, 10);
      state.K = E.K_DEFAULTS[state.N]; // 사양: N 을 바꾸면 K 기본값
    } else if (name === 't') {
      if (v === 'custom') { tCustomMode = true; }
      else { tCustomMode = false; state.t = parseFloat(v); }
    } else if (name === 'tCustom') {
      var tv = parseFloat(v);
      if (!isFinite(tv) || tv <= 0) { if (!isTyping) el.value = state.t; return; }
      state.t = tv; tCustomMode = true;
    } else if (name === 'sheet') {
      state.sheet = v;
      if (E.SHEETS[v]) { state.sheetW = E.SHEETS[v][0]; state.sheetH = E.SHEETS[v][1]; }
    } else if (NUMERIC.indexOf(name) >= 0) {
      var x = parseFloat(v);
      if (!isFinite(x)) { if (!isTyping) el.value = state[name]; return; }
      state[name] = x;
    }
    clearTimeout(debounceTimer);
    if (isTyping) debounceTimer = setTimeout(update, 450);
    else update();
  }

  var statusTimer = null;
  function update() {
    writeHash();
    last = E.computeDesign(engineInput());
    var changed = false;
    NUMERIC.forEach(function (k) {
      if (!E.RANGES[k] || state[k] == null || last.input[k] == null) return;
      if (k === 'sheetW' || k === 'sheetH') return;
      if (+state[k] !== +last.input[k]) { state[k] = last.input[k]; changed = true; }
    });
    if (changed) writeHash();
    if (!last.fatal && last.input.auto.D) {
      dChangeNote = prevAutoD != null && prevAutoD !== last.input.D ? '깊이 자동 ' + prevAutoD + ' → ' + last.input.D : '';
      prevAutoD = last.input.D;
    } else { dChangeNote = ''; prevAutoD = null; }
    syncForm(last);
    render(last);
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { $('status').textContent = statusText(last); }, 700);
  }

  function statusText(r) {
    if (r.fatal) return '계산할 수 없음: ' + r.errors[0];
    var bad = r.checks.filter(function (c) { return c.level === 'bad'; }).length;
    var warn = r.checks.filter(function (c) { return c.level === 'warn'; }).length;
    return '외형 ' + r.input.W + '×' + r.H + '×' + r.input.D + 'mm, 혼 길이 ' + E.r2s(r.Lm) + 'm, ' +
      (bad ? '고칠 것 ' + bad + '개, ' : '') + (warn ? '주의 ' + warn + '개' : '주의 없음');
  }

  // ------------------------------------------------------------------ 도움 함수
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function f2(x) { return E.r2s(x); }
  function f3(x) { return (Math.round(x * 1000) / 1000).toFixed(3); }
  function n2(x) { return +(+x).toFixed(2); }
  function mm(x) { return String(Math.round(x * 10) / 10); }

  var PAL_SCREEN = {
    bg: 'var(--surface)', wood: 'var(--wood)', edge: 'var(--wood-edge)', air: 'var(--air)', chamber: 'var(--chamber)',
    path: 'var(--path)', dim: 'var(--dim)', ink: 'var(--ink)', muted: 'var(--muted)', opening: 'var(--opening)',
    openingInk: 'var(--opening-ink)', accent: 'var(--accent)', surface2: 'var(--surface-2)', font: 'var(--font)'
  };
  var PAL_FILE = {
    bg: '#ffffff', wood: '#d8b07c', edge: '#8f6334', air: '#f7f0e4', chamber: '#eadcc4', path: '#b3471b',
    dim: '#3f5d6d', ink: '#2a2017', muted: '#5f4f3f', opening: '#2a2017', openingInk: '#f4ece0', accent: '#9a4a1c', surface2: '#f8efe2',
    font: '"Malgun Gothic","Apple SD Gothic Neo",sans-serif'
  };

  function attrs(o) {
    return Object.keys(o).map(function (k) { return o[k] == null ? '' : ' ' + k + '="' + (typeof o[k] === 'number' ? n2(o[k]) : esc(o[k])) + '"'; }).join('');
  }
  function rect(x, y, w, h, style, extra) { return '<rect' + attrs(Object.assign({ x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), style: style }, extra || {})) + '/>'; }
  function line(x1, y1, x2, y2, style) { return '<line' + attrs({ x1: x1, y1: y1, x2: x2, y2: y2, style: style }) + '/>'; }
  function text(x, y, s, size, style, extra) {
    return '<text' + attrs(Object.assign({ x: x, y: y, style: 'font-size:' + n2(size) + 'px;' + (style || '') }, extra || {})) + '>' + esc(s) + '</text>';
  }
  function pts(arr) { return arr.map(function (q) { return n2(q[0]) + ',' + n2(q[1]); }).join(' '); }

  /** 세로 치수선 */
  function dimV(P, x, y0, y1, label, fs, opt) {
    opt = opt || {};
    var st = 'stroke:' + P.dim + ';stroke-width:' + n2(fs * 0.07);
    var tk = fs * 0.35, s = '';
    s += line(x, y0, x, y1, st);
    s += line(x - tk, y0 + tk, x + tk, y0 - tk, st) + line(x - tk, y1 + tk, x + tk, y1 - tk, st);
    s += line(x - tk * 1.4, y0, x + tk * 1.4, y0, st) + line(x - tk * 1.4, y1, x + tk * 1.4, y1, st);
    var ym = (y0 + y1) / 2;
    if (opt.rotate) {
      s += text(x - fs * 0.35, ym, label, fs, 'fill:' + P.dim + ';text-anchor:middle;font-weight:600', { transform: 'rotate(-90 ' + n2(x - fs * 0.35) + ' ' + n2(ym) + ')' });
    } else {
      s += text(x + fs * 0.5, ym + fs * 0.35, label, fs, 'fill:' + P.dim + ';font-weight:600');
    }
    return s;
  }
  /** 가로 치수선 */
  function dimH(P, y, x0, x1, label, fs) {
    var st = 'stroke:' + P.dim + ';stroke-width:' + n2(fs * 0.07);
    var tk = fs * 0.35, s = '';
    s += line(x0, y, x1, y, st);
    s += line(x0 - tk, y + tk, x0 + tk, y - tk, st) + line(x1 - tk, y + tk, x1 + tk, y - tk, st);
    s += line(x0, y - tk * 1.4, x0, y + tk * 1.4, st) + line(x1, y - tk * 1.4, x1, y + tk * 1.4, st);
    s += text((x0 + x1) / 2, y - fs * 0.35, label, fs, 'fill:' + P.dim + ';text-anchor:middle;font-weight:600');
    return s;
  }
  function svgWrap(vb, body, P, title, forFile) {
    var head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.map(n2).join(' ') + '" role="img" aria-label="' + esc(title) + '"' +
      ' style="font-family:' + esc(P.font) + '"' + (forFile ? ' width="' + n2(vb[2]) + 'mm" height="' + n2(vb[3]) + 'mm"' : '') + '>';
    var bg = forFile ? rect(vb[0], vb[1], vb[2], vb[3], 'fill:#fff') : '';
    return head + '<title>' + esc(title) + '</title>' + bg + body + '</svg>';
  }

  // ------------------------------------------------------------------ 측면 단면도
  function sideSVG(r, P, forFile) {
    var t = r.input.t, Di = r.Di, Hi = r.Hi, OW = r.input.D, OH = r.H;
    var fs = Math.max(OW, OH) * 0.026;
    var back = r.opening.side === 'back';
    var dimOff = back ? fs * 4.2 : fs * 1.4;
    var mL = fs * 6.5, mR = dimOff + fs * 6, mT = fs * 3.4, mB = fs * 5.2;
    var X = function (x) { return x + t; }, Y = function (yy) { return yy + t; };
    var s = '';
    var thin = fs * 0.06;
    s += rect(0, 0, OW, OH, 'fill:' + P.air);
    s += rect(X(0), Y(0), r.dc, r.hc, 'fill:' + P.chamber);
    r.panels.forEach(function (p) {
      s += rect(X(p.x0), Y(p.y0), p.x1 - p.x0, p.y1 - p.y0, 'fill:' + P.wood + ';stroke:' + P.edge + ';stroke-width:' + n2(thin));
    });
    // 꺾임 틈 g (칸막이 끝에 글자)
    var gfs = Math.min(fs * 0.55, t * 0.8);
    r.partitions.forEach(function (p) {
      if (p.len < gfs * 4) return;
      var atBack = p.gapSide === 'back';
      var tx = atBack ? X(p.x1) - gfs * 0.3 : X(p.x0) + gfs * 0.3;
      s += text(tx, Y(p.y0 + t / 2) + gfs * 0.36, '틈 ' + p.gap, gfs, 'fill:' + P.ink + ';font-weight:700;text-anchor:' + (atBack ? 'end' : 'start'));
    });
    // 유닛 (단면)
    var cy = Y(r.holeCenter.fromBaffleTop), hole = r.input.holeD, fr = r.input.frameD, ud = r.input.unitDepth;
    var coneEnd = Math.max(t + 2, ud * 0.5);
    var us = 'fill:' + P.muted + ';fill-opacity:.55;stroke:' + P.ink + ';stroke-width:' + n2(thin);
    s += rect(-4, cy - fr / 2, 4, fr, 'fill:' + P.ink + ';fill-opacity:.75');
    s += '<polygon' + attrs({ points: pts([[0, cy - hole / 2], [coneEnd, cy - hole * 0.17], [coneEnd, cy + hole * 0.17], [0, cy + hole / 2]]), style: us }) + '/>';
    s += rect(coneEnd, cy - hole * 0.3, Math.max(2, ud - coneEnd), hole * 0.6, 'fill:' + P.ink + ';fill-opacity:.8');
    var lx0 = Math.max(ud, X(0)), lx1 = X(r.dc);
    var cfs = Math.min(fs * 0.8, (lx1 - lx0) / 4.2);
    if (cfs > fs * 0.35) {
      var lx = (lx0 + lx1) / 2, ly = Y(r.hc * 0.72);
      s += text(lx, ly, '공기실', cfs, 'fill:' + P.ink + ';text-anchor:middle;font-weight:700');
      s += text(lx, ly + cfs * 1.2, f2(r.Vc) + 'L', cfs * 0.9, 'fill:' + P.muted + ';text-anchor:middle');
    }
    // 혼 경로
    var dash = fs * 0.55, gap = fs * 0.4;
    s += '<polyline' + attrs({ points: pts(r.path.map(function (q) { return [X(q[0]), Y(q[1])]; })), style: 'fill:none;stroke:' + P.path + ';stroke-width:' + n2(fs * 0.2) + ';stroke-dasharray:' + n2(dash) + ' ' + n2(gap) + ';stroke-linecap:round;stroke-linejoin:round' }) + '>' +
      (forFile || reduceMotion() ? '' : '<animate attributeName="stroke-dashoffset" from="0" to="' + n2(-(dash + gap) * 4) + '" dur="1.4s" repeatCount="indefinite"/>') + '</polyline>';
    var p0 = r.path[0];
    s += '<circle' + attrs({ cx: X(p0[0]), cy: Y(p0[1]), r: fs * 0.28, style: 'fill:' + P.path }) + '/>';
    var pe = r.path[r.path.length - 1], dir = back ? 1 : -1;
    var ax0 = X(pe[0]), ay = Y(pe[1]), ax1 = ax0 + dir * fs * 2.6;
    s += line(ax0, ay, ax1, ay, 'stroke:' + P.path + ';stroke-width:' + n2(fs * 0.22));
    s += '<polygon' + attrs({ points: pts([[ax1 + dir * fs * 0.8, ay], [ax1, ay - fs * 0.5], [ax1, ay + fs * 0.5]]), style: 'fill:' + P.path }) + '/>';
    s += text(ax1 + dir * fs * 0.4, ay + fs * 1.6, back ? '배면 개구' : '전면 개구', fs * 0.75, 'fill:' + P.path + ';font-weight:700;text-anchor:' + (back ? 'start' : 'end'));
    // 칸 번호
    r.channels.forEach(function (c) {
      var a = r.path[2 * c.i - 2], b = r.path[2 * c.i - 1];
      var cx = X((a[0] + b[0]) / 2);
      var rad = Math.min(fs * 0.72, c.h * 0.46);
      var ccy = Y(c.yc);
      s += '<circle' + attrs({ cx: cx, cy: ccy, r: rad, style: 'fill:' + P.bg + ';stroke:' + P.accent + ';stroke-width:' + n2(fs * 0.08) }) + '/>';
      s += text(cx, ccy + rad * 0.38, String(c.i), rad * 1.1, 'fill:' + P.accent + ';text-anchor:middle;font-weight:800');
    });
    if (r.duct) {
      var dx = back ? X(Di - r.input.ductLen / 2) : X(r.input.ductLen / 2);
      if (r.input.ductLen < fs * 3) dx = back ? X(Di) - fs * 2 : X(0) + fs * 2;
      s += text(dx, Y(Hi - r.duct.h - t) - fs * 0.3, (r.input.ductLen > 0 ? '덕트판 ' + r.input.ductLen + ' (아래 덕트 ' + r.duct.h + ')' : '개구 ' + r.duct.h + '로 좁힘'), fs * 0.55, 'fill:' + P.ink + ';text-anchor:middle;font-weight:700');
    }
    var dfs = fs * 0.62;
    r.channels.forEach(function (c) { s += dimV(P, OW + dimOff, Y(c.yT), Y(c.yB), String(c.h), dfs); });
    var ext = 'stroke:' + P.dim + ';stroke-width:' + n2(fs * 0.04) + ';stroke-dasharray:' + n2(fs * 0.2) + ' ' + n2(fs * 0.2);
    var xH = OW + dimOff + fs * 4.4;
    s += line(OW, 0, xH + fs * 0.4, 0, ext) + line(OW, OH, xH + fs * 0.4, OH, ext);
    s += dimV(P, xH, 0, OH, 'H ' + r.H, fs * 0.8, { rotate: true });
    var yD = OH + fs * 2.2;
    s += line(0, OH, 0, yD + fs * 0.4, ext) + line(OW, OH, OW, yD + fs * 0.4, ext);
    s += dimH(P, yD, 0, OW, 'D ' + r.input.D, fs * 0.8);
    s += text(0, yD + fs * 1.9, '← 앞 (배플)', fs * 0.6, 'fill:' + P.muted);
    s += text(OW, yD + fs * 1.9, '뒤 →', fs * 0.6, 'fill:' + P.muted + ';text-anchor:end');
    s += dimH(P, -fs * 1.3, X(0), X(r.dc), '공기실 깊이 ' + r.dc, fs * 0.65);
    s += dimV(P, -fs * 2.6, Y(0), Y(r.hc), '공기실 높이 ' + r.hc, fs * 0.65, { rotate: true });
    return svgWrap([-mL, -mT, OW + mL + mR, OH + mT + mB], s, P, '측면 단면도 ' + r.input.W + '×' + r.H + '×' + r.input.D + 'mm', forFile);
  }

  // ------------------------------------------------------------------ 정면도
  function frontSVG(r, P, forFile) {
    var t = r.input.t, W = r.input.W, H = r.H, Hi = r.Hi;
    var fs = Math.max(W, H) * 0.032;
    var mL = fs * 1.5, mR = fs * 13, mT = fs * 1.5, mB = forFile ? fs * 5.2 : fs * 3.2;
    var s = '', thin = fs * 0.05;
    s += rect(0, 0, W, H, 'fill:' + P.wood + ';stroke:' + P.edge + ';stroke-width:' + n2(thin));
    var jst = 'stroke:' + P.edge + ';stroke-width:' + n2(thin);
    s += line(t, 0, t, H, jst) + line(W - t, 0, W - t, H, jst) + line(t, t, W - t, t, jst) + line(t, H - t, W - t, H - t, jst);
    var oh = r.opening.height, oy0 = t + Hi - oh;
    if (r.opening.side === 'front') {
      s += rect(t, oy0, W - 2 * t, oh, 'fill:' + P.opening);
      var lab = r.duct ? '덕트 ' + f1(r.duct.area) + 'cm²' : '개구 ' + f1(r.opening.area) + 'cm²';
      if (oh > fs * 0.9) s += text(W / 2, oy0 + oh / 2 + fs * 0.3, lab, Math.min(fs * 0.8, oh * 0.6), 'fill:' + P.openingInk + ';text-anchor:middle;font-weight:700');
    } else {
      s += rect(t, oy0, W - 2 * t, oh, 'fill:none;stroke:' + P.ink + ';stroke-width:' + n2(fs * 0.06) + ';stroke-dasharray:' + n2(fs * 0.35) + ' ' + n2(fs * 0.25));
      s += text(W / 2, oy0 + oh / 2 + fs * 0.3, '배면 개구 (뒤쪽)', Math.min(fs * 0.7, oh * 0.5), 'fill:' + P.ink + ';text-anchor:middle');
    }
    var cx = r.unitCenter.x, cy = r.unitCenter.y, fr = r.input.frameD / 2, hr = r.input.holeD / 2;
    if (r.input.square) s += rect(cx - fr, cy - fr, fr * 2, fr * 2, 'fill:' + P.surface2 + ';stroke:' + P.ink + ';stroke-width:' + n2(fs * 0.07), { rx: fr * 0.12 });
    else s += '<circle' + attrs({ cx: cx, cy: cy, r: fr, style: 'fill:' + P.surface2 + ';stroke:' + P.ink + ';stroke-width:' + n2(fs * 0.07) }) + '/>';
    s += '<circle' + attrs({ cx: cx, cy: cy, r: hr * 0.94, style: 'fill:' + P.muted + ';fill-opacity:.45;stroke:' + P.ink + ';stroke-width:' + n2(thin) }) + '/>';
    s += '<circle' + attrs({ cx: cx, cy: cy, r: hr * 0.34, style: 'fill:' + P.ink + ';fill-opacity:.7' }) + '/>';
    if (r.input.pcd) {
      // 데이터시트 나사 원(PCD) 위에 45° 배치로 그림 (12시 나사가 배플 윗변에 가깝지 않게)
      var rr = r.input.pcd / 2;
      s += '<circle' + attrs({ cx: cx, cy: cy, r: rr, style: 'fill:none;stroke:' + P.dim + ';stroke-width:' + n2(thin) + ';stroke-dasharray:' + n2(fs * 0.2) + ' ' + n2(fs * 0.15) }) + '/>';
      for (var k = 0; k < 4; k++) {
        var ang = Math.PI / 4 + k * Math.PI / 2;
        s += '<circle' + attrs({ cx: cx + rr * Math.cos(ang), cy: cy + rr * Math.sin(ang), r: Math.max(1.5, fs * 0.12), style: 'fill:' + P.ink }) + '/>';
      }
    }
    var cl = 'stroke:' + P.dim + ';stroke-width:' + n2(thin) + ';stroke-dasharray:' + n2(fs * 0.5) + ' ' + n2(fs * 0.15) + ' ' + n2(fs * 0.1) + ' ' + n2(fs * 0.15);
    s += line(cx - fr - fs * 0.4, cy, cx + fr + fs * 0.4, cy, cl) + line(cx, cy - fr - fs * 0.4, cx, cy + fr + fs * 0.4, cl);
    s += dimH(P, H + fs * 1.6, 0, W, 'W ' + W, fs * 0.8);
    s += dimV(P, W + fs * 1.4, t, cy, mm(r.holeCenter.fromBaffleTop) + ' (배플 윗변부터)', fs * 0.78);
    s += dimV(P, W + fs * 5.4, 0, H, 'H ' + H, fs * 0.8, { rotate: true });
    if (forFile) s += text(W / 2, H + fs * 3.6, '구멍 φ' + r.input.holeD + ' 중심: 배플 윗변에서 ' + mm(r.holeCenter.fromBaffleTop) + 'mm (외형 윗면에서 ' + mm(r.holeCenter.fromOuterTop) + 'mm), 가로 가운데', fs * 0.55, 'fill:' + P.muted + ';text-anchor:middle');
    return svgWrap([-mL, -mT, W + mL + mR, H + mT + mB], s, P, '정면도 ' + W + '×' + H + 'mm', forFile);
  }

  // ------------------------------------------------------------------ 단면적 그래프 (가로축: 중심선 거리 cm)
  function graphSVG(r, P) {
    var Wd = 520, Ht = 300, l = 56, rgt = 16, tp = 16, b = 46;
    var Lcm = r.L / 10, ap = r.areaProfile;
    var maxA = Math.max.apply(null, ap.steps.map(function (st) { return st.area; }).concat(ap.curve.map(function (c) { return c[1]; })));
    var step = niceStep(maxA / 5), yMax = Math.ceil(maxA * 1.05 / step) * step;
    var xs = function (mmv) { return l + (mmv / 10) / Lcm * (Wd - l - rgt); };
    var ys = function (v) { return tp + (1 - v / yMax) * (Ht - tp - b); };
    var s = '', fsz = 13;
    for (var g = 0; g <= yMax + 1e-9; g += step) {
      s += line(l, ys(g), Wd - rgt, ys(g), 'stroke:' + P.muted + ';stroke-opacity:.25;stroke-width:1');
      s += text(l - 6, ys(g) + 4, String(Math.round(g)), fsz, 'fill:' + P.muted + ';text-anchor:end');
    }
    var xstep = niceStep(Lcm / 6);
    for (var xv = 0; xv <= Lcm + 1e-9; xv += xstep) {
      s += line(xs(xv * 10), Ht - b, xs(xv * 10), Ht - b + 5, 'stroke:' + P.muted + ';stroke-width:1');
      s += text(xs(xv * 10), Ht - b + 19, String(Math.round(xv)), fsz, 'fill:' + P.muted + ';text-anchor:middle');
    }
    var poly = [];
    ap.steps.forEach(function (st) { poly.push([xs(st.s0), ys(st.area)], [xs(st.s1), ys(st.area)]); });
    var area = [[xs(0), ys(0)], [xs(0), poly[0][1]]].concat(poly, [[xs(r.L), ys(0)]]);
    s += '<polygon' + attrs({ points: pts(area), style: 'fill:' + P.wood + ';fill-opacity:.45' }) + '/>';
    s += '<polyline' + attrs({ points: pts(poly), style: 'fill:none;stroke:' + P.edge + ';stroke-width:2.2' }) + '/>';
    s += '<polyline' + attrs({ points: pts(ap.curve.map(function (c) { return [xs(c[0]), ys(c[1])]; })), style: 'fill:none;stroke:' + P.path + ';stroke-width:2;stroke-dasharray:6 4' }) + '/>';
    ap.steps.forEach(function (st) {
      s += '<circle' + attrs({ cx: xs(st.mid), cy: ys(st.area), r: 3.2, style: 'fill:' + P.accent }) + '/>';
      s += text(xs(st.mid), ys(st.area) - 7, String(st.i), 12, 'fill:' + P.accent + ';text-anchor:middle;font-weight:700');
    });
    s += line(l, tp, l, Ht - b, 'stroke:' + P.muted + ';stroke-width:1') + line(l, Ht - b, Wd - rgt, Ht - b, 'stroke:' + P.muted + ';stroke-width:1');
    s += text((l + Wd - rgt) / 2, Ht - 6, '스로트에서 중심선 거리 (cm)', fsz, 'fill:' + P.ink + ';text-anchor:middle');
    s += text(14, (tp + Ht - b) / 2, '단면적 (cm²)', fsz, 'fill:' + P.ink + ';text-anchor:middle', { transform: 'rotate(-90 14 ' + n2((tp + Ht - b) / 2) + ')' });
    return svgWrap([0, 0, Wd, Ht], s, P, '혼 단면적 변화', false);
  }
  function niceStep(x) {
    var p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }

  // ------------------------------------------------------------------ 판재 배치도
  function sheetSVG(r, P, forFile) {
    var sl = r.sheetLayout, SW = sl.sheetW, SH = sl.sheetH;
    var fs = SW * 0.02, gapY = fs * 2.6, s = '';
    var y0 = 0;
    sl.sheets.forEach(function (sh, si) {
      s += text(0, y0 + fs * 1.1, '판재 ' + (si + 1) + ' / ' + sl.count + ' · ' + SH + '×' + SW + ' · 이용률 ' + Math.round(sh.usage * 100) + '%', fs, 'fill:' + P.ink + ';font-weight:700');
      var oy = y0 + fs * 1.7;
      s += rect(0, oy, SW, SH, 'fill:' + P.surface2 + ';stroke:' + P.ink + ';stroke-width:' + n2(fs * 0.08));
      sh.placements.forEach(function (p) {
        s += rect(p.x, oy + p.y, p.w, p.h, 'fill:' + P.wood + ';stroke:' + P.edge + ';stroke-width:' + n2(fs * 0.06));
        var big = p.h > fs * 2.4 && p.w > fs * 5;
        var nf = Math.min(fs * 1.1, p.h * 0.6, p.w * 0.4);
        var cx = p.x + p.w / 2, cy = oy + p.y + p.h / 2;
        if (big) {
          var title = p.label + '. ' + p.name;
          if (title.length * fs * 0.8 * 0.92 > p.w * 0.94) title = p.label + '. ' + p.name.replace(/\s*\(.*\)/, '');
          if (title.length * fs * 0.8 * 0.92 > p.w * 0.94) title = p.label;
          s += text(cx, cy - fs * 0.1, title, fs * 0.8, 'fill:' + P.ink + ';text-anchor:middle;font-weight:700');
          s += text(cx, cy + fs * 0.9, p.w + '×' + p.h, fs * 0.7, 'fill:' + P.ink + ';text-anchor:middle');
        } else if (nf > fs * 0.3) {
          s += text(cx, cy + nf * 0.35, p.label + (p.w > fs * 7 ? '  ' + p.w + '×' + p.h : ''), nf, 'fill:' + P.ink + ';text-anchor:middle;font-weight:700');
        }
      });
      y0 = oy + SH + gapY;
    });
    var totalH = y0 - gapY + fs * 0.5;
    return svgWrap([-fs * 0.3, -fs * 0.3, SW + fs * 0.6, totalH + fs * 0.6], s, P, '판재 배치도 (1조, 참고용)', forFile);
  }

  // ------------------------------------------------------------------ 렌더
  var LEVEL = { ok: ['좋음', '✓'], warn: ['주의', '!'], bad: ['고칠 것', '✕'], info: ['참고', 'i'] };

  function render(r) {
    var inp = r.input;
    var eh = '';
    if (r.errors.length) {
      eh += '<div class="errbox">' + (r.fatal ? '이 값으로는 상자를 만들 수 없습니다.' : '고쳐야 할 점이 있습니다 (빨강 항목).') +
        '<ul>' + r.errors.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
    }
    if (r.notes.length) eh += '<div class="notebox">' + r.notes.map(esc).join('<br>') + '</div>';
    $('errors').innerHTML = eh;
    var on = !r.fatal;
    ['cards', 'checks', 'sideWrap', 'frontWrap', 'graphWrap', 'chTable', 'cutTable', 'markTable', 'sheetWrap', 'formulas', 'sheetCaption', 'mobileSummary', 'frontCaption', 'cutBlock'].forEach(function (id) { if (!on) $(id).innerHTML = ''; });
    document.querySelectorAll('[data-dl]').forEach(function (b) { b.disabled = !on; });
    $('printHead').innerHTML = '<h1>백로디드 혼 설계 — ' + esc(unitName()) + '</h1><div>' + esc(summaryLine(r)) + '</div><div class="url">' + esc(location.href) + '</div>';
    if (!on) return;

    var ddbh = !!r.duct;
    var N = r.channels.length;
    var cards = [
      { hero: true, k: '외형 W × H × D', v: inp.W + ' × ' + r.H + ' × ' + inp.D, s: 'mm · 외형 용적 ' + f1(r.outerVolume) + ' L · ' + inp.t + 'mm 판' +
        (inp.auto.D ? (inp.depthFound === false ? ' · 깊이 자동(경고 없는 깊이를 찾지 못함 — 점검 참고)' : ' · 깊이 자동') : '') + (dChangeNote ? ' · ' + dChangeNote : '') },
      { k: '공기실', v: f2(r.Vc) + ' L', s: '깊이 ' + r.dc + ' × 높이 ' + r.hc + ' mm' },
      { k: '스로트 면적', v: f1(r.throatArea) + ' cm²', s: '높이 ' + r.channels[0].h + 'mm × 폭 ' + r.Wi },
      { k: ddbh ? '혼 개구 면적' : '개구 면적', v: f1(r.opening.mouthArea) + ' cm²', s: (r.opening.side === 'front' ? '전면' : '배면') + ' 아래, 높이 ' + r.channels[N - 1].h + 'mm' },
      { k: '혼 길이', v: f2(r.Lm) + ' m', s: '중심선 · 권장 ' + r.hornRange[0] + '~' + r.hornRange[1] + 'm' },
      { k: '혼 크로스오버 fx', v: '≈ ' + Math.round(r.fx) + ' Hz', s: '나가오카 경험식 10·S0/Va · 권장 150~300Hz · 물리 꺾임 ≈ ' + Math.round(r.fxPhys) + ' Hz' },
      r.chamberRes ? { k: '공기실 안 유닛 공진 (상한)', v: Math.round(r.chamberRes.fc) + ' Hz · Qtc ' + f2(r.chamberRes.qtc), s: '공기실을 완전 밀폐로 본 상한(최악) 지표 · RC 꺾임 ' + Math.round(r.fxPhys) + ' Hz' + (r.chamberRes.belowRC ? ' · fc_ch 가 RC 꺾임보다 낮아 근사의 의미가 약함' : '') + ' · Qtc 1.2 넘으면 주의' } : null,
      { k: '1/4파장 기준 주파수 f¼', v: '≈ ' + Math.round(r.fQuarter) + ' Hz', s: 'spc 경험칙 340÷(4×혼 길이)' },
      { k: '확대율 컷오프 fc', v: '≈ ' + Math.round(r.fcFlare) + ' Hz', s: 'c·m/(4π) · 이론 혼 지표' },
      { k: '개구 크기 기준 한계', v: '≈ ' + Math.round(r.fMouth) + ' Hz', s: '자유 공간 기준 · 바닥 위 ≈ ' + Math.round(r.fMouthFloor) + ' Hz' },
      { k: '개구 / 스로트 비', v: f1(r.mouthRatio) + ' 배', s: '참고: spc 5~8 · Fostex 예 5.6~6.9 · 나가오카 9~11' },
      { k: '확대 계수', v: '칸당 ×' + f2(inp.K) + (inp.kEstimated ? ' (추정)' : ''), s: '10cm당 ×' + f3(r.k10) + ' (나가오카·Fostex 방식, 참고 1.05~1.12 · 짧은 혼은 더 큰 게 보통)' }
    ];
    if (ddbh) cards.push({ k: '덕트', v: f1(r.duct.area) + ' cm²', s: '높이 ' + r.duct.h + ' × 길이 ' + inp.ductLen + ' mm · 공기 속도 ≤ 콘 속도 × ' + f2(r.ductSpeedRatio) + ' (Sd/Ad, 근사)' });
    if (r.drive) cards.push({ k: '구동력 (Qts ' + inp.qts + ')', v: r.drive, s: '경험적 구분 · 나가오카 SR 참고 1/(5Qts) = ' + f2(r.srNagaoka) });
    if (r.plateMin) cards.push({ k: '판 공진 (가장 낮은 곳, 근사)', v: '≈ ' + Math.round(r.plateMin.f) + ' Hz', s: r.plateMin.name + ' ' + Math.round(r.plateMin.a) + '×' + Math.round(r.plateMin.b) + 'mm (' + r.plateMin.edges + ') · 기준 2×fx = ' + Math.round(2 * r.fx) + ' Hz' });
    if (r.weight) cards.push({ k: '무게 (추정)', v: f1(r.weight.one) + ' kg', s: '1조 ' + f1(r.weight.pair) + ' kg · 합판 680 kg/m³, 유닛 제외' });
    cards.push({ k: '판재 (1조)', v: r.sheetLayout.count + ' 장', s: inp.sheetW + '×' + inp.sheetH });
    cards = cards.filter(Boolean);
    $('cards').innerHTML = cards.map(function (c) {
      return '<div class="card' + (c.hero ? ' hero' : '') + '"><div class="k">' + esc(c.k) + '</div><div class="v">' + esc(c.v) + '</div><div class="s">' + esc(c.s) + '</div></div>';
    }).join('');

    // 휴대폰 하단 요약
    var nb = r.checks.filter(function (c) { return c.level === 'bad'; }).length, nw = r.checks.filter(function (c) { return c.level === 'warn'; }).length;
    $('mobileSummary').innerHTML = '<b>' + inp.W + '×' + r.H + '×' + inp.D + '</b> · 혼 ' + f2(r.Lm) + 'm · fx ' + Math.round(r.fx) + 'Hz · ' +
      (nb ? '<span class="lv bad">고칠 것 ' + nb + '</span>' : nw ? '<span class="lv warn">주의 ' + nw + '</span>' : '<span class="lv ok">점검 통과</span>');

    // 점검
    var order = { bad: 0, warn: 1, ok: 2, info: 3 };
    var checks = r.checks.slice().sort(function (a, b) { return order[a.level] - order[b.level]; });
    $('checks').innerHTML = checks.map(function (c) {
      var L = LEVEL[c.level];
      return '<li class="' + c.level + '"><span class="lvbadge" aria-hidden="true">' + L[1] + '</span>' +
        '<div class="t"><span><span class="lvword">' + L[0] + '</span> ' + esc(c.label) + ' <span class="src">' + esc(c.src || '') + '</span></span><b>' + esc(c.value) + '</b></div>' +
        '<div class="m">' + esc(c.msg) + '</div></li>';
    }).join('');

    // 그림
    $('sideWrap').innerHTML = sideSVG(r, PAL_SCREEN, false);
    $('frontWrap').innerHTML = frontSVG(r, PAL_SCREEN, false);
    $('frontCaption').innerHTML = '<b>배플 구멍 φ' + inp.holeD + '</b> 중심: <b>배플 판 윗변에서 ' + mm(r.holeCenter.fromBaffleTop) + 'mm</b>, 가로 가운데(' + mm(r.holeCenter.fromBaffleSide) + 'mm). 조립 후 외형 윗면에서는 ' + mm(r.holeCenter.fromOuterTop) + 'mm. 구멍 위로 판 ' + mm(r.holeTopGap) + 'mm 남음.' +
      (r.flangeTop < inp.t ? ' 플랜지가 천판 앞 모서리에 걸치므로 <b>천판 앞 모서리는 라운드·모따기 금지</b>.' : '') + (inp.pcd ? ' 고정 나사: 데이터시트 나사 원 φ' + inp.pcd + ' 위에 <b>45° 배치</b>(그림의 점). 윗 나사는 배플 윗변에서 ' + mm(r.screwTop45) + 'mm' + (r.screwTop12 < inp.t ? ' (12시에 두면 ' + mm(r.screwTop12) + 'mm 로 너무 가까움 → 유닛을 45° 돌려 장착)' : '') + '.' : ' 나사 위치는 데이터시트 자료가 없어 그리지 않았습니다. 유닛에 맞춰 표시하세요.');
    $('graphWrap').innerHTML = graphSVG(r, PAL_SCREEN);
    $('sheetWrap').innerHTML = sheetSVG(r, PAL_SCREEN, false);
    $('sheetCaption').textContent = '단순 선반 배치 · 톱날 ' + r.sheetLayout.kerf + 'mm 포함 · 숫자 = 재단표 번호. 실제 재단 전 결 방향과 판재 상태를 확인하세요.';

    // 칸 표
    var th = '<thead><tr><th>칸</th><th>높이 mm</th><th>면적 cm²</th><th>앞 칸 대비</th><th>10cm당 환산</th><th>꺾임 틈 mm</th><th>직선 통로 mm</th><th>중심선 mm</th><th class="l">흐름</th><th class="l">비고</th></tr></thead>';
    var tb = r.channels.map(function (c) {
      var note = [];
      if (c.i === 1) note.push('스로트');
      if (c.i <= r.k) note.push('공기실 뒤');
      if (c.i === r.k) note.push('아래 칸막이 = 공기실 바닥');
      if (c.i === N) note.push((r.opening.side === 'front' ? '전면' : '배면') + ' 개구' + (r.duct ? ' (덕트)' : ''));
      var warn = c.straight < 30 ? ' style="color:var(--bad);font-weight:700"' : '';
      return '<tr' + (c.i <= r.k ? ' class="is-chamber"' : '') + '><td>' + c.i + '</td><td class="num">' + c.h + '</td><td class="num">' + f1(c.area) + '</td><td class="num">' + (c.ratio ? '×' + f2(c.ratio) : '—') +
        '</td><td class="num">' + (c.k10 ? '×' + f3(c.k10) : '—') + '</td><td class="num">' + (c.gap != null ? c.gap : '—') + '</td><td class="num"' + warn + '>' + c.straight + '</td><td class="num">' + Math.round(c.centerLen) +
        '</td><td class="l">' + (c.dir === 'back' ? '뒤로 →' : '← 앞으로') + '</td><td class="note">' + note.join(', ') + '</td></tr>';
    }).join('');
    $('chTable').innerHTML = th + '<tbody>' + tb + '</tbody><tfoot><tr><td>합</td><td class="num">' + r.Hi + '</td><td colspan="5" class="note">내부 높이 Hi (칸 + 칸막이 ' + (N - 1) + '장)</td><td class="num">' + Math.round(r.L) + '</td><td colspan="2"></td></tr></tfoot>';

    // 재단표
    var head = '<thead><tr><th>번호</th><th class="l">부품</th><th>가로 mm</th><th>세로 mm</th><th>1개</th><th>1조 (2개)</th><th class="l">메모</th></tr></thead>';
    var area1 = 0;
    var rows = r.cutList.map(function (c, idx) {
      area1 += c.w * c.h * c.qty;
      return '<tr><td>' + (idx + 1) + '</td><td class="l">' + esc(c.name) + '</td><td class="num">' + c.w + '</td><td class="num">' + c.h + '</td><td class="num">' + c.qty + '</td><td class="num">' + r.cutListPair[idx].qty + '</td><td class="note">' + esc(c.note) + '</td></tr>';
    }).join('');
    var cnt1 = r.cutList.reduce(function (a, c) { return a + c.qty; }, 0);
    $('cutTable').innerHTML = head + '<tbody>' + rows + '</tbody><tfoot><tr><td></td><td class="l">합계</td><td colspan="2" class="num">' + f2(area1 / 1e6) + ' m² (1개)</td><td class="num">' + cnt1 + '</td><td class="num">' + cnt1 * 2 + '</td><td class="note">판 두께 ' + inp.t + 'mm · 무게 약 ' + f1(r.weight.one) + ' kg (1조 ' + f1(r.weight.pair) + ' kg, 추정)</td></tr></tfoot>';
    $('cutBlock').innerHTML = r.buildable ? '' : '<div class="errbox">이대로 만들 수 없음 — 위 점검의 빨강 항목을 먼저 고치세요. 아래 재단표·배치도는 참고로만 보세요.</div>';

    // 측판 금긋기 표
    var mh = '<thead><tr><th class="l">부품</th><th>위에서 (윗면~아랫면)</th><th>앞에서 (시작~끝)</th><th>꺾임 틈</th><th class="l">붙는 곳</th></tr></thead>';
    $('markTable').innerHTML = mh + '<tbody>' + r.marking.map(function (m) {
      return '<tr><td class="l">' + esc(m.name) + '</td><td class="num">' + mm(m.yTop) + ' ~ ' + mm(m.yBot) + '</td><td class="num">' + mm(m.xFrom) + ' ~ ' + mm(m.xTo) +
        '</td><td class="num">' + m.gap + '</td><td class="note">' + esc(m.attach) + '</td></tr>';
    }).join('') + '</tbody>';

    $('formulas').innerHTML = formulasHTML(r);
  }

  function unitName() {
    var u = E.unitById(state.unitId);
    return u && u.sd ? u.name : '직접 입력 (Sd ' + state.sd + 'cm²)';
  }
  function summaryLine(r) {
    var i = r.input;
    return i.type + ' · Sd ' + i.sd + 'cm² · 판 ' + i.t + 'mm · N=' + i.N + ' · K=' + f2(i.K) + ' · 조리개 ' + f2(i.throat) + ' · 공기실 ×' + f2(i.chamber) +
      ' · W ' + i.W + ' · D ' + i.D + (i.type === 'DDBH' ? ' · 덕트 ×' + f2(i.ductRatio) + ', ' + i.ductLen + 'mm' : '');
  }

  function formulasHTML(r) {
    var i = r.input, t = i.t;
    var hs = r.channels.map(function (c) { return 'h' + c.i + ' = round(' + f2(c.nominal) + '×100 / ' + r.Wi + ') = ' + c.h; }).join('\n');
    var src = { data: '데이터시트', estimate: '추정(보수적)', user: '직접 입력' };
    var lines = [
      '유닛 치수: 프레임 ' + i.frameD + (i.square ? ' (사각)' : '') + ' [' + src[i.source.frameD] + '], 구멍 φ' + i.holeD + ' [' + (i.estimated.holeD ? '추정' : src[i.source.holeD]) + '], 깊이 ' + i.unitDepth + ' [' + src[i.source.unitDepth] + ']',
      'a = √(Sd/π) = √(' + i.sd + '/π) = ' + f2(r.a) + ' cm   → 구경 ≈ 2.5a = ' + r.diameterCm + ' cm',
      '안 폭 Wi = W − 2t = ' + i.W + ' − ' + 2 * t + ' = ' + r.Wi + ' mm,   안 깊이 Di = D − 2t = ' + r.Di + ' mm' + (i.auto.D ? '  (D 는 혼 길이가 권장 하한 + 0.05m 이상이고 점검 경고가 없는 가장 작은 값으로 자동 탐색)' : ''),
      'S1 = Sd × 조리개율 = ' + i.sd + ' × ' + f2(i.throat) + ' = ' + f2(r.S1nominal) + ' cm²,   Si = S1 × K^(i−1),  K = ' + f2(i.K) + (i.kEstimated ? ' (8칸 값은 원문에 없어 추정)' : ''),
      hs,
      'Hi = Σh + (N−1)t = ' + r.Hi + ',   H = Hi + 2t = ' + r.H + ' mm',
      'Vc = Sd ÷ 25 × 배율 = ' + i.sd + ' ÷ 25 × ' + f2(i.chamber) + ' = ' + f2(r.Vc) + ' L',
      '공기실 필요 높이 = max(구멍 φ + 위 띠 ' + r.holeMargin + '(판 두께 이상) + 바닥 여유 3, 프레임 − 2t + 6) = ' + r.chamberNeed + ' mm → 칸 바닥 yB_k ≥ ' + r.chamberNeed + ' 인 가장 작은 홀수 k(≥3) = ' + r.k + ',  hc = ' + r.hc + ' mm',
      '구멍 중심 = 배플 윗변에서 ' + mm(r.holeCenter.fromBaffleTop) + ' mm (허용 범위 [위 띠 + 구멍/2, hc − 3 − 구멍/2] 안에서 hc/2 에 가장 가까운 값), 위 띠 ' + mm(r.holeTopGap) + ' · 아래 ' + mm(r.holeBottomGap) + ' mm',
      'dc = round(Vc×10⁶ / (Wi × hc)) = round(' + Math.round(r.Vc * 1e6) + ' / (' + r.Wi + '×' + r.hc + ')) = ' + r.dc + ' mm  (실제 ' + f3(r.chamberActual) + ' L, ' + ((r.chamberActual / r.Vc - 1) * 100).toFixed(1) + '%)',
      '  유닛 부피 미포함. 공기실 안 유닛 뒷부분(어림 π(구멍/2)²×(깊이−t)×0.5) ≈ ' + f2(r.unitVolume) + ' L → 실효 ' + f2(r.chamberEffective) + ' L',
      'fx ≈ 스로트(cm²) ÷ Vc(L) × 10 = ' + f2(r.throatArea) + ' ÷ ' + f2(r.Vc) + ' × 10 = ' + Math.round(r.fx) + ' Hz  (나가오카 경험식)',
      '  물리 꺾임(공기실 컴플라이언스 × 스로트 저항 로우패스) c·S0/(2πV) = ' + E.C_PHYS + ' × ' + (r.throatArea / 1e4).toFixed(5) + ' / (2π × ' + (r.Vc / 1000).toFixed(6) + ') = ' + Math.round(r.fxPhys) + ' Hz. 경험식 10 은 이보다 약 ' + f2(r.fx / r.fxPhys) + '배 높게 잡은 값입니다.',
      '  ※ 이 식은 나가오카식 Va = 10 × S1 / fx 를 거꾸로 푼 것과 같습니다. 여기에 조리개 0.8, fx 200Hz 를 넣으면 Va = Sd/25 가 되어 위 공기실 식과 일치합니다.',
      '꺾임 틈 g_i = round((h_i + h_i+1)/2) = ' + r.gaps.slice(1).join(', ') + ' mm',
      '혼 길이 L = 중심선 꺾은선 길이 합 = ' + Math.round(r.L) + ' mm',
      '1/4파장 기준 주파수 f¼ = ' + E.C_RULE + ' ÷ (4 × ' + f2(r.Lm) + ') = ' + Math.round(r.fQuarter) + ' Hz  (spc 경험칙. 원문 상수 340 그대로)',
      '확대율 컷오프 fc = c·m/(4π),  m = ln(S_N/S1)/L = ln(' + f2(r.mouthRatio) + ')/' + f2(r.Lm) + ' = ' + f2(r.flareM) + ' /m → fc = ' + E.C_PHYS + '×' + f2(r.flareM) + '/(4π) = ' + Math.round(r.fcFlare) + ' Hz',
      '개구 크기 기준 한계 f_mouth = c / (2√(π·S_N)) = ' + E.C_PHYS + ' / (2√(π×' + (r.opening.mouthArea / 1e4).toFixed(4) + ' m²)) = ' + Math.round(r.fMouth) + ' Hz (자유 공간), 바닥 위 ÷√2 = ' + Math.round(r.fMouthFloor) + ' Hz',
      '  ※ 음속: 물리식(fc, f_mouth, fx 물리 꺾임)은 모두 c = ' + E.C_PHYS + ' m/s(20℃). spc 경험식 f¼ 만 원문대로 ' + E.C_RULE + ' 을 씁니다 (차이 약 1%).',
      '  ※ 측정 팁: 혼 첫 공진 f1 에서는 관 입력 임피던스가 커져 콘이 억눌리므로, 전기 임피던스는 피크가 아니라 저역 두 피크 사이의 골(최소)이 됩니다. 측정에서는 그 골을 f1 단서로 보세요.',
      '  ※ 세 값은 서로 다른 물리량입니다. f¼ 는 같은 길이의 곧은 관의 첫 공명이고, 넓어지는 혼은 실제 첫 공진이 이보다 높게 나올 수 있습니다.',
      '    fc 는 혼이 넓어지는 빠르기로 정해지는 이론 하한, f_mouth 는 개구가 혼 끝 역할을 하려면 필요한 크기 기준입니다.',
      '    실제 백로디드 혼 개구는 이론상 혼이 되기엔 작아서(f_mouth 가 높음), 저음은 주로 1/4파장 근처 공명과 바닥·벽 경계면으로 나옵니다.',
      '확대 계수: 입력 K = 칸당 배율(spc 방식) ' + f2(i.K) + ',  10cm당 확대 계수(나가오카·Fostex 방식) = (S_N/S1)^(1/(L_cm/10)) = ' + f2(r.mouthRatio) + '^(1/' + f2(r.L / 100) + ') = ' + f3(r.k10) + '  (참고 1.05~1.12)',
      '  공기실 옆 칸(1~' + r.k + ')은 짧아서 같은 K 라도 길이당 확대가 큽니다(칸 표 "10cm당 환산" 열). 그래서 그래프 점선(양끝 기준 지수 곡선)과 계단이 어긋납니다.',
      '개구/스로트 비 = ' + f2(r.mouthRatio) + '배  (참고: spc 5~8배, Fostex 예 약 5.6~6.9배, 나가오카 작품 약 9~11배)'
    ];
    if (i.qts) lines.push('구동력(경험적 구분): Qts ' + i.qts + ' → ' + r.drive + ' (< 0.3 강함 / 0.3~0.55 보통 / > 0.55 약함, 경계는 경험적 구분),  나가오카 SR 참고 1/(5·Qts) = ' + f2(r.srNagaoka));
    if (r.chamberRes) lines.push('  공기실을 완전 밀폐로 본 상한(최악) 지표입니다. 실제로는 스로트로 공기가 빠져(특히 RC 꺾임 ' + Math.round(r.fxPhys) + ' Hz 아래) 공진과 Q 가 이보다 낮습니다. Qtc ≤ 1.2 정보, > 1.2 주의.' + (r.chamberRes.belowRC ? ' 지금은 fc_ch 가 RC 꺾임보다 낮아 근사의 의미가 약합니다.' : ''));
    if (r.chamberRes) lines.splice(lines.length - 1, 0, '공기실 안 유닛 공진(밀폐형 상한 근사): Vas/Va = ' + i.vas + ' / ' + f3(r.chamberActual) + ' = ' + f2(r.chamberRes.ratio) + ',  fc_ch = ' + i.fs + ' × √(1+' + f2(r.chamberRes.ratio) + ') = ' + Math.round(r.chamberRes.fc) + ' Hz,  Qtc_ch = ' + i.qts + ' × ' + f3(r.chamberRes.factor) + ' = ' + f2(r.chamberRes.qtc));
    if (!r.chamberRes) lines.push('공기실 안 유닛 공진: fs·Qts·Vas 가 모두 있어야 계산합니다 (지금은 생략).');
    if (r.plates) {
      lines.push('판 공진(근사) 네 변 지지: f = (π/2)(1/a² + 1/b²)√(D/(ρh)),  D = E·h³/(12(1−ν²)),  E 9 GPa · ρ 680 kg/m³ · ν 0.3 (자작합판 추정), h = ' + i.t + 'mm');
      lines.push('  칸막이·공기실 뒷벽·덕트판은 꺾임 틈 쪽 끝이 자유단 → 세 변 단순 지지·한 변 자유(SS-SS-SS-F) 판의 Lévy 정확해로 계산 (Leissa NASA SP-160 정사각형 λ 11.68 과 일치)');
      lines.push('  ' + r.plates.map(function (p) { return p.name + ' ' + Math.round(p.a) + '×' + Math.round(p.b) + '(' + p.edges + ') → ' + Math.round(p.f) + 'Hz'; }).join(',  ') + '   (기준: 2×fx = ' + Math.round(2 * r.fx) + ' Hz 이상)');
    }
    if (r.weight) lines.push('무게(추정) = 판 면적 합(구멍 뺌) × ' + i.t + 'mm × 680 kg/m³ = 1개 ' + f1(r.weight.one) + ' kg, 1조 ' + f1(r.weight.pair) + ' kg (유닛·흡음재 제외)');
    if (r.duct) lines.push('덕트 공기 속도 ≤ 콘 속도 × Sd/Ad = × ' + f2(r.ductSpeedRatio) + ' (근사. 1 이하이면 바람 소리 걱정 거의 없음)');
    if (i.type === 'BH') lines.push('개구/스로트 목표 = 5 + (L−1.2)/1.4×3 = ' + f2(r.mouthRatioTarget) + ' (5~8로 제한, ±1.5 안이면 초록)');
    if (r.duct) {
      lines.push('덕트 Ad = min(Sd×' + f2(i.ductRatio) + ', S_N×0.5) = min(' + f2(i.sd * i.ductRatio) + ', ' + f2(r.opening.mouthArea * 0.5) + ') = ' + f2(r.duct.targetArea) + ' cm² → 덕트 높이 hd = ' + r.duct.h + ' mm');
      lines.push('DDBH 외형 용적 최적 = Sd × 2/3 × ∛(t/15) = ' + f1(r.volumeRange[1]) + ' L (최소 ×0.85 = ' + f1(r.volumeRange[0]) + ', 최대 ×1.15 = ' + f1(r.volumeRange[2]) + ')');
      lines.push('  ※ 원문 식은 "[板厚/3]"로 적혀 있지만 원문 예제(17.5L)는 /15 로만 맞아 /15 를 씁니다. 원문 기준은 외형(外身) 용적입니다.');
    }
    return '<pre>' + esc(lines.join('\n')) + '</pre>' +
      '<p>좌표: 내부 앞·위 모서리가 원점, x = 앞→뒤, y = 위→아래. 홀수 칸은 뒤로, 짝수 칸은 앞으로 흐릅니다. 칸 1~k 는 공기실 뒷벽(x = dc+t)에서 시작하고, 칸 k 아래 칸막이가 공기실 바닥을 겸합니다. ' +
      (r.duct ? 'DDBH 덕트는 단순화 구현입니다: 마지막 칸 바닥에서 hd 위에 덕트판 하나를 개구 쪽 벽에 붙여 개구를 hd 높이로 좁힙니다. 덕트판 위쪽, 배플(뒷판) 쪽은 막힌 공간이 되며 혼 끝 용적의 일부로 동작합니다. ' : '') +
      '근거: spc.jpn.org 간단 백로드 설계식(2013), DDBH 요점(2015), minor-audio(나가오카), Fostex 데이터시트.</p>';
  }

  // ------------------------------------------------------------------ 버튼
  function download(kind) {
    if (!last || last.fatal) return;
    var svg = kind === 'side' ? sideSVG(last, PAL_FILE, true) : kind === 'front' ? frontSVG(last, PAL_FILE, true) : sheetSVG(last, PAL_FILE, true);
    var name = { side: '측면단면도', front: '정면도', sheet: '판재배치도' }[kind];
    var blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + svg], { type: 'image/svg+xml;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'BH_' + name + '_' + last.input.W + 'x' + last.H + 'x' + last.input.D + '.svg';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function toast(msg) {
    var d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = msg;
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200);
  }

  // 인쇄 때는 고정 색(밝은 종이용)으로 도면을 다시 그림
  function drawForPrint(printing) {
    if (!last || last.fatal) return;
    var P = printing ? PAL_FILE : PAL_SCREEN;
    $('sideWrap').innerHTML = sideSVG(last, P, printing);
    $('frontWrap').innerHTML = frontSVG(last, P, printing);
    $('graphWrap').innerHTML = graphSVG(last, P);
    $('sheetWrap').innerHTML = sheetSVG(last, P, printing);
    if (printing) document.querySelectorAll('.drawing svg').forEach(function (s) { s.removeAttribute('width'); s.removeAttribute('height'); });
  }

  function init() {
    buildForm();
    state = readHash();
    var form = $('form');
    form.addEventListener('input', onInput);
    form.addEventListener('change', function (ev) {
      if (ev.target.type === 'number') { clearTimeout(debounceTimer); onInput({ target: ev.target, type: 'change' }); }
    });
    $('btnFixD').addEventListener('click', function () { if (last && !last.fatal) { state.D = last.input.D; update(); } });
    document.querySelectorAll('.auto-field').forEach(function (f) {
      var lab = f.querySelector('label'), b = f.querySelector('.reset');
      if (lab && b) b.setAttribute('aria-label', lab.firstChild.textContent.trim() + ' 자동값으로');
    });
    document.querySelectorAll('.auto-field .reset:not(.fix)').forEach(function (b) {
      b.addEventListener('click', function () { state[b.closest('.auto-field').dataset.key] = null; update(); });
    });
    $('btnReset').addEventListener('click', function () { state = Object.assign({}, DEFAULT); update(); });
    $('btnPrint').addEventListener('click', function () { window.print(); });
    window.addEventListener('beforeprint', function () { drawForPrint(true); });
    window.addEventListener('afterprint', function () { drawForPrint(false); });
    if (mqReduce && mqReduce.addEventListener) mqReduce.addEventListener('change', function () { if (last) render(last); });
    $('btnShare').addEventListener('click', function () {
      writeHash();
      var url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { toast('설계 링크를 복사했습니다. 카페 글에 붙여 넣으세요.'); }, function () { window.prompt('이 주소를 복사하세요', url); });
      } else window.prompt('이 주소를 복사하세요', url);
    });
    $('btnToResults').addEventListener('click', function () { $('results').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' }); });
    $('btnToInputs').addEventListener('click', function () { $('inputs').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' }); });
    document.querySelectorAll('[data-dl]').forEach(function (b) { b.addEventListener('click', function () { download(b.dataset.dl); }); });
    window.addEventListener('hashchange', function () { state = readHash(); update(); });
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
