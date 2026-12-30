// ===========================
// 名簿の貼り付け（純粋関数）: 表計算から番号・名前・ふりがな・性別の列ごと貼った字から、名前の行だけを取り出す
// yorozu-plans D484: 道具をまたいで使う計算の正本。席替え（sekigae）と当番表・グループ分け（toban）の parsePeople が使う。ほかのファイルを読まない
// ブラウザでは window.Meibo、Node（テスト）では module.exports で使う
//
// 列を見分けるのは、次のどれかが在る時だけ。どれも無ければ null を返し、使う側は貼った字をそのまま 1 行 1 人で読む
//   見出しの行 … 先頭の行に「氏名」「名前」など（「姓」「名」の 2 列も）
//   番号の列   … 1 列めが全部の行で整数で、上から増えていく（転出で抜けた番号は在ってよい）
//   よみの列   … 漢字の名前の列とは別に、全部かなの列が在る（名前もよみも姓と名の間が空くか、5 人以上）
// ===========================
(function (root) {
  'use strict';

  var CELL = 50;   // 1 つの升の字の上限（長い 1 行で遅くならないように）
  var HEAD = {
    no: /^(番号|出席番号|番|no\.?|№|number|#)$/i,
    name: /^(氏名|名前|姓名|お名前|(児童|生徒|園児)(氏名|名)|(full)?name)$/i,
    sei: /^(姓|名字|苗字|氏)$/,
    mei: /^名$/,
    kana: /^(ふりがな|フリガナ|よみ|よみがな|ヨミ|読み|読み仮名|かな|カナ|氏名(かな|カナ))$/,
    gender: /^(性別|男女|性|gender|sex)$/i,
  };
  var MALE = /^(男|男子|男性|m|male|boy|♂)$/i, FEMALE = /^(女|女子|女性|f|female|girl|♀)$/i;
  var KANA = /^[ぁ-ゖァ-ヺー・ｦ-ﾟ ]+$/, KANJI = /[㐀-鿿々]/;

  function half(s) { return s.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }); }
  function cell(s) { return s.slice(0, CELL).replace(/[　 ]/g, ' ').trim(); }
  function toNo(s) { s = half(s); return /^\d{1,4}$/.test(s) ? Number(s) : null; }
  function gender(s) { return MALE.test(s) ? '男' : FEMALE.test(s) ? '女' : ''; }

  /**
   * @param {string} text 貼った字
   * @returns {{line: string, no: number|null, raw: string}[] | null}
   *   line は「名前」か「名前,男」「名前,女」、no は出席番号（番号の列が無ければ null）、raw は元の行
   */
  function rows(text) {
    var raws = String(text == null ? '' : text).split(/\r?\n/).filter(function (l) { return l.replace(/[,，]/g, '').trim(); });
    if (!raws.length) return null;
    var sep = raws.some(function (l) { return l.indexOf('\t') >= 0; }) ? /\t/ : /[,，]/;
    var list = raws.map(function (l) { return { raw: l, c: l.split(sep).slice(0, 20).map(cell) }; });
    var width = Math.max.apply(null, list.map(function (r) { return r.c.length; }));
    function at(r, i) { return i === undefined ? '' : r.c[i] || ''; }

    // --- 見出しの行 ---
    var head = {};
    list[0].c.forEach(function (s, i) {
      s = s.replace(/ /g, '');
      Object.keys(HEAD).forEach(function (k) { if (head[k] === undefined && HEAD[k].test(s)) head[k] = i; });
    });
    var byHead = head.name !== undefined || (head.sei !== undefined && head.mei !== undefined);
    if (byHead) {
      list = list.slice(1);
      if (!list.length) return null;
    }

    // --- 番号の列 ---
    var noCol = byHead ? head.no : 0, hasNo = noCol !== undefined && (byHead || (width > 1 && list.length > 1)), before = -1;
    if (hasNo) hasNo = list.every(function (r) {
      var n = toNo(at(r, noCol)), ok = n !== null && (byHead || n > before);   // 見出しが在れば、番号の順でなくてよい
      before = n;
      return ok;
    });

    // --- 名前・よみ・性別の列 ---
    var names, genderCol;
    if (byHead) {
      names = head.name !== undefined ? [head.name] : [head.sei, head.mei];
      genderCol = head.gender;
    } else {
      var kanaCol, others = [];
      for (var i = hasNo ? 1 : 0; i < width; i++) if (list.some(function (r) { return at(r, i); })) others.push(i);
      others.forEach(function (i) { if (i > 0 && list.every(function (r) { return !at(r, i) || gender(at(r, i)); })) genderCol = i; });
      others = others.filter(function (i) { return i !== genderCol; });
      others.forEach(function (k) {
        if (kanaCol !== undefined || !list.every(function (r) { return KANA.test(at(r, k)); })) return;
        var ok = others.some(function (j) {
          return j !== k && list.filter(function (r) { return KANJI.test(at(r, j)); }).length * 2 > list.length &&
            (list.length >= 5 || (list.length >= 2 && list.every(function (r) { return / /.test(at(r, j)) && / /.test(at(r, k)); })));
        });
        if (ok) kanaCol = k;
      });
      if (!hasNo && kanaCol === undefined) return null;
      names = others.filter(function (i) { return i !== kanaCol; });
    }

    var out = [], bad = false;
    list.forEach(function (r) {
      var name = names.map(function (i) { return at(r, i); }).filter(Boolean).join(' ');
      if (!name) return;                              // 番号だけの行（転出の空き）
      if (!byHead && toNo(name) !== null) bad = true;     // 数字だけの列が並ぶ表は、名簿と決められない
      var g = gender(at(r, genderCol));
      out.push({ line: name + (g ? ',' + g : ''), no: hasNo ? toNo(at(r, noCol)) : null, raw: r.raw });
    });
    return bad || !out.length ? null : out;
  }

  var api = { rows: rows };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Meibo = api;
})(typeof window !== 'undefined' ? window : globalThis);
