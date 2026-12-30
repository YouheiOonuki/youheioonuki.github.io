// 発見の元データの OG 画像（1200×630 の JPEG）を、今の画面の図から撮る。図を変えたら撮り直す
//   node tools/hakken-data/og.mjs <playwright の在るフォルダ> [http://localhost:8932] [撮る枚の名前。省くと全部]
// 先に repo の根を静的サーバーで開いておく。題は h1、図は #zu（一覧は全部の枚の図）をそのまま使う。
// チャレンジャーは、損傷 0 件の回も入れた 23 回の図を撮る（1 枚の絵では切り替えられないので）。ダーウィンは、同じ鉢の組の図を撮る。マイケルソンとモーリーは両端を結ぶ直線を差し引いた図、リービットは周期の対数の図を撮る
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.argv[2]) + '/')('playwright');
const MOTO = process.argv[3] || 'http://localhost:8932';
const saki = new URL('../../hakken-data/og/', import.meta.url);
mkdirSync(saki, { recursive: true });
const b = await chromium.launch();
for (const n of ['ichiran', 'semmelweis', 'snow-cholera', 'nightingale', 'nisshoku-1919', 'hubble-1929', 'challenger', 'darwin-1876', 'michelson-1879', 'galton-1886', 'michelson-morley-1887', 'leavitt-1912', 'keeling-1958'].filter((n) => !process.argv[4] || n === process.argv[4])) {
  const c = await b.newContext({ viewport: { width: n === 'ichiran' ? 390 : 1280, height: 800 }, colorScheme: 'light', reducedMotion: 'reduce', deviceScaleFactor: 2 });
  await c.route((u) => u.hostname !== new URL(MOTO).hostname, (r) => r.abort());
  const p = await c.newPage();
  await p.goto(`${MOTO}/hakken-data/${n === 'ichiran' ? '' : n + '/'}${{ challenger: '#h-a-f-x', 'darwin-1876': '#d-k', 'michelson-morley-1887': '#m-n-a-m2467', 'leavitt-1912': '#l-l' }[n] ?? ''}`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const dai = await p.locator('h1').evaluate((h) => h.textContent.trim().replace(/\s*（/, '\n（').replace('ファーの図', 'ファーの図\n').replace(/ 年(〜?）)/, '\u00a0年$1').replace('O リング', 'O\u00a0リング').replace('トウモロコシ 15 組', '\nトウモロコシ\n15\u00a0組'));
  const e = [];
  for (const s of n === 'ichiran' ? await p.locator('article').evaluateAll((a) => a.map((x) => `#${x.id} .zu`)) : ['#zu']) {
    const q = await p.locator(s).boundingBox(), migi = n === 'hubble-1929' ? await p.locator('h1').evaluate((h) => h.getBoundingClientRect().left - 1) : q.x + q.width;
    e.push((await p.screenshot({ fullPage: true, clip: { x: q.x, y: q.y, width: Math.min(migi, q.x + q.width) - q.x, height: q.height } })).toString('base64'));
  }
  await p.setViewportSize({ width: 1200, height: 630 });
  await p.setContent(`<!doctype html><html lang="ja"><style>
    body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:36px 48px 32px;display:flex;flex-direction:column;gap:18px;position:relative;background:#fff;color:#14181a;font-family:"BIZ UDPGothic","Hiragino Sans","Noto Sans JP",sans-serif}
    h1{margin:0;font-size:46px;line-height:1.25;white-space:pre-line;word-break:auto-phrase}
    div{flex:1;min-height:0;display:grid;grid-template-columns:repeat(${Math.ceil(e.length / 2)},1fr);grid-auto-rows:minmax(0,1fr);gap:20px 28px}
    img{width:100%;height:100%;min-height:0;object-fit:contain}
    p{margin:0;font-size:24px;color:#4c555a}
    .y{display:grid;grid-template-columns:350px 1fr;grid-template-rows:1fr auto;gap:0 36px}.y h1{font-size:42px;line-height:1.4}.y div{grid-area:1/2/3/3}.y img{object-position:right}</style><body class="${e.length > 1 ? '' : 'y'}"><h1></h1><div>${e.map((x) => `<img src="data:image/png;base64,${x}">`).join('')}</div><p>yorozu-craft.com</p>`);
  await p.locator('h1').evaluate((h, t) => { h.textContent = t; }, dai);
  await p.waitForTimeout(100);
  await p.screenshot({ path: new URL(n + '.jpg', saki).pathname.replace(/^\/(?=[A-Z]:)/, ''), type: 'jpeg', quality: 84, scale: 'css' });
  await c.close();
}
await b.close();
