// ジャンルで分けるトップ: ジャンルの帯・総合のトップ・星空（/hoshi/）・音楽（/ongaku/）。残りの 5 つ（/it/ /atsumari/ /gakko/ /kazoku/ /tamesu/）の中身は five.mjs
// 使い方: node tools/top/genre.mjs … 星空・音楽・下絵の頁を書く。総合のトップと税の入口は node tools/build-top.mjs がここの関数で作る
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { parts, loadLive, SIBLINGS } from './live.mjs';
import * as five from './five.mjs';
import { PUBLISHED, SITE, GENRES } from './genres.mjs';
export { GENRES };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const stars = JSON.parse(readFileSync(join(ROOT, 'sky-stars.json'), 'utf8'));
const pages = JSON.parse(readFileSync(join(ROOT, 'data/pages.json'), 'utf8')).pages;
const page = (path) => { const p = pages.find((x) => x.path === path); if (!p) throw new Error(path + ' が pages.json に無い'); return p; };
const name = (path) => { const p = page(path); return p.name || p.short || p.title.replace(/（[^）]*）/g, '').trim(); };
const link = (base, path, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${base}${path.slice(1)}">${esc(name(path))}</a>`;

// 検索と共有に出す 1 文: そのジャンルのページで、開いた時に動いている物（企画書 136 の 5 章）
export const DESC = {
  hoshi: '東京の今夜の星空を、夕方から翌朝まで動かして見られます。札幌や那覇にも替えられます。月と惑星が見える時刻と方角、15日分の月の形、次の満月や流星群までの日数、12の星座も。',
  ongaku: '画面の鍵盤を弾くと五線に音符が出ます。ドラムマシン、メトロノーム、ギターのカポ・移調の計算も、同じページで音を出して使えます。',
  atsumari: 'ビンゴの抽選、ルーレット、あみだくじ、割り勘をその場で使えます。早押しボタン、席替え、当番表、日程調整、旅のしおりも。',
  tamesu: '信号が緑になったら押す反射神経テストと、小さい字がどこまで読めるかの老眼チェックを、1つのページで続けて試せます。',
  gakko: '九九12問の答え合わせ、都道府県の地図クイズ、国旗クイズ、出席日数の計算。学習プリント、ふりがな、暗記カード、席替えも。',
  kazoku: '季語つきの日めくりカレンダー、大人向けの間違い探し、血圧などの健診グラフ。詐欺メールの確認、スマホの手順カード、家族の年表も。',
  it: 'サブネット計算、userAccountControl、FILETIMEの変換をその場で。Windowsなどのサポート終了日、e-Taxなどのメンテナンス予定、JSONや全角・半角のツールも。',
};
/** sitemap.xml の、ジャンルの 7 枚の区間を PUBLISHED に合わせる */
export function sitemapWith(xml, on = PUBLISHED) {
  const bare = xml.replace(/  <!-- genre:begin -->[\s\S]*?<!-- genre:end -->\r?\n/, '');
  if (!on) return bare;
  const rows = Object.keys(DESC).map((d) => `  <url>\n    <loc>${SITE}${d}/</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`).join('');
  return bare.replace('</urlset>', `  <!-- genre:begin -->\n${rows}  <!-- genre:end -->\n</urlset>`);
}

// 一覧の終わりに足す行（data/genre-more.json）。1 行足して node tools/top/genre.mjs を回すと、そのジャンルに出る
const MORE = JSON.parse(readFileSync(join(ROOT, 'data/genre-more.json'), 'utf8')).rows;
export function moreRows(id, base, rows = MORE) {
  return rows.filter((r) => r.genre === id).map((r) => {
    const p = r.url.startsWith('/') ? page(r.url) : { name: r.name, note: r.note };
    return { a: `<a href="${p.path ? base + r.url.slice(1) : esc(r.url)}">${esc(r.name || name(r.url))}</a>`, note: esc(r.note ?? p.note ?? '') };
  });
}
/** 一覧の <li>。note を出さない一覧（学校）は note を false に */
export const moreLi = (id, base, note = true, rows = MORE) => moreRows(id, base, rows).map((r) => `<li>${r.a}${note && r.note ? `<span>${r.note}</span>` : ''}</li>`).join('');
/** 一覧を持たないジャンル（音楽・セルフチェック）の一覧。行が無い間は何も置かない */
export const moreList = (id, base, rows = MORE) => { const li = moreLi(id, base, true, rows); return li && `
    <ul class="g-more">${li}</ul>`; };

// 名前に添える小さい字（何を試すか）
const SUB = { tamesu: '目・反射' };
/** 星座 1 つの形（北が上、東が左）。sky-stars.json の値から */
export function figure(id, size = 100, pad = 10) {
  const c = stars.cons.find((x) => x[4] === id), D = Math.PI / 180, pt = [];
  for (let k = c[1]; k < c[1] + c[2]; k++) pt.push([stars.s[k * 4] / 1000 * 15 * D, stars.s[k * 4 + 1] / 100 * D, stars.s[k * 4 + 2] / 100]);
  const v = pt.reduce((a, [r, d]) => [a[0] + Math.cos(d) * Math.cos(r), a[1] + Math.cos(d) * Math.sin(r), a[2] + Math.sin(d)], [0, 0, 0]);
  const r0 = Math.atan2(v[1], v[0]), d0 = Math.atan2(v[2], Math.hypot(v[0], v[1]));
  const xy = pt.map(([r, d, m]) => { const q = 1 + Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(r - r0); return [-Math.cos(d) * Math.sin(r - r0) / q, -(Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(r - r0)) / q, m]; });
  const X = xy.map((p) => p[0]), Y = xy.map((p) => p[1]), w = Math.max(...X) - Math.min(...X), h = Math.max(...Y) - Math.min(...Y), k = (size - pad * 2) / Math.max(w, h);
  const f = (p) => [(size / 2 + (p[0] - (Math.max(...X) + Math.min(...X)) / 2) * k).toFixed(1), (size / 2 + (p[1] - (Math.max(...Y) + Math.min(...Y)) / 2) * k).toFixed(1)];
  let d = ''; for (let i = 0; i < c[3].length; i += 2) d += `M${f(xy[c[3][i]]).join(' ')}L${f(xy[c[3][i + 1]]).join(' ')}`;
  return `<path d="${d}"/>${xy.map((p) => { const q = f(p); return `<circle cx="${q[0]}" cy="${q[1]}" r="${(Math.max(1, 4.2 - p[2] * 0.75) * size / 100).toFixed(1)}"/>`; }).join('')}`;
}
const WEDGE = ['#e79a86', '#8fb8dc', '#93c79f', '#eaae6e'];
const wedge = (i, n, r) => { const a = (i / n - 0.25) * 2 * Math.PI, b = ((i + 1) / n - 0.25) * 2 * Math.PI; return `M0 0L${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(r * Math.cos(b)).toFixed(1)} ${(r * Math.sin(b)).toFixed(1)}Z`; };
const ring = (x, y, r, turn, c = 'currentColor') => `<path transform="translate(${x} ${y}) rotate(${turn})" fill="${c}" d="M${r} ${-r / 5}A${r * 1.02} ${r * 1.02} 0 1 0 ${r} ${r / 5}H${r * 0.566}A${r * 0.6} ${r * 0.6} 0 1 1 ${r * 0.566} ${-r / 5}Z"/>`;
// 帯の枠の中の、そのジャンルの面を小さく切った物
const BIT = {
  hoshi: `<svg viewBox="22 6 56 88" class="g-fig">${figure('ori')}</svg>`,
  ongaku: '<svg viewBox="0 0 48 40"><path fill="#fff" d="M0 0h15v40H0zM16.500 0h15v40h-15zM33 0h15v40H33z"/><path fill="#14181b" d="M11 0h9v24h-9zM28 0h9v24h-9z"/></svg>',
  atsumari: `<svg viewBox="-20 -20 40 40">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path stroke="#14181b" stroke-width="1" fill="${WEDGE[i % 4]}" d="${wedge(i, 8, 18)}"/>`).join('')}</svg>`,
  tamesu: `<svg viewBox="-20 -20 40 40">${ring(0, 0, 17, 0)}</svg>`,
  gakko: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="17" ry="14.500" transform="rotate(-18 20 20)" fill="none" stroke="var(--maru)" stroke-width="3.500"/></svg>',
  kazoku: '<b class="g-day" data-day>&nbsp;</b>',
  it: '<svg viewBox="0 0 44 40"><path stroke="currentColor" stroke-width="2" fill="none" d="M1 8h42M1 20h42M1 32h42M16 8v24"/><path fill="#b3261e" d="M20 23.500h12v5H20z"/></svg>',
  okane: '<svg viewBox="0 0 48 40"><path fill="none" stroke="#fff" stroke-width="2" d="M1 4h46v32H1zM1 14h46M1 25h46M17 4v21M32 4v21"/><path fill="#fff" d="M5 29h38v3H5z"/></svg>',
};
/** ジャンルの帯。どの頁にも同じ形で置く。cur は今いるジャンル（総合は ''） */
const BREAK = { atsumari: 'イベント・<wbr>幹事', tamesu: 'セルフ<wbr>チェック' };   // 帯の幅が足りない時に折る所
export const navHtml = (cur, base) => `<nav class="g-nav" aria-label="ジャンル">${GENRES.map(([id, n, href]) => `<a class="g-${id}" href="${base}${href}"${id === cur ? ' aria-current="page"' : ''}><span><b>${BREAK[id] || n}</b>${SUB[id] ? `<small>${SUB[id]}</small>` : ''}</span><i aria-hidden="true">${BIT[id]}</i></a>`).join('')}</nav>`;

// 結果が出た後に目立つ、次の道具（旗の後）
const THEN = ['/todofuken-quiz/'];
const names = (base, list) => `<ul class="lv-names">${list.map((p) => `<li${THEN.includes(p) ? ' class="lv-then"' : ''}>${link(base, p)}</li>`).join('')}</ul>`;
// 情シスの面の、日付つきの 2 行（data/top-board.json）。別館は別の host なので、この頁からは読まない。組んだ時点の次の 1 件を焼き、開いた時に live.js が選び直す
const BOARD = JSON.parse(readFileSync(join(ROOT, 'data/top-board.json'), 'utf8'));
const jstNow = () => new Date(Date.now() + 9 * 3600e3).toISOString();
const span = (s, e) => `${s.slice(0, 10)} ${s.slice(11).replace(/^0/, '')} 〜 ${s.slice(0, 10) === e.slice(0, 10) ? '' : (s.slice(0, 4) === e.slice(0, 4) ? e.slice(5, 10) : e.slice(0, 10)) + ' '}${e.slice(11).replace(/^0/, '')}`;
export const boardRows = {
  end: BOARD.end.map((x) => [x.end + 'T24:00', x.name, `${x.end} サポート終了`]),
  stop: BOARD.stop.map((x) => [x.end, x.name, `${span(x.start, x.end)} ${x.kind}`]),
};
const dated = (kind, url, n) => {
  const list = boardRows[kind], hit = list.find((x) => x[0] > jstNow());
  return `<tr data-dated="${esc(JSON.stringify(list))}"><th scope="row"><a href="${url}">${n}</a><td>${hit ? esc(hit[1]) : ''}${hit ? `<td${kind === 'end' ? ' class="is-end"' : ''}>${esc(hit[2])}` : ''}`;
};
const ioHtml = (b) => `<table class="g-io"><tbody>${dated('end', 'https://endboard.yorozu-craft.com/', 'エンドボード')}${dated('stop', 'https://stopboard.yorozu-craft.com/', 'ストップボード')}<tr><th scope="row">${link(b, '/filetime/')}<td data-ft>&nbsp;<td data-now>&nbsp;</tbody></table>`;
// 「セルフチェック」の面の下: 老眼（だんだん小さくなる字）の、その物の絵。押すとその道具
const SMALL = [6, 4.6, 3.6, 2.8, 2.1];   // 字の高さ（mm）
const objHtml = (b) => {
  let y = 0; const rows = SMALL.map((mm) => { const k = mm * 96 / 25.4 / 40; y += 40 * k + 4.5; return `<text transform="translate(100 ${(y - 5 * k).toFixed(1)}) scale(${k.toFixed(3)})" font-size="40" text-anchor="middle" fill="currentColor">あさひ 3869</text>`; }).join('');
  return `<div class="g-obj"><a href="${b}tameshite/roogan/"><svg viewBox="0 0 200 96" aria-hidden="true">${rows}</svg><span>${esc(name('/tameshite/roogan/'))}</span></a></div>`;
};
/** 総合のトップの 8 つの面。now は例の面 3 つの HTML */
export function topHtml(now) {
  const L = loadLive(), b = './';
  const g = (id, live, list) => { const [, n, href] = GENRES.find((x) => x[0] === id); return `      <section class="gx g-${id}" aria-labelledby="g-${id}-h"><h2 id="g-${id}-h"${id === 'hoshi' ? ' data-shun' : ''}><a href="${b}${href}">${n}</a>${SUB[id] ? `<small>${SUB[id]}</small>` : ''}</h2>
        ${live}
        ${list ? names(b, list) : objHtml(b)}</section>`; };
  return `<div class="g-all">
${g('hoshi', parts.sky(L, b), ['/hoshizora-sanpo/', '/hoshizora-sanpo/zukan/', '/hoshizora-sanpo/calendar/'])}
${g('ongaku', parts.piano(L, b), ['/web-metronome/', '/web-metronome/piano/', '/web-metronome/drum/', '/web-metronome/capo/'])}
${g('atsumari', parts.wheel(L, b), ['/web-roulette/', '/bingo/', '/easy-split/'])}
${g('tamesu', parts.react(L, b) + `<ul class="lv-names"><li>${link(b, '/tameshite/hansha/')}</li></ul>`, null)}
${g('gakko', parts.flag(L, b), ['/quiz-hiroba/kokki/', '/todofuken-quiz/', '/gakushu-print/', '/gakko-keisan/shusseki/'])}
${g('kazoku', parts.clock(), ['/otasuke/tokei/', '/otasuke/notore/', '/otasuke/kenshin/'])}
${g('it', ioHtml(b), ['/pac-tester/', '/ADSearch/', '/henkan/'])}
${g('okane', now, ['/seido-keisan/nenmatsu/', '/seido-keisan/iryohi/', '/seido-keisan/ikukyu/'])}
    </div>`;
}

// ジャンルのトップの終わりに置く、場面が続く隣（2 つまで）。[ジャンル, 道具]
const NEXT = { hoshi: [['gakko', '/hoshizora-sanpo/hayamiban/']], ongaku: [['tamesu', '/tameshite/hansha/']], atsumari: [['tamesu', '/tameshite/hansha/']], gakko: [['kazoku', '/otasuke/notore/']], okane: [['kazoku', '/otasuke/yasashii/']] };
export const nextHtml = (id, base) => `<nav class="g-next" aria-label="隣のジャンル">${NEXT[id].map(([g, p]) => { const [, n, href] = GENRES.find((x) => x[0] === g); return `<div class="g-${g}"><a class="g-to" href="${base}${href}"><i aria-hidden="true">${BIT[g]}</i>${n}${SUB[g] ? `<small>${SUB[g]}</small>` : ''}</a>${link(base, p)}</div>`; }).join('')}</nav>`;

// ---- 頁の型（頭・帯・脚は同じ） ----
const top = readFileSync(join(ROOT, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
function shell({ id, dir, title, css, js, main }) {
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
  <title>${title}のツール｜yorozu-craft</title>
  <meta name="description" content="${esc(DESC[id])}">
  <meta name="robots" content="${PUBLISHED ? 'index, follow' : 'noindex'}">
  <link rel="canonical" href="${SITE}${dir}/">
  <meta property="og:title" content="${title}のツール｜yorozu-craft">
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
  <link rel="stylesheet" href="${base}live.css">
  <link rel="stylesheet" href="${base}genre.css">
${css.map((c) => `  <link rel="stylesheet" href="${base}${c}">`).join('\n')}
</head>
<body>
${head}
  ${navHtml(id, base)}
  <main id="main">
${main}
  </main>${NEXT[id] ? `
  ${nextHtml(id, base)}` : ''}
${foot}
  <script src="${base}screen-v3.js"></script>
  <script src="${base}live.js" defer></script>
${js.map((c) => `  <script src="${base}${c}" defer></script>`).join('\n')}
  <!-- Cloudflare Web Analytics（Cookie を使わないアクセス解析） --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "b79bf821e1fd4b6683866d493b1de426"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

// ---- 星空 ----
// 場所はほしぞらさんぽの data.js の LOCS（日本の 7 か所）と同じ値（tests/genre-use.test.mjs が突き合わせる）
const PLACES = [['札幌', 43.062, 141.354], ['仙台', 38.27, 140.87], ['東京', 35.681, 139.767], ['大阪', 34.694, 135.502], ['福岡', 33.59, 130.402], ['那覇', 26.212, 127.679], ['石垣島', 24.34, 124.156]].map(([name, lat, lon]) => ({ name, lat, lon }));
function hoshi() {
  const b = '../', L = loadLive();
  const sky = parts.sky(L, b).replace('data-live="sky"', 'data-live="sky" data-from="16"')
    .replace('<canvas', '<h1 data-shun>星空</h1>\n          <canvas')
    .replace(/<div class="lv-bar">[\s\S]*<\/label><\/div>/, `<div class="hs-bar"><label class="hs-place"><span class="visually-hidden">場所</span><select>${PLACES.map((p) => `<option value="${p.lat},${p.lon}"${p.name === '東京' ? ' selected' : ''}>${p.name}</option>`).join('')}</select></label><span class="lv-when">今夜</span>${link(b, '/hoshizora-sanpo/')}${link(b, '/hoshizora-night/')}</div>
          <div class="hs-chart"><svg aria-hidden="true"></svg><label><span class="visually-hidden">時刻</span><input type="range" min="0" max="900" step="5" value="240"></label></div>
          <dl class="hs-tonight" aria-live="polite"></dl>`);
  const li = (p) => `<li>${link(b, p)}${page(p).note ? `<span>${esc(page(p).note)}</span>` : ''}</li>`;
  return shell({ id: 'hoshi', dir: 'hoshi', title: '星空', css: ['hoshi/hoshi.css'], js: ['hoshi/hoshi.js'], main: `    ${sky}
    <section class="hs-sec" aria-labelledby="h-zukan"><h2 id="h-zukan">${link(b, '/hoshizora-sanpo/zukan/')}</h2><ul class="hs-figs"></ul></section>
    <section class="hs-sec" aria-labelledby="h-tsuki"><h2 id="h-tsuki">${link(b, '/hoshizora-sanpo/tsuki/')}</h2><p class="hs-rise"></p><ol class="hs-moons"></ol></section>
    <section class="hs-sec" aria-labelledby="h-cal"><h2 id="h-cal">${link(b, '/hoshizora-sanpo/calendar/')}</h2><ol class="hs-days"></ol></section>
    <ul class="hs-sec hs-more">${['/hoshizora-sanpo/hayamiban/', '/hoshizora-sanpo/shinwa/', '/hoshizora-sanpo/shinwa/seiza/', '/hoshizora-night/poster/'].map(li).join('')}${moreLi('hoshi', b)}</ul>` });
}

// ---- 音楽 ----
function ongaku() {
  const b = '../', L = loadLive(), req = createRequire(join(SIBLINGS, 'x.js'));
  const D = req('./web-metronome/drum/drum-core.js'), C = req('./web-metronome/capo/capo-core.js');
  const sets = ['rock8', 'beat16'].map((id) => D.PRESETS.find((p) => p.id === id));
  const TR = ['chh', 'snare', 'kick'].map((id) => D.TRACKS.find((t) => t.id === id));
  const pads = TR.map((t) => `<div class="on-row" role="group" aria-label="${t.name}"><b>${t.name}</b>${[...sets[0].rows[t.id]].map((c, i) => `<button type="button" data-t="${t.id}" data-i="${i}" data-q="${Math.floor(i / 4)}" style="--c:${2 + i + Math.floor(i / 4)}" aria-label="${i + 1}" aria-pressed="${c !== '.'}"${c === 'o' ? ' data-soft' : ''}></button>`).join('')}</div>`).join('\n        ');
  const table = C.compute('B♭ Gm E♭ F', {}).capoTable.slice(0, 8), best = 3;
  const line = (a) => a.map((x) => `<span>${esc(x)}</span>`).join('');
  return shell({ id: 'ongaku', dir: 'ongaku', title: '音楽', css: ['ongaku/ongaku.css'], js: ['ongaku/ongaku.js'], main: `    <section class="on-piano" aria-labelledby="o-piano"><div class="on-top"><h1>音楽</h1><h2 id="o-piano">${link(b, '/web-metronome/piano/')}</h2><button type="button" class="on-btn" id="replay">再生</button></div>
      <svg class="on-staff" role="img" aria-label="弾いた音の譜面"></svg>
      ${parts.piano(L, b)}</section>
    <section class="on-drum" aria-labelledby="o-drum" data-sets="${esc(JSON.stringify(sets.map((s) => ({ bpm: s.bpm, rows: s.rows }))))}"><div class="on-top"><h2 id="o-drum">${link(b, '/web-metronome/drum/')}</h2>
        <div class="on-set" role="group" aria-label="見本">${sets.map((s, i) => `<button type="button" data-set="${i}" aria-pressed="${i === 0}">${esc(s.name.replace(/（.*/, ''))}</button>`).join('')}</div>
        <button type="button" class="on-btn" id="drum">再生</button></div>
      <div class="on-pads">
        ${pads}
      </div></section>
    <div class="on-two">
      <section class="on-metro" aria-labelledby="o-metro"><div class="on-top"><h2 id="o-metro">${link(b, '/web-metronome/')}</h2><button type="button" class="on-btn" id="metro">再生</button></div>
        <p class="on-bpm"><b id="bpm">120</b><small>BPM</small></p>
        <div class="on-beat" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <label class="on-tempo"><span class="visually-hidden">テンポ</span><input type="range" min="40" max="220" value="120"></label></section>
      <section class="on-capo" aria-labelledby="o-capo" data-shapes="${esc(table.map((r) => r.shapes.join(' ')).join('|'))}"><div class="on-top"><h2 id="o-capo">${link(b, '/web-metronome/capo/')}</h2></div>
        <dl><dt>実際のコード</dt><dd>${line(table[0].shapes)}</dd><dt>押さえるコード</dt><dd class="on-shape" aria-live="polite">${line(table[best].shapes)}</dd></dl>
        <div class="on-neck" role="radiogroup" aria-label="カポの位置">${table.map((r, i) => `<button type="button" role="radio" aria-checked="${i === best}" tabindex="${i === best ? 0 : -1}">${i || 'なし'}</button>`).join('')}</div></section>
    </div>${moreList('ongaku', b)}` });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(join(ROOT, 'hoshi/index.html'), hoshi());
  writeFileSync(join(ROOT, 'ongaku/index.html'), ongaku());
  const L = loadLive(), kit = { shell, link, name, page, parts, L, wedge, ring, board: BOARD, jstNow, moreRows, moreLi, moreList };
  for (const d of Object.keys(five)) { mkdirSync(join(ROOT, d), { recursive: true }); writeFileSync(join(ROOT, d, 'index.html'), five[d](kit)); }
  writeFileSync(join(ROOT, 'sitemap.xml'), sitemapWith(readFileSync(join(ROOT, 'sitemap.xml'), 'utf8')));
  console.log(`書いた: ${['hoshi', 'ongaku', ...Object.keys(five)].join('/ ')}/`);
}
