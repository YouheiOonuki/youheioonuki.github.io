/* 学校の頁: 九九 12 問・地図・出席。地図は見えた時、出席の計算は触られた時に読む */
(function () {
  'use strict';
  var $ = function (s, p) { return (p || document).querySelector(s); }, all = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }, got = {};
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(src) { return got[src] || (got[src] = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = '../' + src; s.onload = ok; s.onerror = ng; document.head.appendChild(s); })); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---- 九九 ----
  var rows = all('.gk-q li'), inp = rows.map(function (r) { return $('input', r); }), score = $('.gk-score'), begin = 0, marked = false, go = $('#mark');
  function ans(i) { var m = inp[i].getAttribute('aria-label').match(/\d+/g); return m[0] * m[1]; }
  function round(x, y, k) {   // 下から右回りに 1 周と少し。外へ少しずつ広がるので、書き始めと終わりが重ならない
    var d = '', n = 40, i, t, r; for (i = 0; i <= n; i++) { t = 1.75 + i / n * 6.5; r = 0.9 + 0.09 * i / n; d += (i ? 'L' : 'M') + (x + Math.cos(t) * x * r * k).toFixed(1) + ' ' + (y + Math.sin(t) * y * r).toFixed(1); } return d;
  }
  function sign(i, ok) {
    var box = $('i', rows[i]), W = box.offsetWidth, H = box.offsetHeight, x = W / 2, y = H / 2, k = Math.random() * 0.08 + 0.96;
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '"><path d="' + (ok ? round(x, y, k) : 'M' + W * 0.72 + ' ' + H * 0.1 + 'L' + W * 0.3 + ' ' + H * 0.92) + '"/></svg>' + (ok ? '' : '<em>' + ans(i) + '</em>');
    var p = $('path', box);
    if (!calm && p.animate) { var L = p.getTotalLength(); p.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 260 }); }
  }
  function mark() {
    if (marked) return; marked = true;
    var t = begin ? (performance.now() - begin) / 1000 : 0, right = 0;
    inp.forEach(function (x, i) {
      var ok = +x.value.normalize('NFKC') === ans(i) && x.value !== ''; if (ok) right++;
      x.readOnly = true; x.setAttribute('aria-invalid', !ok); setTimeout(function () { if (marked) sign(i, ok); }, calm ? 0 : i * 110);
    });
    setTimeout(function () {
      if (!marked) return;
      $('b', score).textContent = Math.floor(right * 100 / 12); $('small', score).textContent = begin ? t.toFixed(1) + ' 秒' : ''; score.classList.add('is-on'); go.textContent = '次の 12 問'; go.focus({ preventScroll: true });
    }, calm ? 0 : 1500);
  }
  inp.forEach(function (x, i) {
    x.addEventListener('input', function () {
      if (!begin) begin = performance.now();
      x.value = x.value.normalize('NFKC').replace(/\D/g, '');
      if (x.value.length < String(ans(i)).length) return;
      var next = inp.filter(function (q) { return q.value === ''; })[0]; if (next) next.focus({ preventScroll: window.innerWidth > 800 }); else { x.blur(); mark(); }
    });
    x.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); if (inp[i + 1]) inp[i + 1].focus(); else mark(); }
      if (e.key === 'Backspace' && !x.value && inp[i - 1] && !marked) { e.preventDefault(); inp[i - 1].focus(); }
    });
  });
  go.addEventListener('click', function () {
    if (!marked) { mark(); return; } if (go.textContent === 'まるつけ') return;
    var pool = []; for (var a = 2; a < 10; a++) for (var b = 2; b < 10; b++) if (a * b > 11) pool.push([a, b]);
    shuffle(pool); go.textContent = 'まるつけ'; marked = false; begin = 0; score.classList.remove('is-on');
    inp.forEach(function (x, i) { x.value = ''; x.readOnly = false; x.removeAttribute('aria-invalid'); x.setAttribute('aria-label', pool[i][0] + '×' + pool[i][1] + ' の答え'); x.previousElementSibling.textContent = pool[i][0] + ' × ' + pool[i][1] + ' ＝'; $('i', rows[i]).textContent = ''; });
    inp[0].focus({ preventScroll: true });
  });

  // ---- 地図 ----
  var map = $('.gk-map'), holder = $('.gk-svg'), where = $('.gk-where'), prefs = {}, order = [], hit = 0, count = 0, wait = 0, miss = 0;
  map.dataset.prefs.split('|').forEach(function (x) { x = x.split(':'); prefs[x[0]] = x; order.push(+x[0]); });
  var d = new Date(), seed = d.getDate() * 7 + d.getMonth();
  function ask() {
    wait = 0; miss = 0; var c = $('circle', holder); if (c) c.remove();
    if (!order.length) { where.innerHTML = '全部できました'; return; }
    hit = order[seed % order.length]; seed = Math.floor(Math.random() * 1e6);
    where.innerHTML = '<ruby>' + prefs[hit][1] + '<rt>' + prefs[hit][2] + '</rt></ruby><small>はどこ？</small>';
  }
  function ring(p) {
    var b = p.getBBox(), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', b.x + b.width / 2); c.setAttribute('cy', b.y + b.height / 2); c.setAttribute('r', Math.max(26, Math.max(b.width, b.height) / 2 + 10)); $('svg', holder).appendChild(c);
  }
  function tap(p, e) {   // 指で押す時は、小さい県でも、県の真ん中の近くなら当たりにする
    var r0 = $('[data-code="' + hit + '"]', holder), r = r0 && r0.getBoundingClientRect();
    if (e && r && e.pointerType === 'touch' && Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) < 18) p = r0;
    if (wait || !hit || p.classList.contains('is-got')) return;
    var code = +p.dataset.code, right = $('[data-code="' + hit + '"]', holder);
    if (code === hit) {
      p.classList.add('is-got'); ring(p); count++; $('.gk-count b').textContent = count; order.splice(order.indexOf(hit), 1); wait = setTimeout(ask, 900); return;
    }
    p.classList.add('is-ng'); setTimeout(function () { p.classList.remove('is-ng'); }, 900);
    where.lastChild.textContent = 'そこは' + prefs[code][1];
    if (++miss > 1) { ring(right); }   // 2 回まちがえたら、場所を丸で教える
  }
  function draw() {
    fetch('../todofuken-quiz/map.svg').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      holder.innerHTML = t; var ps = all('.prefs path', holder); $('svg', holder).setAttribute('role', 'group'); $('svg', holder).setAttribute('aria-label', '日本地図');
      ps.forEach(function (p, i) {
        p.setAttribute('role', 'button'); p.setAttribute('aria-label', prefs[p.dataset.code][1]); p.setAttribute('tabindex', i ? -1 : 0);
        p.addEventListener('click', function (e) { tap(p, e); });
        p.addEventListener('keydown', function (e) {
          var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (k && ps[i + k]) { e.preventDefault(); p.setAttribute('tabindex', -1); ps[i + k].setAttribute('tabindex', 0); ps[i + k].focus(); }
          else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(p); }
        });
      });
      ask();
    }).catch(function () { map.hidden = true; });
  }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); draw(); } }, { rootMargin: '300px' }); io.observe(map); } else draw();

  // ---- 出席 ----
  var days = $('.gk-days'), out = $('output', days), grid = $('.gk-grid', days), size = grid.children.length;
  all('[data-d]', days).forEach(function (b) {
    b.addEventListener('click', function () {
      var n = Math.max(0, Math.min(size, +out.textContent + +b.dataset.d)); out.textContent = n;
      load('gakko-keisan/lib/shusseki-values.js').then(function () { return load('gakko-keisan/lib/shusseki.js'); }).then(function () {
        var S = window.Shusseki, r = S.limit({ total: size, absent: +out.textContent, ratio: S.ratioOf('2/3') }), g = S.grid(r);
        days.classList.toggle('is-over', r.over); $('.gk-left', days).innerHTML = r.over ? '<b>' + -r.remain + '</b> 回足りない' : 'あと <b>' + r.remain + '</b> 回休める';
        all('i', grid).forEach(function (c, i) { c.className = i < g.absent + g.over ? 'is-off' : i < g.absent + g.over + g.remain ? 'is-left' : ''; });
      });
    });
  });
})();
