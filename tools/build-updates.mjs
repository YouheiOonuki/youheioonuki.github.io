// 更新情報（/updates/。yorozu-plans QUEUE Q-018）の一覧と、トップの「更新の記録」（その上から UPDATES_ROWS 件）を、組み上がった配信フォルダから作って差し込む。
// トップの区間（<!-- top:updates:begin --> 〜 end）は repo の index.html では空（build-top.mjs は印だけを書く）。中身はここで /updates/ と同じ行から入れる
// 行は 2 種類: data/pages.json の公開日（「公開」）と、各ページの使い方（guide.html）の「更新履歴」（id="changelog"）の最新の 1 行。
// 日付の新しい順に、組み立ての日（JST）から RECENT_DAYS 日以内の行を全部。それが MIN_ROWS 行に足りない時だけ、古い行で MIN_ROWS 行まで足す（yorozu-plans D1959）。英語のページ（/en/ の下）は入れない。手で書いた行は持たない（どの道具の更新履歴が正本）。
// 同じ回にトップの「これからの改定」（<!-- top:next:begin --> 〜 end。repo では空）も入れる: 配信フォルダの seido-keisan/data/kaitei.json の items のうち、今日（JST）より後の 3 件
// 同じ回に /updates/ の「出典を確かめた日」（<!-- checked:begin --> 〜 end。repo では空）も入れる: 看板の 6 群の値のファイルが持つ「確かめた日・出典の URL」から（QUEUE Q-1939、D1600、企画書 124 の 4 章の 2）
// build.ps1 が build-near.mjs と同じように呼ぶ: UPDATES_SITE_DIR=<dist> node tools/build-updates.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { esc } from './common/share-stub.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const RECENT_DAYS = 30;
export const MIN_ROWS = 12;
const BEGIN = '<!-- updates:begin -->';
const END = '<!-- updates:end -->';
export const MAX_WHAT = 40;   // 1 行の内容の字数（超えたら …。くわしくはリンク先の更新履歴）
const cut = (t) => ([...t].length > MAX_WHAT ? [...t].slice(0, MAX_WHAT).join('') + '…' : t);
const text = (html) => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

/** guide.html の「更新履歴」の最新の 1 行 → { date, text }。無ければ null。最新は datetime のいちばん新しい行 */
export function latestChange(html) {
  const i = html.indexOf('id="changelog"');
  if (i < 0) return null;
  const part = html.slice(i, html.indexOf('</ul>', i) + 5);
  let best = null;
  for (const m of part.matchAll(/<li>\s*<time datetime="(\d{4}-\d{2}-\d{2})">[^<]*<\/time>([\s\S]*?)<\/li>/g)) {
    if (!best || m[1] > best.date) best = { date: m[1], text: text(m[2]) };
  }
  return best;
}

/** 一覧の行（新しい順。date から RECENT_DAYS 日以内は全部、足りなければ MIN_ROWS 行まで）。pages: data/pages.json の pages。readGuide(path) → guide.html の中身か null */
export function updateRows(pages, readGuide, date = new Date()) {
  const rows = [];
  const seenGuide = new Set();
  for (const p of pages) {
    if (p.path.startsWith('/en/') || p.path.includes('/en/')) continue;
    const name = p.name || p.title;
    if (p.date) rows.push({ date: p.date, url: p.path, name, what: '公開' });
    const dir = p.path.endsWith('/') ? p.path : p.path.replace(/[^/]*$/, '');
    const guide = dir + 'guide.html';
    if (seenGuide.has(guide)) continue;
    seenGuide.add(guide);
    const html = readGuide(guide);
    const c = html && latestChange(html);
    // 公開と同じ日の「公開」の行は重ねない
    if (c && !(c.date === p.date && /^公開/.test(c.text))) rows.push({ date: c.date, url: guide, name, what: cut(c.text) });
  }
  rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.url.localeCompare(b.url)));
  const from = new Date(Date.parse(jstYmd(date)) - RECENT_DAYS * 86400000).toISOString().slice(0, 10);
  return rows.slice(0, Math.max(MIN_ROWS, rows.filter((r) => r.date >= from).length));
}

function updatesHtml(rows) {
  const li = rows.map((r) => `        <li><time datetime="${r.date}">${r.date}</time> <a href="${esc(r.url)}">${esc(r.name)}</a>: ${esc(r.what)}</li>`).join('\n');
  return `${BEGIN}\n      <ul class="updates-list">\n${li}\n      </ul>\n      ${END}`;
}

// ---- トップの「更新の記録」（/updates/ と同じ行の上から UPDATES_ROWS 件）----
export const UPDATES_ROWS = 5;
const TOP_BEGIN = '<!-- top:updates:begin -->';
const TOP_END = '<!-- top:updates:end -->';
/** トップに出す行: 使える事が増えた・計算が替わった物だけ。字の大きさ・例の出し方・説明やリンクの直しは /updates/ にだけ出す */
export const forTop = (r) => r.what === '公開' || (/足し|追加|(られる|できる|選べる|出す|見せる)よう|分にした|の値に|変更|表示$/.test(r.what) && !/開いた|例[のをが]|リンク|字を|説明|前提|出典|案内/.test(r.what));
export function updatesSection(rows, base = './') {
  const li = rows.map((r) => `        <li><time datetime="${r.date}">${r.date}</time> <a href="${base}${esc(r.url.slice(1))}">${esc(r.name)}</a> <span class="yt-note">${esc(r.what)}</span></li>`).join('\n');
  return `
    <section class="yt-sec" id="new" aria-labelledby="new-h">
      <div class="yt-head"><h2 id="new-h">更新情報</h2><a href="${base}updates/">すべて見る</a></div>
      <ul class="yt-rows yt-log">
${li}
      </ul>
    </section>
    `;
}
/** トップ（index.html）の top:updates の区間を、rows の上から UPDATES_ROWS 件で書き換える */
function fillTop(html, rows) {
  const a = html.indexOf(TOP_BEGIN), b = html.indexOf(TOP_END);
  if (a < 0 || b < a) throw new Error('index.html に ' + TOP_BEGIN + ' 〜 ' + TOP_END + ' が無い');
  return html.slice(0, a + TOP_BEGIN.length) + updatesSection(rows.filter(forTop).slice(0, UPDATES_ROWS), './') + html.slice(b);
}

// ---- トップの「これからの改定」（seido-keisan の data/kaitei.json の items のうち、今日より後の 3 件。日付と題はそのまま）----
const NEXT_BEGIN = '<!-- top:next:begin -->';
const NEXT_END = '<!-- top:next:end -->';
const jstYmd = (d) => d.toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });   // YYYY-MM-DD
export function nextKaitei(items, date = new Date(), n = 3) {
  if (!items) return [];
  const today = jstYmd(date);
  return items.filter((x) => x.date > today).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).slice(0, n);
}
/** 行が無ければ ''（区間は空のまま。見出しも出さない） */
export function nextHtml(items, date = new Date(), base = './') {
  const rows = nextKaitei(items, date);
  if (!rows.length) return '';
  const li = rows.map((x) => {
    const u = String(x.url || '').replace(/^https:\/\/yorozu-craft\.com\//, '');
    return `          <li><time datetime="${x.date}">${x.date}</time> <a href="${base}${esc(u)}">${esc(x.title)}</a></li>`;
  }).join('\n');
  return `
      <section class="yt-up" aria-labelledby="up-h">
        <h2 id="up-h">これからの改定</h2>
        <ul class="yt-urows">
${li}
        </ul>
        <p class="yt-uf"><a href="${base}seido-keisan/kaitei/">改定カレンダー</a></p>
      </section>
      `;
}
/** トップ（index.html）の top:next の区間を、items の今日より後の 3 件で書き換える。items が null（kaitei.json が読めない）なら空 */
function fillNext(html, items, date = new Date()) {
  const a = html.indexOf(NEXT_BEGIN), b = html.indexOf(NEXT_END);
  if (a < 0 && b < 0) return html;   // 段はトップでなく /seido-keisan/ に在る
  if (a < 0 || b < a) throw new Error('index.html に ' + NEXT_BEGIN + ' 〜 ' + NEXT_END + ' が無い');
  return html.slice(0, a + NEXT_BEGIN.length) + nextHtml(items, date, './') + html.slice(b);
}

// ---- /updates/ の「出典を確かめた日」（QUEUE Q-1939、D1600、企画書 124 の 4 章の 2）----
// 入力は配信フォルダの /<群>/ の下（sync.ps1 が PC の main に合わせた写しを、build.ps1 が git archive で展開した物）。行は手で書かない。
// 看板の群の道具の頁（data/pages.json に載る日本語の頁）が <script src> で読む同じ群の script を node:vm で動かし、書き出し（module.exports）の中から
// 「url と確かめた日」の組を拾う。確かめた日は、その物の checked / CHECKED、無ければ上の段の CHECKED（XX_SOURCES には隣の XX_CHECKED）。
// 拾う組は「確かめた日・道具・出典」。表の 1 行は「日 × 道具」で、出典は行の中に名前を並べる（CHECKED_NAMES を越えた分は数。D1612・Q-1955）。
// 書くのは「この日にこの出典を確かめた」だけで、値が変わったかは書かない。直近 CHECKED_MONTHS か月、日付の新しい順。
// 開いて出すのは新しい日から行の計が OPEN_LINES まで、それより前は月ごとの <details> に畳む（D1620・Q-1965）。
// 載らない頁（看板の群の頁のうち、拾える組が無い物）と訳は README の「更新情報の『出典を確かめた日』」
export const BOARD_REPOS = ['seido-keisan', 'gengo', 'loan-sim', 'lifeplan', 'shaho-check', 'denki-dai'];   // 看板の 6 群（D1600）
export const CHECKED_MONTHS = 12;
export const CHECKED_NAMES = 4;   // 1 行に名前を並べる出典の数。越えた分は「ほか N 件」（D1612）
const CK_BEGIN = '<!-- checked:begin -->';
const CK_END = '<!-- checked:end -->';
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const JA = /[぀-ヿ㐀-鿿]/;   // 日本語の頁に出す出典は、名前に日本語の字がある物（英語の頁のための出典を外す）

/** 出典の名前: ja → name → 値の行（value を持つ）なら source → label → source → title → publisher */
function nameOf(o) {
  const s = (k) => (typeof o[k] === 'string' && o[k].trim() ? o[k].trim() : '');
  if (s('ja') || s('name')) return s('ja') || s('name');
  if ('value' in o && JA.test(s('source'))) return s('source');
  return s('label') || s('source') || s('title') || s('publisher');
}

/** 値のファイルの書き出しから、出典の組 [{ date, url, name }]（書き出しの中の並びの順） */
export function sourcesOf(mod) {
  const out = [];
  const seen = new Set();
  (function walk(o, inherited) {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    let here = inherited;
    for (const k of ['checked', 'CHECKED']) if (typeof o[k] === 'string' && YMD.test(o[k])) here = o[k];
    if (typeof o.url === 'string' && here) out.push({ date: here, url: o.url, name: nameOf(o) });
    for (const [k, v] of Object.entries(o)) {
      if (!v || typeof v !== 'object') continue;
      const m = /^(.*)SOURCES$/.exec(k);
      const pair = m ? o[m[1] + 'CHECKED'] : null;
      walk(v, typeof pair === 'string' && YMD.test(pair) ? pair : here);
    }
  })(mod, null);
  return out;
}

/**
 * 配信フォルダの中の script（サイトの中の道）を動かし、書き出し（module.exports）を返す。読めない・動かない物は null。
 * 画面の script（module.exports を持たない。window・document を触る）が投げるのは当たり前なので数えない。
 * module.exports を持つ script（Node でも読む作りの値のファイル・計算）が投げたら、fails に道 → 訳を残す（D1612: 黙って表から外さない）
 */
export function loadExports(read, path, cache = new Map(), fails = new Map()) {
  if (cache.has(path)) return cache.get(path);
  cache.set(path, null);
  const code = read(path);
  if (code == null) return null;
  const module = { exports: {} };
  const ctx = {
    module, exports: module.exports,
    console: { log() {}, warn() {}, error() {}, info() {} },
    require: (p) => {
      const r = loadExports(read, posix.resolve(posix.dirname(path), p.endsWith('.js') ? p : p + '.js'), cache, fails);
      if (r == null) throw new Error('require できない: ' + p);
      return r;
    },
  };
  vm.createContext(ctx);
  try { vm.runInContext(code, ctx, { timeout: 2000 }); } catch (e) {
    if (/\bmodule\.exports\b/.test(code)) fails.set(path, `${e?.name ?? 'Error'}: ${e?.message ?? e}`);
    return null;
  }
  cache.set(path, module.exports);
  return module.exports;
}

/** 直近 months か月（今日を含み、ちょうど months か月前の日は含まない）の始まりと終わり（JST の YYYY-MM-DD） */
export function checkedWindow(date = new Date(), months = CHECKED_MONTHS) {
  const to = jstYmd(date);
  const [y, m, d] = to.split('-').map(Number);
  const back = y * 12 + (m - 1) - months;
  const from = `${String(Math.floor(back / 12)).padStart(4, '0')}-${String((back % 12) + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return { from, to };
}

/**
 * 表の行 [{ date, path, tool, name, url }]（日付の新しい順。同じ日の中は pages.json の順、同じ道具の中は書き出しの順）。
 * 同じ日・同じ頁・同じ URL は 1 行。URL が https:// でない物・名前に日本語の字が無い物・窓の外の日付は入れない
 * @param pages data/pages.json の pages
 * @param read サイトの中の道 → 中身の文字列（無ければ null）
 */
export function checkedRows(pages, read, date = new Date(), months = CHECKED_MONTHS) {
  const { from, to } = checkedWindow(date, months);
  const cache = new Map();
  const fails = new Map();
  const rows = [];
  const seen = new Set();
  pages.forEach((p, order) => {
    if (p.path.includes('/en/')) return;
    const repo = p.path.split('/')[1];
    if (!BOARD_REPOS.includes(repo)) return;
    const file = p.path.endsWith('/') ? p.path + 'index.html' : p.path;
    const html = read(file);
    if (html == null) return;
    for (const m of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
      if (/^(https?:)?\/\//.test(m[1])) continue;
      const src = posix.resolve(posix.dirname(file), m[1].split(/[?#]/)[0]);
      if (!src.startsWith('/' + repo + '/')) continue;   // 同じ群の script だけ（ほかの群の値は、その群の頁の行で出る）
      const mod = loadExports(read, src, cache, fails);
      if (!mod) continue;
      for (const s of sourcesOf(mod)) {
        if (!/^https:\/\//.test(s.url) || !JA.test(s.name) || !(s.date > from && s.date <= to)) continue;
        const k = `${s.date} ${p.path} ${s.url}`;
        if (seen.has(k)) continue;
        seen.add(k);
        rows.push({ date: s.date, path: p.path, tool: p.name || p.title, name: s.name, url: s.url, order });
      }
    }
  });
  if (fails.size) {
    const groups = [...new Set([...fails.keys()].map((f) => f.split('/')[1]))];
    throw new Error(`出典を確かめた日: 値のファイルが動かない群がある（${groups.join('・')}）。黙って表から外さず止める（D1612）\n`
      + [...fails].map(([f, why]) => `  ${f}: ${why}`).join('\n'));
  }
  const idx = new Map(rows.map((r, i) => [r, i]));
  rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.order - b.order || idx.get(a) - idx.get(b)));
  return rows.map(({ order, ...r }) => r);
}

/** 組（checkedRows）を表の行「日 × 道具」[{ date, path, tool, sources: [{ name, url }] }] にまとめる（並びは組の順のまま） */
export function checkedLines(rows) {
  const lines = [];
  const at = new Map();
  for (const r of rows) {
    const k = `${r.date} ${r.path}`;
    let l = at.get(k);
    if (!l) { at.set(k, (l = { date: r.date, path: r.path, tool: r.tool, sources: [] })); lines.push(l); }
    l.sources.push({ name: r.name, url: r.url });
  }
  return lines;
}

export const OPEN_LINES = 20;   // 開いて出す行（日 × 道具）の計の上限。新しい日から、日の途中で切らずに（D1620・Q-1965）

/** 行（checkedLines）を日ごとにまとめ、開いて出す日と、月ごとに畳む日に分ける。
 * 開くのは新しい日から順に、行の計が OPEN_LINES を越えない日まで（最初の 1 日だけで越える時は、その 1 日）。それより前は月（YYYY-MM）ごと */
export function checkedDays(rows) {
  const days = [];
  for (const l of checkedLines(rows)) {
    let d = days[days.length - 1];
    if (!d || d.date !== l.date) days.push((d = { date: l.date, lines: [] }));
    d.lines.push(l);
  }
  const open = [];
  let n = 0;
  for (const d of days) {
    if (open.length && n + d.lines.length > OPEN_LINES) break;
    open.push(d);
    n += d.lines.length;
  }
  const months = [];
  for (const d of days.slice(open.length)) {
    const ym = d.date.slice(0, 7);
    let m = months[months.length - 1];
    if (!m || m.ym !== ym) months.push((m = { ym, days: [] }));
    m.days.push(d);
  }
  return { open, months };
}

/** 日ごとの tbody を並べた表。同じ日は 1 つの tbody に、1 行は「日 × 道具」で、出典は CHECKED_NAMES 個まで名前を並べ、残りは数 */
function checkedTable(days, label, indent) {
  const body = days.map((d) => {
    const trs = [`${indent}    <tr><th colspan="2" scope="colgroup"><time datetime="${d.date}">${d.date}</time></th></tr>`];
    for (const l of d.lines) {
      const shown = l.sources.slice(0, CHECKED_NAMES).map((s) => `<a href="${esc(s.url)}">${esc(s.name)}</a>`).join('、');
      const rest = l.sources.length - CHECKED_NAMES;
      trs.push(`${indent}    <tr><th scope="row"><a href="${esc(l.path)}">${esc(l.tool)}</a></th><td>${shown}${rest > 0 ? `、ほか ${rest} 件` : ''}</td></tr>`);
    }
    return `${indent}  <tbody>\n${trs.join('\n')}\n${indent}  </tbody>`;
  }).join('\n');
  return `${indent}<table class="ck" aria-labelledby="${label}">
${indent}  <thead><tr><th scope="col">道具</th><th scope="col">出典</th></tr></thead>
${body}
${indent}</table>`;
}

/** 区間の中身。行が無ければ ''（見出しも出さない）。新しい日は開いた表、それより前は月ごとの <details>（script は使わない。畳んだ中の字も HTML に在る） */
export function checkedHtml(rows) {
  if (!rows.length) return '';
  const { open, months } = checkedDays(rows);
  const folded = months.map((m) => {
    const [y, mo] = m.ym.split('-').map(Number);
    const lines = m.days.reduce((s, d) => s + d.lines.length, 0);
    return `      <details class="ck-month">
        <summary id="ck-${m.ym}">${y}年${mo}月（${m.days.length} 日・${lines} 行）</summary>
${checkedTable(m.days, `ck-${m.ym}`, '        ')}
      </details>`;
  });
  return `
      <h2 id="checked-h">出典を確かめた日</h2>
${[checkedTable(open, 'checked-h', '      '), ...folded].join('\n')}
      `;
}

/** /updates/ の checked の区間を書き換える */
export function fillChecked(html, rows) {
  const a = html.indexOf(CK_BEGIN), b = html.indexOf(CK_END);
  if (a < 0 || b < a) throw new Error('updates/index.html に ' + CK_BEGIN + ' 〜 ' + CK_END + ' が無い');
  return html.slice(0, a + CK_BEGIN.length) + checkedHtml(rows) + html.slice(b);
}

export function fill(html, rows) {
  const a = html.indexOf(BEGIN), b = html.indexOf(END);
  if (a < 0 || b < a) throw new Error('updates/index.html に ' + BEGIN + ' 〜 ' + END + ' が無い');
  return html.slice(0, a) + updatesHtml(rows) + html.slice(b + END.length);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const site = process.env.UPDATES_SITE_DIR;
  if (!site) { console.error('UPDATES_SITE_DIR（配信フォルダ）を指定してください'); process.exit(2); }
  const { pages } = JSON.parse(readFileSync(join(ROOT, 'data', 'pages.json'), 'utf8'));
  const readGuide = (p) => { const f = join(site, ...p.split('/').filter(Boolean)); return existsSync(f) ? readFileSync(f, 'utf8') : null; };
  const rows = updateRows(pages, readGuide);
  const target = join(site, 'updates', 'index.html');
  if (existsSync(target)) {
    const ck = checkedRows(pages, readGuide);   // readGuide は配信フォルダの中の道を読むだけ（guide.html に限らない）
    writeFileSync(target, fillChecked(fill(readFileSync(target, 'utf8'), rows), ck));
    console.log(`更新情報: ${rows.length} 行を /updates/ に差し込んだ（最新 ${rows[0]?.date ?? '—'}）`);
    console.log(`出典を確かめた日: ${checkedLines(ck).length} 行（日 × 道具。出典 ${ck.length} 件）・${new Set(ck.map((r) => r.date)).size} 日（${ck.at(-1)?.date ?? '—'} 〜 ${ck[0]?.date ?? '—'}）を /updates/ に差し込んだ`);
    const { open, months } = checkedDays(ck);
    console.log(`  開いて出す: ${open.length} 日・${open.reduce((s, d) => s + d.lines.length, 0)} 行。畳む: ${months.map((m) => `${m.ym} ${m.days.length} 日・${m.days.reduce((s, d) => s + d.lines.length, 0)} 行`).join('、') || 'なし'}`);
  } else console.log('更新情報: /updates/ が配信フォルダに無いので /updates/ は書かない');
  const top = join(site, 'index.html');
  const kf = join(site, 'seido-keisan', 'data', 'kaitei.json');
  let items = null;
  try { const j = JSON.parse(readFileSync(kf, 'utf8')); if (Array.isArray(j.items)) items = j.items; } catch { /* 読めなければ段ごと出さない */ }
  writeFileSync(top, fillNext(fillTop(readFileSync(top, 'utf8'), rows), items));
  console.log(`更新の記録: 上から ${Math.min(rows.length, UPDATES_ROWS)} 行をトップに差し込んだ`);
  console.log(items ? `これからの改定: ${nextKaitei(items).length} 件をトップに差し込んだ` : `これからの改定: ${kf} が読めないので段ごと出さない`);
}
