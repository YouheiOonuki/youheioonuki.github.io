/* セルフチェックの頁: 反射・小さい字。判定は、道具の部品（tameshite/calc.js）を押された時に読んで使う */
(function () {
  'use strict';
  var $ = function (s, p) { return (p || document).querySelector(s); }, all = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }, lib = null;
  function calc() { return lib || (lib = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = '../tameshite/calc.js'; s.onload = function () { ok(window.Calc); }; s.onerror = ng; document.head.appendChild(s); })); }

  // ---- 反射 ----
  var hit = $('.tm-hit'), big = $('.tm-big'), sub = $('.tm-sub'), line = $('.tm-line'), best = $('.tm-best'), st = '', t0 = 0, timer = 0, turn = 0, C = null, times = [];
  function set(s, x, y) { st = s; hit.dataset.st = s; big.textContent = x; sub.textContent = y; }
  function draw() {
    all('b', line).forEach(function (x) { x.remove(); });
    var m = Math.min.apply(null, times);
    times.forEach(function (t) { var b = document.createElement('b'); b.style.left = Math.max(0, Math.min(100, (t - 100) / 4)) + '%'; if (t === m) b.className = 'is-best'; line.appendChild(b); });
    var s = C.hanshaSummary(times); best.textContent = '最速 ' + s.best + ' ミリ秒' + (times.length > 1 ? '　' + times.length + ' 回の平均 ' + s.mean : '');
  }
  function press(e) {
    var p = performance.now(), t = e.timeStamp > 0 && e.timeStamp <= p + 1 ? e.timeStamp : p, m = times.length ? Math.min.apply(null, times) : Infinity;
    if (st === 'wait') { clearTimeout(timer); set('', 'フライング', 'もう一度'); return; }
    if (st === 'go') {
      var j = C.hanshaJudge(t0, t); if (j.kind !== 'ok') { set('', 'フライング', 'もう一度'); return; }
      times.push(j.ms); set('done', Math.round(j.ms), times.length > 1 && j.ms < m ? '最速　もう一度' : 'もう一度'); big.insertAdjacentHTML('beforeend', '<small>ミリ秒</small>'); draw(); return;
    }
    set('wait', '待って', '緑になったら押す'); var mine = ++turn;   // 部品が届く前に押し直した時は、最後の 1 回だけを測る
    calc().then(function (c) { C = c; if (st !== 'wait' || mine !== turn) return; timer = setTimeout(function () { requestAnimationFrame(function (ts) { if (st === 'wait') { set('go', '押す', '\u00a0'); t0 = ts; } }); }, C.hanshaWait(Math.random())); },
      function () { location.href = '../tameshite/hansha/'; });
  }
  hit.addEventListener('pointerdown', function (e) { if (!e.button) press(e); });
  hit.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(e); } });

  // ---- 小さい字 ----
  all('.tm-chart button').forEach(function (b, i, list) {
    b.addEventListener('click', function () { list.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); $('.tm-read').textContent = '約 ' + b.dataset.mm + ' mm の字まで'; });
  });
})();
