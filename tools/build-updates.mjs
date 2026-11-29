// 更新情報（/updates/。yorozu-plans QUEUE Q-018）の一覧と、トップの「更新の記録」（その上から UPDATES_ROWS 件）を、組み上がった配信フォルダから作って差し込む。
// トップの区間（<!-- top:updates:begin --> 〜 end）は repo の index.html では空（build-top.mjs は印だけを書く）。中身はここで /updates/ と同じ行から入れる
// 行は 2 種類: data/pages.json の公開日（「公開」）と、各ページの使い方（guide.html）の「更新履歴」（id="changelog"）の最新の 1 行。
// 日付の新しい順に LIMIT 行。英語のページ（/en/ の下）は入れない。手で書いた行は持たない（どの道具の更新履歴が正本）。
// 同じ回にトップの「これからの改定」（<!-- top:next:begin --> 〜 end。repo では空）も入れる: 配信フォルダの seido-keisan/data/kaitei.json の items のうち、今日（JST）より後の 3 件
// build.ps1 が build-near.mjs と同じように呼ぶ: UPDATES_SITE_DIR=<dist> node tools/build-updates.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc } from './common/share-stub.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const LIMIT = 12;   // intro 型の 600 字（QUEUE Q-018）に地の文と合わせて収まる行数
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

/** 一覧の行（新しい順、LIMIT 行）。pages: data/pages.json の pages。readGuide(path) → guide.html の中身か null */
export function updateRows(pages, readGuide) {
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
  return rows.slice(0, LIMIT);
}

function updatesHtml(rows) {
  const li = rows.map((r) => `        <li><time datetime="${r.date}">${r.date}</time> <a href="${esc(r.url)}">${esc(r.name)}</a>: ${esc(r.what)}</li>`).join('\n');
  return `${BEGIN}\n      <ul class="updates-list">\n${li}\n      </ul>\n      ${END}`;
}

// ---- トップの「更新の記録」（/updates/ と同じ行の上から UPDATES_ROWS 件）----
export const UPDATES_ROWS = 5;
const TOP_BEGIN = '<!-- top:updates:begin -->';
const TOP_END = '<!-- top:updates:end -->';
export function updatesSection(rows, base = './') {
  const li = rows.map((r) => `        <li><time datetime="${r.date}">${r.date}</time> <a href="${base}${esc(r.url.slice(1))}">${esc(r.name)}</a> <span class="yt-note">${esc(r.what)}</span></li>`).join('\n');
  return `
    <section class="yt-sec" id="new" aria-labelledby="new-h">
      <div class="yt-head"><h2 id="new-h">更新の記録</h2><a href="${base}updates/">更新情報</a></div>
      <ul class="yt-rows yt-log">
${li}
      </ul>
    </section>
    `;
}
/** トップ（index.html）の top:updates の区間を、rows の上から UPDATES_ROWS 件で書き換える */
export function fillTop(html, rows) {
  const a = html.indexOf(TOP_BEGIN), b = html.indexOf(TOP_END);
  if (a < 0 || b < a) throw new Error('index.html に ' + TOP_BEGIN + ' 〜 ' + TOP_END + ' が無い');
  return html.slice(0, a + TOP_BEGIN.length) + updatesSection(rows.slice(0, UPDATES_ROWS), './') + html.slice(b);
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
export function fillNext(html, items, date = new Date()) {
  const a = html.indexOf(NEXT_BEGIN), b = html.indexOf(NEXT_END);
  if (a < 0 || b < a) throw new Error('index.html に ' + NEXT_BEGIN + ' 〜 ' + NEXT_END + ' が無い');
  return html.slice(0, a + NEXT_BEGIN.length) + nextHtml(items, date, './') + html.slice(b);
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
    writeFileSync(target, fill(readFileSync(target, 'utf8'), rows));
    console.log(`更新情報: ${rows.length} 行を /updates/ に差し込んだ（最新 ${rows[0]?.date ?? '—'}）`);
  } else console.log('更新情報: /updates/ が配信フォルダに無いので /updates/ は書かない');
  const top = join(site, 'index.html');
  const kf = join(site, 'seido-keisan', 'data', 'kaitei.json');
  let items = null;
  try { const j = JSON.parse(readFileSync(kf, 'utf8')); if (Array.isArray(j.items)) items = j.items; } catch { /* 読めなければ段ごと出さない */ }
  writeFileSync(top, fillNext(fillTop(readFileSync(top, 'utf8'), rows), items));
  console.log(`更新の記録: 上から ${Math.min(rows.length, UPDATES_ROWS)} 行をトップに差し込んだ`);
  console.log(items ? `これからの改定: ${nextKaitei(items).length} 件をトップに差し込んだ` : `これからの改定: ${kf} が読めないので段ごと出さない`);
}
