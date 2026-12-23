// yorozu-common v2（yorozu-plans ROADMAP 7.98 D369・DESIGN.md）の門: 皮の対比（本文 ≥ 7・補足 ≥ 4.5・ボタンの字 ≥ 4.5・入力の枠 ≥ 3）、大きさ（gzip 10 KB 以内）、影・明朝を使わない、土台は色を持たない
import { nb } from '../tools/build-updates.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const read = (f) => readFileSync(new URL('../tools/common/v2/' + f, import.meta.url), 'utf8');
const skin = read('skin.css'), base = read('base.css');
const L = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const tokens = (block) => Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const light = tokens(skin.slice(skin.indexOf(':where(html:not([data-skin="base"])) {'), skin.indexOf('@media (prefers-color-scheme: dark)')));
const dark = { ...light, ...tokens(skin.slice(skin.indexOf('@media (prefers-color-scheme: dark)'), skin.indexOf(' body {'))) };

for (const [name, t] of [['明るい', light], ['暗い', dark]]) {
  test(`皮の対比（${name}）: 本文 7 以上・補足 4.5 以上・リンク 4.5 以上・ボタンの字 4.5 以上・入力の枠 3 以上`, () => {
    for (const bg of ['bg', 'card']) {
      assert.ok(ratio(t.text, t[bg]) >= 7, `本文/${bg} ${ratio(t.text, t[bg]).toFixed(2)}`);
      assert.ok(ratio(t.muted, t[bg]) >= 4.5, `補足/${bg} ${ratio(t.muted, t[bg]).toFixed(2)}`);
      assert.ok(ratio(t.accent, t[bg]) >= 4.5, `リンク/${bg} ${ratio(t.accent, t[bg]).toFixed(2)}`);
      assert.ok(ratio(t['input-border'], t[bg]) >= 3, `入力の枠/${bg} ${ratio(t['input-border'], t[bg]).toFixed(2)}`);
    }
    assert.ok(ratio(t['on-accent'], t.accent) >= 4.5, `ボタンの字 ${ratio(t['on-accent'], t.accent).toFixed(2)}`);
  });
}

test('大きさ: 土台＋皮で gzip 10 KB 以内', () => {
  assert.ok(gzipSync(base).length + gzipSync(skin).length <= 10 * 1024);
});

test('やらないこと: 影・明朝・2 色目の強調を持たない。土台は色の値を持たない（既定の値は var() の予備だけ）', () => {
  for (const css of [base, skin]) {
    assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /box-shadow:(?!\s*0 0 0 2px var\(--focus)/, '影（フォーカスの縁を除く）');
    assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /Mincho|明朝|[^-]serif[,;"]/, '明朝');
  }
  assert.doesNotMatch(base.replace(/\/\*[\s\S]*?\*\//g, ''), /--(bg|text|accent|card|muted):/, '土台は色のトークンを決めない');
  assert.match(base, /prefers-reduced-motion: reduce/);
  assert.match(base, /min-height: var\(--tap\)/);
});

test('皮のどの規則も、土台のページ（<html data-skin="base">）では外れる', () => {
  const rules = skin.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{/g, '').split('}').map((r) => r.split('{')[0].trim()).filter(Boolean);
  for (const sel of rules) for (const one of sel.split(/,(?![^(]*\))/)) assert.match(one.trim(), /^:where\(html:not\(\[data-skin="base"\]\)\)/, one);
});

test('配る正本は v2 の土台＋皮をそのまま begin〜end で包んだもの', async () => {
  const { master, version } = await import('../tools/sync-common.mjs');
  const m = master();
  assert.equal(version(m), 'v2');
  assert.ok(m.includes(base.trim()) && m.includes(skin.trim()));
  assert.ok(m.indexOf(base.trim()) < m.indexOf(skin.trim()), '土台が先');
  assert.ok(m.trim().endsWith('/* yorozu-common:end */'));
});

test('本体の manifest の色は皮の背景（--bg の明るい側）と同じ（yorozu-plans 7.138。v1 の #f0ebe0・#8b4513 を残さない）', () => {
  const skin = readFileSync(new URL('../tools/common/v2/skin.css', import.meta.url), 'utf8');
  const bg = skin.match(/--bg:\s*(#[0-9a-f]{6})/i)[1].toLowerCase();
  const m = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(m.background_color.toLowerCase(), bg);
  assert.equal(m.theme_color.toLowerCase(), bg);
});

test('本体のトップ・すべての道具・英語トップの theme-color は皮の --bg（明暗の 2 行。英語トップのほかは v3 の皮）', () => {
  const skin = readFileSync(new URL('../tools/common/v2/skin.css', import.meta.url), 'utf8');
  const v3 = readFileSync(new URL('../tools/common/v3/skin-v3.css', import.meta.url), 'utf8');
  for (const f of ['index.html', 'all/index.html', 'en/index.html']) {
    const [light, dark] = [...(f === 'en/index.html' ? skin : v3).matchAll(/--bg:\s*(#[0-9a-f]{6})/gi)].map((m) => m[1].toLowerCase());
    const metas = [...readFileSync(new URL('../' + f, import.meta.url), 'utf8').matchAll(/<meta name="theme-color" content="([^"]+)"( media="[^"]+")?>/g)];
    assert.deepEqual(metas.map((m) => [m[1].toLowerCase(), m[2] || '']), [[light, ' media="(prefers-color-scheme: light)"'], [dark, ' media="(prefers-color-scheme: dark)"']], f);
  }
});

test('1 つだけで置くリンクとチップは、高さも幅も押せる大きさ（--tap）を持つ（yorozu-plans QUEUE Q-554: 「使い方」42・About 39.4 px が幅 44 px に届かなかった）', () => {
  const rule = (css, sel) => { const i = css.indexOf(sel + ' {'); assert.ok(i >= 0, sel); return css.slice(i, css.indexOf('}', i)); };
  const link = rule(base, ':where(nav li > a, p.card > a:only-child, .lang-switch a, .crumb a)');
  for (const d of ['min-height: var(--tap)', 'min-width: var(--tap)', 'justify-content: center']) assert.ok(link.includes(d), `リンク: ${d}`);
  const chip = rule(skin, ':where(html:not([data-skin="base"])) :where(.chip)');
  for (const d of ['min-height: var(--tap)', 'min-width: var(--tap)']) assert.ok(chip.includes(d), `チップ: ${d}`);
});

test('案内と規約の枠（v3 の皮の読み物。yorozu-plans Q-2391）: 頭・main.v3-read・脚、皮は legal.css か style.css の後、言語の切り替えは頭の v3-lang', () => {
  for (const f of ['about.html', 'privacy-policy.html', 'en/about.html', 'en/privacy-policy.html', 'line/index.html', 'post/index.html', 'print/index.html', 'updates/index.html', 'calendar-help.html', 'print-help.html']) {
    const html = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    assert.match(html, /<header class="v3-head">\s*<a class="v3-logo"/, f);
    assert.match(main, /^<main class="v3-read">\s*<h1>/, f);
    assert.match(html, /<footer class="v3-foot">/, f);
    assert.ok(html.indexOf('skin-v3.css">') > Math.max(html.indexOf('legal.css"'), html.indexOf('style.css"')), `${f}: 皮の css の順`);
    assert.doesNotMatch(html, /class="site-bar"|data-field|<a[^>]*>\s*[▶→]/, f);
    if (/about|privacy/.test(f)) assert.match(html, /<a class="v3-lang" href="[^"]+" lang="(en|ja)" hreflang="\1">(English|日本語)<\/a>/, f);
  }
});

test('更新情報の表の数と単位は、折れない印で包む（Q-2391）', () => {
  assert.equal(nb('配偶者 65 万円・2026年8月'), '配偶者 <span class="v3-nb">65 万円</span>・<span class="v3-nb">2026年</span><span class="v3-nb">8月</span>');
});

test('ボタンの線と角丸は .btn を持たない .btn-primary にも当たり、塗り・字・余白の規則は button と .btn だけ（yorozu-plans D695・Q-905: henkan・pac-tester の <a class="btn-primary"> が角丸 0 だった）', () => {
  const rule = (sel) => { const i = skin.indexOf(sel + ' {'); assert.ok(i >= 0, sel); return skin.slice(i, skin.indexOf('}', i)); };
  const line = rule(':where(html:not([data-skin="base"])) :where(button, .btn, .btn-primary)');
  for (const d of ['border: 1px solid var(--input-border)', 'border-radius: var(--radius)']) assert.ok(line.includes(d), `線と角丸: ${d}`);
  assert.doesNotMatch(line, /background|padding|font-weight|cursor/, '線と角丸の規則に、ほかの性質を混ぜない');
  const face = rule(':where(html:not([data-skin="base"])) :where(button, .btn)');
  for (const d of ['background: var(--card)', 'padding: 0 var(--sp-4)', 'font-weight: 700']) assert.ok(face.includes(d), `面: ${d}`);
});

test('ページの脚（body の直下の footer）の字は --fs-s（14px。yorozu-plans D695・Q-905）', () => {
  assert.match(skin, /:where\(html:not\(\[data-skin="base"\]\)\) :where\(body > footer\) \{ font-size: var\(--fs-s\); \}/);
  assert.match(base, /--fs-s: 0\.875rem;/);
});
