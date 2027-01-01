// 総合のトップ（日本語と英語）の最初の画面と帯（yorozu-plans 企画書 164 の 4 章）。node tools/build-top.mjs がここの関数で作る
// ジャンルの一覧は tools/top/genres.mjs の GENRES の 1 か所。ここは、ジャンルごとの形（絵）と、帯に出す道具だけを持つ
// 絵は全部ここで描く SVG。どれも動かせない絵で、押せる物はリンクだけ。星の円盤は sky-stars.json（ほしぞらさんぽの星表と星座の線）から
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GENRES } from './genres.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const f = (n) => (Math.round(n * 100) / 100).toString();
const LAB = 'https://lab.yorozu-craft.com/';

/** 帯に出す道具（8 つまで）。'/道/' は data/pages.json の名前、[名前, URL] は別の host の道具 */
export const TOOLS = {
  tamesu: [['うねうねあみだ', LAB + 'amida/'], ['くっつけ惑星', LAB + 'merge-planets/'], '/tameshite/hansha/', '/tameshite/roogan/', ['雪の結晶メーカー', LAB + 'snowflake/'], ['連続撃破の戦術パズル', LAB + 'tactics-puzzle/'], ['波の干渉と回折', LAB + 'wave-pool/'], ['日食と月食の 3D', LAB + 'eclipse/']],
  atsumari: ['/web-roulette/', '/bingo/', '/web-roulette/amida/', '/quiz-hiroba/hayaoshi/', '/easy-split/', '/toban/group/', '/sekigae/', '/toban/'],
  ongaku: ['/web-metronome/', '/web-metronome/piano/', '/web-metronome/drum/', '/web-metronome/capo/', ['メタルの系図', 'https://metal.yorozu-craft.com/']],
  gakko: ['/hoshizora-sanpo/', '/quiz-hiroba/kokki/', '/gakushu-print/', '/todofuken-quiz/', '/hoshizora-night/', '/gakushu-print/kuku/', '/hoshizora-sanpo/zukan/', '/gakushu-print/anki/'],
};
/** 4 つの帯の下の「税とお金」の低い帯に出す道具（[名前, 道]。オーナー 2027-01-01。絵は付けず、形の並びと題には入れない） */
export const ZEI = [['手取りと源泉徴収票', '/seido-keisan/gensen/'], ['年末調整', '/seido-keisan/nenmatsu/'], ['医療費控除', '/seido-keisan/iryohi/'], ['住民税', '/seido-keisan/juminzei/'], ['高額療養費', '/seido-keisan/kogaku-ryoyohi/'], ['年金の繰上げ・繰下げ', '/seido-keisan/nenkin-kuriage/']];
/** 英語のトップの節（data/pages.json の en.sections の id）に当てる形 */
export const EN_FIG = { learn: 'gakko', events: 'atsumari', sky: 'hoshi', life: 'okane' };

// ---- 星の円盤（北極が中心の正距方位。赤経は時計回り ＝ 空を見上げた向き。外周は、その日の 0 時に南中する赤経の目盛り）----
function disc({ R, magMax, lines, labels, big = 1, rot = 5.6 }) {
  const S = JSON.parse(readFileSync(join(ROOT, 'sky-stars.json'), 'utf8'));
  const DEC_MIN = -42, sky = R * 0.9;
  const pos = (ra, dec) => { const r = sky * (90 - dec) / (90 - DEC_MIN), t = ((ra - rot) * 15 + 90) * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)]; };
  const at = (k) => [S.s[k * 4] / 1000, S.s[k * 4 + 1] / 100, S.s[k * 4 + 2] / 100, S.s[k * 4 + 3] / 100];
  let o = `<circle class="d-base" r="${R}"/><g><circle class="d-sky" r="${f(sky)}"/>`;
  const ang = (doy) => (((doy - 80) / 365.25 * 24 + 12) - rot) * 15 + 180;
  let doy = 1;
  [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].forEach((n, m) => {
    for (const d of [1, 11, 21]) o += `<line class="d-tick" y1="${f(-sky - (d === 1 ? R * 0.05 : R * 0.022))}" y2="${f(-sky)}" transform="rotate(${f(ang(doy + d - 1))})"/>`;
    if (labels) o += `<text class="d-mon" y="${f(-sky - R * 0.045)}" transform="rotate(${f(ang(doy + n / 2))})">${m + 1}月</text>`;
    doy += n;
  });
  for (const c of S.cons) {
    if (lines !== true && !lines.includes(c[4])) continue;
    let d = '';
    for (let i = 0; i < c[3].length; i += 2) { const A = at(c[1] + c[3][i]), B = at(c[1] + c[3][i + 1]); if (A[1] < DEC_MIN || B[1] < DEC_MIN) continue; const p = pos(A[0], A[1]), q = pos(B[0], B[1]); d += `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`; }
    if (d) o += `<path class="d-line" d="${d}"/>`;
  }
  const g = { w: '', o: '', b: '' };
  for (let k = 0; k < S.s.length / 4; k++) {
    const [ra, dec, mag, bv] = at(k);
    if (mag > magMax || dec < DEC_MIN) continue;
    const [x, y] = pos(ra, dec), r = big * Math.max(R * 0.0035, R * (0.0155 - 0.0028 * mag));
    g[bv > 1.1 ? 'o' : bv < 0 ? 'b' : 'w'] += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
  }
  return `${o}<g class="d-sw">${g.w}</g><g class="d-so">${g.o}</g><g class="d-sb">${g.b}</g></g>`;
}
// ---- うねうねあみだ（たどった道を 1 本、濃く）----
function amida({ w, h, xs, amp, freq, rungs, sw, start }) {
  const ph = [0, 1.9, 3.7, 5.2, 0.8];
  const X = (i, y) => xs[i] + amp * Math.sin(y / h * Math.PI * 2 * freq + ph[i]);
  const col = (i, y0, y1) => { let d = ''; const n = Math.ceil(Math.abs(y1 - y0) / 6); for (let k = 0; k <= n; k++) { const y = y0 + (y1 - y0) * k / n; d += (k ? 'L' : 'M') + f(X(i, y)) + ' ' + f(y); } return d; };
  let o = '';
  xs.forEach((_, i) => { o += `<path class="a-line" d="${col(i, -sw, h + sw)}"/>`; });
  for (const [i, y] of rungs) o += `<path class="a-line" d="M${f(X(i, y))} ${f(y)}L${f(X(i + 1, y))} ${f(y)}"/>`;
  let cur = start, y = 0, d = `M${f(X(cur, 0))} 0`;
  for (const [i, ry] of [...rungs].sort((a, b) => a[1] - b[1])) {
    if (ry <= y || (i !== cur && i !== cur - 1)) continue;
    d += col(cur, y, ry).replace(/^M/, 'L'); cur = i === cur ? cur + 1 : cur - 1; d += `L${f(X(cur, ry))} ${f(ry)}`; y = ry;
  }
  d += col(cur, y, h).replace(/^M/, 'L');
  return `<svg viewBox="${-sw * 2} ${-sw * 2} ${w + sw * 4} ${h + sw * 4}" focusable="false">${o}<path class="a-way" d="${d}"/><circle class="a-dot" cx="${f(X(start, 0))}" cy="0" r="${f(sw * 1.25)}"/><circle class="a-dot" cx="${f(X(cur, h))}" cy="${h}" r="${f(sw * 1.25)}"/></svg>`;
}
// ---- 輪 ----
function wheel({ R, n, hub }) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    o += `<path class="w-${i % 4}" d="M0 0L${f(R * Math.cos(a0))} ${f(R * Math.sin(a0))}A${R} ${R} 0 0 1 ${f(R * Math.cos(a1))} ${f(R * Math.sin(a1))}Z"/>`;
  }
  const pad = R * 0.16;
  return `<svg viewBox="${f(-R - pad)} ${f(-R - pad)} ${f(R * 2 + pad * 2)} ${f(R * 2 + pad * 2)}" focusable="false">${o}<circle class="w-rim" r="${R}"/><circle class="w-hub" r="${f(R * hub)}"/><path class="w-pin" d="M${f(-R * 0.13)} ${f(-R - pad)}H${f(R * 0.13)}L0 ${f(-R + R * 0.2)}Z"/></svg>`;
}
// ---- 鍵盤（白鍵 n 本。黒鍵はドレミファソラシの並び）----
function keys({ n, w, h }) {
  const W = n * w + 3, black = [0, 1, 3, 4, 5];
  let o = `<rect class="k-w" x="1.5" y="1.5" width="${n * w}" height="${h}"/>`;
  for (let i = 1; i < n; i++) o += `<line class="k-l" x1="${i * w + 1.5}" y1="1.5" x2="${i * w + 1.5}" y2="${h + 1.5}"/>`;
  for (let i = 0; i < n - 1; i++) if (black.includes(i % 7)) o += `<rect class="k-b" x="${f((i + 1) * w + 1.5 - w * 0.3)}" y="1.5" width="${f(w * 0.6)}" height="${f(h * 0.6)}"/>`;
  return `<svg viewBox="0 0 ${W} ${h + 3}" focusable="false">${o}</svg>`;
}
// 学び: 3 枚の札（九九の式・国旗・星空）。w は札の幅
const cards = (w, star) => { const h = w * 1.36, r = w * 0.06, card = (cls, x, y, rot, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><rect class="${cls}" x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}"/>${inner}</g>`;
  return card('c-paper', w * 0.62, h * 0.62, -13, `<text class="c-shiki" y="${f(w * 0.13)}" font-size="${f(w * 0.34)}">7×8</text>`)
    + card('c-paper', w * 1.16, h * 0.56, 3, `<circle class="c-maru" r="${f(w * 0.27)}"/>`)
    + card('c-yoru', w * 1.72, h * 0.68, 15, `<svg x="${f(-w * 0.44)}" y="${f(-w * 0.44)}" width="${f(w * 0.88)}" height="${f(w * 0.88)}" viewBox="-200 -200 400 400" overflow="visible">${star}</svg>`); };
// 日めくり。数字は今日の日（top.js が入れる。JS が無い時は白い紙）
// 税とお金: 計算の表（帯の枠の印と同じ組み）
const table = ({ w, h, sw }) => `<svg viewBox="${-sw} ${-sw} ${w + sw * 2} ${h + sw * 2}" focusable="false"><path class="z-line" stroke-width="${sw}" d="M0 0H${w}V${h}H0ZM0 ${f(h * 0.3)}H${w}M0 ${f(h * 0.62)}H${w}M${f(w * 0.36)} 0V${f(h * 0.62)}M${f(w * 0.68)} 0V${f(h * 0.62)}"/><path class="z-bar" d="M${f(w * 0.09)} ${f(h * 0.76)}H${f(w * 0.91)}V${f(h * 0.86)}H${f(w * 0.09)}Z"/></svg>`;

let memo;
/** ジャンルの形。sm は最初の画面、lg は帯（星空は /hoshi/ の頭と英語のトップ、税とお金は英語のトップ） */
export function figs() {
  if (memo) return memo;
  memo = {
    tamesu: {
      sm: amida({ w: 96, h: 112, xs: [12, 48, 84], amp: 7, freq: 1.5, rungs: [[0, 26], [1, 50], [0, 74], [1, 92]], sw: 5, start: 0 }),
      lg: amida({ w: 420, h: 520, xs: [40, 210, 380], amp: 30, freq: 1.5, rungs: [[0, 90], [1, 190], [0, 300], [1, 400], [0, 470]], sw: 11, start: 1 }),
    },
    atsumari: { sm: wheel({ R: 52, n: 8, hub: 0.2 }), lg: wheel({ R: 250, n: 12, hub: 0.16 }) },
    ongaku: { sm: keys({ n: 5, w: 24.5, h: 89 }), lg: keys({ n: 7, w: 74, h: 380 }) },
    gakko: {
      sm: `<svg viewBox="0 0 118 86" focusable="false">${cards(50, disc({ R: 200, magMax: 2.4, lines: ['ori', 'uma', 'cas'], big: 2.6 }))}</svg>`,
      lg: `<svg viewBox="0 0 566 412" focusable="false">${cards(240, disc({ R: 200, magMax: 4.0, lines: true, labels: true }))}</svg>`,
    },
    hoshi: {
      sm: `<svg viewBox="-204 -204 408 408" focusable="false">${disc({ R: 200, magMax: 2.4, lines: ['ori', 'uma', 'cas'], big: 2.6 })}</svg>`,
      lg: `<svg viewBox="-204 -204 408 408" focusable="false">${disc({ R: 200, magMax: 4.0, lines: true, labels: true })}</svg>`,
    },
    okane: { sm: table({ w: 112, h: 84, sw: 5 }), lg: table({ w: 460, h: 340, sw: 12 }) },   // 英語のトップの Living in Japan
  };
  return memo;
}

const pages = () => JSON.parse(readFileSync(join(ROOT, 'data/pages.json'), 'utf8')).pages;
const nameOf = (list, path) => { const p = list.find((x) => x.path === path); if (!p) throw new Error(`${path} が data/pages.json に無い`); return p.name || p.short || p.title.replace(/（[^）]*）/g, '').trim(); };
/** トップに出すジャンル（税とお金は下の低い帯）。GENRES の順 */
export const topGenres = (genres = GENRES) => genres.filter((g) => g[0] !== 'okane').map(([id, name, href]) => {
  if (!TOOLS[id] || !figs()[id]) throw new Error(`ジャンル ${id} の形か道具が tools/top/top3.mjs に無い`);
  return { id, name, href };
});

/** 最初の画面の、形と名前の並び。items: [{ id（形）, name, href }] */
export const picksHtml = (items, label) => `<nav class="t3-picks" aria-label="${label}"><ul>${items.map((g) => `
        <li><a class="t3-pick t3-${g.id}" href="${g.href}"><span class="t3-fig" aria-hidden="true">${figs()[g.id].sm}</span><span class="t3-name">${esc(g.name)}</span></a></li>`).join('')}
      </ul></nav>`;
/** 帯 1 つ。rows: [{ href, name }]、more: { href, text }（無くてよい） */
export const bandHtml = ({ id, fig = id, name, rows, more, extra = '' }) => `    <section class="t3-band t3-${fig}" id="${id}" aria-labelledby="${id}-h">
      <div class="t3-pic" aria-hidden="true">${figs()[fig].lg}</div>
      <div class="t3-in">
        <h2 id="${id}-h">${esc(name)}</h2>
        <ul class="t3-tools">${rows.map((r) => `<li><a href="${esc(r.href)}">${esc(r.name)}</a></li>`).join('')}</ul>${extra}${more ? `
        <p class="t3-more"><a href="${more.href}">${esc(more.text)}</a></p>` : ''}
      </div>
    </section>`;

const zeiHtml = (base, list) => `    <section class="t3-band t3-zei" id="g-okane" aria-labelledby="g-okane-h">
      <div class="t3-in">
        <h2 id="g-okane-h">税とお金</h2>
        <ul class="t3-tools">${ZEI.map(([name, path]) => { nameOf(list, path); return `<li><a href="${base + path.slice(1)}">${esc(name)}</a></li>`; }).join('')}</ul>
        <p class="t3-more"><a href="${base}seido-keisan/">税とお金の計算をすべて見る</a></p>
      </div>
    </section>`;

/** 日本語のトップ: 最初の画面と、ジャンルの帯 */
export function topHtml(base = './', genres = GENRES) {
  const list = pages(), G = topGenres(genres);
  const bands = G.map((g) => bandHtml({ id: 'g-' + g.id, fig: g.id, name: g.name, more: { href: base + g.href, text: `${g.name}のツールをすべて見る` },
    rows: TOOLS[g.id].map((t) => (typeof t === 'string' ? { href: base + t.slice(1), name: nameOf(list, t) } : { href: t[1], name: t[0] })) }));
  return `${picksHtml(G.map((g) => ({ ...g, href: base + g.href })), 'ジャンル')}
${bands.join('\n')}
${zeiHtml(base, list)}
    `;
}
