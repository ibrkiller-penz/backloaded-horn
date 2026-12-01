/*
 * 그림 팀 3 공용 도우미 (Node, 외부 패키지 없음)
 * 색은 직접 쓰지 않고 build-contract.md 의 클래스만 쓴다.
 * 가정: 색 클래스(c-*)는 fill 과 stroke 를 함께 정하고, fill-none / stroke-none 으로 한쪽을 끈다.
 */
'use strict';
var fs = require('fs');
var path = require('path');

var OUT_DIR = path.join(__dirname, '..');
var ENGINE = path.join(__dirname, '..', '..', '..', 'designer', 'engine.js');

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function n(v) { return Math.round(v * 10) / 10; }

/** 글자. cls 예: 't-s c-ink'. anchor: start|middle|end */
function text(x, y, s, cls, anchor, extra) {
  return '<text x="' + n(x) + '" y="' + n(y) + '" class="' + (cls || 't-s c-ink') + ' stroke-none"' +
    (anchor && anchor !== 'start' ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + esc(s) + '</text>';
}
/** 여러 줄 글자 (lines 배열, 줄 간격 lh) */
function texts(x, y, lines, cls, anchor, lh) {
  lh = lh || 16;
  return lines.map(function (s, i) { return text(x, y + i * lh, s, cls, anchor); }).join('');
}
function line(x1, y1, x2, y2, cls, extra) {
  return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" class="' + (cls || 'c-ink') + ' fill-none"' + (extra || '') + '/>';
}
function rect(x, y, w, h, cls, extra) {
  return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" class="' + cls + '"' + (extra || '') + '/>';
}
function circle(cx, cy, r, cls, extra) {
  return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" class="' + cls + '"' + (extra || '') + '/>';
}
function pathD(d, cls, extra) { return '<path d="' + d + '" class="' + cls + '"' + (extra || '') + '/>'; }
function poly(pts, cls, extra) {
  return '<path d="' + pts.map(function (p, i) { return (i ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1]); }).join('') + '" class="' + cls + '"' + (extra || '') + '/>';
}
function polyZ(pts, cls, extra) {
  return '<path d="' + pts.map(function (p, i) { return (i ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1]); }).join('') + 'Z" class="' + cls + '"' + (extra || '') + '/>';
}

/** 기호 모양 (6-1 과 같은 약속): circle ●, diamond ◆, triangle ▲, square ■, star ★, tri-down ▼ */
function marker(shape, x, y, s, cls) {
  s = s || 6;
  cls = cls || 'c-ink';
  switch (shape) {
    case 'circle': return circle(x, y, s, cls);
    case 'square': return rect(x - s, y - s, 2 * s, 2 * s, cls);
    case 'diamond': return polyZ([[x, y - s * 1.25], [x + s * 1.25, y], [x, y + s * 1.25], [x - s * 1.25, y]], cls);
    case 'triangle': return polyZ([[x, y - s * 1.2], [x + s * 1.1, y + s * 0.8], [x - s * 1.1, y + s * 0.8]], cls);
    case 'tri-down': return polyZ([[x, y + s * 1.2], [x + s * 1.1, y - s * 0.8], [x - s * 1.1, y - s * 0.8]], cls);
    case 'star': {
      var p = [];
      for (var i = 0; i < 10; i++) {
        var r = i % 2 ? s * 0.45 : s * 1.3, a = -Math.PI / 2 + i * Math.PI / 5;
        p.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
      }
      return polyZ(p, cls);
    }
  }
  return '';
}

/** 로그 축 변환 */
function logScale(v0, v1, p0, p1) {
  var a = Math.log(v0), b = Math.log(v1);
  return function (v) { return p0 + (Math.log(v) - a) / (b - a) * (p1 - p0); };
}
function linScale(v0, v1, p0, p1) { return function (v) { return p0 + (v - v0) / (v1 - v0) * (p1 - p0); }; }

/** 그래프 틀: 격자, 축, 눈금 글자 */
function frame(o) {
  // o: {x0,x1,y0,y1, X, Y, xticks:[[v,label]], yticks:[[v,label]], xlabel, ylabel, minorX:[v]}
  var s = '';
  (o.minorX || []).forEach(function (v) { s += line(o.X(v), o.y0, o.X(v), o.y1, 'c-grid', ' stroke-width="0.5"'); });
  o.xticks.forEach(function (t) {
    s += line(o.X(t[0]), o.y0, o.X(t[0]), o.y1, 'c-grid', ' stroke-width="1"');
    s += text(o.X(t[0]), o.y1 + 16, t[1], 't-s c-mute', 'middle');
  });
  o.yticks.forEach(function (t) {
    s += line(o.x0, o.Y(t[0]), o.x1, o.Y(t[0]), 'c-grid', ' stroke-width="1"');
    s += text(o.x0 - 6, o.Y(t[0]) + 4, t[1], 't-s c-mute', 'end');
  });
  s += rect(o.x0, o.y0, o.x1 - o.x0, o.y1 - o.y0, 'c-ink fill-none', ' stroke-width="1"');
  if (o.xlabel) s += text((o.x0 + o.x1) / 2, o.y1 + 36, o.xlabel, 't-m c-ink', 'middle');
  if (o.ylabel) s += '<text transform="translate(' + n(o.x0 - (o.ylabelOff || 40)) + ' ' + n((o.y0 + o.y1) / 2) + ') rotate(-90)" class="t-m c-ink stroke-none" text-anchor="middle">' + esc(o.ylabel) + '</text>';
  return s;
}
var FREQ_TICKS = [[10, '10'], [20, '20'], [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k'], [2000, '2k'], [5000, '5k'], [10000, '10k'], [20000, '20k'], [40000, '40k']];
function freqTicks(lo, hi) { return FREQ_TICKS.filter(function (t) { return t[0] >= lo - 1e-9 && t[0] <= hi + 1e-9; }); }
function minorFreq(lo, hi) {
  var out = [];
  for (var d = 1; d <= 1e5; d *= 10) for (var m = 1; m <= 9; m++) { var v = m * d; if (v > lo && v < hi) out.push(v); }
  return out;
}
/** 곡선 경로 */
function curve(fn, v0, v1, X, Y, steps, logx) {
  steps = steps || 300;
  var pts = [];
  for (var i = 0; i <= steps; i++) {
    var v = logx ? v0 * Math.pow(v1 / v0, i / steps) : v0 + (v1 - v0) * i / steps;
    var y = fn(v);
    if (isFinite(y)) pts.push([X(v), Y(y)]);
  }
  return pts;
}
function clampPts(pts, yTop, yBot) { return pts.map(function (p) { return [p[0], Math.max(yTop, Math.min(yBot, p[1]))]; }); }

function svg(id, title, H, body, desc) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ' + H + '" class="fig" role="img" aria-labelledby="t-' + id + (desc ? ' d-' + id : '') + '">\n' +
    '<title id="t-' + id + '">' + esc(title) + '</title>\n' +
    (desc ? '<desc id="d-' + id + '">' + esc(desc) + '</desc>\n' : '') +
    body + '\n</svg>\n';
}
function write(id, content) {
  var f = path.join(OUT_DIR, 'fig-' + id + '.svg');
  fs.writeFileSync(f, content, 'utf8');
  console.log('wrote', path.relative(process.cwd(), f), content.length, 'bytes');
}
function tag(x, y, s, anchor) { return text(x, y, s, 'tag t-s c-mute', anchor || 'start'); }
/** 화살표 머리 (선 끝 x2,y2 쪽) */
function arrow(x1, y1, x2, y2, cls, w) {
  var a = Math.atan2(y2 - y1, x2 - x1), L = 8, h = 4;
  var bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
  return line(x1, y1, bx, by, cls, ' stroke-width="' + (w || 1.5) + '"') +
    poly([[x2, y2], [bx + h * Math.sin(a), by - h * Math.cos(a)], [bx - h * Math.sin(a), by + h * Math.cos(a)]], cls.replace(/ ?fill-none/, '') + ' stroke-none');
}

module.exports = {
  esc: esc, n: n, text: text, texts: texts, line: line, rect: rect, circle: circle, pathD: pathD, poly: poly, polyZ: polyZ, marker: marker,
  logScale: logScale, linScale: linScale, frame: frame, freqTicks: freqTicks, minorFreq: minorFreq, curve: curve, clampPts: clampPts,
  svg: svg, write: write, tag: tag, arrow: arrow, ENGINE: ENGINE, C: 343, C_RULE: 340
};
