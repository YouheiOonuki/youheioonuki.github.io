// ジャンルで分けるトップ（試し）: ジャンルの帯・総合のトップ・星空（/hoshi/）・音楽（/ongaku/）・残りの 5 つの下絵（/genre-sketch.html）
// 使い方: node tools/top/genre.mjs … 星空・音楽・下絵の頁を書く。総合のトップと税の入口は node tools/build-top.mjs がここの関数で作る
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { parts, loadLive, SIBLINGS } from './live.mjs';
import * as five from './five.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const stars = JSON.parse(readFileSync(join(ROOT, 'sky-stars.json'), 'utf8'));
const pages = JSON.parse(readFileSync(join(ROOT, 'data/pages.json'), 'utf8')).pages;
const page = (path) => { const p = pages.find((x) => x.path === path); if (!p) throw new Error(path + ' が pages.json に無い'); return p; };
const name = (path) => { const p = page(path); return p.name || p.short || p.title.replace(/（[^）]*）/g, '').trim(); };
const link = (base, path, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${base}${path.slice(1)}">${esc(name(path))}</a>`;

// 並びはどの頁でも同じ。頁がまだ無いジャンルは /all/ の節へ
export const GENRES = [
  ['hoshi', '星空', 'hoshi/'], ['ongaku', '音楽', 'ongaku/'], ['atsumari', '集まり', 'atsumari/'], ['tamesu', 'ためす', 'all/#tamesu'],
  ['gakko', '学校', 'gakko/'], ['kazoku', '家族・介護', 'all/#kazoku'], ['it', '情シス・PC', 'it/'], ['okane', '税とお金', 'seido-keisan/'],
];
// 名前に添える小さい字（何を試すか）
const SUB = { tamesu: '耳・目・反射' };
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
export const navHtml = (cur, base) => `<nav class="g-nav" aria-label="ジャンル">${GENRES.map(([id, n, href]) => `<a class="g-${id}" href="${base}${href}"${id === cur ? ' aria-current="page"' : ''}><span>${n}${SUB[id] ? `<small>${SUB[id]}</small>` : ''}</span><i aria-hidden="true">${BIT[id]}</i></a>`).join('')}</nav>`;

// 結果が出た後に目立つ、次の道具（反応の後・旗の後）
const THEN = ['/tameshite/mimi/', '/todofuken-quiz/'];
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
/** 総合のトップの 8 つの面。now は例の面 3 つの HTML */
export function topHtml(now) {
  const L = loadLive(), b = './';
  const g = (id, live, list) => { const [, n, href] = GENRES.find((x) => x[0] === id); return `      <section class="gx g-${id}" aria-labelledby="g-${id}-h"><h2 id="g-${id}-h"${id === 'hoshi' ? ' data-shun' : ''}><a href="${b}${href}">${n}</a>${SUB[id] ? `<small>${SUB[id]}</small>` : ''}</h2>
        ${live}
        ${names(b, list)}</section>`; };
  return `<div class="g-all">
${g('hoshi', parts.sky(L, b), ['/hoshizora-sanpo/', '/hoshizora-sanpo/zukan/', '/hoshizora-sanpo/calendar/'])}
${g('ongaku', parts.piano(L, b), ['/web-metronome/', '/web-metronome/piano/', '/web-metronome/drum/', '/web-metronome/capo/'])}
${g('atsumari', parts.wheel(L, b), ['/web-roulette/', '/bingo/', '/easy-split/'])}
${g('tamesu', parts.react(L, b), ['/tameshite/hansha/', '/tameshite/mimi/', '/tameshite/roogan/'])}
${g('gakko', parts.flag(L, b), ['/quiz-hiroba/kokki/', '/todofuken-quiz/', '/gakushu-print/', '/gakko-keisan/shusseki/'])}
${g('kazoku', parts.clock(), ['/otasuke/tokei/', '/otasuke/notore/', '/otasuke/kenshin/'])}
${g('it', ioHtml(b), ['/pac-tester/', '/ADSearch/', '/henkan/'])}
${g('okane', now, ['/seido-keisan/nenmatsu/', '/seido-keisan/iryohi/', '/seido-keisan/ikukyu/'])}
    </div>`;
}

// ジャンルのトップの終わりに置く、場面が続く隣（2 つまで）。[ジャンル, 道具]
const NEXT = { hoshi: [['gakko', '/hoshizora-sanpo/hayamiban/']], ongaku: [['tamesu', '/tameshite/mimi/']], atsumari: [['tamesu', '/tameshite/hansha/']], gakko: [['kazoku', '/otasuke/notore/']], okane: [['kazoku', '/otasuke/yasashii/']] };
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
  <title>${title}｜yorozu-craft</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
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
</body>
</html>
`;
}

// ---- 星空 ----
function hoshi() {
  const b = '../', L = loadLive();
  const sky = parts.sky(L, b).replace('data-live="sky"', 'data-live="sky" data-from="16"')
    .replace('<canvas', '<h1 data-shun>星空</h1>\n          <canvas')
    .replace(/<div class="lv-bar">[\s\S]*<\/label><\/div>/, `<div class="hs-bar"><span class="lv-when">東京の今夜</span>${link(b, '/hoshizora-sanpo/')}${link(b, '/hoshizora-night/')}</div>
          <div class="hs-chart"><svg aria-hidden="true"></svg><label><span class="visually-hidden">時刻</span><input type="range" min="0" max="900" step="5" value="240"></label></div>`);
  const li = (p) => `<li>${link(b, p)}${page(p).note ? `<span>${esc(page(p).note)}</span>` : ''}</li>`;
  return shell({ id: 'hoshi', dir: 'hoshi', title: '星空', css: ['hoshi/hoshi.css'], js: ['hoshi/hoshi.js'], main: `    ${sky}
    <section class="hs-sec" aria-labelledby="h-zukan"><h2 id="h-zukan">${link(b, '/hoshizora-sanpo/zukan/')}</h2><ul class="hs-figs"></ul></section>
    <section class="hs-sec" aria-labelledby="h-tsuki"><h2 id="h-tsuki">${link(b, '/hoshizora-sanpo/tsuki/')}</h2><p class="hs-rise"></p><ol class="hs-moons"></ol></section>
    <section class="hs-sec" aria-labelledby="h-cal"><h2 id="h-cal">${link(b, '/hoshizora-sanpo/calendar/')}</h2><ol class="hs-days"></ol></section>
    <ul class="hs-sec hs-more">${['/hoshizora-sanpo/hayamiban/', '/hoshizora-sanpo/shinwa/', '/hoshizora-sanpo/shinwa/seiza/', '/hoshizora-night/poster/'].map(li).join('')}</ul>` });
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
    </div>` });
}

// ---- 残りの 5 つの下絵 ----
function sketch() {
  const L = loadLive(), b = './', P = createRequire(join(SIBLINGS, 'x.js'));
  void P;
  const chip = (list, font) => `<p class="sk-chip">${list.map((c) => `<span><i style="background:${c}"></i>${c}</span>`).join('')}<span>${font}</span></p>`;
  const tools = (sec, n) => pages.filter((p) => p.section === sec && p.note).sort((x, y) => y.priority - x.priority).slice(0, n);
  const wheelTools = ['/web-roulette/', '/bingo/', '/easy-split/', '/web-roulette/amida/', '/toban/', '/quiz-hiroba/hayaoshi/', '/nittei-kouho/', '/tabi-shiori/'];
  const COL = ['#e79a86', '#8fb8dc', '#93c79f', '#f4efe2', '#bda9d6', '#eaae6e', '#6fc3d4', '#ffffff'];
  const big = wheelTools.map((p, i) => { const deg = (i + 0.5) * 45 - 90, left = Math.cos(deg * Math.PI / 180) < -0.01; return `<a href="${b}${p.slice(1)}"><path fill="${COL[i]}" d="${wedge(i, 8, 100)}"/><text transform="rotate(${left ? deg + 180 : deg})" x="${left ? -93 : 93}" dy="0.36em" text-anchor="${left ? 'start' : 'end'}">${esc(name(p).replace(/・.*/, ''))}</text></a>`; }).join('');
  const LV = [[5, 52], [5, 38], [5, 28], [6, 20], [7, 14], [8, 9]];
  let y = 0; const rings = LV.map(([n, r], k) => { y += r + (k ? LV[k - 1][1] + 26 : 6); return [...Array(n)].map((_, i) => ring(60 + (i + 0.5) * (620 / n), y, r, [0, 90, 180, 270, 90, 0, 270, 180][(i * 3 + k) % 8])).join(''); }).join('');
  const it = [['FILETIME・LDAP 時刻', '/filetime/', '<span data-ft>134424444000000000</span>', '<span data-now>2026-12-23 09:00:00</span>'], [null, '/infra-calc/subnet/', '192.168.10.0/26', '62 台'], [null, '/infra-calc/ad-flags/', '66050', '無効・パスワード無期限'], [null, '/henkan/zenkaku/', 'ＡＢＣ－１２３', 'ABC-123'], ['ストップボード', null, '各社の公式発表', '障害と休止の予定'], ['エンドボード', null, 'Windows 10 22H2', '2025-10-14 終了']];
  const now = `<ol class="sk-q">
        <li><h3>${link(b, '/quiz-hiroba/kokki/')}</h3>${parts.flag(L, b)}</li>
        <li><h3>${link(b, '/gakushu-print/kuku/')}</h3><p class="sk-eq">7 × 8 ＝ <span class="sk-ok">56</span></p></li>
        <li><h3>${link(b, '/gakko-keisan/shusseki/')}</h3><p class="sk-eq">35 時間のうち、あと <span class="sk-box"></span> 時間</p></li>
        <li><h3>${link(b, '/gakushu-print/')}</h3><p class="sk-eq">次の漢字を書きなさい。</p><p class="sk-ji"><span>星</span><span>空</span><span></span><span></span></p></li></ol>`;
  return shell({ id: 'sketch', dir: '', title: '残りの 5 つの下絵', css: ['sketch.css'], js: ['sketch.js'], main: `    <h1 class="visually-hidden">残りの 5 つの下絵</h1>
    <section class="sk sk-gakko"><div class="sk-name"><h2>学校</h2><p>名前<span></span></p></div>${now}${chip(['#ffffff', '#14181b', '#d7281f'], 'Klee One（学習プリントの字）')}</section>
    <section class="sk sk-it"><h2>情シス・PC</h2><table><thead><tr><th>道具<th>入れた物<th>出た物</thead><tbody>${it.map((r) => `<tr><th>${r[1] ? `<a href="${b}${r[1].slice(1)}">${esc(r[0] || name(r[1]).replace(/（.*/, ''))}</a>` : `<a href="https://${r[0] === 'ストップボード' ? 'stop' : 'end'}board.yorozu-craft.com/">${r[0]}</a>`}<td>${r[2]}<td${/終了/.test(r[3]) ? ' class="is-stop"' : ''}>${r[3]}`).join('')}</tbody></table>${chip(['#dfe5e1', '#14181b', '#b3261e'], '等幅（BIZ UDGothic）')}</section>
    <section class="sk sk-kazoku"><div class="sk-hi"><p data-ym>12月</p><p class="sk-big" data-d>23</p><p data-w>水曜日</p></div><div class="sk-r"><h2>家族・介護</h2>${parts.clock()}<ul>${['/otasuke/tokei/', '/otasuke/notore/', '/otasuke/kenshin/', '/quiz-hiroba/showa/', '/otasuke/reizoko/'].map((p) => `<li>${link(b, p)}</li>`).join('')}</ul></div>${chip(['#ffffff', '#0b6b3a', '#c8161d', '#14181b'], '700、名前は 28px')}</section>
    <section class="sk sk-atsumari"><svg class="sk-wheel" viewBox="-104 -104 208 208"><g>${big}</g><circle r="102" fill="none" stroke="#14181b" stroke-width="4"/><circle r="9" fill="#f0c95a" stroke="#14181b" stroke-width="4"/><path class="sk-pin" transform="rotate(45)" d="M103 -9v18l-24 -9z"/></svg><div class="sk-r"><h2>集まり</h2><p class="sk-hit" aria-live="polite"></p><button type="button" class="lv-btn">回す</button><ul>${wheelTools.map((p) => `<li>${link(b, p)}</li>`).join('')}</ul></div>${chip(['#f0c95a', '#14181b', ...COL.slice(0, 3)], '700、扇形に沿う')}</section>
    <section class="sk sk-tamesu"><div class="sk-sig">${parts.react(L, b)}</div><div class="sk-eye"><h2>ためす</h2><svg viewBox="40 0 660 462">${rings}</svg><ul>${['/tameshite/hansha/', '/tameshite/roogan/', '/tameshite/mimi/'].map((p) => `<li>${link(b, p)}</li>`).join('')}</ul></div>${chip(['#1f7a3a', '#7a2e22', '#ffffff', '#14181b'], '700、字は少なく')}</section>` });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(join(ROOT, 'hoshi/index.html'), hoshi());
  writeFileSync(join(ROOT, 'ongaku/index.html'), ongaku());
  const L = loadLive(), kit = { shell, link, name, page, parts, L, wedge, ring, board: BOARD, jstNow };
  for (const d of Object.keys(five)) { mkdirSync(join(ROOT, d), { recursive: true }); writeFileSync(join(ROOT, d, 'index.html'), five[d](kit)); }
  writeFileSync(join(ROOT, 'genre-sketch.html'), sketch());
  console.log('書いた: hoshi/ ongaku/ genre-sketch.html');
}
