/* テキスト差分の結果の HTML。/it/ の頁と、その頁を作る tools/top/five.mjs が同じ物を使う。比べるのは henkan の lib/diff.js */
(function (root) {
  'use strict';
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function runs(list) { return list.map(function (x) { return x[0] === '-' ? '<del>' + esc(x[1]) + '</del>' : x[0] === '+' ? '<ins>' + esc(x[1]) + '</ins>' : esc(x[1]); }).join(''); }
  /** D は HenkanDiff。1 行 1 つの <p>。似ている行どうしは 1 行にまとめて違う字に印、似ていない行は行ごとに印 */
  function html(D, a, b) {
    var r = D.diffLines(a, b), out = [];
    r.hunks.forEach(function (h) {
      var i, j, n = h.a1 - h.a0, m = h.b1 - h.b0;
      if (h.t === 'eq') { for (i = 0; i < n; i++) out.push(esc(r.linesA[h.a0 + i])); return; }
      for (i = 0, j = Math.max(n, m); i < j; i++) {
        var x = r.linesA[h.a0 + i], y = r.linesB[h.b0 + i];
        if (i < n && i < m && h.inline && h.inline[i]) { out.push(runs(D.diffChars(x, y).inline)); continue; }
        if (i < n) out.push(runs([['-', x]]));
        if (i < m) out.push(runs([['+', y]]));
      }
    });
    return out.map(function (x) { return '<p>' + (x || '&nbsp;') + '</p>'; }).join('');
  }
  var api = { html: html };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DiffView = api;
})(typeof self !== 'undefined' ? self : this);
