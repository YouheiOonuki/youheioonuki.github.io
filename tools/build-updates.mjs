// 更新情報（/updates/。yorozu-plans QUEUE Q-018）の一覧と、トップの「更新情報」（その上から UPDATES_ROWS 件）を、組み上がった配信フォルダから作って差し込む。
// トップの区間（<!-- top:updates:begin --> 〜 end）は repo の index.html では空（build-top.mjs は印だけを書く）。中身はここで /updates/ と同じ行から入れる
// 行は 3 種類: data/pages.json の公開日（「公開」）、pages.json の ended（終わったツール）、各ページの使い方（guide.html）の「更新履歴」（id="changelog"）の最新の 1 行。
// 日付の新しい順に、組み立ての日（JST）から RECENT_DAYS 日以内の行を全部。それが MIN_ROWS 行に足りない時だけ、古い行で MIN_ROWS 行まで足す（yorozu-plans D1959）。英語のページ（/en/ の下）は入れない。道具の変更は手で書かない（その道具の更新履歴が正本）。
// build.ps1 が build-near.mjs と同じように呼ぶ: UPDATES_SITE_DIR=<dist> node tools/build-updates.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc } from './common/share-stub.mjs';

/** 表の中の数と単位（esc を通した字）を、折れない印で包む */
export const nb = (s) => s.replace(/\d[\d,.]*\s?(?:[万億]\s?)?(?:円|人|歳|か月|年|月|日|%|kWh)/g, '<span class="v3-nb">$&</span>');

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

/** 一覧の行（新しい順。date から RECENT_DAYS 日以内は全部、足りなければ MIN_ROWS 行まで）。pages・ended: data/pages.json の pages・ended（ended の行は url と name が空）。readGuide(path) → guide.html の中身か null */
export function updateRows(pages, readGuide, date = new Date(), ended = []) {
  const rows = ended.map((e) => ({ date: e.date, url: '', name: '', what: e.what }));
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
  const li = rows.map((r) => `        <li><time datetime="${r.date}">${r.date}</time> ${r.url ? `<a href="${esc(r.url)}">${esc(r.name)}</a>: ` : ''}${esc(r.what)}</li>`).join('\n');
  return `${BEGIN}\n      <ul class="updates-list">\n${li}\n      </ul>\n      ${END}`;
}

// ---- トップの「更新情報」（/updates/ と同じ行の上から UPDATES_ROWS 件）----
export const UPDATES_ROWS = 5;
const TOP_BEGIN = '<!-- top:updates:begin -->';
const TOP_END = '<!-- top:updates:end -->';
/** トップに出す行: 使える事が増えた・計算が替わった物だけ。字の大きさ・例の出し方・説明やリンクの直しは /updates/ にだけ出す */
export const forTop = (r) => r.what === '公開' || (r.url !== '' && /足し|追加|(られる|できる|選べる|出す|見せる)よう|分にした|の値に|変更|表示$/.test(r.what) && !/開いた|例[のをが]|リンク|字を|説明|前提|出典|案内/.test(r.what));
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

const jstYmd = (d) => d.toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });   // YYYY-MM-DD

export function fill(html, rows) {
  const a = html.indexOf(BEGIN), b = html.indexOf(END);
  if (a < 0 || b < a) throw new Error('updates/index.html に ' + BEGIN + ' 〜 ' + END + ' が無い');
  return html.slice(0, a) + updatesHtml(rows) + html.slice(b + END.length);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const site = process.env.UPDATES_SITE_DIR;
  if (!site) { console.error('UPDATES_SITE_DIR（配信フォルダ）を指定してください'); process.exit(2); }
  const { pages, ended } = JSON.parse(readFileSync(join(ROOT, 'data', 'pages.json'), 'utf8'));
  const readGuide = (p) => { const f = join(site, ...p.split('/').filter(Boolean)); return existsSync(f) ? readFileSync(f, 'utf8') : null; };
  const rows = updateRows(pages, readGuide, new Date(), ended);
  const target = join(site, 'updates', 'index.html');
  if (existsSync(target)) {
    writeFileSync(target, fill(readFileSync(target, 'utf8'), rows));
    console.log(`更新情報: ${rows.length} 行を /updates/ に差し込んだ（最新 ${rows[0]?.date ?? '—'}）`);
  } else console.log('更新情報: /updates/ が配信フォルダに無いので /updates/ は書かない');
  const top = join(site, 'index.html');
  writeFileSync(top, fillTop(readFileSync(top, 'utf8'), rows));
  console.log(`トップの更新情報: ${Math.min(rows.filter(forTop).length, UPDATES_ROWS)} 行をトップに差し込んだ`);
}
