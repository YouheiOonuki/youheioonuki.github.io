// ジャンルの 6 つと、公開の切り替え（企画書 136）。ジャンルのトップ（genre.mjs）と、道具のページの脚の「ジャンルへ戻る道」（tools/sync-common.mjs）が同じ物を読む
import { readFileSync } from 'node:fs';

/** ジャンルの 6 枚を公開するか。true にして、公開の手順（README「ジャンルのトップの公開」）を回すと、robots・sitemap.xml・道具のページの戻る道が替わる */
export const PUBLISHED = true;
export const SITE = 'https://yorozu-craft.com/';
// 並びはどの頁でも同じ
export const GENRES = [
  ['tamesu', 'あそぶ・ためす', 'tamesu/'], ['atsumari', 'イベント・幹事', 'atsumari/'], ['ongaku', '音楽', 'ongaku/'],
  ['gakko', '学び', 'gakko/'], ['okane', '税とお金', 'seido-keisan/'],
];
/** ジャンルの帯には出さないが、頁を持つ物。星空（/hoshi/）は学びの頁から着く */
export const UNDER = [['hoshi', '星空', 'hoshi/', 'gakko']];
const SECTION = { oto: 'ongaku' };   // 節の id がジャンルの id と違う物
/** 道具のページの道 → そのジャンルのトップ { url, name }。節は data/pages.json。一覧に無い道・どのジャンルでもない節は止める */
export function genreOf(path, pages = JSON.parse(readFileSync(new URL('../../data/pages.json', import.meta.url), 'utf8')).pages) {
  const p = pages.find((x) => x.path === path); if (!p) throw new Error(`${path} が data/pages.json に無い`);
  const g = [...GENRES, ...UNDER].find((x) => x[0] === (SECTION[p.section] || p.section)); if (!g) throw new Error(`${path} の節 ${p.section} はジャンルでない`);
  return { url: SITE + g[2], name: g[1] };
}
