// 読み物の枠（main.v3-read）の中の字は 15px より小さくしない（yorozu-plans DESIGN.md 3.4・4.2、D2163、Q-2513）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../tools/common/v3/skin-v3.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);

test('読み物の枠の font-size は 15px 以上', () => {
  const sized = rules.filter(([s, b]) => s.includes('.v3-read') && /font-size:/.test(b));
  assert.ok(sized.length > 10, '見た数 ' + sized.length);
  for (const [s, b] of sized) {
    const v = b.match(/font-size:\s*([^;]+)/)[1].trim();
    const px = /^clamp\(/.test(v) ? parseFloat(v.slice(6)) : /px$/.test(v) ? parseFloat(v) : /pt$/.test(v) ? parseFloat(v) * 4 / 3 : /^(1em|inherit|var\(--fs-s\))$/.test(v) ? 15 : NaN;
    assert.ok(px >= 14.6, `${s} { font-size: ${v} }`);   // 14.6: 印刷の 11pt
  }
});

test('道具の側の css が小さくする字（code・pre・small・sup）も 15px', () => {
  assert.ok(rules.some(([s, b]) => s === 'html .v3-read :is(code, pre, small, sup)' && /font-size: 15px/.test(b)));
});

test('入らない表は字を下げず、行の名を上の段に出す（.stack・.pairs・.slim）', () => {
  for (const c of ['stack', 'pairs', 'slim']) {
    assert.ok(rules.some(([s, b]) => s.includes(`.${c} td`) && s.includes('::before') && /content: attr\(data-l\)/.test(b)), c);
    assert.ok(rules.some(([s, b]) => s.includes(`.v3-read .${c} thead`) && /clip-path/.test(b)), c + ' の見出しは読み上げに残す');
  }
});

test('公開データの一覧（/api/）: 頁だけの css にも 15px より小さい字が無く、1240px 以下は名を上の段に出す', () => {
  const s = fs.readFileSync(new URL('../tools/build-agent.mjs', import.meta.url), 'utf8');
  const px = [...s.matchAll(/font-size: ([\d.]+)px/g)].map((m) => +m[1]);
  assert.ok(px.length > 0 && px.every((n) => n >= 15), px.join());
  assert.match(s, /@media \(max-width: 1240px\) \{[^\n]*\n\s*thead \{ display: none; \}/);
});
