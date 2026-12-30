/* 星空の頁: 高度の図（引くと上の空が動く）・今夜見える月と惑星の時刻と方角・今見える星座の形・月の満ち欠け・これからの天文現象。
   計算はほしぞらさんぽの astro.js と tsuki/moonrise.js、日時は data/tenmon.json（どれも同じサイト） */
(function () {
  'use strict';
  /* global DEG, TAU, altAz, lstRad, sun, moon, planet, PLANET_IDS */
  var box = document.querySelector('.lv-sky'), chart = document.querySelector('.hs-chart'), svg = chart.querySelector('svg'), range = chart.querySelector('input');
  var HOUR = 3600000, SPAN = 900, NS = 'http://www.w3.org/2000/svg', D = null, curves = null;
  var PN = { mercury: '水星', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星' };
  var narrow = matchMedia('(max-width: 800px)');
  function el(t, a, p, s) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (s) e.textContent = s; p.appendChild(e); return e; }
  function hm(ms) { var d = new Date(ms + 9 * HOUR); return d.getUTCHours() + ':' + ('0' + d.getUTCMinutes()).slice(-2); }
  function alt(o, ms) { return altAz(Math.sin(o.dec), Math.cos(o.dec), o.ra, lstRad(ms, D.lon), Math.sin(D.lat * DEG), Math.cos(D.lat * DEG))[0] / DEG; }

  // ---- 高度の図: 横が時刻（16 時〜翌 7 時）、縦が高度。地は太陽の低さ ----
  function build() {
    curves = [{ n: '月', moon: true, at: function (t) { return moon(t); } }].concat(PLANET_IDS.map(function (id) { return { n: PN[id], at: function (t) { return planet(id, t, D.prec); } }; }));
    curves.forEach(function (c) { c.y = []; for (var m = 0; m <= SPAN; m += 10) c.y.push(alt(c.at(D.from + m * 60000), D.from + m * 60000)); });
  }
  function draw() {
    var W = svg.clientWidth, H = svg.clientHeight, B = H - 26, x = function (m) { return m / SPAN * W; }, y = function (a) { return B - Math.max(0, a) / 90 * (B - 6); };
    svg.textContent = ''; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var st = SPAN / W;   // 1 画素ずつ
    for (var m = 0; m < SPAN; m += st) {
      var a = alt(sun(D.from + m * 60000), D.from + m * 60000), k = Math.max(0, Math.min(1, (a + 18) / 20));
      el('rect', { x: x(m).toFixed(1), y: 0, width: 1.5, height: B, fill: 'rgb(' + [18, 27, 54].map(function (v, i) { return Math.round(v + ([92, 128, 178][i] - v) * k * k); }) + ')' }, svg);
    }
    for (var h = 16; h <= 31; h++) if (!((h - 16) % (narrow.matches ? 3 : 1))) el('text', { x: x((h - 16) * 60), y: H - 6, 'text-anchor': h === 16 ? 'start' : h === 31 ? 'end' : 'middle' }, svg, h % 24 + '時');
    var used = [];
    curves.forEach(function (c) {
      var d = '', on = false, top = -1, at = 0;
      c.y.forEach(function (v, i) { if (v > 0) { d += (on ? 'L' : 'M') + x(i * 10).toFixed(1) + ' ' + y(v).toFixed(1); on = true; if (v > top && i > 2 && i < 87) { top = v; at = i; } } else on = false; });
      if (!d) return;
      el('path', { d: d, class: 'c' + (c.moon ? ' is-moon' : '') }, svg);
      if (top < 4) return;
      // 名前は曲線のいちばん高い所の下。先の名前と重なる時は、下へずらす
      var lx = Math.max(20, Math.min(W - 20, x(at * 10))), ly = Math.min(B - 6, y(top) + 20);
      while (used.some(function (u) { return Math.abs(u[0] - lx) < 42 && Math.abs(u[1] - ly) < 18; }) && ly < B - 18) ly += 18;
      used.push([lx, ly]); el('text', { x: lx, y: ly, 'text-anchor': 'middle', class: 'n' }, svg, c.n);
    });
    cursor(W, B, x, y);
  }
  var cur = null;
  function cursor(W, B, x, y) {
    if (cur) cur.remove();
    var m = (D.ms - D.from) / 60000; cur = el('g', {}, svg);
    el('line', { x1: x(m), x2: x(m), y1: 0, y2: B, class: 'now' }, cur);
    curves.forEach(function (c) { var i = m / 10, a = c.y[Math.floor(i)], b = c.y[Math.ceil(i)], v = a + (b - a) * (i - Math.floor(i)); if (v > 0) el('circle', { cx: x(m), cy: y(v), r: c.moon ? 8 : 5, class: 'dot' }, cur); });
  }
  function redraw() {
    var W = svg.clientWidth, B = svg.clientHeight - 26;
    cursor(W, B, function (m) { return m / SPAN * W; }, function (a) { return B - Math.max(0, a) / 90 * (B - 6); });
  }

  // ---- 今見える星座（高さ 12 度より上を、明るい順に） ----
  function figures() {
    var ul = document.querySelector('.hs-figs'); ul.textContent = '';
    var lst = lstRad(D.ms, D.lon), s = D.data.s;
    D.data.cons.map(function (c) {
      var pt = [], v = [0, 0, 0], w = 0;
      for (var k = c[1]; k < c[1] + c[2]; k++) { var r = s[k * 4] / 1000 * 15 * DEG, d = s[k * 4 + 1] / 100 * DEG, m = s[k * 4 + 2] / 100; pt.push([r, d, m]); v[0] += Math.cos(d) * Math.cos(r); v[1] += Math.cos(d) * Math.sin(r); v[2] += Math.sin(d); w += Math.pow(10, -0.4 * m); }
      var r0 = Math.atan2(v[1], v[0]), d0 = Math.atan2(v[2], Math.hypot(v[0], v[1]));
      return { c: c, pt: pt, r0: r0, d0: d0, w: w, a: altAz(Math.sin(d0), Math.cos(d0), r0, lst, Math.sin(D.lat * DEG), Math.cos(D.lat * DEG))[0] / DEG };
    }).filter(function (o) { return o.a > 12; }).sort(function (a, b) { return b.w - a.w; }).slice(0, 12).forEach(function (o) {
      var xy = o.pt.map(function (p) { var q = 1 + Math.sin(o.d0) * Math.sin(p[1]) + Math.cos(o.d0) * Math.cos(p[1]) * Math.cos(p[0] - o.r0); return [-Math.cos(p[1]) * Math.sin(p[0] - o.r0) / q, -(Math.cos(o.d0) * Math.sin(p[1]) - Math.sin(o.d0) * Math.cos(p[1]) * Math.cos(p[0] - o.r0)) / q, p[2]]; });
      var X = xy.map(function (p) { return p[0]; }), Y = xy.map(function (p) { return p[1]; }), x0 = Math.min.apply(0, X), x1 = Math.max.apply(0, X), y0 = Math.min.apply(0, Y), y1 = Math.max.apply(0, Y), k = 80 / Math.max(x1 - x0, y1 - y0);
      var P = xy.map(function (p) { return [50 + (p[0] - (x0 + x1) / 2) * k, 50 + (p[1] - (y0 + y1) / 2) * k]; });
      var li = document.createElement('li'), a = document.createElement('a'), g = document.createElementNS(NS, 'svg'), n = document.createElement('span'), d = '';
      g.setAttribute('viewBox', '0 0 100 100'); g.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < o.c[3].length; i += 2) d += 'M' + P[o.c[3][i]].join(' ') + 'L' + P[o.c[3][i + 1]].join(' ');
      el('path', { d: d }, g);
      P.forEach(function (p, j) { el('circle', { cx: p[0], cy: p[1], r: Math.max(0.9, 3.3 - xy[j][2] * 0.6), fill: D.stars[o.c[1] + j].c }, g); });
      n.textContent = o.c[0]; a.href = '../hoshizora-sanpo/zukan/' + o.c[4] + '.html'; a.append(g, n); li.append(a); ul.append(li);
    });
  }

  // ---- 月: 今日から 15 日の満ち欠け（20 時の形） ----
  function moons() {
    var ol = document.querySelector('.hs-moons'), t0 = D.from + 4 * HOUR;
    for (var i = 0; i < 15; i++) {
      var t = t0 + i * 24 * HOUR, M = moon(t), k = M.illum, R = 46, ex = Math.abs(1 - 2 * k) * R, li = document.createElement('li'), g = document.createElementNS(NS, 'svg'), s = M.waxing ? 1 : 0, q = new Date(t + 9 * HOUR);
      g.setAttribute('viewBox', '0 0 100 100'); g.setAttribute('role', 'img'); g.setAttribute('aria-label', '光っている割合 ' + Math.round(k * 100) + '%');
      el('circle', { cx: 50, cy: 50, r: R, fill: '#1d2640' }, g);
      el('path', { fill: '#f7f3e2', d: 'M50 4A' + R + ' ' + R + ' 0 0 ' + s + ' 50 96A' + ex + ' ' + R + ' 0 0 ' + (k > 0.5 ? s : 1 - s) + ' 50 4Z' }, g);
      li.append(g, (i === 0 || q.getUTCDate() === 1 ? q.getUTCMonth() + 1 + '/' : '') + q.getUTCDate()); ol.append(li);
    }
    var s1 = document.createElement('script');
    s1.src = '../hoshizora-sanpo/tsuki/moonrise.js';
    s1.onload = function () { rise(); tonight(); };
    document.head.append(s1);
  }
  function rise() {
    var M = window.MoonRise; if (!M) return;
    var j = new Date(D.from + 9 * HOUR), r = M.moonDay(j.getUTCFullYear(), j.getUTCMonth() + 1, j.getUTCDate(), D.lat, D.lon), p = document.querySelector('.hs-rise');
    p.textContent = '';
    [['月の出', r.rise], ['南中', r.transit], ['月の入り', r.set]].filter(function (x) { return x[1]; }).sort(function (a, b) { return a[1].ms - b[1].ms; }).forEach(function (x) { var e = document.createElement('span'); e.textContent = x[0] + ' ' + M.hm(x[1].ms); p.append(e); });
  }

  // ---- 今夜、いつ・どちらの空に見えるか。太陽が地平線の下 6 度より低い間に、地平線の上に在る時間（出入りは大気で浮き上がる 35′8″ を足す） ----
  var DIR = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'], LIFT = 0.5856;
  function tonight() {
    var M = window.MoonRise, dl = document.querySelector('.hs-tonight'); if (!M) return;
    function at(o, t) { return altAz(Math.sin(o.dec), Math.cos(o.dec), o.ra, lstRad(t, D.lon), Math.sin(D.lat * DEG), Math.cos(D.lat * DEG)); }
    function cut(f, a, b) { var up = f(a) > 0; while (b - a > 5000) { var m = (a + b) / 2; if (f(m) > 0 === up) a = m; else b = m; } return (a + b) / 2; }
    var sunk = function (t) { return -6 - at(sun(t), t)[0] / DEG; }, noon = D.from - (D.h0 - 12) * HOUR, dusk = cut(sunk, noon, noon + 12 * HOUR), dawn = cut(sunk, noon + 12 * HOUR, noon + 24 * HOUR);
    function spans(pos) {
      var f = function (t) { return pos(t)[0] / DEG + LIFT; }, out = [], s = f(dusk) > 0 ? dusk : 0, top = -9, STEP = 600000;
      for (var t = dusk; t < dawn; t += STEP) {
        var n = Math.min(dawn, t + STEP), a = f(t) > 0, b = f(n) > 0; top = Math.max(top, f(t), f(n));
        if (a !== b) { var x = cut(f, t, n); if (b) s = x; else { out.push([s, x]); s = 0; } }
      }
      if (s) out.push([s, dawn]);
      return { list: out, top: top };
    }
    function dir(p) { return DIR[Math.round(((p[1] / DEG % 360) + 360) % 360 / 45) % 8]; }
    function when(q) { return q[0] === dusk ? q[1] === dawn ? '一晩中' : '日が暮れてから ' + M.hm(q[1]) + ' まで' : M.hm(q[0]) + (q[1] === dawn ? ' から明け方まで' : ' から ' + M.hm(q[1]) + ' まで'); }
    function row(n, pos, list) {
      return { n: n, t: list.map(when).join('と'), d: list.map(function (q) { var a = dir(pos(q[0] + 60000)), b = dir(pos(q[1] - 60000)); return a === b ? a : a + '→' + b; }).join('、'), s: list[0][0] };
    }
    var rows = PLANET_IDS.map(function (id) {
      var pos = function (t) { return at(planet(id, t, D.prec), t); }, v = spans(pos);
      return v.list.length && v.top >= 5 ? row(PN[id], pos, v.list) : null;   // いちばん高い時でも 5 度に届かない物は、見えないので出さない
    }).filter(Boolean).sort(function (a, b) { return a.s - b.s; });
    var mp = function (t) { var m = M.moonTopo(t, D.lat, D.lon); return [m.alt, m.az]; }, mv = spans(mp).list, late = mv.length && mv[0][0] > noon + 15 * HOUR;
    rows.push(!mv.length ? { n: '月', t: '今夜は出ません', d: '' } : late ? { n: '月', t: '明け方の ' + M.hm(mv[0][0]) + ' まで出ません', d: dir(mp(mv[0][0])) } : row('月', mp, mv));
    dl.textContent = '';
    rows.forEach(function (r) { var g = document.createElement('div'); [['dt', r.n], ['dd', r.t], ['dd', r.d]].forEach(function (c) { var e = document.createElement(c[0]); e.textContent = c[1]; g.append(e); }); dl.append(g); });
  }

  // ---- これからの天文現象（近い順に 4 つ）。流星群は極大の時刻でなく、日本で見る夜（tenmon.json の watch）を出し、見ごろが過ぎたら次へ ----
  fetch('../hoshizora-sanpo/data/tenmon.json').then(function (r) { return r.json(); }).then(function (j) {
    var ymd = function (t) { return new Date(t + 9 * HOUR).toISOString().slice(0, 10); }, md = function (d) { return +d.slice(5, 7) + '月' + +d.slice(8) + '日'; }, today = ymd(Date.now()), ol = document.querySelector('.hs-days');
    j.events.map(function (e) { var w = e.watch; return w ? { d: w.from, end: Date.parse(w.end), when: w.label || md(w.from) + 'ごろ', s: e.summary.replace(/が極大$/, ''), u: e.url } : { d: e.date || ymd(Date.parse(e.start)), t: e.start ? hm(Date.parse(e.start)) : '', s: e.summary.replace(/（(?!日本では欠けた).*$/, ''), u: e.url, no: /日本では見られない/.test(e.summary) }; })
      .filter(function (e) { return (e.end ? e.end > Date.now() : e.d >= today) && !e.no; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }).slice(0, 4).forEach(function (e) {
        var n = Math.round((Date.parse(e.d) - Date.parse(today)) / 86400000), li = document.createElement('li'), b = document.createElement('b'), a = document.createElement('a'), t = document.createElement('time');
        b.innerHTML = n > 0 ? '<small>あと</small>' + n + '<small>日</small>' : '今日';
        a.href = e.u.replace('https://yorozu-craft.com/', '../'); a.textContent = e.s;
        t.dateTime = e.d; t.textContent = e.when || md(e.d) + (e.t ? ' ' + e.t : '');
        li.append(b, a, t); ol.append(li);
      });
  }).catch(function () {});

  // ---- 場所 ----
  var town = document.querySelector('.hs-place select'), moved = true;
  town.addEventListener('change', send);
  function send() { var p = town.value.split(','); moved = true; box.dispatchEvent(new CustomEvent('place', { detail: { name: '', lat: +p[0], lon: +p[1] } })); }

  box.addEventListener('sky', function (e) {
    var first = !D; D = e.detail;
    if (first) send();   // 場所の名前は選ぶ所に在るので、時刻の前には出さない。ブラウザが前の選択を戻した時もここで合う
    if (!first && moved) { moved = false; build(); draw(); figures(); rise(); tonight(); return; }
    if (first) { build(); draw(); figures(); moons(); new ResizeObserver(draw).observe(svg); } else redraw();
  });
})();
