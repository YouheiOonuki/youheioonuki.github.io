/* 家族・介護の頁: 日めくり・間違い探し・健診グラフ。道具の計算は、触られた時に読む */
(function () {
  'use strict';
  var $ = function (s, p) { return (p || document).querySelector(s); }, all = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }, got = {};
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(list) { return list.reduce(function (p, src) { return p.then(function () { return got[src] || (got[src] = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = '../' + src; s.onload = ok; s.onerror = ng; document.head.appendChild(s); })); }); }, Promise.resolve()); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  // ---- 日めくり ----
  var wall = $('.kz-wall'), pad = $('.kz-pad'), leaf = $('.kz-leaf'), back = $('#today'), days = {}, step = 0;
  wall.dataset.days.split('\n').forEach(function (x) { x = x.split('|'); days[x[0]] = x; });
  function isoOf(n) { var d = new Date(); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dayOf(iso) {   // 組んだ時に焼いた 3 週間の外は、季語カレンダーの計算で出す
    if (days[iso]) return Promise.resolve(days[iso]);
    return load(['otasuke/constants.js', 'otasuke/calc.js', 'otasuke/kigo/sekki.js', 'otasuke/kigo/kigo-data.js', 'otasuke/kigo/sheet.js', 'seido-keisan/lib/holidays-values.js']).then(function () {
      var k = window.KigoSheet.today(iso, window.KigoData, window.Constants.sekki.table).pick[0];
      return (days[iso] = [iso, window.HolidaysValues.HOLIDAYS[iso] || '', k[1], k[2], k[3]]);
    });
  }
  function show(n, turn) {
    var iso = isoOf(n);
    return dayOf(iso).then(function (x) {
      var w = new Date(iso + 'T00:00:00').getDay(), old = turn && !calm && leaf.animate ? leaf.cloneNode(true) : null;
      leaf.classList.toggle('is-red', w === 0 || !!x[1]);
      $('.kz-ym', leaf).innerHTML = '<span>' + +iso.slice(0, 4) + '年</span> <b>' + +iso.slice(5, 7) + '月</b>'; $('.kz-d', leaf).textContent = +iso.slice(8);
      $('.kz-w', leaf).innerHTML = '日月火水木金土'[w] + '曜日<small>' + esc(x[1]) + '</small>';
      $('.kz-kigo', leaf).innerHTML = '<ruby>' + esc(x[2]) + '<rt>' + (x[3] === x[2] ? '' : esc(x[3])) + '</rt></ruby><span>' + esc(x[4]) + '</span>';
      back.hidden = !n;
      if (old) {
        old.classList.add('kz-old'); old.removeAttribute('aria-live'); old.setAttribute('aria-hidden', 'true'); pad.appendChild(old);
        old.animate([{ transform: 'rotateX(0) translateY(0)' }, { transform: 'rotateX(38deg) translateY(-1%)', offset: 0.45 }, { transform: 'rotateX(97deg) translateY(-6%)' }], { duration: 420, easing: 'ease-in' }).onfinish = function () { old.remove(); };
      }
    });
  }
  show(0);
  $('#turn').addEventListener('click', function () { step++; show(step, true); });
  back.addEventListener('click', function () { step = 0; show(0, true); $('#turn').focus({ preventScroll: true }); });

  // ---- 間違い探し ----
  var find = $('.kz-find'), pair = $('.kz-pair'), hits = [], begin = 0, NS = 'http://www.w3.org/2000/svg', COLS = 4, ROWS = 3, W = 182, H = 104;
  function start() { hits = find.dataset.hit.split(',').map(Number); begin = 0; $('.kz-left b').textContent = hits.length; $('.kz-time').textContent = ''; }
  function put(svg, tag, o) { var e = document.createElementNS(NS, tag); for (var k in o) e.setAttribute(k, o[k]); svg.appendChild(e); return e; }
  pair.addEventListener('click', function (e) {
    var svg = e.target.closest('svg'); if (!svg || !hits.length) return;
    if (!begin) begin = performance.now();
    var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, c = Math.floor(x / W * COLS), q = Math.floor(y / H * ROWS), i = q * COLS + c, at = hits.indexOf(i);
    if (at < 0) { if (!$('[data-i="' + i + '"]', svg)) { var m = put(svg, 'path', { class: 'miss', d: 'M' + (x - 4) + ' ' + (y - 4) + 'l8 8m0 -8l-8 8' }); setTimeout(function () { m.remove(); }, 700); } return; }
    hits.splice(at, 1);
    all('svg', pair).forEach(function (s) { put(s, 'ellipse', { class: 'hit', 'data-i': i, cx: (c + 0.5) * W / COLS, cy: (q + 0.5) * H / ROWS, rx: W / COLS / 2 - 2, ry: H / ROWS / 2 - 1.6 }); });
    $('.kz-left b').textContent = hits.length;
    if (!hits.length) $('.kz-time').textContent = ((performance.now() - begin) / 1000).toFixed(1) + ' 秒';
  });
  $('#next').addEventListener('click', function () {
    load(['otasuke/notore/gen.js']).then(function () {
      var N = window.NotoreGen, m = N.machigai('easy', N.makeRng(Math.floor(Math.random() * 1e6), 300)), box = pair.children;
      box[0].innerHTML = N.machigaiPanelSvg(m, m.top, 'a', false); box[1].innerHTML = N.machigaiPanelSvg(m, m.bottom, 'b', false);
      find.dataset.hit = m.diffs.map(function (d) { return d.i; }).join(); start();
    });
  });
  start();

  // ---- 健診グラフ ----
  var bp = $('#bp'), first = +bp.value;
  bp.addEventListener('input', function () {
    $('.kz-bp output').textContent = bp.value;
    load(['otasuke/calc.js', 'otasuke/kenshin/kenshin-values.js', 'otasuke/kenshin/kenshin-calc.js']).then(function () {
      var K = window.KenshinCalc, p = K.viewOf({ people: [] }).person, item = K.itemOf('sbp'); p.records[p.records.length - 1].v.sbp = +bp.value;
      var s = K.series(p, 'sbp'), o = function (w, h, f) { return K.chartSVG({ item: item, points: s, lines: K.linesFor(item, p, s), years: K.yearRange(p), w: w, h: h, font: f, labels: 'all' }); };
      $('.is-wide').innerHTML = o(1168, 420, 22); $('.is-slim').innerHTML = o(358, 330, 15);
    });
  });
  if (first !== +bp.defaultValue) bp.dispatchEvent(new Event('input'));
})();
