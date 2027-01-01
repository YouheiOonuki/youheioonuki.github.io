// 道具のページの「関連するツール」を、組み上がった配信フォルダの各ページに差し込む。
// 中身は data/near.json（手で選ぶ）。載せてよいのは「その道具の結果を、次に使う」道具だけで、1 ページ MAX_ITEMS 本まで。使い道は use に書く（画面には出さない）。
// 合う道具が無いページは near.json に書かない。書いていないページには見出しごと何も出さない（節や近さで埋めない）。名前と一言は data/pages.json から取る。
// 置き場は「この道具について」の直前。無ければ、余白の枠の中の末尾（.v3-end の直前、.v3-table は枠を閉じる </div> の直前）、その枠も無いページは </main> の直前。押した数は near.js が near_click で数える（文は送らない）。
// 下へ送れない全画面のページ（<body> に data-fullscreen。そのページが名乗る）の画面には入れない（yorozu-plans QUEUE Q-564）。使い方には入れる。
// 同じ物を、その道具の使い方（同じフォルダの guide.html と guide-*.html の全部）にも本文の末尾（</main> の直前、フッターの前）に差し込む（ROADMAP 7.170 D460・D897）。
// build.ps1 が build-agent.mjs と同じように呼ぶ: NEAR_SITE_DIR=<dist> node tools/build-near.mjs
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc } from './common/share-stub.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MARK = 'data-near-block';
export const MAX_ITEMS = 2;

/** 関連するツールの欄の HTML（items が空なら ''） */
export function nearBlock(items, lang = 'ja') {
  if (!items || !items.length) return '';
  const en = lang === 'en';
  const li = items.map((n) => `<li><a href="${esc(n.url)}" data-near-link>${esc(n.title)}</a>${n.note ? `<span>${esc(n.note)}</span>` : ''}</li>`).join('');
  return `<section class="yz-near no-print" ${MARK} aria-labelledby="yz-near-h"><h2 id="yz-near-h">${en ? 'Related tools' : '関連するツール'}</h2><ul>${li}</ul></section>` +
    '<script src="/near.js" defer></script>';
}

// 欄の見た目。<style> は <section> の中に置けない（HTML の妥当性、Q-088）ので、injectNear が <head> の終わりに入れる
export const NEAR_STYLE = '<style data-near-style>.yz-near{margin:var(--sp-6,1.5rem) 0}.yz-near h2{font-size:var(--fs-m,1rem);margin:0 0 var(--sp-1,.25rem)}.yz-near ul{list-style:none;margin:0;padding:0}' +
  '.yz-near li{border-top:1px solid var(--border,color-mix(in srgb,currentColor 25%,transparent))}.yz-near a{display:inline-flex;align-items:center;min-height:44px;font-weight:700}' +
  '.yz-near span{display:block;margin:-6px 0 6px;font-size:var(--fs-s,.875rem);color:var(--muted,color-mix(in srgb,currentColor 75%,transparent))}' +
  // 色を決めていないページ（ピアノ・ドラムなど）では、ブラウザーの青でなく本文の色
  ':where(.yz-near a){color:inherit}' +
  // <main> の直下に入るページ（枠を持たないトップなど）の左右の余白
  'main:is(.v3-top,.v3-tool,.v3-make,.v3-table)>.yz-near{padding-inline:var(--gut,1rem)}</style>';

// .v3-table は .v3-end を持たず、<main> の最後の子の <div> が余白の枠なので、その </div> の直前
const TABLE_END = /<\/div>\s*<\/main>/;
const SCREEN_ANCHORS = ['<!-- about-tool:', '<details class="about-tool', '<div class="v3-end">', (html) => /<main\b[^>]*\bclass="v3-table"/.test(html) ? html.search(TABLE_END) : -1, '</main>'];
export const GUIDE_ANCHORS = ['</main>'];

/** ページの HTML に欄を差し込む（見た目の <style> は </head> の直前）。既にあれば・置き場（</head> と anchors のどれか）が無ければそのまま。anchors は置き場の候補（前から順に。字か、位置を返す関数） */
export function injectNear(html, items, lang = 'ja', anchors = SCREEN_ANCHORS) {
  const block = nearBlock(items, lang);
  const head = html.indexOf('</head>');
  if (!block || head < 0 || html.includes(MARK)) return html;
  for (const a of anchors) {
    const i = typeof a === 'function' ? a(html) : html.indexOf(a);
    if (i >= head) return html.slice(0, head) + NEAR_STYLE + '\n' + html.slice(head, i) + block + '\n' + html.slice(i);
  }
  return html;
}

/** 使い方のファイルか（同じフォルダの guide.html と guide-*.html。D897） */
export const isGuideFile = (name) => /^guide(?:-[^/]+)?\.html$/.test(name);

/** near.json の 1 行（[{ url, use }]）に、pages.json の名前と一言を付ける。決まり（1〜MAX_ITEMS 本・use が在る・自分でない・同じ言語の一覧に在る）に外れたら止める */
export function nearItems(path, list, pages) {
  const ja = pages.pages || [], en = (pages.en && pages.en.pages) || [];
  const pool = ja.some((p) => p.path === path) ? ja : en.some((p) => p.path === path) ? en : null;
  if (!pool) throw new Error(`near.json: ${path} が pages.json に無い`);
  if (!list.length || list.length > MAX_ITEMS) throw new Error(`near.json: ${path} は 1〜${MAX_ITEMS} 本（合う道具が無ければ行ごと消す）`);
  return list.map(({ url, use }) => {
    const p = pool.find((x) => x.path === url);
    if (!p || url === path) throw new Error(`near.json: ${path} の ${url} が同じ言語の一覧に無いか、自分`);
    if (!use) throw new Error(`near.json: ${path} の ${url} に use（結果をどう使うか）が無い`);
    return { url, title: p.title, note: p.note || '' };
  });
}

/** 開きタグの <body …> に data-fullscreen が在るか（下へ送れない全画面のページの名乗り。yorozu-plans QUEUE 条件 28・Q-564） */
const isFullscreen = (html) => /<body\b[^>]*\sdata-fullscreen[\s=>/]/.test(html);

/** 道具の画面に欄を差し込む。全画面のページ（data-fullscreen）は下へ送っても欄に届かないので、入った物をそのまま返す */
export function injectScreen(html, items, lang = 'ja') {
  return isFullscreen(html) ? html : injectNear(html, items, lang, SCREEN_ANCHORS);
}

/** 配信フォルダ site の各ページに差し込む（near は near.json の near、pages は pages.json）。数を返す */
export function buildNear(site, near, pages) {
  const en = new Set(((pages.en && pages.en.pages) || []).map((p) => p.path));
  let done = 0, missing = 0, noPlace = 0, guides = 0, full = 0;
  for (const [path, list] of Object.entries(near)) {
    const items = nearItems(path, list, pages);
    const dir = join(site, ...path.split('/').filter(Boolean));
    const f = join(dir, 'index.html');
    if (!existsSync(f)) { missing++; continue; }
    const lang = en.has(path) ? 'en' : 'ja';
    const before = readFileSync(f, 'utf8');
    const after = injectScreen(before, items, lang);
    if (after !== before) { writeFileSync(f, after); done++; }
    else if (isFullscreen(before)) full++;   // 画面には入れず、使い方には入れる
    else { noPlace++; continue; }
    for (const name of readdirSync(dir).filter(isGuideFile).sort()) {
      const g = join(dir, name);
      const gb = readFileSync(g, 'utf8'), ga = injectNear(gb, items, lang, GUIDE_ANCHORS);
      if (ga !== gb) { writeFileSync(g, ga); guides++; }
    }
  }
  return { done, guides, missing, full, noPlace };
}

function main() {
  const site = process.env.NEAR_SITE_DIR;
  if (!site) throw new Error('NEAR_SITE_DIR（配信フォルダ）が無い');
  const near = JSON.parse(readFileSync(join(ROOT, 'data', 'near.json'), 'utf8')).near;
  const pages = JSON.parse(readFileSync(join(ROOT, 'data', 'pages.json'), 'utf8'));
  const { done, guides, missing, full, noPlace } = buildNear(site, near, pages);
  console.log(`関連するツール: ${done} ページに差し込んだ（使い方に ${guides}。ファイル無し ${missing}、全画面で画面に入れない ${full}、置き場なし・済み ${noPlace}）`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
