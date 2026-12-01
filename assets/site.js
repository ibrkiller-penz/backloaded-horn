/* 백로디드 혼 교실 — 공통 스크립트
 *  - 읽는 길(바로 만들기 / 원리부터) 기억과 "다음 읽을 곳" 안내
 *  - 페이지 안 차례: 현재 장 표시, 휴대폰에서는 접힘
 *  - 접는 상자(details[data-persist]) 열림 상태 기억
 *  - 그림 클릭 확대
 *  - 위젯 로더: window.SiteWidgets['5-3'] = { mount(el) {…} } → [data-widget="5-3"] 에 mount
 * localStorage 는 모두 try/catch (사생활 보호 모드·차단에서도 페이지는 그대로 동작)
 */
(function () {
  'use strict';
  var doc = document;
  var data = {};
  try { data = JSON.parse(doc.getElementById('site-data').textContent) || {}; } catch (e) { data = {}; }
  var page = data.page || doc.body.getAttribute('data-page') || '';

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* 저장 불가 — 무시 */ } }
  };
  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function escHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------ 읽는 길
  var PATH_KEY = 'bh:path';
  var PATH_NAME = { make: '바로 만들기', theory: '원리부터' };
  function setPath(p, scroll) {
    if (p && !PATH_NAME[p]) p = '';
    if (p) doc.body.setAttribute('data-path', p); else doc.body.removeAttribute('data-path');
    $all('[data-path]').forEach(function (b) {
      if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(b.getAttribute('data-path') === p));
    });
    store.set(PATH_KEY, p || '');
    renderPathNext();
    if (scroll && p && page === 'index') {
      var card = doc.getElementById('path-' + p);
      if (card) card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function renderPathNext() {
    var box = doc.querySelector('.path-next');
    if (!box) return;
    var p = doc.body.getAttribute('data-path');
    var steps = p && data.paths && data.paths[p];
    var idx = -1;
    if (steps) for (var i = 0; i < steps.length; i++) if (steps[i].key === page) { idx = i; break; }
    if (idx < 0) { box.hidden = true; box.innerHTML = ''; return; }
    var html = '<strong>' + PATH_NAME[p] + '</strong> 길 · ' + (idx + 1) + '/' + steps.length + '단계. ';
    if (idx < steps.length - 1) html += '다음: <a href="' + escHtml(steps[idx + 1].href) + '">' + escHtml(steps[idx + 1].label) + '</a>';
    else html += '길의 끝입니다. 설계 프로그램 사용법은 <a href="appendix-b.html">부록 B</a>, 낯선 말은 <a href="glossary.html">용어집</a>에 있습니다.';
    if (p === 'make' && page === 'part3') html += ' <span>(3부에서는 11장만 읽으면 됩니다.)</span>';
    box.innerHTML = html;
    box.hidden = false;
  }
  $all('button[data-path]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-path');
      var cur = doc.body.getAttribute('data-path');
      // 머리글 버튼은 다시 누르면 해제, 첫 페이지 카드 버튼은 고르기만
      setPath(cur === p && !b.classList.contains('path-pick') ? '' : p, true);
    });
  });
  setPath(store.get(PATH_KEY) || '', false);

  // ------------------------------------------------------------ 접는 상자 상태 기억
  $all('details[data-persist][id]').forEach(function (d) {
    var key = 'bh:open:' + page + ':' + d.id;
    var v = store.get(key);
    if (v === '1') d.open = true; else if (v === '0') d.open = false;
    d.addEventListener('toggle', function () { store.set(key, d.open ? '1' : '0'); });
  });
  // 주소의 #앵커가 닫힌 상자 안이면 열기
  function revealHash() {
    var id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!id) return;
    var t = doc.getElementById(id);
    if (!t) return;
    var d = t.closest && t.closest('details');
    while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); }
  }
  window.addEventListener('hashchange', revealHash);
  revealHash();
  // 인쇄할 때는 모든 상자를 펼침
  var printOpened = [];
  window.addEventListener('beforeprint', function () {
    printOpened = $all('details:not([open])');
    printOpened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () { printOpened.forEach(function (d) { d.open = false; }); printOpened = []; });

  // ------------------------------------------------------------ 페이지 안 차례 (현재 장)
  var toc = doc.querySelector('.toc');
  if (toc) {
    var mqWide = window.matchMedia ? window.matchMedia('(min-width: 1100px)') : { matches: true };
    var syncToc = function () { toc.open = !!mqWide.matches; };
    syncToc();
    if (mqWide.addEventListener) mqWide.addEventListener('change', syncToc);
    else if (mqWide.addListener) mqWide.addListener(syncToc);

    var links = $all('a[href^="#"]', toc);
    var targets = links.map(function (a) { return doc.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
    var nowEl = toc.querySelector('.toc-now');
    links.forEach(function (a) {
      a.addEventListener('click', function () { if (!mqWide.matches) toc.open = false; });
    });
    var current = -1, ticking = false;
    var update = function () {
      ticking = false;
      var y = 90, idx = -1;
      for (var i = 0; i < targets.length; i++) {
        if (targets[i] && targets[i].getBoundingClientRect().top <= y) idx = i;
      }
      if (idx === current) return;
      current = idx;
      links.forEach(function (a, i) { if (i === idx) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      if (nowEl) {
        var t = '';
        if (idx >= 0) { var c = links[idx].cloneNode(true); $all('.lv', c).forEach(function (x) { x.remove(); }); t = c.textContent.trim(); }
        nowEl.textContent = t ? '· ' + t : '';
      }
      // 넓은 화면 사이드 차례 안에서 현재 항목이 보이게
      if (idx >= 0 && mqWide.matches) {
        var wrap = toc.parentElement, a = links[idx];
        if (wrap && wrap.scrollHeight > wrap.clientHeight) {
          var r = a.getBoundingClientRect(), w = wrap.getBoundingClientRect();
          if (r.top < w.top || r.bottom > w.bottom) wrap.scrollTop += r.top - w.top - w.height / 3;
        }
      }
    };
    var onScroll = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  // ------------------------------------------------------------ 그림 확대
  var zoom = null, zoomReturn = null;
  function buildZoom() {
    zoom = doc.createElement('div');
    zoom.className = 'zoom';
    zoom.setAttribute('role', 'dialog');
    zoom.setAttribute('aria-modal', 'true');
    zoom.setAttribute('aria-label', '그림 크게 보기');
    zoom.innerHTML = '<div class="zoom-bar"><span class="zoom-title"></span>' +
      '<button type="button" class="zoom-size" aria-pressed="false">더 크게</button>' +
      '<button type="button" class="zoom-close">닫기 ✕</button></div><div class="zoom-body" tabindex="0"></div>';
    doc.body.appendChild(zoom);
    zoom.querySelector('.zoom-close').addEventListener('click', closeZoom);
    var sizeBtn = zoom.querySelector('.zoom-size');
    sizeBtn.addEventListener('click', function () {
      var big = !zoom.classList.contains('is-big');
      zoom.classList.toggle('is-big', big);
      sizeBtn.setAttribute('aria-pressed', String(big));
      sizeBtn.textContent = big ? '화면에 맞춤' : '더 크게';
    });
    zoom.addEventListener('click', function (e) { if (e.target === zoom) closeZoom(); });
    zoom.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeZoom(); }
      if (e.key === 'Tab') { // 대화상자 안에서만 초점 이동
        var f = $all('button, [tabindex="0"]', zoom);
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  function openZoom(media, returnTo) {
    if (!zoom) buildZoom();
    var svg = media.querySelector('svg');
    if (!svg) return;
    var fig = media.closest('figure');
    var capEl = fig && fig.querySelector('figcaption');
    var cap = '그림';
    if (capEl) { var cc = capEl.cloneNode(true); $all('.fig-tools', cc).forEach(function (x) { x.remove(); }); cap = cc.textContent.trim(); }
    zoom.querySelector('.zoom-title').textContent = cap;
    var clone = svg.cloneNode(true);
    clone.removeAttribute('aria-labelledby');
    clone.setAttribute('aria-label', cap);
    var t = clone.querySelector('title'); if (t) t.removeAttribute('id');
    var body = zoom.querySelector('.zoom-body');
    body.innerHTML = '';
    body.appendChild(clone);
    zoom.classList.remove('is-big');
    var sb = zoom.querySelector('.zoom-size'); sb.setAttribute('aria-pressed', 'false'); sb.textContent = '더 크게';
    zoomReturn = returnTo || media;
    zoom.classList.add('is-open');
    doc.body.classList.add('zoom-lock');
    zoom.querySelector('.zoom-close').focus();
  }
  function closeZoom() {
    if (!zoom) return;
    zoom.classList.remove('is-open');
    doc.body.classList.remove('zoom-lock');
    zoom.querySelector('.zoom-body').innerHTML = '';
    if (zoomReturn) zoomReturn.focus();
  }
  $all('[data-zoom]').forEach(function (m) {
    if (!m.querySelector('svg')) return;
    var fig = m.closest('figure');
    var btn = fig && fig.querySelector('.fig-zoom-btn');
    if (btn) {
      // "크게" 단추가 키보드·화면낭독기 담당. 그림 자체 클릭은 넓은 화면에서만(좁은 화면은 밀어서 보기)
      btn.addEventListener('click', function () { openZoom(m, btn); });
      m.addEventListener('click', function () { if (!narrow()) openZoom(m, btn); });
      return;
    }
    m.setAttribute('role', 'button');
    m.setAttribute('tabindex', '0');
    var cap = fig && fig.querySelector('.fig-no');
    m.setAttribute('aria-label', (cap ? cap.textContent.replace(/\.$/, '') + ' ' : '그림 ') + '크게 보기');
    m.addEventListener('click', function () { openZoom(m); });
    m.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openZoom(m); } });
  });
  function narrow() { return window.matchMedia ? window.matchMedia('(max-width: 599px)').matches : false; }

  // ------------------------------------------------------------ 위젯 로더
  var W = window.SiteWidgets = window.SiteWidgets || {};
  function mountAll() {
    $all('[data-widget]').forEach(function (el) {
      if (el.getAttribute('data-mounted')) return;
      var id = el.getAttribute('data-widget');
      var w = W[id];
      if (!w || typeof w.mount !== 'function') return;
      el.setAttribute('data-mounted', '1');
      el.innerHTML = '';
      try { w.mount(el, { engine: window.BHEngine || null, id: id }); }
      catch (err) {
        if (window.console) console.error('위젯 ' + id + ' 오류', err);
        el.innerHTML = '<p class="widget-error">계산기를 여는 중 문제가 생겼습니다. 페이지를 새로 고쳐 보세요.</p>';
      }
    });
  }
  window.SiteWidgetLoader = { mountAll: mountAll };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', mountAll); else mountAll();
  window.addEventListener('load', mountAll);
})();
