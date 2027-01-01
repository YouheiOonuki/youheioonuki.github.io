// ジャンルのページ（/tamesu/ /atsumari/ /ongaku/ /gakko/ /hoshi/）と、どの頁にも置くジャンルの帯。総合のトップ（top3.mjs）の帯と同じ色・形・字で始まり、その下に、そのジャンルの道具を全部、まとまりごとに並べる
// 押せる物はリンクだけ（その場で動く部品は置かない）。使い方: node tools/top/genre.mjs … 5 枚と sitemap.xml を書く。税の入口の帯は node tools/build-top.mjs がここの関数で作る
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figs } from './top3.mjs';
import { PUBLISHED, SITE, GENRES, UNDER } from './genres.mjs';
export { GENRES, UNDER };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const pages = JSON.parse(readFileSync(join(ROOT, 'data/pages.json'), 'utf8')).pages;
const page = (path) => { const p = pages.find((x) => x.path === path); if (!p) throw new Error(path + ' が pages.json に無い'); return p; };
const name = (path) => { const p = page(path); return p.name || p.short || p.title.replace(/（[^）]*）/g, '').trim(); };
const link = (base, path, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${base}${path.slice(1)}">${esc(name(path))}</a>`;

// 検索と共有に出す 1 文: そのページに並ぶ道具
export const DESC = {
  hoshi: '今夜の星空、プラネタリウム、月の出入り、天文カレンダー、星座図鑑、星座早見盤、ギリシャ神話と星座の由来、生まれた日の星空ポスター。星空を見る・調べるツールです。',
  ongaku: 'メトロノーム、ブラウザで弾けるピアノ、ドラムマシン、ギターのカポ・移調の計算、メタルの系図。音楽の練習と調べものに使うツールを、ブラウザでそのまま使えます。',
  atsumari: 'ルーレット、ビンゴの抽選、あみだくじ、早押しボタン、割り勘、日程調整、席替え、班分け、当番表、旅のしおり。集まりの幹事が使うツールを、ブラウザでそのまま使えます。',
  tamesu: 'あみだくじ、くっつけ惑星、戦術パズル、雪の結晶メーカーなどのゲームと、波の干渉、日食と月食、倍音のシミュレーション。反射神経テストと老眼チェックも。ブラウザでそのまま使えます。',
  gakko: '国旗・都道府県・元素記号・歴史年号のクイズ、計算や漢字の学習プリント、九九、暗記カード、ふりがな、今夜の星空と星座図鑑、内申点と出席日数の計算。ブラウザでそのまま使えます。',
};
/** sitemap.xml の、ジャンルの 6 枚の区間を PUBLISHED に合わせる */
export function sitemapWith(xml, on = PUBLISHED) {
  const bare = xml.replace(/  <!-- genre:begin -->[\s\S]*?<!-- genre:end -->\r?\n/, '');
  if (!on) return bare;
  const rows = Object.keys(DESC).map((d) => `  <url>\n    <loc>${SITE}${d}/</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`).join('');
  return bare.replace('</urlset>', `  <!-- genre:begin -->\n${rows}  <!-- genre:end -->\n</urlset>`);
}

// まとまりに足す行（data/genre-more.json）。1 行足して node tools/top/genre.mjs を回すと、そのジャンルの頁に出る
const MORE = JSON.parse(readFileSync(join(ROOT, 'data/genre-more.json'), 'utf8')).rows;
const WEDGE = ['#ffc71f', '#15151a', '#ffc71f', '#ffffff'];
const wedge = (i, n, r) => { const a = (i / n - 0.25) * 2 * Math.PI, b = ((i + 1) / n - 0.25) * 2 * Math.PI; return `M0 0L${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(r * Math.cos(b)).toFixed(1)} ${(r * Math.sin(b)).toFixed(1)}Z`; };
// 帯の枠の中の、そのジャンルの面を小さく切った物
const BIT = {
  ongaku: '<svg viewBox="0 0 48 40"><path fill="#fff" d="M0 0h15v40H0zM16.500 0h15v40h-15zM33 0h15v40H33z"/><path fill="#14181b" d="M11 0h9v24h-9zM28 0h9v24h-9z"/></svg>',
  atsumari: `<svg viewBox="-20 -20 40 40">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path stroke="#14181b" stroke-width="1" fill="${WEDGE[i % 4]}" d="${wedge(i, 8, 18)}"/>`).join('')}</svg>`,
  tamesu: '<svg viewBox="0 0 40 40"><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M6 4c4 5-4 11 0 16s-4 11 0 16M20 4c4 5-4 11 0 16s-4 11 0 16M34 4c4 5-4 11 0 16s-4 11 0 16M7 14h12M21 27h12"/><path fill="none" stroke="#15151a" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round" d="M6 4c2.500 3.500 1 7 0 10h13.500c-2 4-1.500 9 1.500 13h12c1.500 3 1.500 6 1 9"/></svg>',
  gakko: '<svg viewBox="0 0 44 40"><g fill="#fff" stroke="#15151a" stroke-width="2.500" stroke-linejoin="round"><path transform="rotate(-14 14 22)" d="M5 8h18v28H5z"/><path d="M15 5h18v28H15z"/></g><path transform="rotate(12 32 22)" fill="#100e3d" stroke="#15151a" stroke-width="2.500" stroke-linejoin="round" d="M24 8h18v28H24z"/><circle cx="24" cy="19" r="5" fill="#e0412a"/></svg>',
  okane: '<svg viewBox="0 0 48 40"><path fill="none" stroke="#fff" stroke-width="2" d="M1 4h46v32H1zM1 14h46M1 25h46M17 4v21M32 4v21"/><path fill="#fff" d="M5 29h38v3H5z"/></svg>',
};
/** ジャンルの帯。どの頁にも同じ形で置く。cur は今いるジャンル（総合は ''） */
const BREAK = { atsumari: 'イベント・<wbr>幹事', tamesu: 'あそぶ・<wbr>ためす' };   // 帯の幅が足りない時に折る所
export const navHtml = (cur, base) => `<nav class="g-nav" aria-label="ジャンル">${GENRES.map(([id, n, href]) => `<a class="g-${id}" href="${base}${href}"${id === cur ? ' aria-current="page"' : ''}><span><b>${BREAK[id] || n}</b></span><i aria-hidden="true">${BIT[id]}</i></a>`).join('')}</nav>`;

// ジャンルのトップの終わりに置く、場面が続く隣（2 つまで）。[ジャンル, 道具]
const NEXT = { hoshi: [['gakko', '/hoshizora-sanpo/hayamiban/']], ongaku: [['tamesu', '/tameshite/hansha/']], atsumari: [['tamesu', '/tameshite/hansha/']], gakko: [['atsumari', '/quiz-hiroba/hayaoshi/']], okane: [['gakko', '/gakko-keisan/naishin/']] };
export const nextHtml = (id, base) => `<nav class="g-next" aria-label="隣のジャンル">${NEXT[id].map(([g, p]) => { const [, n, href] = GENRES.find((x) => x[0] === g); return `<div class="g-${g}"><a class="g-to" href="${base}${href}"><i aria-hidden="true">${BIT[g]}</i>${n}</a>${link(base, p)}</div>`; }).join('')}</nav>`;

// ---- 頁の型（頭・帯・脚は同じ） ----
const top = readFileSync(join(ROOT, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
function shell({ id, dir, title, main }) {
  const full = `${title}のツール`;
  const base = dir ? '../' : './';
  const style = top.slice(top.indexOf('  <style>'), top.indexOf('</style>') + 8);
  const head = top.slice(top.indexOf('  <header class="v3-head">'), top.indexOf('</header>') + 9)
    .replace(' aria-current="page"', '').replace('data-base="./"', 'data-base="/" data-lazy').replaceAll('href="./', `href="${base}`);
  const foot = top.slice(top.indexOf('  <footer class="v3-foot">'), top.indexOf('</footer>') + 9).replaceAll('href="./', `href="${base}`);
  return `<!DOCTYPE html>
<html lang="ja" data-genre="${id}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${full}｜yorozu-craft</title>
  <meta name="description" content="${esc(DESC[id])}">
  <meta name="robots" content="${PUBLISHED ? 'index, follow' : 'noindex'}">
  <link rel="canonical" href="${SITE}${dir}/">
  <meta property="og:title" content="${full}｜yorozu-craft">
  <meta property="og:description" content="${esc(DESC[id])}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE}${dir}/">
  <meta property="og:site_name" content="yorozu-craft">
  <meta property="og:locale" content="ja_JP">
  <meta property="og:image" content="${SITE}og-image.png">
  <meta name="twitter:card" content="summary">
  <meta name="google-adsense-account" content="ca-pub-5375267956079717">
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="icon" href="${base}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
${style}
  <link rel="stylesheet" href="${base}skin-v3.css">
  <link rel="stylesheet" href="${base}top3-font.css">
  <link rel="stylesheet" href="${base}top3.css">
  <link rel="stylesheet" href="${base}genre.css">
</head>
<body>
${head}
  ${navHtml((UNDER.find((u) => u[0] === id) || [])[3] || id, base)}
  <main id="main">
${main}
  </main>${NEXT[id] ? `
  ${nextHtml(id, base)}` : ''}
${foot}
  <script src="${base}screen-v3.js"></script>
  <!-- Cloudflare Web Analytics（Cookie を使わないアクセス解析） --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "b79bf821e1fd4b6683866d493b1de426"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

// ---- 頁の中身 ----
// まとまりごとの道具。'/道/' は data/pages.json の頁、data/genre-more.json の行は group にまとまりの名前を書く。どのまとまりにも無い道具が在ると止まる
export const GROUPS = {
  tamesu: [['あそぶ', []], ['シミュレーション', []], ['ためす', ['/tameshite/hansha/', '/tameshite/roogan/', '/tameshite/']], ['ファイアーエムブレム', []]],   // ファイアーエムブレムは最後の独立したまとまり（外しても、ほかの並びは変わらない）
  atsumari: [['くじ・抽選', ['/web-roulette/', '/bingo/', '/web-roulette/amida/', '/web-roulette/odai/']], ['会場で使う', ['/quiz-hiroba/hayaoshi/', '/otasuke/tokei/']], ['席・班・当番', ['/sekigae/', '/toban/group/', '/toban/']], ['お金・日程', ['/easy-split/', '/easy-split/quick/', '/nittei-kouho/', '/tabi-shiori/']]],
  ongaku: [['', ['/web-metronome/', '/web-metronome/piano/', '/web-metronome/drum/', '/web-metronome/capo/']]],
  gakko: [
    ['クイズ', ['/quiz-hiroba/kokki/', '/todofuken-quiz/', '/quiz-hiroba/genso/', '/quiz-hiroba/nengo/', '/quiz-hiroba/showa/', '/quiz-hiroba/']],
    ['プリント', ['/gakushu-print/', '/gakushu-print/kuku/', '/gakushu-print/anki/', '/gakushu-print/angou/', '/gakushu-print/booklet/', '/unplugged/', '/furigana/']],
    ['星空', 'hoshi'],
    ['読む・調べる', ['/otasuke/kigo/', '/gengo/nenpyo/', '/gengo/gakunen/']],
    ['学校の計算', ['/gakko-keisan/', '/gakko-keisan/naishin/', '/gakko-keisan/shusseki/', '/gakko-keisan/atonannichi/']],
  ],
  hoshi: [['今夜の空', ['/hoshizora-sanpo/', '/hoshizora-night/', '/hoshizora-sanpo/tsuki/', '/hoshizora-sanpo/calendar/']], ['星座', ['/hoshizora-sanpo/zukan/', '/hoshizora-sanpo/hayamiban/', '/hoshizora-sanpo/shinwa/', '/hoshizora-sanpo/shinwa/seiza/']], ['つくる・読む', ['/hoshizora-night/poster/']]],
};
// data/pages.json に一言（note）が無い頁の添え書き（頁の題から）
const NOTE = { '/tameshite/hansha/': '緑になったら押す', '/web-metronome/capo/': 'ギターのコード変換', '/hoshizora-sanpo/tsuki/': '時刻と方角', '/hoshizora-night/poster/': '生まれた日の星空', '/quiz-hiroba/nengo/': '日本の歴史', '/quiz-hiroba/genso/': '118 の元素' };
const SECTION = { tamesu: 'tamesu', atsumari: 'atsumari', ongaku: 'oto', gakko: 'gakko', hoshi: 'hoshi' };   // ジャンル → data/pages.json の節
const TITLE = Object.fromEntries([...GENRES, ...UNDER].map(([id, n]) => [id, n]));

/** そのジャンルのまとまりと行（[{ name, under, rows: [{ href, name, note }] }]）。pages.json の節の頁と genre-more.json の行を、全部どこかに入れる */
export function groupsOf(id, base, list = pages, more = MORE) {
  const row = (path) => { const p = list.find((x) => x.path === path); if (!p) throw new Error(path + ' が pages.json に無い'); return { href: base + path.slice(1), name: p.name || p.short || p.title.replace(/（[^）]*）/g, '').trim(), note: p.note || NOTE[path] || '', path }; };
  const out = GROUPS[id].map(([name, paths]) => (typeof paths === 'string' ? { name, under: paths, rows: groupsOf(paths, base, list, more).flatMap((g) => g.rows) } : { name, rows: paths.map(row) }));
  for (const r of more.filter((x) => x.genre === id)) {
    const g = out.find((x) => x.name === (r.group || out[out.length - 1].name) && !x.under);
    if (!g) throw new Error(`data/genre-more.json の ${r.url}: まとまり「${r.group}」が ${id} に無い`);
    g.rows.push(r.url.startsWith('/') ? row(r.url) : { href: r.url, name: r.name, note: r.note || '', path: r.url });
  }
  const have = new Set(out.flatMap((g) => g.rows.map((r) => r.path)));
  const lost = list.filter((p) => p.section === SECTION[id] && !have.has(p.path)).map((p) => p.path);
  if (lost.length) throw new Error(`${id} のまとまり（tools/top/genre.mjs の GROUPS）に無い頁: ${lost.join(' ')}`);
  return out;
}

export function genrePage(id) {
  const b = '../', up = UNDER.find((u) => u[0] === id), gs = groupsOf(id, b);
  const li = (r) => `<li><a href="${esc(r.href)}">${esc(r.name)}</a>${r.note ? `<span>${esc(r.note)}</span>` : ''}</li>`;
  const sec = (g, i) => {
    const u = g.under && UNDER.find((x) => x[0] === g.under);
    const h = g.name ? `<h2 id="gp-${i}">${u ? `<a href="${b}${u[2]}">${esc(g.name)}</a>` : esc(g.name)}</h2>` : '';
    return `    <section class="gp-sec${u ? ` gp-${u[0]}` : ''}" ${g.name ? `aria-labelledby="gp-${i}"` : `aria-label="${esc(TITLE[id])}のツール"`}><div class="gp-in">${h}
      <ul class="gp-list">${g.rows.map(li).join('')}</ul></div></section>`;
  };
  return shell({ id, dir: id, title: TITLE[id], main: `    <section class="t3-band t3-${id} gp-head" aria-labelledby="gp-h">
      <div class="t3-pic" aria-hidden="true">${figs()[id].lg}</div>
      <div class="t3-in">${up ? `<p class="gp-up"><a href="${b}${GENRES.find((g) => g[0] === up[3])[2]}">${esc(TITLE[up[3]])}</a></p>` : ''}<h1 id="gp-h">${esc(TITLE[id])}</h1></div>
    </section>
${gs.map(sec).join('\n')}` });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const d of Object.keys(GROUPS)) writeFileSync(join(ROOT, d, 'index.html'), genrePage(d));
  writeFileSync(join(ROOT, 'sitemap.xml'), sitemapWith(readFileSync(join(ROOT, 'sitemap.xml'), 'utf8')));
  console.log(`書いた: ${Object.keys(GROUPS).join('/ ')}/`);
}
