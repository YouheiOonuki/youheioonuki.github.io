// ===========================
// この場所（K241・K248）の配る形の芯（純粋関数）: 相手の一覧と区間の並びから、now.json（いま）と ahead.json（これから 60 日）を作る
// yorozu-plans QUEUE Q-771・Q-798・D603・D606・D608・D609・D618・D619・D622・D623・D630・D631。企画書 113 の 14.2・14.3・15.2
// 外の口に要求を出さない。ほかのファイルは teishi.js（Q-770）だけを使う（ブラウザでは先に teishi.js を読む）
// ブラウザでは window.InfraBoard、Node（テスト）では module.exports で使う
//
// 相手の一覧: 台帳（infra-dashboard の data/targets.json。{ targets: [...] } か行の並び）をそのまま受ける。欄の名前は台帳が正（D630）
//   page    … 公式のページ（出す URL の基点）
//   source.every … 機械で読む間隔（分）。'auto' の線はその 3 回ぶん、欄が無ければ 15 分（D619）
//   checked … 'auto' は最後に読めた時刻（時差つきの ISO。yorozu-cron の取り込みの lastRead）、
//             'ledger' は最後に確かめた日 'YYYY-MM-DD'
// 区間の並び: 2 つの形を同じ並びで受ける
//   止まる予定（teishi.js の upcoming の出力）… { id: 相手, name, column, service: 止まる物, start, end, kind: 'extra', limited, url, checked }
//     url は teishi.js が決めた行き先（台帳の deeplink。D752・Q-989）で、そのまま出す。http(s) でなければ相手の page
//     'ledger' の相手の行には、行き先の種類 go を付ける（企画書 113 の 14.7・14.8。Q-1000）: 'notice'（行き先が page と違う = 告知の個別のページ）、
//     'page'（行き先が page で、台帳の page_top が true = お知らせの一覧でない。D830）、'list'（ほか = お知らせの一覧）。'ledger' でない相手の行には付けない
//   障害と予定メンテナンス（D618 の形）… { service: 相手, id: 障害の id, start, end|null, impact, title, url, kind?, serviceCode?, regionCode?, units?, sites?, regions? }
//     kind は 'incident' か 'planned'。欄が無い物は 'incident' と読む
//     serviceCode・regionCode は、公式が 1 件の鍵に書いたサービスと地域の符号（AWS の guid。yorozu-plans QUEUE Q-1289、D1142）。無い・字でない時は null
//     units・sites は、statuspage の障害の止まった単位（yorozu-plans QUEUE Q-1435、D1225・D1231）。units は単位の名前の並び（公式の並びのまま）、
//     sites は名前の代わりに数えた拠点の数。字でない名前・空の名前は落とす。sites は 1 以上の整数のほかは 0
//     regions は、Google Cloud と Statuspage 型の区間の地域の並び [{ code, name }]（yorozu-cron の取り込み。yorozu-plans QUEUE Q-2069・Q-2070、D1527・D1534・D1710・D1732）。
//     code が字でない・空の物は落とす。name が字でない・空なら code を name に。並びのまま、行の regions に通す（在る時だけ）
// 地域（yorozu-plans QUEUE Q-1289・Q-1257 の (4)(5)、D1095・D1106）: regionCode を持つ区間のうち、相手の行の japan（日本に当たる地域の符号の並び）に無い物は
//   「ほかの地域」。now.json の stopped には出さず、otherRegions に同じ形で出す。regionCode の無い区間はいつも stopped の側。
//   「発表なし」（none）と nothing は stopped の側だけで決める（既定の見え方の数）。version は変えない（本館の top-stop.js が version 1 と stopped を読む）
//   地域の並び regions（Q-2070）: 相手の行が japan を持ち、区間が regions を 1 つ以上持つ時だけ、regions で決める（japan を持たない相手は regions が在っても今のまま。D1732）。
//     regions のどれか 1 つが日本に当たれば既定の見え方。日本に当たる地域は: code が 'global'（世界じゅう。地域の無い件と同じ。D1527）、
//     code が相手の japan に在る（Google Cloud の asia-northeast1・asia-northeast2）、name が JAPAN_SITE を含む（Cloudflare の拠点。符号の表を持たない。D1534）。
//     regions の無い・空の区間は、上の regionCode 1 つの読み方（Q-1289）のまま。
//     予定（ahead）も同じ決まりで分ける: 既定の見え方の予定は items、ほかの地域の予定は otherRegions（items と同じ形）
//   形は kind で分ける（'extra' なら止まる予定、ほかは障害と予定メンテナンス）
//
// 置かない区間（unplaced の数に入れる）: 一覧に無い相手・時刻が読めない・終わりが始まり以前・kind が知らない値
// end が null: 障害は続いている。予定は終わりを公式が出していない —— 始まりの時刻で ahead に並べ（end は null のまま）、始まった後は now に入れる
// start が「いま」より後の区間は now に入れない（kind によらず。D618）
//
// 重さ（いまの並びの順）: critical > major > minor > unknown > none。impact の無い区間（止まる予定）は unknown
// 色の段（color）: planned は blue、critical・major は red、minor・unknown・none は amber（D623）
// 相手の分け方（D622）:
//   更新できていない（unconfirmed）… 'auto' で線を超えた（読めた時刻が無い・読めない時も）、'ledger' で確かめた日が 8 日より古い
//     'auto' の更新できていない相手の区間は出し、その相手を最後に読めた時刻を lastRead に付ける（取り込みは前の値を消さない）
//     'ledger' の古い相手の区間は出さない（D602）
//   「発表なし」（none）… 'auto'・'ledger' で更新できていて、いまにも 60 日の中にも区間が無い相手
// 出す字は、相手の名前・止まる物の名前（台帳に在れば英語の名前も。Q-944）・公式の題（しごとの列だけ）・URL・日時だけ。日時は 'YYYY-MM-DDTHH:MM+09:00'
// 行と相手の 1 行には、台帳の分野 field をそのまま通す（column の次。画面のジャンルの切り替えが読む。企画書 113 の 14.2・D768・Q-1001）
// 同じ入力から同じ JSON（バイトまで）: 欄の順は固定、並びは 時刻 → 一覧の行の順 → 止まる物 → id の順
// ===========================
(function (root) {
  'use strict';

  var T = (typeof module !== 'undefined' && module.exports) ? require('./teishi.js') : root.Teishi;

  var MIN = 60000;
  var DAY = 86400000;
  var DAYS = T.DAYS;            // ahead の長さ（日）。teishi.js と同じ
  var STALE_MIN = 15;           // 更新がこれより古ければ「いま」を出さない（D609）。'auto' の相手で source.every が無い時の線
  var EVERY_TIMES = 3;          // 'auto' の線は読む間隔のこの回数ぶん（D619）
  var IMPACT_RANK = { critical: 4, major: 3, minor: 2, unknown: 1, none: 0 };
  var TEISHI_KINDS = ['extra'];
  var GLOBAL = 'global';             // 世界じゅうに掛かる地域の符号（Google Cloud。D1527）
  var JAPAN_SITE = ', Japan - (';    // 日本の拠点の名前の形（Cloudflare の 'Tokyo, Japan - (NRT)'。D1534）。決まりはここの 1 か所

  var cmp = function (a, b) { return a < b ? -1 : a > b ? 1 : 0; };

  // 日時 → ミリ秒。teishi.js の読み方に、秒の小数（yorozu-cron の toISOString の形）を足す。読めなければ null
  function toMs(v) {
    if (typeof v === 'string') v = v.replace(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})\.\d+(Z|[+-]\d{2}:\d{2})$/, '$1$2');
    return T.toMs(v);
  }
  function mustMs(v, what) { var m = toMs(v); if (m === null) throw new Error(what + 'が読めない: ' + v); return m; }

  var httpUrl = function (u) { return typeof u === 'string' && /^https?:\/\//.test(u) ? u : null; };
  var pageOf = function (p) { return httpUrl(p.page); };

  // 'auto' の相手の線（分）: source.every の 3 回ぶん。欄が無い・正の数でなければ 15 分
  function lineMin(p) {
    var e = p.source && p.source.every;
    return typeof e === 'number' && isFinite(e) && e > 0 ? e * EVERY_TIMES : STALE_MIN;
  }

  // 相手を、更新できている（ok）・更新できていない（un）に分ける。並びは一覧の行の順
  function partition(partners, nowMs) {
    var sp = T.split(partners, nowMs);
    var stale = {};
    sp.stale.forEach(function (p) { stale[p.id] = true; });
    var ok = [], un = [];
    partners.forEach(function (p) {
      if (!p || typeof p !== 'object' || typeof p.id !== 'string') return;
      var bad = stale[p.id];
      if (!bad && p.mode === 'auto') { var r = toMs(p.checked); bad = r === null || nowMs - r > lineMin(p) * MIN; }
      (bad ? un : ok).push(p);
    });
    return { ok: ok, un: un };
  }

  // 区間の地域の並び: { code: 字, name: 字 } だけを並びのまま。name が無ければ code
  function regionsOf(v) {
    if (!Array.isArray(v)) return [];
    return v.filter(function (r) { return r !== null && typeof r === 'object' && typeof r.code === 'string' && r.code; })
      .map(function (r) { return { code: r.code, name: typeof r.name === 'string' && r.name ? r.name : r.code }; });
  }
  // 既定の見え方か（上の「地域」）: row は相手の行、region は regionCode、regions は regionsOf の並び
  function homeOf(row, region, regions) {
    var japan = Array.isArray(row.japan) ? row.japan : null;
    if (japan !== null && regions.length) {
      return regions.some(function (r) { return r.code === GLOBAL || japan.indexOf(r.code) >= 0 || r.name.indexOf(JAPAN_SITE) >= 0; });
    }
    return region === null || (japan !== null && japan.indexOf(region) >= 0);
  }

  // 区間 1 つを、一覧の相手に当てて読む。置けなければ null
  function readSpan(s, byId) {
    if (!s || typeof s !== 'object') return null;
    var teishi = TEISHI_KINDS.indexOf(s.kind) >= 0;
    var pid = teishi ? s.id : s.service;
    var p = typeof pid === 'string' && Object.prototype.hasOwnProperty.call(byId, pid) ? byId[pid] : null;
    if (!p) return null;
    var kind = teishi ? 'planned' : (s.kind === undefined || s.kind === 'incident') ? 'incident' : s.kind === 'planned' ? 'planned' : null;
    if (!kind) return null;
    var st = toMs(s.start), en = s.end === null ? null : toMs(s.end);
    if (st === null || (en === null && s.end !== null) || (en !== null && en <= st)) return null;
    var impact = !teishi && Object.prototype.hasOwnProperty.call(IMPACT_RANK, s.impact) ? s.impact : 'unknown';
    var code = function (v) { return !teishi && typeof v === 'string' && v ? v : null; };
    var region = code(s.regionCode);
    var units = !teishi && Array.isArray(s.units) ? s.units.filter(function (u) { return typeof u === 'string' && u; }) : [];
    var sites = !teishi && typeof s.sites === 'number' && s.sites % 1 === 0 && s.sites > 0 ? s.sites : 0;
    var regions = teishi ? [] : regionsOf(s.regions);
    return {
      partner: p.row, ri: p.ri, kind: kind, s: st, e: en,
      service: teishi && typeof s.service === 'string' ? s.service : null,
      si: teishi ? (p.row.stops || []).indexOf(s.service) : -1,
      title: !teishi && p.row.column === 'shigoto' && typeof s.title === 'string' ? s.title : null,
      impact: impact,
      color: kind === 'planned' ? 'blue' : IMPACT_RANK[impact] >= IMPACT_RANK.major ? 'red' : 'amber',
      limited: teishi && s.limited === true,
      url: httpUrl(s.url) || pageOf(p.row),
      lastRead: p.lastRead,
      sid: teishi ? '' : String(s.id === undefined ? '' : s.id),
      serviceCode: code(s.serviceCode), regionCode: region,
      units: units, sites: sites, regions: regions,
      // 既定の見え方か: 地域の無い区間と、日本に当たる地域の区間（homeOf）
      home: homeOf(p.row, region, regions)
    };
  }

  var order = function (a, b) { return a.s - b.s || a.ri - b.ri || a.si - b.si || cmp(a.sid, b.sid); };

  // 英語の画面が読む欄を、行の末に足す（企画書 113 の 14.8・15.2、D725。日本語の画面は読まない）。台帳に在る欄だけを、在る時だけ通す:
  //   name_en・field_en はそのまま、page_en は url_en（page → url と同じ読み替え）、止まる物の英語の名前は stops と同じ順の stops_en から service_en
  //   くらしの相手の公式のページは日本語なので url_lang: 'ja'（英語の画面のリンクの字が "Official page (Japanese)" になる。url_en が在れば英語の側へ）
  function enFields(o, p, service) {
    if (p.name_en) o.name_en = p.name_en;
    if (p.field_en) o.field_en = p.field_en;
    var i = typeof service === 'string' && Array.isArray(p.stops_en) && Array.isArray(p.stops) ? p.stops.indexOf(service) : -1;
    if (i >= 0 && p.stops_en[i] !== undefined) o.service_en = p.stops_en[i];
    if (p.page_en) o.url_en = p.page_en;
    if (p.column === 'kurashi') o.url_lang = 'ja';
    return o;
  }

  // 'ledger' の相手の行き先の種類（上の go）。ほかの相手は null（欄を付けない）
  function goOf(p, url) {
    if (p.mode !== 'ledger') return null;
    if (url !== pageOf(p)) return 'notice';
    return p.page_top === true ? 'page' : 'list';
  }
  // 出す 1 行（欄の順は固定。英語の欄は末）
  function itemOut(a) {
    var p = a.partner;
    var o = { id: p.id, name: p.name, column: p.column, field: p.field, service: a.service, title: a.title };
    // サービスと地域の符号は、符号を持つ区間だけ（題の次。Q-1289）。地域の無い件の regionCode は null
    if (a.serviceCode !== null || a.regionCode !== null) { o.serviceCode = a.serviceCode; o.regionCode = a.regionCode; }
    // 止まった単位の名前と拠点の数は、単位を持つ区間だけ（符号の次。Q-1435）。どちらも無い行の形は変えない
    if (a.units.length || a.sites) { o.units = a.units; o.sites = a.sites; }
    // 地域の並びは、並びを持つ区間だけ（単位の次。Q-2070）。無い行の形は変えない
    if (a.regions.length) o.regions = a.regions;
    o.kind = a.kind; o.impact = a.impact; o.color = a.color; o.limited = a.limited; o.start = T.toJst(a.s); o.end = a.e === null ? null : T.toJst(a.e);
    o.url = a.url; o.checked = p.mode === 'ledger' ? p.checked : null; o.lastRead = a.lastRead;
    var go = goOf(p, a.url);
    if (go) o.go = go;
    return enFields(o, p, a.service);
  }
  // 相手の 1 行。checked は渡された値をそのまま（'auto' は最後に読めた時刻、'ledger' は最後に確かめた日。欄が無ければ null。D660）
  // mode は台帳の値（'auto'・'ledger'）をそのまま field の次に。板が「状態を機械で読んでいる相手か」を読む欄で、column で代えない（yorozu-plans D1647・Q-1994）。itemOut には足さない
  // no_ok は台帳の欄 no_ok が true の相手だけ、mode の次に true（区間が無い時を「正常」と読まない相手。板は状態の欄を「—」にする。yorozu-plans D1780・Q-2124）。
  // 欄の無い相手の 1 行は前のまま（欄を足さない）
  var partnerOut = function (p) {
    var o = { id: p.id, name: p.name, column: p.column, field: p.field, mode: p.mode };
    if (p.no_ok === true) o.no_ok = true;
    o.url = pageOf(p); o.checked = p.checked === undefined ? null : p.checked;
    return enFields(o, p);
  };

  // 入力を読み、確かめた相手と区間に分ける
  function prepare(partnerList, spans, nowMs) {
    var partners = T.rowsOf(partnerList);
    var parts = partition(partners, nowMs);
    var byId = {};
    parts.ok.forEach(function (row) { byId[row.id] = { row: row, ri: partners.indexOf(row), lastRead: null }; });
    // 更新できていない 'auto' の相手の区間は、最後に読めた時刻を付けて出す（ledger の古い相手は出さない）
    parts.un.forEach(function (row) {
      if (row.mode !== 'auto') return;
      var r = toMs(row.checked);
      byId[row.id] = { row: row, ri: partners.indexOf(row), lastRead: r === null ? null : T.toJst(r) };
    });
    var placed = [], unplaced = 0;
    (Array.isArray(spans) ? spans : []).forEach(function (s) {
      var a = readSpan(s, byId);
      if (a) placed.push(a); else unplaced++;
    });
    return { parts: parts, placed: placed, unplaced: unplaced };
  }

  var isOldMs = function (ingMs, tMs) { return ingMs === null || tMs - ingMs > STALE_MIN * MIN; };

  // 更新の時刻 ingestedAt が、日時 t から見て 15 分より古いか（画面が機械で取る障害の行を出さない線。D609・D766）
  function isOld(ingestedAt, t) { return isOldMs(toMs(ingestedAt), mustMs(t, '日時')); }

  // 更新できている相手のうち、区間を 1 つも持たない相手（発表なし）
  function noneOf(ok, busy) {
    var list = ok.filter(function (p) { return !busy[p.id]; }).map(partnerOut);
    return { count: list.length, partners: list };
  }

  // (a) now.json と (b) ahead.json を作る。now は「いま」、ingestedAt は更新の時刻
  function build(partnerList, spans, now, ingestedAt) {
    var n = mustMs(now, 'いま'), ing = toMs(ingestedAt), until = n + DAYS * DAY;
    var pre = prepare(partnerList, spans, n);
    var old = isOldMs(ing, n);
    var current = pre.placed.filter(function (a) { return a.s <= n && (a.e === null || n < a.e); });
    current.sort(function (a, b) { return IMPACT_RANK[b.impact] - IMPACT_RANK[a.impact] || order(a, b); });
    // これから: 予定（止まる予定と予定メンテナンス）だけ。障害は終わりが決まらないので「いま」だけに出す（14.2）
    // 既定の見え方の予定だけを ahead（items）に。ほかの地域の予定は otherRegions へ（Q-2070）
    var planned = pre.placed.filter(function (a) { return a.kind === 'planned' && (a.e === null || a.e > n) && a.s < until; }).sort(order);
    var ahead = planned.filter(function (a) { return a.home; });
    var home = current.filter(function (a) { return a.home; });
    var busy = {};
    home.concat(ahead).forEach(function (a) { busy[a.partner.id] = true; });
    var un = pre.parts.un.map(partnerOut);
    var ingOut = ing === null ? null : T.toJst(ing);
    // 取り込みが古い（か一度も無い）間は、機械で取る相手（'auto'）の行だけを出さない。台帳から来る最中の休止は、取り込みの時刻と関わりが無いので出す（D766）
    var shown = function (a) { return !old || a.partner.mode !== 'auto'; };
    var stopped = home.filter(shown).map(itemOut);
    var others = current.filter(function (a) { return !a.home && shown(a); }).map(itemOut);
    return {
      now: { version: 1, at: T.toJst(n), ingestedAt: ingOut, ingestOld: old, stopped: stopped, otherRegions: others, nothing: !old && !stopped.length,
        none: noneOf(pre.parts.ok, busy), unconfirmed: un, unplaced: pre.unplaced },
      ahead: { version: 1, from: T.toJst(n), until: T.toJst(until), ingestedAt: ingOut, items: ahead.map(itemOut),
        otherRegions: planned.filter(function (a) { return !a.home; }).map(itemOut),
        partners: pre.parts.ok.map(partnerOut), unconfirmed: un, unplaced: pre.unplaced }
    };
  }

  // (c) ahead.json と日時 t から、t に止まっている物と「発表なし N 件」。端末の中だけで絞る
  //     返すのは予定（planned）だけ。いま続いている障害を t に持ち込まない。終わりが null の予定は、t が始まり以後なら返す
  //     opts.column: 'shigoto' か 'kurashi' で片方の列だけ。t が ahead の範囲の外なら inRange: false で、何も言わない
  //     others は、ahead.otherRegions（ほかの地域の予定。Q-2070）のうち t に止まっている物。「発表なし」は stopped の側だけで決める
  function at(ahead, t, opts) {
    var tm = mustMs(t, '日時');
    var col = opts && opts.column;
    var inCol = function (x) { return !col || x.column === col; };
    var partners = (ahead.partners || []).filter(inCol);
    var f = toMs(ahead.from), u = toMs(ahead.until);
    if (f === null || u === null || tm < f || tm >= u) return { inRange: false, stopped: [], others: [], none: null };
    var on = function (x) { return inCol(x) && x.kind === 'planned' && toMs(x.start) <= tm && (x.end === null || tm < toMs(x.end)); };
    var stopped = (ahead.items || []).filter(on);
    var others = (ahead.otherRegions || []).filter(on);
    var busy = {};
    stopped.forEach(function (x) { busy[x.id] = true; });
    var list = partners.filter(function (p) { return !busy[p.id]; });
    return { inRange: true, stopped: stopped, others: others, none: { count: list.length, partners: list } };
  }

  // 配る JSON の文字列（末尾に改行 1 つ）
  var toJson = function (doc) { return JSON.stringify(doc, null, 2) + '\n'; };

  var api = { STALE_MIN: STALE_MIN, DAYS: DAYS, build: build, at: at, isOld: isOld, toJson: toJson };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.InfraBoard = api;
})(typeof window !== 'undefined' ? window : this);
