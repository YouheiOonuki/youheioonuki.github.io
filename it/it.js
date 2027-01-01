/* PC の道具の頁: テキスト差分・全角半角・JSON 整形。計算は henkan の部品で、書き換えた時に読む。入力は保存も送信もしない */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, got = {};
  function load(src) { return got[src] || (got[src] = new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = '../henkan/lib/' + src; s.onload = ok; s.onerror = function () { delete got[src]; s.remove(); ng(new Error(src)); }; document.head.appendChild(s); })); }
  function on(el, libs, run) {   // 部品が読めない時は、開いた時の結果のまま
    el.addEventListener('input', function () { libs.reduce(function (p, l) { return p.then(function () { return load(l); }); }, Promise.resolve()).then(run, function () {}); });
  }

  var a = $('#t-a'), b = $('#t-b');
  function diff() { $('.pc-res').innerHTML = window.DiffView.html(window.HenkanDiff, a.value, b.value); }
  on(a, ['kana.js', 'diff.js'], diff); on(b, ['kana.js', 'diff.js'], diff);

  var k = $('#t-k');
  on(k, ['kana.js'], function () {
    document.querySelectorAll('[data-set]').forEach(function (e) { e.textContent = window.HenkanKana.convert(k.value, JSON.parse(e.dataset.set)).text; });
  });

  var j = $('#t-j'), out = $('.pc-json');
  on(j, ['json.js'], function () {
    var J = window.HenkanJson, r = j.value.trim() ? J.parse(j.value) : null, e = r && !r.ok && r.error;
    j.setAttribute('aria-invalid', !!e);
    out.textContent = !r ? '' : e ? (e.line ? e.line + ' 行 ' + e.col + ' 列: ' : '') + e.message : J.format(r.value, { indent: 2 });
  });
})();
