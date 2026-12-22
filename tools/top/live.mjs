// トップの「その場で動く道具」（live.js・live.css が動かす・見せる）の元を、隣の repo の道具のデータから作る
// 使い方: node tools/top/live.mjs [隣の repo の在る場所]   … data/top-live.json と sky-stars.json を書く
//   sky-stars.json … 星（ほしぞらさんぽの星座の星と、カタログの 4.7 等まで）と星座の線・名前。J2000 のまま（歳差は画面で掛ける）
//   data/top-live.json … ルーレットの候補（お題）・国旗の 30 か国（小学生の段）・鍵盤の音名
// tests/live.test.mjs が、隣の repo が在る時に作り直して同じ物になるかを確かめる
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SIBLINGS = process.env.SIBLINGS_DIR || join(ROOT, '..');
const MAG = 4.7;        // ここまでの明るさの星を描く
const SOUTH = -58;      // 東京の地平線より上に出ない星は入れない
const DEG = Math.PI / 180;

export function skyData(dir) {
  const { CONS } = createRequire(join(dir, 'x.js'))('./hoshizora-sanpo/data.js');
  const ctx = {};
  vm.runInNewContext(readFileSync(join(dir, 'hoshizora-sanpo/catalog.js'), 'utf8') + ';this.C=CATALOG', ctx);
  const s = [], cons = [], vec = (h, d) => { const c = Math.cos(d * DEG); return [c * Math.cos(h * 15 * DEG), c * Math.sin(h * 15 * DEG), Math.sin(d * DEG)]; };
  const known = [], n = {};
  for (const c of CONS) {
    if (Math.max(...c.ss.map((x) => x[1])) < SOUTH + 12) continue;
    const at = s.length / 4;
    c.ss.forEach((x, i) => {
      s.push(Math.round(x[0] * 1000), Math.round(x[1] * 100), Math.round(x[2] * 100), Math.round((x[3] ?? 0.3) * 100));
      known.push(vec(x[0], x[1]));
      if (x[4] && x[2] < 1.4 && !x[6]) n[at + i] = x[4];
    });
    cons.push([c.jp.replace(/（.*$/, ''), at, c.ss.length, c.ln.flat(), c.id]);
  }
  const near = Math.cos(0.2 * DEG);
  for (let i = 0; i < ctx.C.length; i += 4) {
    const [ra, dec, mag, bv] = ctx.C.slice(i, i + 4);
    if (mag > MAG * 100 || dec < SOUTH * 100) continue;
    const v = vec(ra / 1000, dec / 100);
    if (known.some((k) => k[0] * v[0] + k[1] * v[1] + k[2] * v[2] > near)) continue;
    s.push(ra, dec, mag, bv);
  }
  return { s, cons, n };
}
export function liveData(dir) {
  const req = createRequire(join(dir, 'x.js'));
  const odai = req('./web-roulette/odai.js'), kokki = req('./quiz-hiroba/topics/kokki.js'), piano = req('./web-metronome/piano/piano-core.js');
  const list = odai.LISTS.find((l) => l.id === 'yamanote-kids');
  const items = kokki.items || kokki.ITEMS;
  return {
    wheel: { title: 'お題', items: list.items.slice(0, 8) },
    flags: kokki.kidsIds.map((id) => { const x = items.find((i) => i.id === id); return [x.code, x.country.replace(/（.*$/, '')]; }),
    keys: piano.keyboardRange(60, 15).map((k) => ({ m: k.midi, b: k.black, n: piano.noteName(k.midi, 'doremi') })),
  };
}
export const loadLive = (root = ROOT) => JSON.parse(readFileSync(join(root, 'data', 'top-live.json'), 'utf8'));

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// 1 つずつの HTML。base はページから見たサイトの根。名前（name）は呼ぶ側が pages.json から渡す
export const parts = {
  sky: (L, base, name) => `<div class="lv-sky" data-live="sky" data-base="${base}">
          <canvas tabindex="0" role="slider" aria-label="空の向き" aria-valuemin="0" aria-valuemax="359" aria-valuenow="180" aria-valuetext="南"></canvas>
          <div class="lv-bar">${name ? `<a href="${base}hoshizora-sanpo/">${esc(name)}</a>` : ''}<span class="lv-when">東京の今夜</span>
            <label class="lv-time"><span class="visually-hidden">時刻</span><span aria-hidden="true">18時</span><input type="range" min="0" max="660" step="5" value="120" aria-valuetext="20:00"><span aria-hidden="true">5時</span></label></div>
        </div>`,
  piano: (L, base) => {   // 白鍵 15（800px 以下は 8）
    const w = [];
    for (const k of L.keys) {
      if (!k.b) w.push([k]); else w[w.length - 1].push(k);
    }
    const btn = (k, first) => `<button type="button" class="${k.b ? 'lv-b' : 'lv-w'}" data-m="${k.m}" tabindex="${first ? 0 : -1}" aria-label="${k.n}">${k.b ? '' : `<span>${k.n}</span>`}</button>`;
    return `<div class="lv-piano" data-live="piano" data-base="${base}" role="group" aria-label="鍵盤">${w.map((x, i) => `<span class="lv-k">${x.map((k) => btn(k, i === 0 && !k.b)).join('')}</span>`).join('')}</div>`;
  },
  wheel: (L, base) => `<div class="lv-wheel" data-live="wheel" data-base="${base}" data-items="${esc(L.wheel.items.join('|'))}">
          <div class="lv-disc" aria-hidden="true"></div>
          <div class="lv-side"><p class="lv-res" aria-live="polite">${esc(L.wheel.title)}</p><button type="button" class="lv-btn">回す</button></div>
        </div>`,
  react: (L, base) => `<button type="button" class="lv-react" data-live="react" data-base="${base}"><span class="lv-big">スタート</span><span class="lv-sub">緑になったら押す</span></button>`,
  flag: (L, base) => `<div class="lv-flag" data-live="flag" data-base="${base}" data-flags="${esc(L.flags.map((f) => f.join(':')).join('|'))}">
          <div class="lv-pic"><img alt="国旗" width="640" height="480"></div>
          <div class="lv-ans"></div>
        </div>`,
  clock: () => `<div class="lv-clock" data-live="clock"><p class="lv-ymd">&nbsp;</p><p class="lv-hm">&nbsp;</p></div>`,
  filetime: () => `<div class="lv-ft" data-live="filetime"><p class="lv-ymd">&nbsp;</p><p class="lv-num">&nbsp;</p></div>`,
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || SIBLINGS;
  writeFileSync(join(ROOT, 'sky-stars.json'), JSON.stringify(skyData(dir)) + '\n');
  writeFileSync(join(ROOT, 'data', 'top-live.json'), JSON.stringify(liveData(dir), null, 1) + '\n');
  console.log('書いた: sky-stars.json・data/top-live.json');
}
