/* イベント・幹事の頁: ビンゴ・輪・あみだ・割り勘。計算と輪は各道具の部品で、触られた時（輪は見えた時）に読む */
(function () {
  'use strict';
  var $ = function (s, p) { return (p || document).querySelector(s); }, all = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }, got = {};
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(src) { return got[src] || (got[src] = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = '../' + src; s.onload = ok; s.onerror = function () { delete got[src]; ng(); }; document.head.appendChild(s); })); }

  // ---- ビンゴ ----
  var table = $('.at-bingo'), ball = $('.at-ball'), draw = $('#draw'), drawn = table.dataset.drawn.split(',').map(Number), busy = false;
  function shown() { return all('.at-card').filter(function (c) { return c.offsetParent; }); }
  function paint(C, last) {
    all('[data-n]').forEach(function (i) { var n = +i.dataset.n; i.className = n === last ? 'is-new' : drawn.indexOf(n) >= 0 ? 'is-on' : ''; });
    var won = false;
    all('.at-card').forEach(function (el) {
      var card = el.dataset.card.split(',').map(Number), r = C.checkCard(card, drawn), td = all('td', el), line = {};
      r.lines.forEach(function (k) { (k < 5 ? [0, 1, 2, 3, 4].map(function (x) { return k * 5 + x; }) : k < 10 ? [0, 1, 2, 3, 4].map(function (x) { return x * 5 + k - 5; }) : k === 10 ? [0, 6, 12, 18, 24] : [4, 8, 12, 16, 20]).forEach(function (i) { line[i] = 1; }); });
      td.forEach(function (t, i) { t.className = (r.marked[i] ? 'is-on' : '') + (card[i] && card[i] === last ? ' is-new' : '') + (line[i] ? ' is-line' : ''); });
      el.classList.toggle('is-bingo', r.bingo); $('.at-st', el).textContent = r.bingo ? 'ビンゴ！' : r.reach ? 'リーチ' : '';
      if (r.bingo && el.offsetParent) won = true;
    });
    draw.textContent = drawn.length === 75 ? '終わり' : '抽選する';
    return won;
  }
  function face(C, n) { var l = n ? C.letterOf(n, 1, 75) : ''; ball.className = 'at-ball c-' + (l || 'N'); ball.firstChild.textContent = l; ball.lastChild.textContent = n || ''; }
  draw.addEventListener('click', function () {
    if (busy) return; busy = true;
    load('bingo/calc.js').then(function () {
      var C = window.Calc, n = C.drawNumbers(1, 75, drawn, 1, Math.random).picked[0], t = 0;
      if (!n) { busy = false; return; }
      function end() { drawn.push(n); face(C, n); paint(C, n); busy = false; draw.setAttribute('aria-disabled', 'false'); }
      if (calm) { end(); return; }
      draw.setAttribute('aria-disabled', 'true'); ball.setAttribute('aria-hidden', 'true');
      (function roll() {   // 残りの番号が流れて、ゆっくり止まる
        if (t++ > 13) { ball.removeAttribute('aria-hidden'); end(); return; }
        var left = C.remaining(1, 75, drawn); face(C, left[Math.floor(Math.random() * left.length)]); ball.classList.add('is-roll'); setTimeout(roll, 40 + t * 7);
      })();
    }).catch(function () { busy = false; });
  });
  $('#again').addEventListener('click', function () {
    if (busy) return;
    load('bingo/calc.js').then(function () {
      var C = window.Calc, set = C.genCardSet(C.newSeed(Math.random), 75, 3); drawn = [];
      all('.at-card').forEach(function (el, k) { el.dataset.card = set[k].join(','); all('td', el).forEach(function (t, i) { if (set[k][i]) t.textContent = set[k][i]; }); });
      face(C, 0); paint(C, 0);
    });
  });

  // ---- 輪 ----
  var disc = $('.lv-disc'), spin = $('#spin'), res = $('.at-res'), names = $('.at-in input'), wheel = null, list = [], turning = false;
  function read() { return names.value.split(/[、,，\n]/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function ready() {
    return load('web-roulette/wheel.js').then(function () { if (!wheel) { wheel = window.RouletteWheel.create(disc); put(); } });
  }
  function put() { list = read(); if (list.length) wheel.draw(list.map(function (n) { return { name: n, weight: 1 }; }), false); res.innerHTML = '&nbsp;'; spin.setAttribute('aria-disabled', !list.length); }
  function turn() {
    if (turning) return; turning = true;
    ready().then(function () {
      if (read().join('\n') !== list.join('\n')) put();   // 回っている間に書き換えた候補
      if (!list.length) { turning = false; return; }
      var hit = Math.floor(Math.random() * list.length), end = function () { turning = false; spin.setAttribute('aria-disabled', 'false'); res.textContent = list[hit]; wheel.mark([], hit); };
      wheel.mark([], -1); res.innerHTML = '&nbsp;';
      if (calm) { wheel.turnTo(hit); end(); return; }
      spin.setAttribute('aria-disabled', 'true'); wheel.spin(hit, 3600, 5, function () {}, end);
    }).catch(function () { turning = false; });
  }
  spin.addEventListener('click', turn); disc.addEventListener('click', turn);
  names.addEventListener('input', function () { if (!turning) ready().then(put); });
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); ready(); } }, { rootMargin: '300px' }); io.observe(disc); } else ready();

  // ---- あみだ ----
  var lad = $('.at-lad'), svg = $('svg', lad), rungs = JSON.parse(lad.dataset.rungs).map(function (r) { return { g: r[0], y: r[1] }; }), goal = lad.dataset.res.split(','), N = goal.length, COL = ['#b3332e', '#2f62b0', '#2f7d3a', '#8a6300', '#5b5b5b'];
  var X = function (i) { return (i + 0.5) * 100; }, Y = function (y) { return y * 300; };
  function ladder() {
    var d = ''; for (var i = 0; i < N; i++) d += 'M' + X(i) + ' 0V300';
    rungs.forEach(function (r) { d += 'M' + X(r.g) + ' ' + Y(r.y) + 'H' + X(r.g + 1); });
    svg.innerHTML = '<path d="' + d + '"/>';
    all('button', lad).forEach(function (b, i) { b.style.setProperty('--n', COL[i]); b.setAttribute('aria-pressed', 'false'); });
    all('li', lad).forEach(function (l) { l.textContent = '？'; l.className = ''; });
  }
  function follow(b) {
    if (b.getAttribute('aria-pressed') === 'true') return;
    load('web-roulette/amida.js').then(function () {
      var i = +b.dataset.i, t = window.Amida.trace(rungs, N, i), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), li = all('li', lad)[t.end], mine = svg;
      b.setAttribute('aria-pressed', 'true');
      p.setAttribute('class', 'is-go'); p.setAttribute('pathLength', '1'); p.style.stroke = COL[i];
      p.setAttribute('d', 'M' + t.points.map(function (q) { return X(q[0]) + ' ' + Y(q[1]); }).join('L')); mine.appendChild(p);
      function end() { if (!p.isConnected) return; li.textContent = goal[t.end]; if (goal[t.end] === '当たり') li.className = 'is-atari'; }
      if (calm || !p.animate) { end(); return; }
      // 線の太さは画面の単位なので、長さは画面で測って破線にする
      var L = p.getTotalLength() * 4; p.removeAttribute('pathLength'); p.style.strokeDasharray = L;
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: L * 0.6 }], { duration: 1800, easing: 'linear' }).onfinish = function () { p.style.strokeDasharray = 'none'; end(); };
    });
  }
  all('button', lad).forEach(function (b) { b.addEventListener('click', function () { follow(b); }); });
  $('#redraw').addEventListener('click', function () {
    load('web-roulette/amida.js').then(function () { var A = window.Amida, m = A.make(N, Math.floor(Math.random() * 4294967295), 'many'); rungs = m.rungs; goal = A.placeResults(A.buildResults('atari', N, '', 1).list, m.place); ladder(); });
  });
  ladder();

  // ---- 割り勘 ----
  var sum = $('.at-total input'), who = all('.at-bill select');
  function pay() {
    load('easy-split/split.js').then(function () {
      var total = +sum.value.normalize('NFKC').replace(/[^\d]/g, ''), r = window.EasySplit.computeSplit({ total: total, people: who.map(function (s, i) { return { id: i, name: '', weight: +s.value, fixed: null }; }), organizerId: 0 });
      all('[data-pay]').forEach(function (b, i) { b.textContent = r.error ? '—' : r.results[i].amount.toLocaleString('ja-JP'); });
    });
  }
  sum.addEventListener('input', pay); who.forEach(function (s) { s.addEventListener('change', pay); });
  sum.addEventListener('blur', function () { var n = +sum.value.normalize('NFKC').replace(/[^\d]/g, ''); if (n) sum.value = n.toLocaleString('ja-JP'); });
})();
