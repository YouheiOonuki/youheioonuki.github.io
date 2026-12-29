/* 情シス・PC の頁: 32 ビットの帯・userAccountControl・FILETIME。計算は infra-calc と filetime の部品で、触られた時に読む */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, got = {};
  function load(src) { return got[src] || (got[src] = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = '../' + src; s.onload = ok; s.onerror = ng; document.head.appendChild(s); })); }

  // ---- 帯 ----
  var tape = $('.it-tape'), cut = $('.it-cut'), cells = all('.it-bits i'), oct = all('.it-oct input'), p = +cut.getAttribute('aria-valuenow');
  function place() {   // 切れ目は、p 番目のマスの左（32 の時だけ右端）
    var c = cells[Math.min(p, 31)], t = tape.getBoundingClientRect(), r = c.getBoundingClientRect();
    cut.style.left = (p === 32 ? r.right : r.left) - t.left + 'px'; cut.style.top = r.top - t.top + 'px'; cut.style.height = r.height + 'px';
    cut.classList.toggle('is-end', p > 28); cut.setAttribute('aria-valuenow', p); cut.firstChild.textContent = '/' + p;
    cells.forEach(function (x, i) { x.classList.toggle('is-net', i < p); });
  }
  function calc() {
    var ok = oct.every(function (o) { var good = /^\d{1,3}$/.test(o.value) && +o.value < 256; o.setAttribute('aria-invalid', !good); return good; });
    if (ok) oct.forEach(function (o, i) { var s = ('0000000' + (+o.value).toString(2)).slice(-8); for (var k = 0; k < 8; k++) cells[i * 8 + k].textContent = s[k]; });
    place();
    return load('infra-calc/constants.js').then(function () { return load('infra-calc/lib/subnet.js'); }).then(function () {
      var S = window.Subnet, ip = S.parseIp(oct.map(function (o) { return o.value; }).join('.'));
      if (ip === null) return;   // 読める 4 つの数でない時（部品を読む間に書き換えた時も）
      var r = S.calc(ip, p);
      var v = { network: r.network, hosts: r.first === r.last ? r.first : r.first + ' 〜 ' + r.last, broadcast: r.broadcast || 'なし', mask: r.mask, count: r.count.toLocaleString('ja-JP') };
      Object.keys(v).forEach(function (k) { $('[data-k="' + k + '"]').textContent = v[k]; });
    }, function () { /* 部品が読めない時は、帯だけ動く */ });
  }
  function to(n) { n = Math.max(0, Math.min(32, n)); if (n !== p) { p = n; calc(); } }
  function at(e) {   // いちばん近いマスの境
    var best = 0, low = 1e9;
    cells.forEach(function (c, i) {
      var r = c.getBoundingClientRect(), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom) * 4;
      [[r.left, i], [r.right, i + 1]].forEach(function (q) { var d = Math.abs(q[0] - e.clientX) + dy; if (d < low) { low = d; best = q[1]; } });
    });
    to(best);
  }
  var drag = false;
  tape.addEventListener('pointerdown', function (e) { if (e.target.tagName === 'INPUT' || e.button) return; drag = true; tape.setPointerCapture(e.pointerId); at(e); cut.focus({ preventScroll: true }); e.preventDefault(); });
  tape.addEventListener('pointermove', function (e) { if (drag) at(e); });
  ['pointerup', 'pointercancel'].forEach(function (t) { tape.addEventListener(t, function () { drag = false; }); });
  cut.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -32, End: 32 }[e.key]; if (d) { e.preventDefault(); to(p + d); } });
  oct.forEach(function (o, i) {
    o.addEventListener('focus', function () { o.select(); });
    o.addEventListener('input', function () {
      var m = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?/.exec(o.value);
      if (m) { oct.forEach(function (x, k) { x.value = m[k + 1]; }); if (m[5] && +m[5] <= 32) p = +m[5]; }
      if (o.value.slice(-1) === '.' && oct[i + 1]) { o.value = o.value.slice(0, -1); oct[i + 1].focus(); }
      calc();
    });
    o.addEventListener('paste', function (e) { var t = (e.clipboardData || window.clipboardData).getData('text'); if (/\./.test(t)) { e.preventDefault(); o.removeAttribute('maxlength'); o.value = t; o.dispatchEvent(new Event('input')); o.maxLength = 3; } });
  });
  place(); window.addEventListener('resize', place); if (document.fonts) document.fonts.ready.then(place);

  // ---- userAccountControl ----
  var box = all('.it-uac input');
  box.forEach(function (c) { c.addEventListener('change', function () { var v = box.reduce(function (n, x) { return n + (x.checked ? +x.value : 0); }, 0); $('[data-uac]').textContent = v; $('[data-hex]').textContent = '0x' + v.toString(16).toUpperCase(); }); });

  // ---- FILETIME ----
  // 日時でない値の名前（filetime/main.js の lead と同じ字。tests/genre.test.mjs が比べる）
  var LEAD = { accountExpiresNever: '無期限', pwdExpiryNever: '無期限', maxValue: '最大値', pwdLastSetZero: '次回ログオン時に変更', accountExpiresZero: '無期限', lockoutTimeZero: 'ロックアウトなし', neverRecorded: '記録なし', pwdExpiryZero: '要変更か未設定', intervalZero: 'なし（0）', zeroGeneric: '未設定（0）', maxPwdAgeNever: '無期限', minValue: '最小値', pwdLastSetMinusOne: '変更は不要' };
  var inp = $('.it-in input');
  inp.addEventListener('input', function () {
    load('filetime/calc.js').then(function () {
      var C = window.Calc, r = C.parseSingle(inp.value, 'auto', 'Asia/Tokyo'), set = function (k, t) { $('[data-f="' + k + '"]').textContent = t; };
      var v = r.ticks, i = !r.ok ? null : r.source === 'filetime' ? C.interpret(r.value, r.attr) : { kind: 'datetime' }, day = i && i.kind === 'datetime', sec = function (t) { return t.split('.')[0] || '—'; };
      inp.setAttribute('aria-invalid', !i);
      set('jst', !i ? '—' : day ? sec(C.formatInZone(v, 'Asia/Tokyo').text) : i.kind === 'interval' ? C.formatDuration(v).replace(/^-/, '') : LEAD[i.notes[0]]);
      set('utc', i ? sec(C.formatUtc(v)) : '—'); set('hex', i ? C.toHex64(v) : '—'); set('unix', day ? C.ticksToUnixSeconds(v) : '—');
    });
  });

  // ---- 日付の行: 過ぎた行を消し、残りの日数を今日から数える ----
  var now = new Date(Date.now() + 9 * 3600e3).toISOString();
  all('[data-end]').forEach(function (tr) { if (tr.dataset.end <= now) tr.remove(); });
  // 予定は、名前ごとに次の 1 つを 8 行まで（tools/top/board.mjs の stopShown と同じ）
  var names = {}, n = 0;
  all('.it-stop tr').forEach(function (tr) { var k = tr.cells[0].textContent; tr.hidden = n >= 8 || !!names[k]; if (!tr.hidden) { names[k] = true; n++; } });
  all('[data-left]').forEach(function (td) { var n = Math.round((Date.parse(td.dataset.left) - Date.parse(now.slice(0, 10))) / 864e5); td.textContent = 'あと ' + n.toLocaleString('ja-JP') + ' 日'; });
})();
