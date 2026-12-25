/* 音楽の頁: 譜面（弾いた音がその場で並び、もう一度鳴らせる）・打ち込み・メトロノーム・カポ。
   音は、ドラムマシンの drum-synth.js とブラウザピアノの synth.js をそのまま読む。押すまで読まない */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', $ = function (s) { return document.querySelector(s); }, all = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  function el(t, a, p, s) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (s) e.textContent = s; p.appendChild(e); return e; }
  var loaded = {};
  function load(src) { return loaded[src] || (loaded[src] = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = '../web-metronome/' + src; s.onload = ok; s.onerror = ng; document.head.appendChild(s); })); }
  var stopOther = null;   // 鳴り続ける物は 1 つだけ
  function press(b, on) { b.setAttribute('aria-pressed', on); b.textContent = on ? '停止' : '再生'; }

  // ---- 譜面。最初はきらきら星（フランスの古い歌）の頭 ----
  var staff = $('.on-staff'), piano = $('.lv-piano'), notes = [60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0], mine = false, playing = 0, marks = [];
  var STEP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], SHARP = [1, 3, 6, 8, 10];
  function drawStaff() {
    var W = staff.clientWidth, H = staff.clientHeight, g = H > 160 ? 9 : 7.5, base = H / 2 + g * 4 + 2, L = parseFloat(getComputedStyle($('.on-top')).paddingLeft), i;   // base = 下の線（ミ）。g = 線と線の間の半分
    staff.textContent = ''; marks = [];
    for (i = 0; i < 5; i++) el('line', { x1: 0, x2: W, y1: base - i * g * 2, y2: base - i * g * 2 }, staff);
    el('text', { x: L, y: base + g * 0.4, 'font-size': g * 8.4, 'font-family': '"Noto Music","Segoe UI Symbol","Apple Symbols",serif' }, staff, '\uD834\uDD1E');
    var x0 = L + g * 9, max = Math.max(4, Math.floor((W - x0 - L) / (g * 5.2))), from = mine ? Math.max(0, notes.length - max) : 0, dx = mine ? g * 5.2 : Math.max(g * 4, Math.min(g * 8, (W - x0 - L) / Math.min(notes.length, W < 700 ? 8 : 16)));
    notes.slice(from, W < 700 && !mine ? 8 : undefined).forEach(function (m, k) {
      if (!m) { marks.push(null); return; }
      var s = STEP[m % 12] + (Math.floor(m / 12) - 5) * 7, y = base - (s - 2) * g, x = x0 + k * dx, up = s < 6, p = el('g', {}, staff);
      for (var q = 0; q >= s; q -= 2) el('line', { x1: x - g * 2, x2: x + g * 2, y1: base - (q - 2) * g, y2: base - (q - 2) * g }, p);
      for (q = 12; q <= s; q += 2) el('line', { x1: x - g * 2, x2: x + g * 2, y1: base - (q - 2) * g, y2: base - (q - 2) * g }, p);
      var half = !mine && !notes[from + k + 1] && k < 15;   // 次が休みの音は 2 分音符
      el('ellipse', { cx: x, cy: y, rx: g * 1.28, ry: g * 0.92, transform: 'rotate(-20 ' + x + ' ' + y + ')', class: half ? 'nh is-half' : 'nh' }, p);
      el('line', { x1: x + (up ? 1 : -1) * g * 1.15, x2: x + (up ? 1 : -1) * g * 1.15, y1: y, y2: y + (up ? -1 : 1) * g * 6.4, 'stroke-width': 2 }, p);
      if (SHARP.indexOf(m % 12) >= 0) el('text', { x: x - g * 3.5, y: y + g, 'font-size': g * 3 }, p, '♯');
      marks.push(p);
    });
    marks.from = from;
  }
  piano.addEventListener('note', function (e) {
    if (!mine) { notes = []; mine = true; }
    if (stopOther === replayStop) replayStop();
    notes.push(e.detail); if (notes.length > 64) notes.shift();
    drawStaff();
  });
  var replay = $('#replay');
  function replayStop() { playing++; press(replay, false); marks.forEach(function (p) { if (p) p.classList.remove('is-now'); }); stopOther = null; }
  replay.addEventListener('click', function () {
    if (stopOther === replayStop) { replayStop(); return; }
    if (stopOther) stopOther();
    var id = ++playing, i = 0; press(replay, true); stopOther = replayStop;
    (function next() {
      if (id !== playing) return;
      marks.forEach(function (p) { if (p) p.classList.remove('is-now'); });
      if (i >= marks.length) { replayStop(); return; }
      var m = notes[marks.from + i];
      if (m) { if (marks[i]) marks[i].classList.add('is-now'); piano.play(m, notes[marks.from + i + 1] === 0 ? 820 : 380); }
      i++; setTimeout(next, 440);
    })();
  });
  new ResizeObserver(drawStaff).observe(staff);

  // ---- 打ち込み。マスを押すと、鳴る・鳴らない ----
  var drum = $('.on-drum'), sets = JSON.parse(drum.dataset.sets), pads = all('.on-row button'), bpm = sets[0].bpm, go = $('#drum'), dc = null;
  function flip(b, v) { b.setAttribute('aria-pressed', v !== '.'); if (v === 'o') b.setAttribute('data-soft', ''); else b.removeAttribute('data-soft'); }
  pads.forEach(function (b) { b.addEventListener('click', function () { flip(b, b.getAttribute('aria-pressed') === 'true' ? '.' : 'x'); if (dc && !dc.on && b.getAttribute('aria-pressed') === 'true') { dc.ctx.resume(); dc.kit.hit(b.dataset.t, dc.ctx.currentTime, 2); } }); });
  // マスはひとまとまり: Tab で 1 回入り、矢印で動く（左右はマス、上下は音）
  pads.forEach(function (b, i) { b.tabIndex = i ? -1 : 0; });
  $('.on-pads').addEventListener('focusin', function (e) { if (pads.indexOf(e.target) >= 0) pads.forEach(function (p) { p.tabIndex = p === e.target ? 0 : -1; }); });
  $('.on-pads').addEventListener('keydown', function (e) {
    var i = pads.indexOf(document.activeElement), c = i % 16, to = { ArrowRight: c < 15 ? i + 1 : i, ArrowLeft: c ? i - 1 : i, ArrowDown: i + 16, ArrowUp: i - 16, Home: i - c, End: i - c + 15 }[e.key];
    if (i < 0 || to === undefined) return;
    e.preventDefault(); if (pads[to]) pads[to].focus();
  });
  all('.on-set button').forEach(function (b) { b.addEventListener('click', function () {
    all('.on-set button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    var s = sets[+b.dataset.set]; bpm = s.bpm; pads.forEach(function (p) { flip(p, s.rows[p.dataset.t][+p.dataset.i]); });
  }); });
  function clock(ctx, sec, tick) {   // 25 ms ごとに 0.12 秒先までを予約する
    var i = 0, t = ctx.currentTime + 0.06, id = setInterval(function () { while (t < ctx.currentTime + 0.12) { tick(i, t); t += sec(); i++; } }, 25);
    return function () { clearInterval(id); };
  }
  var at = function (ctx, t, f) { setTimeout(f, Math.max(0, (t - ctx.currentTime) * 1000)); };
  var wait = false;   // 部品を読んでいる間（続けて押しても、鳴らすのは 1 回）
  function drumStop() { if (dc && dc.on) { dc.on(); dc.on = null; } press(go, false); pads.forEach(function (p) { p.classList.remove('is-now'); }); stopOther = null; }
  go.addEventListener('click', function () {
    if (dc && dc.on) { drumStop(); return; }
    if (wait) return; wait = true;
    (window.DrumSynth ? Promise.resolve() : load('drum/drum-core.js').then(function () { return load('drum/drum-synth.js'); })).then(function () {
      if (!dc) { var c = new (window.AudioContext || window.webkitAudioContext)(); dc = { ctx: c, kit: window.DrumSynth.makeKit(c, 'standard', 0.7) }; }
      if (stopOther) stopOther();
      dc.ctx.resume(); press(go, true); stopOther = drumStop;
      dc.on = clock(dc.ctx, function () { return 15 / bpm; }, function (i, t) {
        var k = i % 16;
        pads.forEach(function (p) { if (+p.dataset.i === k && p.getAttribute('aria-pressed') === 'true') dc.kit.hit(p.dataset.t, t, p.hasAttribute('data-soft') ? 1 : 2); });
        at(dc.ctx, t, function () { if (dc.on) pads.forEach(function (p) { p.classList.toggle('is-now', +p.dataset.i === k); }); });
      });
    }).finally(function () { wait = false; });
  });

  // ---- メトロノーム ----
  var mb = $('#metro'), num = $('#bpm'), tempo = $('.on-tempo input'), lamps = all('.on-beat i'), ms = null, mon = null;
  tempo.addEventListener('input', function () { num.textContent = tempo.value; });
  function metroStop() { if (mon) mon(); mon = null; press(mb, false); lamps.forEach(function (l) { l.classList.remove('is-on'); }); stopOther = null; }
  mb.addEventListener('click', function () {
    if (mon) { metroStop(); return; }
    if (wait) return; wait = true;
    (window.PianoSynth ? Promise.resolve() : load('piano/piano-core.js').then(function () { return load('piano/synth.js'); })).then(function () {
      ms = ms || new window.PianoSynth(); if (!ms.unlock()) return;
      if (stopOther) stopOther();
      press(mb, true); stopOther = metroStop;
      mon = clock(ms.ctx, function () { return 60 / tempo.value; }, function (i, t) { ms.click(t, i % 4 === 0); at(ms.ctx, t, function () { if (mon) lamps.forEach(function (l, k) { l.classList.toggle('is-on', k === i % 4); }); }); });
    }).finally(function () { wait = false; });
  });

  // ---- カポ。指板の上を押すと、押さえる形が替わる（鳴る音は同じ） ----
  var capo = $('.on-capo'), shapes = capo.dataset.shapes.split('|').map(function (x) { return x.split(' '); }), frets = all('.on-neck button'), out = $('.on-shape');
  function put(i, focus) { frets.forEach(function (f, k) { f.setAttribute('aria-checked', k === i); f.tabIndex = k === i ? 0 : -1; }); all('span', out).forEach(function (s, k) { s.textContent = shapes[i][k]; }); if (focus) frets[i].focus(); }
  frets.forEach(function (f, i) {
    f.addEventListener('click', function () { put(i); });
    f.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && frets[i + d]) { e.preventDefault(); put(i + d, true); } });
  });
  var g = document.createElementNS(NS, 'svg'); g.setAttribute('aria-hidden', 'true'); $('.on-neck').appendChild(g);
  for (var i = 0; i < 6; i++) el('line', { x1: '0', x2: '100%', y1: 9 + i * 18 + '%', y2: 9 + i * 18 + '%', stroke: '#d8cfb8', 'stroke-width': 1.2 + i * 0.55 }, g);
})();
