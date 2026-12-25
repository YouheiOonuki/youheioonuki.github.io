/* セルフチェックの頁: 反射・高い音・小さい字。判定と音量の上限は、道具の部品（tameshite/calc.js）を押された時に読んで使う */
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

  // ---- 高い音。押している間だけ鳴る。音量は道具と同じ上限で、出だしと消え際をなだらかにする ----
  var ctx = null, osc = null, gain = null, held = null, cur = 0, top = 0, yes = $('.tm-yes'), say = $('.tm-top'), strips = all('.tm-waves button');
  function off() {
    if (held) held.classList.remove('is-on'); held = null;
    if (!osc) return; var t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(0, t, 0.015); osc.stop(t + 0.12); osc = null;
  }
  function on(b) {
    off(); held = b; b.classList.add('is-on'); cur = +b.dataset.f; $('.tm-hz b').textContent = cur.toLocaleString('ja-JP'); yes.disabled = false;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { say.textContent = 'このブラウザでは音を鳴らせません'; return; }
    ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume();
    calc().then(function (c) {
      if (held !== b) return;
      if (c.playableFreqs(ctx.sampleRate).indexOf(cur) < 0) { say.textContent = 'この端末では、この高さの音を出せません'; yes.disabled = true; return; }
      var t = ctx.currentTime + 0.02; osc = ctx.createOscillator(); gain = ctx.createGain(); osc.frequency.value = cur;
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(c.TONE_GAIN, t + c.TONE_RAMP); osc.connect(gain).connect(ctx.destination); osc.start(t);
    });
  }
  strips.forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { if (e.button) return; if (b.setPointerCapture) b.setPointerCapture(e.pointerId); on(b); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(function (n) { b.addEventListener(n, function () { if (held === b) off(); }); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) on(b); } });
    b.addEventListener('keyup', function () { if (held === b) off(); });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) off(); });
  yes.addEventListener('click', function () {
    top = Math.max(top, cur); strips.forEach(function (b) { b.classList.toggle('is-heard', +b.dataset.f <= top); });
    say.textContent = top.toLocaleString('ja-JP') + ' Hz まで聞こえた'; yes.disabled = true;
  });

  // ---- 小さい字 ----
  all('.tm-chart button').forEach(function (b, i, list) {
    b.addEventListener('click', function () { list.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); $('.tm-read').textContent = '約 ' + b.dataset.mm + ' mm の字まで'; });
  });
})();
