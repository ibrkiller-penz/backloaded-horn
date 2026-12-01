/* 그림 5-3. fx 계산기 (위젯) — 나가오카 경험식 fx = 10·S0/Va
 * window.SiteWidgets['5-3'] = { mount(el, ctx) }  (그림 팀 1)
 * 색은 site.css 클래스만 씀(c-*, w-*). 슬라이더·숫자 칸·프리셋 단추 모두 키보드로 조작 가능.
 */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var C_PHYS = 343;
  var RC_K = C_PHYS * 1e-4 / (2 * Math.PI * 1e-3);   // 이상화 RC 꺾임 계수 ≈ 5.46
  var BAR_MIN = 70, BAR_MAX = 450;                    // 막대에 보이는 범위 (Hz, 로그)
  var uid = 0;

  var PRESETS = [
    { id: 'fe88', label: 'FE88-Sol 예제', s0: 30, va: 1.2, note: 'Fostex FE88-Sol 예제: 공기실 1.2L, 스로트 30cm², 혼 크로스오버 250Hz [14]' },
    { id: 'def', label: '설계 프로그램 기본값', s0: 23.1, va: 1.13, note: '설계 프로그램 v2 기본값(Alpair5v2): 스로트 23.1cm², 공기실 1.13L' },
    { id: 'd55', label: '나가오카 D-55', s0: 176.4, va: 9.5, note: '나가오카 D-55: 출처 표기 185Hz [10] (식으로는 186Hz)' }
  ];

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function sv(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toString(); }

  function mount(root) {
    var id = 'w53-' + (++uid);
    root.innerHTML = '';
    var state = { s0: 23.1, va: 1.13 };

    // 입력 줄
    var row = el('div', { 'class': 'w-row' });
    function field(key, label, unit, min, max, step) {
      var box = el('div');
      var lab = el('label', { 'for': id + '-' + key + '-r' }, label);
      var rng = el('input', { type: 'range', id: id + '-' + key + '-r', min: min, max: max, step: step });
      var numLab = el('label', { 'for': id + '-' + key + '-n', 'class': 'w-note' }, '직접 입력 (' + unit + ')');
      var num = el('input', { type: 'number', id: id + '-' + key + '-n', min: min, max: max, step: step, inputmode: 'decimal' });
      num.style.width = '7em';
      box.appendChild(lab); box.appendChild(rng); box.appendChild(numLab); box.appendChild(num);
      function set(v, from) {
        v = parseFloat(v);
        if (!isFinite(v)) return;
        v = Math.min(max, Math.max(min, v));
        state[key] = v;
        if (from !== rng) rng.value = v;
        if (from !== num) num.value = v;
        rng.setAttribute('aria-valuetext', fmt(v, 2) + ' ' + unit);
        update();
      }
      rng.addEventListener('input', function () { set(rng.value, rng); clearPreset(); });
      num.addEventListener('input', function () { set(num.value, num); clearPreset(); });
      num.addEventListener('change', function () { set(num.value, null); });
      row.appendChild(box);
      return { set: set };
    }
    var fS = field('s0', '스로트 면적 S0', 'cm²', 5, 250, 0.1);
    var fV = field('va', '공기실 용적 Va', 'L', 0.3, 12, 0.01);
    root.appendChild(row);

    // 프리셋
    var pre = el('div', { role: 'group', 'aria-label': '예제 값 불러오기' });
    pre.style.margin = '12px 0 4px';
    pre.style.display = 'flex'; pre.style.flexWrap = 'wrap'; pre.style.gap = '6px';
    var preBtns = [];
    PRESETS.forEach(function (p) {
      var b = el('button', { type: 'button', 'aria-pressed': 'false' }, p.label + ' (' + p.s0 + ', ' + p.va + ')');
      b.addEventListener('click', function () {
        fS.set(p.s0); fV.set(p.va);
        preBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        preNote.textContent = p.note;
      });
      preBtns.push(b); pre.appendChild(b);
    });
    root.appendChild(pre);
    var preNote = el('p', { 'class': 'w-note' }, '');
    preNote.style.margin = '0 0 8px';
    root.appendChild(preNote);
    function clearPreset() { preBtns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); preNote.textContent = ''; }

    // 결과
    var outWrap = el('div', { 'aria-live': 'polite' });
    var out = el('div', { 'class': 'w-out' });
    var verdict = el('p', {});
    verdict.style.margin = '2px 0 6px'; verdict.style.fontWeight = '700';
    outWrap.appendChild(out); outWrap.appendChild(verdict);
    root.appendChild(outWrap);

    // 막대 (SVG, class="fig" → 그림 색)
    var W = 400, H = 100, x0 = 12, x1 = 388, yb = 34, hb = 24;
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'fig', role: 'img', 'aria-labelledby': id + '-t' });
    svg.appendChild(sv('title', { id: id + '-t' }, 'fx 위치 막대(Hz, 로그): 150~300Hz 권장, 100Hz 미만·300Hz 초과 주의'));
    function X(f) { return x0 + Math.log(f / BAR_MIN) / Math.log(BAR_MAX / BAR_MIN) * (x1 - x0); }
    function zone(a, b, cls, op, txt) {
      svg.appendChild(sv('rect', { x: X(a), y: yb, width: X(b) - X(a), height: hb, 'class': cls + ' stroke-none', 'fill-opacity': op }));
      if (txt) svg.appendChild(sv('text', { x: (X(a) + X(b)) / 2, y: yb + hb / 2 + 5, 'class': 'c-ink t-s t-b', 'text-anchor': 'middle' }, txt));
    }
    zone(BAR_MIN, 100, 'c-warn', 0.35, '주의');
    zone(100, 150, 'c-grid', 1, '');
    zone(150, 300, 'c-ok', 0.35, '권장');
    zone(300, BAR_MAX, 'c-warn', 0.35, '주의');
    svg.appendChild(sv('rect', { x: x0, y: yb, width: x1 - x0, height: hb, 'class': 'c-ink fill-none', 'stroke-width': 1 }));
    [100, 150, 200, 300, 400].forEach(function (f) {
      svg.appendChild(sv('line', { x1: X(f), y1: yb + hb, x2: X(f), y2: yb + hb + 6, 'class': 'c-mute fill-none', 'stroke-width': 1 }));
      svg.appendChild(sv('text', { x: X(f), y: yb + hb + 22, 'class': 'c-mute t-s', 'text-anchor': 'middle' }, String(f)));
    });
    svg.appendChild(sv('text', { x: x1, y: yb + hb + 34, 'class': 'c-mute t-s', 'text-anchor': 'end' }, '(Hz, 로그 눈금)'));
    var mark = sv('polygon', { 'class': 'c-accent stroke-none' });
    var markLine = sv('line', { y1: yb - 4, y2: yb + hb + 2, 'class': 'c-accent fill-none', 'stroke-width': 3 });
    var markTxt = sv('text', { y: 14, 'class': 'c-accent t-m t-b', 'text-anchor': 'middle' });
    svg.appendChild(markLine); svg.appendChild(mark); svg.appendChild(markTxt);
    var barBox = el('div', { 'aria-hidden': 'false' });
    barBox.style.margin = '4px 0'; barBox.style.maxWidth = '560px';
    barBox.appendChild(svg);
    root.appendChild(barBox);

    var phys = el('p', { 'class': 'w-note' });
    var foot = el('p', { 'class': 'w-note' }, '설계 프로그램의 공칭 스로트는 22.6cm²이지만 칸 높이를 mm로 반올림하면 실제 23.1cm²가 되어 fx는 204Hz로 표시됩니다.');
    root.appendChild(phys); root.appendChild(foot);

    function update() {
      var fx = 10 * state.s0 / state.va;
      out.textContent = 'fx = 10 × ' + fmt(state.s0, 1) + ' ÷ ' + fmt(state.va, 2) + ' = ' + Math.round(fx) + 'Hz';
      var cls, msg;
      if (fx > 300) { cls = 'w-warn'; msg = '300Hz 초과: 목소리 대역이 혼에서 나오기 쉬움'; }
      else if (fx < 100) { cls = 'w-warn'; msg = '100Hz 미만: 혼의 역할이 작아짐'; }
      else if (fx >= 150) { cls = 'w-ok'; msg = '권장 범위(150~300Hz) 안'; }
      else { cls = ''; msg = '권장 범위(150~300Hz)보다 조금 낮음'; }
      verdict.className = cls; verdict.textContent = msg;
      var clamped = Math.min(BAR_MAX, Math.max(BAR_MIN, fx));
      var x = X(clamped), out_ = fx > BAR_MAX ? ' ▶' : (fx < BAR_MIN ? '◀ ' : '');
      markLine.setAttribute('x1', x); markLine.setAttribute('x2', x);
      mark.setAttribute('points', (x - 7) + ',' + (yb - 14) + ' ' + (x + 7) + ',' + (yb - 14) + ' ' + x + ',' + (yb - 3));
      var tx = Math.min(x1 - 50, Math.max(x0 + 50, x));
      markTxt.setAttribute('x', tx);
      markTxt.textContent = (fx < BAR_MIN ? out_ : '') + 'fx ' + Math.round(fx) + 'Hz' + (fx > BAR_MAX ? out_ : '') + (fx > BAR_MAX || fx < BAR_MIN ? ' (막대 밖)' : '');
      phys.textContent = '참고: 이상화 RC 꺾임 5.5·S0/V ≈ ' + Math.round(RC_K * state.s0 / state.va) + 'Hz (경험식 fx의 약 0.55배, fx가 두 개라는 뜻은 아님)';
    }
    fS.set(state.s0); fV.set(state.va);
    preBtns[1].setAttribute('aria-pressed', 'true');
    preNote.textContent = PRESETS[1].note;
  }

  window.SiteWidgets = window.SiteWidgets || {};
  window.SiteWidgets['5-3'] = { mount: mount };
})();
