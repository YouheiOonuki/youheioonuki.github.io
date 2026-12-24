/* トップ・すべての道具・用途別の入口・英語トップで共有する部品（yorozu-plans ROADMAP 7.23「トップの構成」）
   - 検索: ページに埋めた一覧（<script type="application/json" id="yt-index">、tools/build-top.mjs が data/pages.json から作る）を
     端末の中だけで絞る。このファイルは通信を一切しない（<form> を使わない）。トップでは、Enter か「探す」を押した時だけ top-find.js が文を送る（D604）
   - 札の中: 日本語のトップの、看板の節の話題の札の行は topicBodyHtml、ほかの節の棚の行は cardBodyHtml が作る。いまの時期の行は札の頭に上がる（埋めた id="yt-cards" の行の表と、季節表から。月が変われば入れ替える）
   - いまの時期（英語のトップ）: 埋めた季節表（id="yt-season"、data/season.json から）から、今日の月の 3 枚を出す（日付の窓の間はその行と入れ替える。作った日と表が違えば入れ替える）
   tools/build-top.mjs とテスト（tests/top.test.mjs）も同じ関数を使う（node では vm で読む） */
(function (root) {
  'use strict';
  // 比べる形: 全角半角をそろえ（NFKC）、英字は小文字、カタカナはひらがなに
  function norm(s) {
    return String(s || '').normalize('NFKC').toLowerCase()
      .replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); })
      .replace(/\s+/g, ' ').trim();
  }
  // 1 行の点（小さいほど上）。語ごとに、題名の完全一致 0・先頭一致 1・題名に含む 2・別名 3・節や一言 4。どこにも無ければ null
  function scoreTerm(row, term) {
    var t = norm(row.t), s = norm(row.s || '');
    if (t === term || s === term) return 0;
    if (t.indexOf(term) === 0 || s.indexOf(term) === 0) return 1;
    if (t.indexOf(term) >= 0 || s.indexOf(term) >= 0) return 2;
    var a = (row.a || []).map(norm);
    for (var i = 0; i < a.length; i++) if (a[i].indexOf(term) >= 0) return 3;
    if (norm(row.g).indexOf(term) >= 0 || norm(row.n || '').indexOf(term) >= 0) return 4;
    return null;
  }
  // 語（空白で区切る）がすべて当たる行を、点の小さい順（同点は一覧の順）に limit 件まで。1 件も無ければ searchPart
  function search(rows, q, limit) {
    var full = norm(q); if (!full) return [];
    var terms = full.split(' ');
    var hit = [];
    rows.forEach(function (row, i) {
      var sum = 0;
      if (norm(row.t) === full || norm(row.s || '') === full) sum = -1; // 題名そのものは必ず先頭
      else for (var k = 0; k < terms.length; k++) { var v = scoreTerm(row, terms[k]); if (v === null) return; sum += v; }
      hit.push({ row: row, sum: sum, i: i });
    });
    if (!hit.length) return searchPart(rows, q, Math.min(limit || 8, 3));
    hit.sort(function (a, b) { return a.sum - b.sum || a.i - b.i; });
    return hit.slice(0, limit || 8).map(function (h) { return h.row; });
  }
  // 一覧に無い語が混ざった文（「親の医療費が高い」）: 語ごとに、どれかの行に当たるいちばん長い部分だけで探す。当たった字の多い順に 3 件まで（D365）
  // 部分にするのは、漢字・カタカナが 2 字以上か英数字が 3 字以上のもの（「高い」「たい」だけでは探さない）。カタカナと英数字の続きは途中で切らない
  function searchPart(rows, q, limit) {
    var found = rows.map(function (row, i) { return { row: row, len: 0, sum: 0, i: i }; });
    String(q).normalize('NFKC').toLowerCase().split(/[\s、。,.!?・…]+/).forEach(function (word) {
      var units = word.match(/[a-z0-9]+|[ァ-ヶー]+|[^]/g) || [], n = units.length;
      for (var size = n; size > 0; size--) {
        var any = false, best = {};
        for (var at = 0; at + size <= n; at++) {
          var part = units.slice(at, at + size).join('');
          if (part.replace(/[^一-龠々ァ-ヶ]/g, '').length < 2 && !/[a-z0-9]{3}/.test(part)) continue;
          var term = norm(part);
          rows.forEach(function (row, i) {
            var v = scoreTerm(row, term);
            if (v === null) return;
            any = true;
            if (!best[i] || term.length > best[i].len || (term.length === best[i].len && v < best[i].sum)) best[i] = { len: term.length, sum: v };
          });
        }
        if (!any) continue;
        Object.keys(best).forEach(function (i) { found[i].len += best[i].len; found[i].sum += best[i].sum; });
        return;
      }
    });
    return found.filter(function (h) { return h.len; })
      .sort(function (a, b) { return b.len - a.len || a.sum - b.sum || a.i - b.i; })
      .slice(0, limit).map(function (h) { return h.row; });
  }
  // 日付の窓（season.json の windows）: year の年の from〜to（"MM-DD"、両端を含む、端末の日付）の間だけ、その月の replaces[月] の行と入れ替える
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function windowsOn(season, date) {
    var md = pad(date.getMonth() + 1) + '-' + pad(date.getDate());
    return ((season && season.windows) || []).filter(function (w) {
      return w.year === date.getFullYear() && w.from <= md && md <= w.to;
    });
  }
  // 今日（Date）の季節表（月の表に窓を当てたもの）。無い月は空
  function seasonFor(season, date) {
    date = date || new Date();
    var m = String(date.getMonth() + 1);
    var list = (season && season.months && season.months[m]) || [];
    windowsOn(season, date).forEach(function (w) {
      var old = w.replaces && w.replaces[m];
      list = list.map(function (x) { return x.path === old ? w : x; });
    });
    return list;
  }
  // 出している表の鍵（月と、当たっている窓）。鍵が変われば入れ替える
  function seasonKey(season, date) {
    date = date || new Date();
    return [String(date.getMonth() + 1)].concat(windowsOn(season, date).map(function (w) { return w.year + '-' + w.from; })).join(' ');
  }
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  // 最上位のフォルダのうち、道具のリポジトリではなくサイト本体（このリポジトリ）の中にあるもの。
  // check-site も道具の一覧からこれを除く（sitemap・404・保存内容の一覧を道具と同じには求めない）
  var ROOT_DIRS = ['en', 'all', 'line', 'post', 'updates', 'api', 'hakken-data'];
  // 道具のアイコン: そのページのリポジトリ（/<ツール>/）の favicon.svg。子ページは親のもの。サイト本体のページは本体の favicon.svg。新しい画像は作らない
  // 飾りなので alt は空。寸法を書いて読み込みでずれない（CLS 0）。1 画面目より下は lazy
  var ICON = 20;
  function iconHtml(path, base, lazy) {
    var seg = path.split('/')[1];
    var src = base + (ROOT_DIRS.indexOf(seg) >= 0 ? '' : seg + '/') + 'favicon.svg';
    return '<img class="yt-ico" src="' + esc(src) + '" alt="" width="' + ICON + '" height="' + ICON + '"' + (lazy ? ' loading="lazy"' : '') + ' decoding="async">';
  }
  // いまの時期の 3 枚（静的な HTML と、月が変わったときの入れ替えで同じ形）。icons: 日本語のページだけ（data-icons）。1 画面目なので lazy にしない
  function seasonItemsHtml(items, base, icons) {
    return items.map(function (x) {
      return '<li><a href="' + esc(base + x.path.slice(1)) + '"><strong>' + (icons ? iconHtml(x.path, base, false) : '') + esc(x.name) + '</strong><span>' + esc(x.reason) + '</span></a></li>';
    }).join('');
  }
  // 札の中（節 ＝ 札。yorozu-plans docs/advice/2026-11-23_site-strategy-v2.md 3.4・3.5）。静的な HTML（tools/build-top.mjs）と、月が変わったときの入れ替えで同じ形
  // card: { id, vis（札に出す行の数。別館の行は数えない）, mob（スマホで見せる行の数。別館の行も数える）, annex: [{ h, t, n }], rows: [{ p, t, n }]（その節の全行を並びの順で。n は一言で、無い行は「ほかに」にだけ出る） }
  // items: いまの時期の行（seasonFor の答え）。その棚の行（card.rows にある頁）は棚の頭に上がり、一言の代わりに理由を出す。
  //   話題の札に出した頁は card.rows に無いので、節が同じでも棚には上がらない（札の側だけに上がる。D1619）
  function cardBodyHtml(card, items, base) {
    var own = {};
    card.rows.forEach(function (r) { own[r.p] = true; });
    var sea = (items || []).filter(function (x) { return x.sec === card.id && own[x.page || x.path]; }).slice(0, card.vis);
    var seaPage = {};
    sea.forEach(function (x) { seaPage[x.page || x.path] = true; });
    var lines = (card.annex || []).map(function (a) { return { h: a.h, t: a.t, n: a.n }; });
    sea.forEach(function (x) { lines.push({ h: base + x.path.slice(1), t: x.name, n: x.reason }); });
    var shown = 0, rest = [];
    card.rows.forEach(function (r) {
      if (seaPage[r.p]) return;
      if (r.n != null && shown < card.vis - sea.length) { lines.push({ h: base + r.p.slice(1), t: r.t, n: r.n }); shown++; } else rest.push(r);
    });
    var hidden = lines.slice(card.mob);
    var li = lines.map(function (l, i) {
      return '          <li' + (i >= card.mob ? ' class="yt-mh"' : '') + '><a href="' + esc(l.h) + '"><span class="yt-cn">' + esc(l.t) + '</span>' + (l.n ? ' <span class="yt-cs">' + esc(l.n) + '</span>' : '') + '</a></li>';
    }).join('\n');
    var more = hidden.map(function (l) { return '            <li class="yt-mo"><a href="' + esc(l.h) + '">' + esc(l.t) + '</a></li>'; })
      .concat(rest.map(function (r) { return '            <li><a href="' + esc(base + r.p.slice(1)) + '">' + esc(r.t) + '</a></li>'; }));
    var det = more.length
      ? '\n        <details class="yt-more' + (rest.length ? '' : ' yt-mo') + '">\n          <summary>' + (rest.length ? '<span class="yt-pc">もっと見る（' + rest.length + ' 件）</span>' : '') + '<span class="yt-sp">もっと見る（' + (rest.length + hidden.length) + ' 件）</span></summary>\n          <ul class="yt-drows">\n' + more.join('\n') + '\n          </ul>\n        </details>'
      : '';
    return '\n        <ul class="yt-crows">\n' + li + '\n        </ul>' + det + '\n        ';
  }
  // 看板の節の話題の札の中。topic: { id, rows: [{ p, t, n }]（その話題の全行を並びの順で） }。全部の行を出す（「ほかに」は無い）
  // items: いまの時期の行。その話題の行は頭に上がり、一言の代わりに理由を出す
  function topicBodyHtml(topic, items, base) {
    var mine = {};
    topic.rows.forEach(function (r) { mine[r.p] = true; });
    var sea = (items || []).filter(function (x) { return mine[x.page || x.path]; });
    var seaPage = {};
    sea.forEach(function (x) { seaPage[x.page || x.path] = true; });
    var lines = sea.map(function (x) { return { h: base + x.path.slice(1), t: x.name, n: x.reason }; });
    topic.rows.forEach(function (r) { if (!seaPage[r.p]) lines.push({ h: base + r.p.slice(1), t: r.t, n: r.n }); });
    return '\n            <ul class="yt-crows">\n' + lines.map(function (l) {
      return '              <li><a href="' + esc(l.h) + '"><span class="yt-cn">' + esc(l.t) + '</span> <span class="yt-cs">' + esc(l.n) + '</span></a></li>';
    }).join('\n') + '\n            </ul>\n          ';
  }
  var api = { norm: norm, search: search, seasonFor: seasonFor, seasonKey: seasonKey, seasonItemsHtml: seasonItemsHtml, cardBodyHtml: cardBodyHtml, topicBodyHtml: topicBodyHtml, iconHtml: iconHtml, esc: esc, ROOT_DIRS: ROOT_DIRS };
  root.YorozuTop = api;
  if (typeof document === 'undefined') return;

  function json(id) { var e = document.getElementById(id); if (!e) return null; try { return JSON.parse(e.textContent); } catch (_) { return null; } }

  // トップの「ほかの道具」の棚（.yt-fold）: 広い幅では開いて出す（押す物ではないので、Tab でも止まらない）。800px 以下は、名前を押すと開く
  var folds = document.querySelectorAll('.yt-fold');
  if (folds.length) {
    var wideTop = root.matchMedia('(min-width: 801px)');
    var fold = function () { Array.prototype.forEach.call(folds, function (d) { d.open = wideTop.matches; d.firstElementChild.tabIndex = wideTop.matches ? -1 : 0; }); };
    fold();
    wideTop.addEventListener('change', fold);
  }

  // いまの時期: 作った日と今日で表の鍵（月・日付の窓）が違えば入れ替える
  var season = json('yt-season');
  var list = document.querySelector('[data-season-month]');
  if (season && list) {
    var now = new Date(), m = now.getMonth() + 1, key = seasonKey(season, now);
    if (key !== list.getAttribute('data-season-key')) {
      var items = seasonFor(season, now);
      if (items.length) {
        list.innerHTML = seasonItemsHtml(items, list.getAttribute('data-base') || './', list.hasAttribute('data-icons'));
        list.setAttribute('data-season-month', String(m));
        list.setAttribute('data-season-key', key);
        var mh = document.querySelector('[data-season-label]');
        if (mh) mh.textContent = mh.getAttribute('data-season-label').replace('{m}', String(m));
      }
    }
  }

  // 札の中のいまの時期: 作った日と今日で表の鍵（月・日付の窓）が違えば、札の中を入れ替える
  var cardsEl = document.querySelector('.yt-cards[data-season-key]');
  var cards = json('yt-cards');
  if (season && cardsEl && cards) {
    var nowC = new Date(), keyC = seasonKey(season, nowC);
    if (keyC !== cardsEl.getAttribute('data-season-key')) {
      var itemsC = seasonFor(season, nowC);
      if (itemsC.length) {
        var baseC = cardsEl.getAttribute('data-base') || './';
        cards.forEach(function (c) {
          if (c.topics) {
            c.topics.forEach(function (t) {
              var tb = cardsEl.querySelector('[data-card="' + c.id + '"] [data-topic="' + t.id + '"] .yt-cbody');
              if (tb) tb.innerHTML = topicBodyHtml(t, itemsC, baseC);
            });
            return;
          }
          var body = cardsEl.querySelector('[data-card="' + c.id + '"] .yt-cbody');
          if (body) body.innerHTML = cardBodyHtml(c, itemsC, baseC);
        });
        cardsEl.setAttribute('data-season-key', keyC);
      }
    }
  }

  // 検索（WAI-ARIA の combobox ＋ listbox。矢印キーで選び Enter で開く。件数は aria-live で読む）
  var index = json('yt-index');
  Array.prototype.forEach.call(document.querySelectorAll('.yt-search'), function (box) {
    var input = box.querySelector('input'), lb = box.querySelector('[role="listbox"]'), status = box.querySelector('.yt-status');
    var empty = box.querySelector('.yt-empty');
    if (!input || !lb || !index) return;
    var base = box.getAttribute('data-base') || './';
    var en = document.documentElement.lang === 'en';
    var active = -1, results = [];
    function setActive(i) {
      var opts = lb.querySelectorAll('[role="option"]');
      active = i;
      Array.prototype.forEach.call(opts, function (o, k) { o.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      if (i >= 0 && opts[i]) { input.setAttribute('aria-activedescendant', opts[i].id); opts[i].scrollIntoView({ block: 'nearest' }); }
      else input.removeAttribute('aria-activedescendant');
    }
    function close() { lb.hidden = true; input.setAttribute('aria-expanded', 'false'); setActive(-1); }
    // 一覧を描く。近い道具（near）は語で当たった行の後に「関連するツール」の区切りを置いて出す（2 段。D365）
    function paint() {
      var html = '', sep = false;
      results.forEach(function (r, k) {
        if (r.near && !sep) { sep = true; html += '<li role="presentation" class="yt-near-h">' + (en ? 'Closest tools' : '関連するツール') + '</li>'; }
        html += '<li role="none"><a role="option" aria-selected="false" tabindex="-1" id="' + lb.id + '-' + k + '"' + (r.near ? ' data-near=""' : '') + ' href="' + esc(base + r.p.slice(1)) + '">' +
          '<strong>' + esc(r.s || r.t) + '</strong><span>' + esc(r.g) + '</span>' +
          (r.near ? '<span class="visually-hidden">' + (en ? '(closest tool)' : '（関連するツール）') + '</span>' : '') + '</a></li>';
      });
      lb.innerHTML = html;
    }
    function render() {
      var q = input.value;
      results = search(index.rows, q, 8);
      paint();
      var has = results.length > 0;
      lb.hidden = !has;
      input.setAttribute('aria-expanded', has ? 'true' : 'false');
      if (empty) empty.hidden = !(norm(q) && !has);
      active = -1; input.removeAttribute('aria-activedescendant');
      if (status) status.textContent = !norm(q) ? '' : has ? (en ? results.length + (results.length === 1 ? ' result' : ' results') : results.length + ' 件') : (en ? 'No results' : '見つかりません');
    }
    // 押した（Enter か「探す」）ことを、打った語と語で当たった件数・名前とぴったり一致したかと一緒に箱に知らせる（K166・D365・D604）。
    // 文を送るかどうかと通信は top-find.js（トップだけが読む）が持ち、送った時は preventDefault する。送らなければ、最初の候補を開く。
    // show は近い道具を語の結果の下に足す（同じ道具は重ねない）。入力が変わっていたら何もしない
    function go() {
      var q = input.value, nq = norm(q);
      if (!nq) return;
      // 名前（題名か短い名前）が打った語と同じか、その語で始まる（点 0・1）なら名前で探している（送らない）
      var exact = results.some(function (r) { var sc = scoreTerm(r, nq); return sc !== null && sc <= 1; });
      var ev = typeof CustomEvent === 'function' ? new CustomEvent('yt-go', { cancelable: true, detail: { q: q, hits: results.length, exact: exact, show: function (found) {
        if (input.value !== q || !found.length) return;
        var seen = {};
        results.forEach(function (r) { seen[r.p] = 1; });
        var add = found.filter(function (r) { return !seen[r.p]; }).map(function (r) { r.near = true; return r; });
        if (!add.length) return;
        results = results.concat(add);
        paint();
        if (active >= 0) setActive(active);   // 描き直しても、↓↑ で選んでいた行の印を残す（近い道具は後ろに足すだけなので番号はずれない）
        lb.hidden = false; input.setAttribute('aria-expanded', 'true');
        if (empty) empty.hidden = true;
        if (status) status.textContent = en ? results.length + ' results, including closest tools' : results.length + ' 件（関連するツールを含む）';
      } } }) : null;
      if (ev && !box.dispatchEvent(ev)) return;   // top-find.js が送った
      openAt(0);
    }
    function openAt(i) {
      var opt = lb.querySelectorAll('[role="option"]')[i];
      if (opt) { picked(opt); location.href = opt.href; }
    }
    // 選んだ行を箱に知らせる（近い道具から進んだ数を top-find.js が数える。D367 find_click）
    function picked(a) {
      if (a && typeof CustomEvent === 'function') box.dispatchEvent(new CustomEvent('yt-pick', { detail: { near: a.hasAttribute('data-near'), href: a.getAttribute('href') } }));
    }
    lb.addEventListener('click', function (e) { picked(e.target.closest('[role="option"]')); });
    input.addEventListener('input', render);
    var goBtn = box.querySelector('.yt-go');
    if (goBtn) goBtn.addEventListener('click', function () { input.focus(); go(); });
    input.addEventListener('keydown', function (e) {
      var n = results.length;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (lb.hidden && n) { lb.hidden = false; input.setAttribute('aria-expanded', 'true'); } if (n) setActive((active + 1) % n); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (n) setActive(active <= 0 ? n - 1 : active - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault(); // form は無いが、念のため
        if (active >= 0) openAt(active); else go();   // ↓↑ で選んだ行はそこを開く。選んでいなければ押した合図（送るか、最初の候補を開く）
      } else if (e.key === 'Escape') { if (!lb.hidden) close(); else { input.value = ''; render(); } }
    });
    input.addEventListener('blur', function () { setTimeout(function () { if (!box.contains(document.activeElement)) close(); }, 150); });
    input.addEventListener('focus', function () { if (results.length) { lb.hidden = false; input.setAttribute('aria-expanded', 'true'); } });
  });
})(typeof window !== 'undefined' ? window : globalThis);
