// ジャンルのトップの 5 枚（情シス・PC、イベント・幹事、学校、家族・介護、セルフチェック）の中身。頁の型は genre.mjs の shell
// 開いた時の値は、隣の repo の道具の計算そのもの。頁の側は、触られた時に同じ部品を読んで計算し直す
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { SIBLINGS } from './live.mjs';
import { stopShown } from './board.mjs';

const req = createRequire(join(SIBLINGS, 'x.js'));
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const b = '../';

/** 情シス・PC: 管理コンソール。主役は、アドレスの 32 ビットを切る帯（プレフィックス長を動かす） */
export function it({ shell, link, board, jstNow, moreRows }) {
  const S = req('./infra-calc/lib/subnet.js'), U = req('./infra-calc/constants.js').AD_FLAGS.attrs.userAccountControl.bits, C = req('./filetime/calc.js');
  const V6 = req('./infra-calc/lib/ipv6.js'), K = req('./henkan/lib/kana.js');
  const ip = '192.168.10.0', p = 26, r = S.calc(S.parseIp(ip), p), bits = S.parseIp(ip).toString(2).padStart(32, '0');
  const oct = ip.split('.').map((o, i) => `<div class="it-oct"><input type="text" inputmode="numeric" maxlength="3" value="${o}" aria-label="IPv4 アドレスの ${i + 1} つ目"><span class="it-bits">${[...bits.slice(i * 8, i * 8 + 8)].map((x, k) => `<i${i * 8 + k < p ? ' class="is-net"' : ''}>${x}</i>`).join('')}</span></div>`).join('');
  const out = [['ネットワークアドレス', 'network', r.network], ['使えるホスト', 'hosts', `${r.first} 〜 ${r.last}`], ['ブロードキャストアドレス', 'broadcast', r.broadcast], ['サブネットマスク', 'mask', r.mask], ['ホストの数', 'count', r.count]];
  const on = 66050, pick = [2, 32, 512, 65536, 262144, 524288, 1048576, 4194304];
  const flag = (v) => { const f = U.find((x) => x[0] === v); return `<li><label><input type="checkbox" value="${v}"${on & v ? ' checked' : ''}><span>${esc(f[1])}</span><b>${v}</b></label></li>`; };
  const today = jstNow().slice(0, 10), left = (d) => Math.round((Date.parse(d) - Date.parse(today)) / 864e5);
  const now = jstNow(), shown = new Set(stopShown(board.stop, now));
  const v6 = '2001:0db8:0000:0000:0000:0000:0000:0001', wide = 'ＡＢＣ－１２３';
  const rows = [
    ['/pac-tester/', 'https://www.example.com/', 'PROXY proxy.example.net:8080'], ['/ADSearch/', 'Get-ADComputer pc001', 'pc001$（RSAT なし）'],
    ['/infra-calc/ipv6/', v6, V6.calc(v6).rows.find((x) => x.head === '省略した形').value], ['/henkan/zenkaku/', wide, K.convert(wide, { alnum: 'half', symbol: 'half' }).text],
    ['/henkan/', 'テキスト', '差分・整形・全角半角'], ['/henkan/json/', '{"id":1,"ok":true}', '整形、エラーの行番号'], ['/henkan/csv/', 'Shift_JIS の .csv', 'UTF-8 の .csv'], ['/henkan/diff/', '2 つのテキスト', '違う行と文字に色'], ['/henkan/pdf/', '.pdf', '結合・分割・回転'],
    ['/md-viewer/', '.md', 'プレビュー（Mermaid の図つき）'], ['/ai-log/', 'conversations.json', '会話ごとの .md'], ['/fitbit-export/', '書き出しの .zip', '日ごとの .csv'],
  ];
  const at = 134424444000000000n, jst = C.formatInZone(at, 'Asia/Tokyo').text.slice(0, 19), utc = C.formatUtc(at).slice(0, 19);
  return shell({ id: 'it', dir: 'it', title: '情シス・PC', css: ['it/it.css'], js: ['it/it.js'], main: `    <section class="it-net" aria-labelledby="i-net"><div class="it-top"><h1>情シス・PC</h1><h2 id="i-net">${link(b, '/infra-calc/subnet/')}</h2></div>
      <div class="it-tape">${oct}<div class="it-cut" role="slider" tabindex="0" aria-label="プレフィックス長" aria-valuemin="0" aria-valuemax="32" aria-valuenow="${p}"><b>/${p}</b></div></div>
      <dl class="it-out" aria-live="polite">${out.map(([n, k, v]) => `<div><dt>${n}</dt><dd data-k="${k}">${v}</dd></div>`).join('')}</dl></section>
    <div class="it-two">
      <section aria-labelledby="i-end"><h2 id="i-end"><a href="https://endboard.yorozu-craft.com/">エンドボード</a><small>サポート終了日</small></h2>
        <table>${board.end.filter((x) => x.end >= today).map((x) => `<tr data-end="${x.end}T24:00"><th scope="row">${esc(x.name)}<td>${x.end}<td class="it-left" data-left="${x.end}">あと ${left(x.end).toLocaleString('ja-JP')} 日`).join('')}</table></section>
      <section aria-labelledby="i-stop"><h2 id="i-stop"><a href="https://stopboard.yorozu-craft.com/">ストップボード</a><small>メンテナンス予定</small></h2>
        <table class="it-stop">${board.stop.filter((x) => x.end > now).map((x) => `<tr data-end="${x.end}"${shown.has(x) ? '' : ' hidden'}><th scope="row">${esc(x.name)}<td>${x.start.replace('T', ' ').slice(5)} 〜 ${x.end.replace('T', ' ').slice(x.start.slice(0, 10) === x.end.slice(0, 10) ? 11 : 5)}<td${x.kind === '一部制限' ? ' class="is-part"' : ''}>${x.kind}`).join('')}</table></section>
    </div>
    <div class="it-two">
      <section class="it-uac" aria-labelledby="i-uac"><h2 id="i-uac">${link(b, '/infra-calc/ad-flags/')}</h2>
        <p class="it-num"><b data-uac>${on}</b><span data-hex>0x${on.toString(16).toUpperCase()}</span></p>
        <ul>${pick.map(flag).join('')}</ul></section>
      <section class="it-ft" aria-labelledby="i-ft"><h2 id="i-ft">${link(b, '/filetime/')}</h2>
        <p class="it-num"><b data-ft>&nbsp;</b><span data-now>&nbsp;</span></p>
        <label class="it-in"><span>FILETIME・Unix 秒</span><input type="text" inputmode="numeric" value="${at}" autocomplete="off" spellcheck="false"></label>
        <dl aria-live="polite"><div><dt>日本時間</dt><dd data-f="jst">${jst}</dd></div><div><dt>UTC</dt><dd data-f="utc">${utc}</dd></div><div><dt>16 進</dt><dd data-f="hex">${C.toHex64(at)}</dd></div><div><dt>Unix 秒</dt><dd data-f="unix">${C.ticksToUnixSeconds(at)}</dd></div></dl></section>
    </div>
    <section class="it-list" aria-label="ほかのツール"><table><thead><tr><th scope="col">ツール<th scope="col">入力<th scope="col">結果</thead><tbody>${rows.map((x) => `<tr><th scope="row">${link(b, x[0])}<td>${esc(x[1])}<td>${esc(x[2])}`).join('')}${moreRows('it', b).map((x) => `<tr class="it-new"><th scope="row">${x.a}<td colspan="2">${x.note}`).join('')}</tbody></table><p>${link(b, '/infra-calc/')}</p></section>` });
}

/** イベント・幹事: 宴会の卓。主役は、途中まで進んだビンゴ（1 回の抽選で、球・番号の板・3 枚のカードが動く） */
export function atsumari({ shell, link, page, L, moreLi }) {
  const B = req('./bingo/calc.js'), A = req('./web-roulette/amida.js'), E = req('./easy-split/split.js');
  // 開いた時の場面: 1 枚目がリーチで、まだどのカードもビンゴでない、いちばん早い種
  const DRAWN = 16; let seed = 0, cards, drawn, st;
  do {
    seed++; const rng = B.makeRng('table:' + seed);
    cards = B.genCardSet('table' + seed, 75, 3); drawn = rng.shuffle(Array.from({ length: 75 }, (_, i) => i + 1)).slice(0, DRAWN); st = cards.map((c) => B.checkCard(c, drawn));
  } while (st.some((x) => x.bingo) || st[0].reach < 2 || !st[1].reach);
  const last = drawn[DRAWN - 1], hit = new Set(drawn), letters = [...'BINGO'];
  const card = (c, k) => `<div class="at-card" data-card="${c.join(',')}"><p><b>${k + 1}</b><span class="at-st">${st[k].reach ? 'リーチ' : ''}</span></p><table><thead><tr>${letters.map((x) => `<th scope="col" class="c-${x}">${x}`).join('')}</thead><tbody>${[0, 1, 2, 3, 4].map((r) => `<tr>${c.slice(r * 5, r * 5 + 5).map((n) => `<td${n === 0 || hit.has(n) ? ' class="is-on"' : ''}>${n || '<small>FREE</small>'}`).join('')}`).join('')}</tbody></table></div>`;
  const board = letters.map((x, i) => `<div class="c-${x}"><b>${x}</b>${Array.from({ length: 15 }, (_, k) => i * 15 + k + 1).map((n) => `<i data-n="${n}"${hit.has(n) ? ' class="is-on"' : ''}>${n}</i>`).join('')}</div>`).join('');
  // あみだ
  const n = 5; let m, aseed = 0; do m = A.make(n, ++aseed, 'many'); while ([0, 1, 2, 3].some((g) => m.rungs.filter((r) => r.g === g).length < 4));   // 開いた時の図は、横線がかたよらない物
  const res = A.placeResults(A.buildResults('atari', n, '', 1).list, m.place);
  // 割り勘
  const WHO = [['部長', 2], ['先輩', 1.3], ['同期', 1], ['新人', 0.5]], LV = [[2, '多め'], [1.3, 'やや多め'], [1, 'ふつう'], [0.5, '少なめ']];
  const total = 24000, sp = E.computeSplit({ total, people: WHO.map(([name, weight], id) => ({ id, name, weight, fixed: null })), organizerId: 0 });
  const more = ['/quiz-hiroba/hayaoshi/', '/web-roulette/odai/', '/easy-split/quick/', '/nittei-kouho/', '/toban/', '/toban/group/', '/sekigae/', '/toban/kondate/', '/tabi-shiori/'];
  return shell({ id: 'atsumari', dir: 'atsumari', title: 'イベント・幹事', css: ['atsumari/atsumari.css'], js: ['atsumari/atsumari.js'], main: `    <section class="at-bingo" aria-labelledby="a-bingo" data-drawn="${drawn.join(',')}">
      <div class="at-side"><h1>イベント・幹事</h1><h2 id="a-bingo">${link(b, '/bingo/')}</h2>
        <p class="at-ball c-${B.letterOf(last, 1, 75)}" aria-live="polite"><span>${B.letterOf(last, 1, 75)}</span><b>${last}</b></p>
        <p class="at-go"><button type="button" class="at-btn" id="draw">抽選する</button><button type="button" class="at-sub" id="again">はじめから</button></p></div>
      <div class="at-cards">${cards.map(card).join('')}</div>
      <div class="at-board" aria-label="出た番号">${board}</div></section>
    <div class="at-two">
      <section class="at-wheel" aria-labelledby="a-wheel"><h2 id="a-wheel">${link(b, '/web-roulette/')}</h2><div class="lv-wheel"><div class="lv-disc" aria-hidden="true"></div></div>
        <div class="at-spin"><p class="at-res" aria-live="polite">&nbsp;</p><button type="button" class="at-btn" id="spin">回す</button></div>
        <label class="at-in"><span>候補（「、」で区切る）</span><input type="text" value="${esc(L.wheel.items.join('、'))}" autocomplete="off"></label></section>
      <section class="at-amida" aria-labelledby="a-amida"><h2 id="a-amida">${link(b, '/web-roulette/amida/')}</h2>
        <div class="at-lad" data-rungs="${esc(JSON.stringify(m.rungs.map((r) => [r.g, +r.y.toFixed(4)])))}" data-res="${res.join(',')}"><div class="at-names">${Array.from({ length: n }, (_, i) => `<button type="button" data-i="${i}">${i + 1}</button>`).join('')}</div><svg viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true"></svg><ol class="at-goal" aria-live="polite">${res.map(() => '<li>？</li>').join('')}</ol></div>
        <button type="button" class="at-sub" id="redraw">引き直す</button></section>
    </div>
    <div class="at-pay">
      <section class="at-bill" aria-labelledby="a-bill"><h2 id="a-bill">${link(b, '/easy-split/')}</h2>
        <label class="at-total"><span>合計</span><input type="text" inputmode="numeric" value="${total.toLocaleString('ja-JP')}" autocomplete="off"><b>円</b></label>
        <ul>${WHO.map(([w, x], i) => `<li><span>${w}</span><select aria-label="${w}の負担">${LV.map(([v, t]) => `<option value="${v}"${v === x ? ' selected' : ''}>${t}</option>`).join('')}</select><b data-pay="${i}">${sp.results[i].amount.toLocaleString('ja-JP')}</b><i>円</i></li>`).join('')}</ul></section>
      <ul class="at-more">${more.map((p) => `<li>${link(b, p)}${page(p).note ? `<span>${esc(page(p).note)}</span>` : ''}</li>`).join('')}${moreLi('atsumari', b)}</ul>
    </div>` });
}

/** 学校: 方眼のテスト用紙。主役は、答えを書き込める九九 12 問（最後まで書くと、赤い丸が付いて点が出る） */
export function gakko({ shell, link, page, parts, L, moreLi }) {
  const { PREFS } = req('./todofuken-quiz/data.js'), T = req('./todofuken-quiz/calc.js'), S = req('./gakko-keisan/lib/shusseki.js');
  const Q = ['7×8', '6×7', '4×8', '8×6', '9×7', '7×4', '3×9', '8×9', '6×4', '7×7', '9×6', '8×3'];
  const total = 70, absent = 5, r = S.limit({ total, absent, ratio: S.ratioOf('2/3') }), g = S.grid(r);
  const sq = [...Array(g.size)].map((_, i) => `<i${i < g.absent ? ' class="is-off"' : i < g.absent + g.remain ? ' class="is-left"' : ''}></i>`).join('');
  const more = ['/gakushu-print/', '/quiz-hiroba/', '/gakko-keisan/', '/quiz-hiroba/genso/', '/quiz-hiroba/nengo/', '/furigana/', '/gengo/gakunen/', '/gakko-keisan/naishin/', '/gakko-keisan/atonannichi/', '/gakushu-print/anki/', '/gakushu-print/booklet/', '/gakushu-print/angou/', '/unplugged/', '/sekigae/'];
  return shell({ id: 'gakko', dir: 'gakko', title: '学校', css: ['gakko/gakko.css'], js: ['gakko/gakko.js'], main: `    <section class="gk-sheet" aria-labelledby="k-kuku"><div class="gk-top"><h1>学校</h1><h2 id="k-kuku">${link(b, '/gakushu-print/kuku/')}</h2><p class="gk-score" aria-live="polite"><b></b><span>点</span><small></small></p></div>
      <ol class="gk-q">${Q.map((x, i) => `<li><label><span>${x.replace('×', ' × ')} ＝</span><input type="text" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="${x} の答え"></label><i aria-hidden="true"></i></li>`).join('')}</ol>
      <p class="gk-act"><button type="button" class="gk-btn" id="mark">まるつけ</button></p></section>
    <section class="gk-map" aria-labelledby="k-map" data-prefs="${esc(PREFS.map((p) => p.code + ':' + T.ruby(p.name, 'kanji') + ':' + T.ruby(p.name, 'kana')).join('|'))}"><div class="gk-ask"><h2 id="k-map">${link(b, '/todofuken-quiz/')}</h2>
        <p class="gk-where" aria-live="polite">&nbsp;</p><p class="gk-count"><b>0</b> / 47</p></div>
      <div class="gk-svg"></div></section>
    <div class="gk-two">
      <section aria-labelledby="k-flag"><h2 id="k-flag">${link(b, '/quiz-hiroba/kokki/')}</h2>${parts.flag(L, b)}</section>
      <section class="gk-days" aria-labelledby="k-days"><h2 id="k-days">${link(b, '/gakko-keisan/shusseki/')}</h2>
        <p class="gk-left">あと <b>${r.remain}</b> 回休める</p>
        <div class="gk-grid" aria-hidden="true">${sq}</div>
        <p class="gk-num"><span>授業 ${total} 回、出席 3分の2 以上</span><span class="gk-step"><button type="button" data-d="-1" aria-label="休んだ回数を 1 減らす">−</button><b><output>${absent}</output> 回休んだ</b><button type="button" data-d="1" aria-label="休んだ回数を 1 増やす">＋</button></span></p></section>
    </div>
    <ul class="gk-more">${more.map((p) => `<li>${link(b, p)}</li>`).join('')}${moreLi('gakko', b, false)}</ul>` });
}

/** 家族・介護: 壁の日めくり。主役は、めくれる今日の 1 枚（季語つき）。段は 1 列で、字がいちばん大きい頁 */
export function kazoku({ shell, link, page, jstNow, moreLi }) {
  const C = req('./otasuke/constants.js'), S = req('./otasuke/kigo/sheet.js'), DATA = req('./otasuke/kigo/kigo-data.js'), H = req('./seido-keisan/lib/holidays-values.js').HOLIDAYS;
  const N = req('./otasuke/notore/gen.js'), K = req('./otasuke/kenshin/kenshin-calc.js');
  const t0 = Date.parse(jstNow().slice(0, 10)), days = [...Array(21)].map((_, i) => {
    const iso = new Date(t0 + i * 864e5).toISOString().slice(0, 10), k = S.today(iso, DATA, C.sekki.table).pick[0];
    return [iso, H[iso] || '', k[1], k[2], k[3]].join('|');
  });
  const [iso, hol, w, y, d] = days[0].split('|'), wd = new Date(t0).getUTCDay();
  const m = N.machigai('easy', N.makeRng(3, 300)), who = K.viewOf({ people: [] }).person, item = K.itemOf('sbp'), pts = K.series(who, 'sbp'), last = pts[pts.length - 1].y;
  const chart = (w, h, font) => K.chartSVG({ item, points: pts, lines: K.linesFor(item, who, pts), years: K.yearRange(who), w, h, font, labels: 'all' });
  const more = ['/otasuke/yasashii/', '/otasuke/honmono/', '/otasuke/tejun/', '/otasuke/reizoko/', '/quiz-hiroba/showa/', '/gengo/nenpyo/', '/otasuke/daicho/', '/otasuke/shakyo/', '/otasuke/', '/line/'];
  return shell({ id: 'kazoku', dir: 'kazoku', title: '家族・介護', css: ['kazoku/kazoku.css'], js: ['kazoku/kazoku.js'], main: `    <section class="kz-wall" aria-labelledby="k-cal" data-days="${esc(days.join('\n'))}">
      <div class="kz-head"><h1>家族・介護</h1><h2 id="k-cal">${link(b, '/otasuke/tokei/')}</h2><h2>${link(b, '/otasuke/kigo/')}</h2></div>
      <div class="kz-pad"><div class="kz-leaf${wd === 0 || hol ? ' is-red' : ''}" aria-live="polite"><p class="kz-ym"><span>${+iso.slice(0, 4)}年</span> <b>${+iso.slice(5, 7)}月</b></p><p class="kz-d">${+iso.slice(8)}</p><p class="kz-w">${'日月火水木金土'[wd]}曜日<small>${hol}</small></p>
        <p class="kz-kigo"><ruby>${w}<rt>${y === w ? '' : y}</rt></ruby><span>${d}</span></p></div></div>
      <p class="kz-act"><button type="button" class="kz-btn" id="turn">めくる</button><button type="button" class="kz-sub" id="today" hidden>今日に戻る</button></p></section>
    <section class="kz-find" aria-labelledby="k-find" data-hit="${m.diffs.map((x) => x.i).join()}" data-seed="3"><div class="kz-row"><h2 id="k-find">${link(b, '/otasuke/notore/')}</h2><p class="kz-left" aria-live="polite">間違い探し　あと <b>${m.diffs.length}</b> つ</p></div>
      <div class="kz-pair"><div>${N.machigaiPanelSvg(m, m.top, 'a', false)}</div><div>${N.machigaiPanelSvg(m, m.bottom, 'b', false)}</div></div>
      <p class="kz-act"><button type="button" class="kz-btn" id="next">次の問題</button><span class="kz-time" aria-live="polite"></span></p></section>
    <section class="kz-kenshin" aria-labelledby="k-ken"><div class="kz-row"><h2 id="k-ken">${link(b, '/otasuke/kenshin/')}</h2><p>見本</p></div>
      <p class="kz-bp"><label for="bp">収縮期血圧 2024年6月</label> <b><output for="bp">${last}</output></b> mmHg</p>
      <div class="kz-chart is-wide">${chart(1168, 420, 22)}</div><div class="kz-chart is-slim">${chart(358, 330, 15)}</div>
      <input type="range" id="bp" min="100" max="180" value="${last}">
      <p class="kz-key"><span class="is-refer">受診勧奨判定値 140 以上</span><span class="is-guide">保健指導判定値 130 以上</span></p></section>
    <ul class="kz-more">${more.map((p) => `<li>${link(b, p)}${page(p).note ? `<span>${esc(page(p).note)}</span>` : ''}</li>`).join('')}${moreLi('kazoku', b)}</ul>` });
}

/** セルフチェック: 合図の灯。頁の頭が全部 1 つのボタンで、赤茶から緑に変わる。下は、押している間だけ鳴る波の帯と、字の表 */
export function tamesu({ shell, link, page, moreList }) {
  const T = req('./tameshite/calc.js'), X = 100, Y = 240;
  // 波の数は、音の高さ（8,000〜20,000 Hz）にそのまま比例する
  const strip = (f) => { const n = f / 1000, d = []; for (let i = 0; i <= n * 12; i++) d.push(`${(X / 2 + 34 * Math.sin(i / 6 * Math.PI)).toFixed(1)} ${(i / (n * 12) * Y).toFixed(1)}`); return `<svg viewBox="0 0 ${X} ${Y}" preserveAspectRatio="none" aria-hidden="true"><path d="M${d.join('L')}"/></svg>`; };
  const hz = (f) => f.toLocaleString('ja-JP');
  return shell({ id: 'tamesu', dir: 'tamesu', title: 'セルフチェック（耳・目・反射）', css: ['tamesu/tamesu.css'], js: ['tamesu/tamesu.js'], main: `    <section class="tm-go" aria-labelledby="k-go">
      <button type="button" class="tm-hit" aria-describedby="tm-sub"><span class="lv-sig" aria-hidden="true"><i></i><i></i></span><span class="tm-big">スタート</span><span class="tm-sub" id="tm-sub">緑になったら押す</span></button>
      <div class="tm-head"><h1>セルフチェック<small>耳・目・反射</small></h1><h2 id="k-go">${link(b, '/tameshite/hansha/')}</h2></div>
      <div class="tm-scale"><div class="tm-line">${[100, 200, 300, 400, 500].map((m) => `<i style="left:${(m - 100) / 4}%">${m}</i>`).join('')}</div><p class="tm-best" aria-live="polite">ミリ秒</p></div></section>
    <section class="tm-ear" aria-labelledby="k-ear"><div class="tm-row"><h2 id="k-ear">${link(b, '/tameshite/mimi/')}</h2><p>音量は小さめに</p></div>
      <p class="tm-hz"><b>${hz(T.TEST_FREQS[0])}</b> Hz<button type="button" class="tm-yes" disabled>聞こえた</button></p>
      <div class="tm-waves">${T.TEST_FREQS.map((f) => `<button type="button" data-f="${f}" aria-label="${hz(f)} Hz を鳴らす">${strip(f)}<span>${f / 1000}k</span></button>`).join('')}</div>
      <p class="tm-top" aria-live="polite">押している間だけ鳴る</p></section>
    <section class="tm-eye" aria-labelledby="k-eye"><div class="tm-row"><h2 id="k-eye">${link(b, '/tameshite/roogan/')}</h2><p class="tm-read" aria-live="polite">読める一番小さい行は？</p></div>
      <div class="tm-chart">${T.ROOGAN_SIZES.map((mm) => `<button type="button" data-mm="${mm}" aria-label="${mm} mm の行"><span style="--k:${(mm * T.CSS_PX_PER_MM / 40).toFixed(4)}">あさひ 3869</span><small>${mm} mm</small></button>`).join('')}</div>
      <p class="tm-hub"><a href="${b}tameshite/">${esc(page('/tameshite/').name)}</a></p></section>${moreList('tamesu', b)}` });
}
