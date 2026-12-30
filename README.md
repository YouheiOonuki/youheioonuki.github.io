# yorozu-craft

https://yorozu-craft.com/ のトップページ（GitHub のユーザーサイト用リポジトリ）です。

## 仕組み

このリポジトリに独自ドメイン `yorozu-craft.com` を設定しています（`CNAME` ファイル）。
GitHub Pages の仕様により、Pages を有効にしたほかのリポジトリは、自動で
`https://yorozu-craft.com/<リポジトリ名>/` で配信されます。

| URL | リポジトリ |
|-----|-----------|
| https://yorozu-craft.com/ | このリポジトリ |
| https://yorozu-craft.com/web-roulette/ | [web-roulette](https://github.com/YouheiOonuki/web-roulette) |
| https://yorozu-craft.com/easy-split/ | [easy-split](https://github.com/YouheiOonuki/easy-split) |
| https://yorozu-craft.com/tabi-shiori/ | [tabi-shiori](https://github.com/YouheiOonuki/tabi-shiori) |
| https://yorozu-craft.com/gakushu-print/ | [gakushu-print](https://github.com/YouheiOonuki/gakushu-print) |
| https://yorozu-craft.com/bingo/ | [bingo](https://github.com/YouheiOonuki/bingo)（日英） |
| https://yorozu-craft.com/sekigae/ | [sekigae](https://github.com/YouheiOonuki/sekigae) |
| https://yorozu-craft.com/filetime/ | [filetime](https://github.com/YouheiOonuki/filetime)（日英） |
| https://yorozu-craft.com/gengo/gakunen/ | [gengo](https://github.com/YouheiOonuki/gengo)（日英） |
| https://yorozu-craft.com/furigana/ | [furigana](https://github.com/YouheiOonuki/furigana)（日英） |
| https://yorozu-craft.com/web-metronome/ | [web-metronome](https://github.com/YouheiOonuki/web-metronome) |
| https://yorozu-craft.com/hoshizora-sanpo/ | [hoshizora-sanpo](https://github.com/YouheiOonuki/hoshizora-sanpo)（日英。英語は本体と天文カレンダー。星座図鑑は日本語のみ） |
| https://yorozu-craft.com/shaho-check/ | [shaho-check](https://github.com/YouheiOonuki/shaho-check) |
| https://yorozu-craft.com/loan-sim/ | [loan-sim](https://github.com/YouheiOonuki/loan-sim) |
| https://yorozu-craft.com/lifeplan/ | [lifeplan](https://github.com/YouheiOonuki/lifeplan)（画面は広告なし、使い方は広告あり: D258） |
| https://yorozu-craft.com/nittei-kouho/ | [nittei-kouho](https://github.com/YouheiOonuki/nittei-kouho) |
| https://yorozu-craft.com/denki-dai/ | [denki-dai](https://github.com/YouheiOonuki/denki-dai) |
| https://yorozu-craft.com/todofuken-quiz/ | [todofuken-quiz](https://github.com/YouheiOonuki/todofuken-quiz) |
| https://yorozu-craft.com/md-viewer/ | [md-viewer](https://github.com/YouheiOonuki/md-viewer) |
| https://yorozu-craft.com/pac-tester/ | [pac-tester](https://github.com/YouheiOonuki/pac-tester) |
| https://yorozu-craft.com/seido-keisan/ | [seido-keisan](https://github.com/YouheiOonuki/seido-keisan)（制度の計算機。`/nenmatsu/` 年末調整、`/juminzei/` 住民税、`/ikukyu/` 育休・産休、`/iryohi/` 医療費控除。今後ページを足す） |
| https://yorozu-craft.com/toban/ | [toban](https://github.com/YouheiOonuki/toban)（日英。英語はグループ分け） |
| https://yorozu-craft.com/gakko-keisan/ | [gakko-keisan](https://github.com/YouheiOonuki/gakko-keisan) |
| https://yorozu-craft.com/quiz-hiroba/ | [quiz-hiroba](https://github.com/YouheiOonuki/quiz-hiroba) |
| https://yorozu-craft.com/fitbit-export/ | [fitbit-export](https://github.com/YouheiOonuki/fitbit-export) |
| https://yorozu-craft.com/otasuke/ | [otasuke](https://github.com/YouheiOonuki/otasuke)（広告なし: D118） |
| https://yorozu-craft.com/tameshite/ | [tameshite](https://github.com/YouheiOonuki/tameshite)（老眼チェックは広告なし: D118） |
| https://yorozu-craft.com/unplugged/ | [unplugged](https://github.com/YouheiOonuki/unplugged) |
| https://yorozu-craft.com/henkan/ | [henkan](https://github.com/YouheiOonuki/henkan)（1 ファイル版 henkan.html あり） |
| https://yorozu-craft.com/ai-log/ | [ai-log](https://github.com/YouheiOonuki/ai-log)（日英） |
| https://yorozu-craft.com/ADSearch/ | [ADSearch](https://github.com/YouheiOonuki/ADSearch)（PowerShell ライブラリ。紹介ページは `docs/` から公開） |
| https://yorozu-craft.com/infra-calc/ | [infra-calc](https://github.com/YouheiOonuki/infra-calc)（インフラの計算機） |
| https://yorozu-craft.com/yomeru-hondana/ | yomeru-hondana（学年の漢字で読める青空文庫。手元だけのリポジトリ。`site/` から公開。本文と `index.json` は別の配る単位） |
| https://yorozu-craft.com/zusetsu-rfc/ | zusetsu-rfc（図説 RFC。手元だけのリポジトリ。`docs/` から公開。1 本ずつは `/zusetsu-rfc/<番号>/`） |

## ファイル

| ファイル | 役割 |
|---------|------|
| `index.html` | ツール一覧のトップページ |
| `404.html` / `tools/build-404.mjs` / `tests/build-404.test.mjs` | 存在しない URL を開いたときのページ。ドメイン直下のみ有効。ツール配下は各ツールの 404.html（「ツールを追加するとき」の 10）。`404.html`（本体と各ツール）は `tools/build-404.mjs` の生成物で手で書かない（色と字は `tools/common/v2/` の皮から写す。yorozu-plans ROADMAP 7.134 (2)） |
| `CNAME` | 独自ドメインの設定。消すとドメインが外れるので注意 |
| `robots.txt` | 検索エンジン向けの指示。**ドメイン直下のものしか読まれない**ので、全ツールのサイトマップをここに並べる |
| `sitemap.xml` | トップページのサイトマップ |
| `favicon.svg` / `favicon-32.png` / `apple-touch-icon.png` | yorozu-craft のマーク「万」。トップページ・共通ページ・404 のタブのアイコン（PNG は SVG 非対応のブラウザ用と、iPhone のホーム画面用）。各ツールのアイコンはツールごとに持つ |
| `og-image.png` | トップページの SNS 共有用画像（1200×630、「万」のマークと yorozu-craft）。`index.html` の `og:image` から参照。各ツールの共有用画像はツールごとに持つ |
| `about.html` / `privacy-policy.html` | **全ツール共通**の運営者情報・免責事項 / プライバシーポリシー。ツール名を出さない書き方にしてあり、ツールを追加しても直さない（これまでに無い種類の機能を持つツールを作るときだけ追記。「ツールを追加するとき」の 8） |
| `en/index.html` | 英語のトップ `https://yorozu-craft.com/en/`（2026-09-24）。**英語版のあるツールだけ**を載せ、全部の一覧は日本語のトップへ案内する。日本語のトップと `hreflang` で結んである。英語のツールページのフッターのホーム（`../../en/`）はここに向ける |
| `en/about.html` / `en/privacy-policy.html` | 上の2ページの英語版（2026-09-24。英語のツールページのフッターはこちらに向ける。「ツールを追加するとき」の 23）。日本語版と食い違ったら日本語版が優先と明記してある。**日本語版を直したら英語版も同じ日に直す** |
| `reset-storage.js` / `legal.css` の `.reset-all` | 「保存したデータをすべて削除（初期状態に戻す）」ボタンの部品（2026-09-25。yorozu-plans K123）。各ツールは同じものを写して使う（「ツールを追加するとき」27）。プライバシーポリシー 3 章の「このサイトのすべてのツールの保存データを削除」もこれで動く（全ツールの接頭辞の一覧を `data-reset-storage` に書く） |
| `legal.css` | 上の4ページのスタイル（日英の切り替えリンク・翻訳の注記・折りたたみ・用途別の入口の一覧を含む）。先頭に共通の部品とトークン（`yorozu-common`。ダークモードもここで端末の設定に合わせる。2026-10-03 企画書 59） |
| `print-help.html` | **全ツール共通**の「スマホで印刷する」（家のプリンター・PDF・コンビニ・A5 冊子と横向き）。2026-09-24（コンビニの期限と料金は 2026-12-22）。手順は公式ページ（Apple・Google・ネットプリント・シャープ・ローソン）で確かめたものだけ書き、出典と確認日をページ内の折りたたみに置く。印刷できるツールの印刷ボタンの近くと使い方ページから `../print-help.html` で 1 行リンクする。スタイルは `legal.css`。日本語だけ（英語版を作るときは hreflang を足す） |
| `calendar-help.html` | **全ツール共通**の「カレンダーに登録する」（Google カレンダーの URL で追加・iPhone の照会カレンダー・Outlook の Web からサブスクライブ）。2026-10-02（ROADMAP 7.14 の 2、K129）。`print-help.html` と同じ型（intro 600 字以内、手順と出典は折りたたみ）。手順は Google・Apple・Microsoft の公式ヘルプで確かめたものだけ。購読用の .ics（`/seido-keisan/data/kaitei.ics`・`/hoshizora-sanpo/data/tenmon.ics`、CC0）の「カレンダーに登録」の欄から `../../calendar-help.html` でリンクする。.ics は sitemap に入れない。.ics を足したらこのページの「登録できるカレンダー」にも足す |
| `llms.txt` / `api/index.html` / `api/index.json` / `api/openapi.json` / `tools/build-agent.mjs` | **agent 向けの読み口**（2026-10-03。yorozu-plans ROADMAP 7.17 の K133、7.184 F の Q-090）。`llms.txt` は全ツール（`data/pages.json` の節の順。題名・説明・使い方ページ・hreflang の英語／日本語の対）を 1 行ずつと、pages.json に無い sitemap のページ（入口）、公開データの URL・ライセンス・確認日、計算の API と MCP。`api/openapi.json` は計算の API の OpenAPI 3.1 で、手元の yorozu-api の原文（`AGENT_API_DIR`。build.ps1 が `Claude\Projects\yorozu-api` を渡す）の `GET /v1`・MCP の `tools/list`・`MAX_BODY` から作る。本番の Worker は呼ばず、原文が無ければ build を止める（yorozu-plans 7.186 D477）。本番の Worker との一致は check-site の警告。テストはネットに出ない写し `tests/fixtures/agent-api.json`（yorozu-api を変えたら `AGENT_API_DIR=… node tools/build-agent.mjs --write-fixture`。写しと今のコードの一致は yorozu-api が隣か `YOROZU_API_DIR` にあるときの 1 本が見る）。`api/` は公開データ（各リポジトリの `data/*.json`・`*.ics`、どれも CC0）の一覧で、各ファイルの中の `license`・`checked`・`generated`・`source` を写したもの（人が読む `index.html` と機械が読む `index.json`）。**生成物で、git に入れない**: サイトのビルド（yorozu-plans `tools/deploy/build.ps1`）が、組み立てた配信フォルダから毎回作る（yorozu-plans 7.70 D342。前は手で作り直していて、10-03 から止まっていた）。`check.ps1` が llms.txt の作成日を sitemap の最新の lastmod と比べる。データを足したら `build-agent.mjs` の `DATASETS` に 1 行。robots.txt は全部許可のまま（7.17 (d)）。データは GitHub Pages の既定で `Access-Control-Allow-Origin: *` |
| `for/teachers/` / `for/kaigo/` / `for/it/` | **用途別の入口**（2026-10-01。yorozu-plans GROWTH 10 章・ROADMAP 7.10.3 b）。先生・介護・デイサービス・情シスの方に向けて、載せる道具をこの順で 1 行ずつ並べ、印刷の手順（情シスは 1 ファイル版の持ち込み方）を置く。在日外国人向けは英語のトップ `/en/` がそれ（新しいページは作らない）。**載せる道具と順は GROWTH 10 章の表が正本**（増やすときは表を直してからページを直す）。トップからは、ナビの下の「使う人から」1 行（`.for-row`）で届く（カードは増やさない。2026-10-03 に節の末尾から移した）。`for/kaigo/` は高齢者向けなので広告なし（D118。AdSense は meta だけ、先頭に定型文。check-site の `META_ONLY_PAGES`・`ELDERLY_PAGES`）で、載せる道具も広告なしのページだけ。コミュニティや X・note に貼るときはこの URL を使う（参照元で数える） |
| `yt/<道具>/`（`yt/sekigae/`・`yt/toban/`・`yt/furigana/`） | **YouTube ショートの着地**（2026-10-03。yorozu-plans ROADMAP 7.16 D207、K128）。動画の終わりと説明欄に出す短い URL `yorozu-craft.com/yt/<道具>`。中身は `noindex` と即時の転送（`meta refresh 0` ＋ `load` で `location.replace`）だけで、**文は置かない・sitemap に載せない・AdSense は入れない**。Cloudflare ビーコンは入れる（`/yt/` の PV が YouTube から来た数。JS の転送は `load` の後なので、ビーコンの読み込みを待つ）。転送先は道具の入口（`/<リポジトリ名>/`）。道具を足すときは、同じ形のページを写し、check-site の `YT_PAGES` と yorozu-plans の `tools/video/scripts/*.json` の `end.urlText` にも足す |
| `ads.txt` | AdSense の販売者情報。ドメイン直下に1つだけ置く（全ツール共通） |
| `tools/check-site.mjs` / `.github/workflows/check-site.yml` | サイト横断チェックと、その週1回の自動実行（下の「共通の確認テスト」） |
| `data/pages.json` / `data/season.json` / `tools/build-top.mjs` / `top.js` / `top.css` / `all/index.html` / `tests/top.test.mjs` | トップの構成（yorozu-plans ROADMAP 7.23。2026-10-03）。`data/pages.json` は道具と子ページの一覧・公開日・別名（`aliases`、検索だけに使う）・用途の節（`sections`）・英語トップの行（`en`）。ページは節（`section`、1 つ）と話題（`topic`、看板の節の `topics` の id。無くてよい）を別に持つ。節は `/all/`・検索・「ほかの道具」の棚の置き場、話題はトップの看板の札の置き場で、看板でない節のページも `topic` を持てば、節はそのままに札へ移る（看板の節の行の後に並ぶ。例: `/gengo/` は節が家族・介護、話題が期限と予定。yorozu-plans D1610）。トップでは 1 つのページは 1 か所にだけ出すので、`topic` を持つページは自分の節の棚（「もっと見る（N 件）」も）から外れ、いまの時期の行も札の側だけに上がる。`/all/`・検索の節は `section` のまま（D1619）。`data/season.json` は「いまの時期」（月 → 最大 3 ページと理由 1 文と出典）。`tools/build-top.mjs` がそこからトップ・英語トップ・すべての道具（`/all/`）・用途別の入口の欄（`<!-- top:<欄>:begin -->`〜`end` と `new-tools`）を作る（手で書かない。`--check` で最新か）。`top.js` は検索（端末の中だけで絞る。送信しない）と月の入れ替え、`top.css` は共有の部品。`top.js` の `ROOT_DIRS`（`en`・`all`・`line`）は、道具のリポジトリではなくこのリポジトリの中にある最上位のフォルダ: トップの行のアイコンは本体の `favicon.svg` を指し、check-site は道具として数えない（sitemap・404・保存内容の一覧を求めない）。本体に最上位のページを足すときはここに足す（`/line/` は yorozu-plans 企画書 76）。テストは `node --test tests/*.test.mjs` |
| `tools/top/priority.mjs` / `tools/top/ledger.mjs` / `data/priority-input.json` / `tests/priority.test.mjs` | トップの行の順（`priority`。yorozu-plans ROADMAP 7.24.1。2026-10-03）。下の「トップの行の順（priority）」 |
| `tools/common/v2/base.css`・`skin.css` / `tools/sync-common.mjs` | 共通の土台と皮の正本と、それを各ツール・このリポジトリのページに配る・確かめるスクリプト（下の「共通の部品とトークン」） |
| `hakken-data/` / `tools/hakken-data/` / `tests/hakken-*.test.js` | 発見の元データ（`/hakken-data/` と、産科病院・コレラ・ナイチンゲール・日食・ハッブル・チャレンジャー・マイケルソン・ゴルトン・ダーウィン・キーリング・リービット・マイケルソンとモーリーの 12 枚）。元の表から写した数は `tools/hakken-data/*.tsv`、照らす計算は同じフォルダの `check-*.py` とその出力 `kekka-*.txt`（試験はこの出力と照らす）。写した数は 2026-12-23（マイケルソンとゴルトンは 2026-12-29、ダーウィン・リービット・マイケルソンとモーリーは 2026-12-30）に Claude が元の本・論文の表と照らした。キーリングは写しではなく、スクリップス海洋研究所の 2026-12-07 のファイル（`keeling-mlo-2026-12-07.csv`、CC BY 4.0）をそのまま置いて固定し、取り直さない。STS-9 の打ち上げ日は 2026-12-24 に NASA の公式のページで確かめた。授業で配る 1 枚は、`hakken-data/kami.js`・`kami.css`（組み方と印刷）と、各ページの `mondai.js`（説明・問い・先生用の答え）。表の数は `keisan.js` から取り、`mondai.js` に写さない（キーリングは表が 1 枚に入らないので作らない）。単元の名前は、2026-12-30 に文部科学省の学習指導要領（中学は平成 29 年、高校は平成 30 年の告示）で、答えに使う計算の範囲は数学の解説で確かめた。先生用の答え（`kotae`）は、生徒用の紙に在る値と単元の範囲の計算だけで書き、範囲の外は「発展」（`hatten`）、論文の値は注（`chui`）に分ける。答えの数は、試験が紙の表から計算し直して照らす。OG 画像は `tools/hakken-data/og.mjs` で撮る。`data/pages.json` には一覧の 1 行だけを置き、1 枚ずつは載せない（`tools/build-top.mjs` の `SHEET_DIRS`） |
| `tools/common/v3/skin-v3.css`・`screen-v3.js` / `tests/v3.test.mjs` | v3 の皮「答えが主役」の正本（下の「v3 の皮」） |
| `tools/top/examples.mjs` / `data/top-examples.json` | トップの例の面 3 つの数字。隣の repo（loan-sim・seido-keisan）の、頁が開いた時の例と同じ入力・同じ計算の関数から出す（手で書かない）。計算や例を変えたら `node tools/top/examples.mjs` → `node tools/build-top.mjs` |
| `search-index.json` | 道具のページの頭の探す窓が、触った時に読む一覧。トップに埋めた一覧と同じ中身を `tools/build-top.mjs` が書く |
| `tools/top/genres.mjs` | ジャンルの 8 つと公開の切り替え（下の「ジャンルのトップの公開」） |
| `data/genre-more.json` | ジャンルのトップの一覧の終わりに足す行（下の「ジャンルの一覧に、公開したページを 1 行足す」） |
| `tools/common/calc/*.js` | 道具をまたいで使う計算の正本（`sync-common.mjs --calc` で各リポジトリに配る。下の「道具をまたいで使う計算」。D484） |
| `LICENSE` | MIT License（著作権者 Youhei Oonuki） |

## ツールを追加するとき

1. `yorozu-template` の「Use this template」でツール用のリポジトリを作り（名前は URL になるので、短いローマ字＋種類。例: `loan-sim`、`nittei-kouho`。2026-09-23 決定 D9）、クローンして `node tools/init.mjs <リポジトリ名> "<ツール名>" "<説明文>" [--pwa]` を 1 回だけ実行する（名前・説明・日付を置き換え、`--pwa` なしならオフライン対応の部分を消す。詳しくは yorozu-template の README）。Settings → Pages で `main` / `(root)` を公開する。証明書が発行されたら **Enforce HTTPS にチェック**（2026-09-23 に 6 リポジトリすべて on にした。それまで http のまま 200 を返していた。API なら `gh api -X PUT repos/YouheiOonuki/<リポジトリ名>/pages -F https_enforced=true`）
2. **トップは `data/pages.json` から作る**（`index.html` を手で書かない）。**規則（ROADMAP 7.23・7.24.1）: 1 行 ＝ 1 用途（入口ページも子ページも同列）。節（`section`）はページごと。一言 `note`（15 字以内）のあるページが行の候補で、節（札。v3 で節 ＝ 札、柱 5・そのほか 3 行、残りは札の「もっと見る（N 件）」。チップは消えた）ごとに `priority` の上位が行（`pin: true` は柱の節（`pillar`）で 2 件まで・ほかの節は 1 件まで、priority より先。2 件の中の順は priority の順。同点は入口ページ ＞ 子ページ、次に公開日の古い方: 7.24.2 の 2）、残りの候補は「もっと見る（N 件）」（`<details>`）。チップは**節の先頭の行だけ**（7.24.2 の 3。2〜3 行目の子ページは入口ページで届く）に、その行の `related`（その節で人が次に行きやすい 3 つ。用途のつながりで手で選ぶ。同じリポジトリに限らない）を出し、3 つに満たなければ同じ節のページを priority の順で埋める。同じ節で行に出ているページとチップに出たページは重ねない（チップに出たページは「ほかに」から外す）。「ほかに」の行のチップは related だけ**。全体 3 画面の上限を優先する（`tools/build-top.mjs` の `CHIP_ROWS`＝1。上位 3 行すべてに出すと 2,800px 前後、2026-10-03 の実測）。`/all/` は一覧なので 3 画面の対象外で、1 画面目に検索欄と節の目次（7 つへのジャンプ）、各節の見出しに「トップへ」（7.24.2 の 4）。新しいページの行は `section`・`aliases`（検索の別名。全行に 1 つ以上）と、行の候補にするなら `name`（表示名）・`note`・`related`、短いチップ名が要れば `chip`。足したら `node tools/top/priority.mjs` → `node tools/build-top.mjs`。全ページは `/all/` と検索でも引ける。スマホ（390×844）で 1 画面目 700px・全体 3 画面（2,532px）以内（`measure_fold.cjs`）。節は「くらし・お金」／「集まり・イベント」／「情シス・IT」／「変換・データ」／「子どもの学び」／「あそぶ・ためす・星空」／「親・家族のために（広告なし）」の 7 つ（`sections`）。check-site の「トップの一覧と sitemap」は入口（`./<リポジトリ名>/`）だけを数える
   - **新しいページ（道具でも子ページでも）を公開したら、`data/pages.json` に 1 行（`path`・`date`＝その index.html を初めてコミットした日・`title`、欄で短くしたいときは `short`）足して `node tools/build-top.mjs`** を実行する。トップの「新しいツール」が公開日の新しい順の 6 件に入れ替わる（手で書かない）。check-site が、sitemap の道具のページが `data/pages.json` に全部あるか・欄が最新か・どのページもトップから 2 クリック以内（トップか、トップにある入口のページから）かを確かめる。新しいツールは公開後すぐ載せる（REVIEW R11 の実機の再点検を待たない。ROADMAP 7.20）
3. `robots.txt` に `Sitemap: https://yorozu-craft.com/<リポジトリ名>/sitemap.xml` を追加する
4. ツール側の canonical / OGP の URL は `https://yorozu-craft.com/<リポジトリ名>/` にする
5. ツールの**全ページの `<head>` に AdSense のタグを入れる**（審査とドメインの確認は済んでいるので、ツールごとの申請は不要）。
   ただし、全画面で操作するツール本体（例: hoshizora-sanpo のプラネタリウム画面）は、自動広告が操作ボタンを隠さないよう `<meta name="google-adsense-account">` だけにして、広告は図鑑・使い方などの読みものページで出す。こどもが遊ぶ画面（todofuken-quiz の本体）も同じく meta だけにし、広告は保護者向けページだけに出す（決定 D18）。**高齢者・親向けのページ（otasuke の全ページ、gengo の回忌、seido-keisan の年金の繰上げ・高額療養費、quiz-hiroba の昭和クイズ、tameshite の老眼チェック、用途別の入口の `for/kaigo/`）も meta だけ**（yorozu-plans D118。要望文の最大の障壁が広告だったため）

   ```html
   <meta name="google-adsense-account" content="ca-pub-5375267956079717">
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5375267956079717"
        crossorigin="anonymous"></script>
   ```
6. ツールの**全ページの `</body>` 直前に Cloudflare Web Analytics のビーコンを入れる**（トークンはドメイン共通なので、そのまま同じものを使う）。（共通のプライバシーポリシーに記載済み）

   ```html
   <!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "b79bf821e1fd4b6683866d493b1de426"}'></script><!-- End Cloudflare Web Analytics -->
   ```
7. PWA（Service Worker）にするツールは、**キャッシュ名を `<リポジトリ名>-` で始め（例: `web-metronome-v1`）、古いキャッシュを消すときもその名前で始まるものだけを消す**。全ツールが同じオリジン（`yorozu-craft.com`）でキャッシュ領域を共有しているため、ほかのツールのキャッシュを消すと、そのツールがオフラインで開けなくなる。`manifest.webmanifest` に `id` を書くなら `/<リポジトリ名>/` にする（`./` はドメイン直下と解釈され、ほかのツールと同じアプリ扱いになる）

   ```js
   // sw.js の activate（自分のキャッシュだけを掃除する）
   keys.filter(k => k.startsWith('<リポジトリ名>-') && k !== CACHE).map(k => caches.delete(k))
   ```

8. **運営者情報・プライバシーポリシーはツールごとに作らない。このリポジトリの共通ページにリンクするだけで、共通ページは直さない**
   - ツールのフッターに `../about.html`（運営者情報）と `../privacy-policy.html`（プライバシーポリシー）へのリンクを置く
   - ツール固有のこと（ブラウザに何を保存するか、利用上の注意、データの出典・ライセンスなど）は、**ツールの使い方ページ**に「ご利用上の注意・データの扱い」として書く
   - 同じ節に**ご要望・不具合の報告へのリンク**を置く（サイトの投書箱 `/post/?from=<そのページのパス>`。来たページが一覧に記録されるので、どの道具への声かが分かる。2026-10-11 に Google フォームから寄せた: yorozu-plans ROADMAP 7.31.1 (2)、D288。yorozu-template の guide.html に入っている）

     ```html
     <p><a href="/post/?from=/<リポジトリ名>/<ページ>">ご要望・不具合の報告</a>：いただいた内容をもとに直します。お返事はしていません。</p>
     ```
   - 共通ページはツール名を出さない書き方にしてある（「一部のツールは〜」）。次のような**これまでに無い種類の機能**を持つツールを作るときだけ、共通ページに一般的な1文を足す：アカウント登録・ログイン、サーバーへのデータ送信やファイルのアップロード、マイク・カメラなど位置情報以外の端末機能、決済、外部サービスとの連携、Cookie を使う仕組み

9. **フォントは端末のフォントで、`font-family` の並びだけ全ツールで揃える。Web フォントは読まない**（2026-09-23 決定。実測は下の「フォント」の節）。**例外**: 学習プリントメーカー（gakushu-print）のなぞり書きのマス目だけ、端末に教科書体が無いときに Klee One（OFL）をリポジトリ内の `fonts/` から読む（字形が学習の中身そのもののため。かなと漢字に分けて最小限に絞る。2026-09-24 オーナー決定）

   ```css
   font-family: "Noto Sans JP", "Noto Sans CJK JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
   ```

   Android は Noto Sans CJK が標準搭載なので端末側のフォントで Noto Sans JP になり、iOS はヒラギノ、Windows はメイリオで出る。hoshizora-sanpo は `--sans` にこの並びを入れる（見出しの明朝 `--serif` はそのまま）

10. **ツールの直下に `404.html` を置く**（`node tools/build-404.mjs --write ../<リポジトリ>` で生成する。`--check` で最新か。リンクは絶対パス `/`、`noindex`、Cloudflare ビーコンあり、AdSense なし）。GitHub Pages はツール配下の存在しない URL に、ドメイン直下の 404.html ではなく、そのリポジトリの 404.html（無ければ GitHub の既定ページ）を返すため
11. **入力内容を含む共有 URL は `#` 以降に入れる**（`?` クエリに入れない。共通プライバシーポリシー 5 節「入力内容は URL の『#』以降に入っているため、リンクを開いても当サイトのサーバーには送信されません」に合わせる。例: easy-split の `#s=`）。`?` は、入力内容を含まない目印（例: web-roulette の `?debug=1`）にだけ使う
12. **ブラウザに保存するときのキーは `<リポジトリ名>_` で始める**（例: `loan-sim_draft`。ハイフンは区切りに使わない）。全ツールが同じオリジンで localStorage を共有しているため、接頭辞の無いキーは読みも書きもしない。IndexedDB を使うなら DB 名にも同じ接頭辞を付ける。読み書きはすべて try/catch で囲む。容量はオリジン全体で約 5MB を共有するので、長い文書や大きなリストを保存するツールは容量に注意する（数値の上限は設けない。2026-09-23 決定 D12）
13. **Service Worker を使うときの追加の決まり**（7 に加えて）
   - 登録は `navigator.serviceWorker.register('./sw.js')` だけにする（`scope: '/'` を指定しない。ドメイン全体を横取りして、トップやほかのツールがそのツールのキャッシュに置き換わる）
   - fetch ハンドラは自分のパス配下だけを扱う（hoshizora-sanpo の `sw.js` の guard と同じ: `if (!url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;`）
   - `manifest.webmanifest` の `id` は必ず `/<リポジトリ名>/` と書く
14. **ページの名前**: 使い方・注意・根拠を書くページは `guide.html`。ツール側で `about.html` という名前は使わない（共通の運営者情報と紛れる）。ツール内の `about.html`・`privacy-policy.html`（共通ページへ移動するだけのページ）は、旧 URL があった既存ツールだけの経過措置なので、新しいツールには作らない
15. **共通ページへのリンクは相対パスで書く**（`../about.html`・`../privacy-policy.html`。下の階層のページは `../../about.html`）。ドメインが変わっても動くようにするため
16. **ライセンス**: リポジトリ直下に MIT の `LICENSE` を置く（著作権者 Youhei Oonuki）。第三者のデータやライブラリを使うときは、その出典とライセンスをツールのページと README に書く
17. **テスト**: 計算ロジックがあるツールは `tests/*.test.js` を `node --test` で動く形で書き、`.github/workflows/test.yml`（easy-split と同じもの）を置いて push・PR のたびに自動で走らせる。ロジックの薄いツールは不要
18. **公開前の仕上げ**: `sitemap.xml` に `lastmod` は書かない（配信の `build.ps1` が各 URL のファイルの git の最終コミット日で書く。yorozu-plans ROADMAP 7.179 D469）。SNS 共有用の `og-image.png`（1200×630）を用意する。公開したら Search Console にそのツールの `sitemap.xml` を送信する（2026-09-23 決定 D14）
19. **ダークモード**（新しいツール）: `prefers-color-scheme` で端末の設定に自動で合わせる。手動の切り替えは付けない（2026-09-23 決定 D8。既存ツールのテーマ切り替えはそのまま）
20. **ブラウザに保存するツールは、保存している内容を JSON ファイルに書き出し・読み込みできるようにする**（「ファイルに書き出す」「ファイルから読み込む」の 2 つのボタンを、保存・共有のボタンの近くに置く）。形式は `{ "tool": "<リポジトリ名>", "version": 1, "exportedAt": "<ISO 8601>", "data": { localStorage に保存しているものと同じ形 } }`、ファイル名は `<リポジトリ名>-backup-YYYYMMDD.json`。読み込むときは `tool` が自分のツールかを確かめ、中身はそのまま信じずにツールの既存の正規化（`normalize` など）を通し、上書きする前に確認を出す。ファイルは端末の中で作るだけで、どこにも送信しない。使い方ページの「ご利用上の注意・データの扱い」にも 1 行書く。理由: 需要調査（yorozu-plans の DEMAND.md 2 章）で、ストアの低評価レビューのうち「消えた・機種変更で引き継げない・バックアップ」が 750 件を超えていたため（2026-09-24 決定 D31）。書き出し・読み込みの関数とテストは yorozu-template の `calc.js`・`tests/backup.test.js` に入っている
21. **ほかのツールへの導線**（yorozu-plans の GROWTH.md）: 置くのは**結果が出た直後**だけで、1 画面に**最大 2 つ**。文言は「その結果を使って次にすること」（例:「日程が決まったら → 旅のしおりを作る」）。「関連ツール」「おすすめ」の枠は置かない。値を渡すときは `#` 以降で（11）、計算の前提が違う値（所得税と住民税の課税所得など）は渡さない。共有リンクで開いた画面には「自分のを新しく作る」を置く
22. **印刷物のクレジット**は `yorozu-craft.com/<リポジトリ名>/print/` の着地ページに向ける（紙から来た人を数えるため）。既定で表示し、設定で外せるようにする。着地ページは `noindex` にして sitemap に載せない
23. **英語版を持つときの決まり**（yorozu-plans の GLOBAL.md 3.2。2026-09-24 オーナー決定 D44・D46・D48〜D50）
   - 置き場は同じリポジトリの **`/<リポジトリ名>/en/`**（`en/index.html`、必要なら `en/guide.html`）。別ドメイン・`/en/<ツール>/` にはしない
   - `<html lang="en">`。**canonical は英語ページ自身**。`hreflang` で日英を**両方向**に結ぶ（日本語ページと英語ページの両方に同じ 3 行: `ja`・`en`・`x-default`＝日本語ページ）。対になるページどうしで、片方にだけ書かない

     ```html
     <link rel="alternate" hreflang="ja" href="https://yorozu-craft.com/<リポジトリ名>/">
     <link rel="alternate" hreflang="en" href="https://yorozu-craft.com/<リポジトリ名>/en/">
     <link rel="alternate" hreflang="x-default" href="https://yorozu-craft.com/<リポジトリ名>/">
     ```
   - 英語ページも sitemap.xml に載せる。画面の上の方に日英の切り替えリンク（`hreflang` と `lang` 付き）を置く
   - **英語版を足したら、`data/pages.json` の `en.pages`（`path`・`date`・`title`・`note`・`aliases`）と `en.sections` の合う節に 1 行足して `node tools/build-top.mjs`**（頭の「If you live in Japan」に出す時だけ `en.head` にも。3 つまで、公開した頁だけ）（英語のトップ `/en/index.html` の欄ができる）（リンクは `../<リポジトリ名>/en/`。1 つのリポジトリに英語ページが複数ある制度の計算機は `../seido-keisan/en/<ページ>/`（D75。例: `en/pension-refund/`）で、hreflang の対は日本語の各ページ（`/seido-keisan/dattai-ichiji/`）。説明は英語ページの冒頭の文から取る）。フッターのホームは英語のトップ（`../../en/`）に向ける
   - フッターの共通ページへのリンクは**英語の共通ページ**（`../../en/about.html`・`../../en/privacy-policy.html`）に向ける（15 と同じく相対パス）。日本語の共通ページには向けない
   - 制度の値・確認日など**日付のついた値は、日本語ページと同じ定数ファイル（`constants.js` など）から読む**。英語ページに値を書き写さない（値を 2 か所に持たない）
   - 名前は英語で検索される言い方にする（サジェストに出る語。例: "PAC file tester"）。romaji は本文で 1 回だけ併記する（"residence tax (juminzei)"）。学習者向けは日本語の語を見出しに残す
   - 英語は LLM が書き、統制役が読んで確かめてから公開する（機械翻訳のまま出さない。オーナーの承認は要らない）。金額は円のまま（為替換算しない）
   - ご要望・不具合は同じ投書箱（8 の `/post/?from=<そのページのパス>`）。リンクに英語の注記を付ける（例: "Feedback box (in Japanese; you can write in English). We read every message but do not reply."）
   - AdSense（5）・Cloudflare ビーコン（6）の決まりは日本語ページと同じ（同じ自動広告、同じトークン）
   - 本体の UI が日本語のままなら、そのことを英語ページに明記し、画面の日本語ラベルと英語の意味の対応表を置く（例: pac-tester の `/en/`）
24. **文章の量**（yorozu-plans の `docs/WRITING.md`。2026-09-24 決定 D52〜D58）: 画面の本文は制度の計算機 900 字・道具 400 字、使い方ページは 2,500 字・1,500 字まで（`<select>` と `<details>` の中は数えない）。見出し（h2）は 7・6 まで、FAQ は 5 問・3 問まで（質問に検索語を含める）。免責・出典・データの扱いは WRITING.md 2 章の定型文を使い、条文と対象外の列挙は `<details>` に入れる。公開前に `python3 yorozu-plans/tools/writing/measure.py --type seido|tool <ファイルか URL>` を実行し、「要修正」が無いことを確かめる（英語ページは `--en`。語数で 画面 250・使い方 800／600。紹介・案内ページは `--type intro`、カレンダーや図鑑などの読み物ページは `--type read`。2026-09-25 見直し）
25. **画面の骨組み**（yorozu-plans の `docs/SCREEN.md`。2026-09-24 決定 D59〜D66）: 入力 → 結果（計算機・道具）か、設定 → 出力（印刷物・ダウンロード型）のどちらかにする（SCREEN.md 1 章）
   - 必須の入力は 1 つの `<fieldset>`（見出しは `legend`）に、制度 6・道具 3・印刷物 4 項目まで。その直後に結果（`aria-live="polite"` の大きな数字 1 つ）を置き、間に段落や見出しを挟まない
   - 一部の人だけの入力は**結果の後ろ**の `<details>` に置き、`summary` に今の状態を書く（「配偶者: なし」）。保存・書き出しも `<details>` に入れる
   - 結果（印刷物は印刷ボタン）が画面の外にあるときだけ、**上端**に 44px の固定バー（数字 1 つと「結果へ」）を出す。下端は AdSense のアンカー広告が使う。PC（900px 以上）の 2 カラムは制度の計算機だけ
   - 印刷では固定バーと広告を消す
   - 部品（CSS・`screen.js`・`index.html` の骨組み）は yorozu-template に入っている
   - 公開前に `node yorozu-plans/tools/ui/measure_fold.cjs <ベース URL> --type seido|tool|print|download|play <パス>` を実行し、「要修正」が無いことを確かめる。上限（390×844 の画面数）は、結果か主なボタンが 制度 1.5・道具 1.0・印刷物 1.5・ダウンロード型 0.4、最初の操作が 0.6（ダウンロード型 0.4・遊び 0.5）、ページ全体が 4・3・3・2
26. **作業と公開の決まり**（yorozu-plans の ROADMAP 7.8。2026-09-25）
    - 作業を始める前に必ず `git fetch` し、**最新の origin/main から枝を作る**（古い手元のコピーを土台にすると、公開済みの変更とぶつかる）
    - **CI（`.github/workflows/test.yml`）が通るまでマージしない**。PR の CI の結果を確かめてからマージする
    - **辞書などの大きなデータは、画面のキャッシュと分けて持つ**。`sw.js` の画面のキャッシュ名（`<リポジトリ名>-vN`）を上げても大きなデータは消さない（例: furigana の `furigana-dict-lindera-2.0.0`）。取り込む側（Worker など）と `sw.js` で同じ名前にし、テストで一致を確かめる
    - GitHub Actions は `actions/checkout@v5`・`actions/setup-node@v5` を使う（v4 は Node 20 向けで非推奨。`ubuntu-latest` は 2026-10-19 から Ubuntu 26）
    - **コミットの作者のメールは GitHub の noreply（`136089805+YouheiOonuki@users.noreply.github.com`）**。実メールは公開リポジトリに残るので使わない（yorozu-plans REVIEW C7 R1。2026-09-25 に作業環境の git identity を修正）。GitHub の「Block command line pushes that expose my email」を有効にしておくと、誤った設定の push は止まる
27. **ブラウザに保存するツールは「保存したデータをすべて削除（初期状態に戻す）」ボタンを置く**（yorozu-plans ROADMAP K123。2026-09-25）。置き場は画面の「データの扱い」の定型文（WRITING.md 2 章「書き出し・読み込み・消去はこの画面のボタンから」）の直下か、「ファイルに書き出す」「ファイルから読み込む」の隣。部品はこのリポジトリの `reset-storage.js`（ツールの直下に同じものを写す）で、`<button type="button" data-reset-storage="<リポジトリ名>_">保存したデータをすべて削除（初期状態に戻す）</button>` と `<script src="./reset-storage.js"></script>` を書くだけ。押すと確認を 1 回出し、その接頭辞で始まるキーだけを消して、ページを開き直す（`#` 以降も外す）。文言は全ツールで同じ（英語ページは `Delete everything saved (reset)`）。1 つのリポジトリに別々の道具があるときは、画面ごとのキー（`gakko-keisan_naishin` など）に絞ってよい。接頭辞の無い旧キーは `data-reset-legacy` に並べる。こどもが遊ぶ画面は `data-reset-hold`（1 秒の長押しで確認を出す）。**新しい接頭辞・旧キーを使うときは、`privacy-policy.html`・`en/privacy-policy.html` 3 章の「このサイトのすべてのツールの保存データを削除」ボタンの `data-reset-storage`・`data-reset-legacy` にも足す**（check-site が、localStorage を使うページにボタンがあることと、一括消去の一覧に漏れが無いことを確かめる）。テストは `tests/reset-storage.test.js`（bingo などと同じもの。接頭辞の一覧だけ書き換える）
28. **子どもが使う画面（遊ぶ画面）に外部リンク（GitHub・X・note など）を置かない**（REVIEW C7 R7。外へのリンクは保護者向けの使い方ページに）。check-site が `tools/ad-lists.mjs` の `CHILD_SCREEN_PAGES` で見る（`META_ONLY_PAGES` は「広告の script を置かない」だけの集合。D882）
29. **脚の「yorozu-craft トップ」の隣に、ジャンルへ戻る道の印を置く**: `<!-- yorozu-foot:begin genre li --><!-- yorozu-foot:end -->`（`<li>` の外。形は `tools/common/foot.json` の `genre`）。間の字は `node tools/sync-common.mjs --foot <リポジトリのフォルダ>` が `data/pages.json` の節から入れる。使い方のページと英語のページには置かない
30. 最後に、このファイル冒頭の **URL 表にもツールの行を足す**

### ジャンルのトップの公開

切り替えは `tools/top/genres.mjs` の `PUBLISHED` の 1 か所。`false` の間は、7 枚とも noindex で sitemap に載らず、道具のページの戻る道も空。

1. `PUBLISHED = true` にして、`node tools/top/genre.mjs` と `node tools/build-top.mjs` を実行する（robots・sitemap.xml・総合のトップ）
2. `node tools/sync-common.mjs --foot <道具のリポジトリのフォルダ ...>` で、道具のページの印の間を埋め、各リポジトリのテストを通す
3. このリポジトリと道具のリポジトリを、同じ 1 回の配信で公開する（道だけが先に出ると、noindex のページへ送る）

### 情シス・PC の終了日とメンテナンス予定

`data/top-board.json` から出る。エンドボードとストップボードの公開データから作り直す時は `node tools/top/board.mjs && node tools/top/genre.mjs && node tools/build-top.mjs`（配信の前に実行する。予定は 60 日先まで。過ぎた予定は、開いた時に消える）。

### ジャンルの一覧に、公開したページを 1 行足す

`data/genre-more.json` の `rows` に 1 行足して、`node tools/top/genre.mjs` を実行する。公開前の物は書かない（書いた行はそのまま出る）。

- このサイトの中のページ: 先に `data/pages.json` に 1 行足し、`{ "genre": "it", "url": "/zusetsu-rfc/" }`。名前と説明は `pages.json` の物
- 別の host のページ: `{ "genre": "it", "url": "https://…", "name": "名前", "note": "15 字ほどの説明" }`

### トップの行の順（priority）

`tools/top/priority.mjs` が `data/priority-input.json` と `data/season.json` から全ページの `priority` を計算し、`data/pages.json` の各行の `"priority"` だけを書き換える（手で直さない。`--check` で最新か、`--table` でページごとの 3 項）。yorozu-plans ROADMAP 7.24.1 の初期値の式（実測がそろうまで）:

**priority ＝ 需要 ＋ 検索 ＋ 季節**（2〜8）

| 項 | 入力（`data/priority-input.json`） | 点 |
|---|---|---|
| 需要 | `demand.pages`（ページ → yorozu-plans ROADMAP 7.2 候補台帳の K 番号。手で持つ）と `demand.grades`（K 番号 → 台帳の「根拠」列。`node tools/top/ledger.mjs <ROADMAP.md> <commit>` が機械的に写す。手で直さない）。K 行の無いページは `demand.tools`（台帳より前の道具の根拠。出典 DEMAND 7 章 / ROADMAP 7.24.2 の 1。その道具の全ページに。K 行のある子ページは K 行が先）、どちらにも無ければ「なし」 | A＝3・B＝2・C／なし＝1 |
| 検索 | `data/weekly-tools.json`（yorozu-plans の `docs/data/weekly-tools.json` の写し。企画側のサイクルが週次レポートの「ツール別」と「トップから移った先」を毎週写す。直近 4 週を合算）。**max(表示の点, 遷移の点)**（7.24.3）。表示はリポジトリ単位でその道具の全ページに同じ順位（表示 10 回以上の道具の中で順位）、遷移はページ単位（5 PV 以上のページの中で順位）。同数は同じ順位 | 1〜10 位＝3・11〜30 位＝2・それ以下と閾値未満＝1 |
| 季節 | `month`（計算に使う月）と `data/season.json` のその月 | 入っていれば ＋2 |

例: 年末調整 ＝ A 3 ＋ 表示 1 位 3 ＋ 季節 2 ＝ 8、住宅ローン ＝ 道具の A 3 ＋ 表示 1 ＋ 0 ＝ 4（`tests/priority.test.mjs`）。

- **入力の流れ**（7.24.3）: `node tools/top/priority.mjs` は隣のクローン `../yorozu-plans/docs/data/weekly-tools.json`（`WEEKLY_TOOLS` で変えられる）を読んで `data/weekly-tools.json` に写し、priority を書き換える。続けて `node tools/build-top.mjs`。`--check` は写しだけを見る。初回（2026-10-03）は週次レポート 2026-10-01 の 1 週分
- **いまの pin（情シス・PC）**: `/pac-tester/`（priority 5）と `/ADSearch/`（4）。優先度のままだと「ほかに」に入る行を札に上げる（site-strategy-v2 3.5・D1042。`priority-input.json` の `demand` は動かさない）
- **いまの pin（星空）**: 「星空」の節の `/hoshizora-night/`（オーナー決定 2026-10-03「星空さんぽは入口は軽量版のまま、フル版を目立たせる」）。節の先頭の行がフル版になり、軽量版 `/hoshizora-sanpo/` はその行のチップ（related）で届く。英語のトップ（`en.sections` の手で並べた行）もフル版を軽量版の前に置く
- 毎月（第 1 月曜の企画サイクル）`month` を当月にして再計算する。台帳の根拠が変わったら `ledger.mjs` を流し直す
- 4 週後からは、検索の項を Cloudflare の「トップから移った先」の PV ＋ 表示回数の順位にする予定（7.24.1「4 週後の自動化」。式の 3 項は同じ）

## 更新情報の「出典を確かめた日」（`/updates/`。yorozu-plans D1600・D1612・D1620）

頁の並びは、h1 の直後に道具の更新の行（`updates` の区間）、その後ろに見出しつきでこの表（`checked` の区間）。配信の build（`build.ps1` → `tools/build-updates.mjs`）が、看板の 6 群（seido-keisan・gengo・loan-sim・lifeplan・shaho-check・denki-dai）の日本語の道具の頁が `<script src>` で読む同じ群の script を node:vm で動かし、書き出しの中の「出典の URL と確かめた日」の組を拾って表にする。表の 1 行は「日 × 道具」で、出典は行の中に名前を並べ、4 つを越えた分は「ほか N 件」と数で書く。直近 12 か月、新しい順。手で書く行は無い。開いて出すのは新しい日から行の計が 20（`OPEN_LINES`）を越えない日まで（日の途中で切らない。最初の 1 日だけで越える時はその 1 日）で、それより前は月ごとの `<details>`（「2026年11月（N 日・M 行）」）に畳む。script は使わず、畳んだ中の字も HTML に在る（D1620）。

`module.exports` を持つ script（値のファイル・計算）が node:vm で投げたら、その群を黙って表から外さず、build を終了コード 1 で止める（どの群のどの script が何を投げたかを出す）。画面の script（`window`・`document` を触る。`module.exports` を持たない）が投げるのは数えない。shaho-check の出典は `judge.js` から拾う（shaho-check に `constants.js` は無い）。

**載らない頁と訳**（看板の群の頁のうち、拾える組が無い物。表に載せない）

| 頁 | 訳 |
|---|---|
| `/seido-keisan/` | 制度の計算機の入口。道具への案内だけで、同じ群の script を 1 本も読まない。出典はそれぞれの道具の頁の行に出る |
| `/loan-sim/kinri/` | 国債金利と物価の推移。値は script でなく、画面が読み込む `data/jgb.json`・`data/cpi.json` の系列で、日は「確かめた日」でなく「取得日」（`fetched`）。script の書き出しに URL と確かめた日の組が無い |

## AdSense

- publisher ID: `ca-pub-5375267956079717`
- `ads.txt` はドメイン直下にしか置けないため、全ツール分をこのリポジトリの1ファイルで兼ねる
- 各ページの `<head>` にタグが必要（トップページと各ツールの全ページ。上の「ツールを追加するとき」の 5 を参照）

## アクセス解析

- Cloudflare Web Analytics（Cookie 不使用）。Cloudflare ダッシュボード → Analytics & Logs → Web Analytics → `yorozu-craft.com` で閲覧
- DNS は DNS only（Cloudflare のプロキシを通さない）なので、自動挿入は効かない。各ページに手動でビーコンを入れる（上の「ツールを追加するとき」の 6）
- DNS の構成（2026-09-23 確認）: ルート `yorozu-craft.com` は GitHub Pages の A 4 件・AAAA 4 件（GitHub Docs が案内している正規の値）、`www` は `youheioonuki.github.io` への CNAME。**どちらもプロキシ OFF（灰色・DNS only）にする**。プロキシ ON にすると GitHub が Let's Encrypt の証明書を発行・更新できず、Enforce HTTPS が使えなくなる（www が一時 ON になっていたのを OFF に戻した）
- `404.html` にも入れているので、存在しない URL へのアクセス（リンク切れ）も集計される

## 共通化の方針（2026-09-23 決定。経緯は yorozu-plans の ROADMAP 3 章・6 章）

| 対象 | 決定 |
|---|---|
| 新しいツールの作り方 | 非公開の雛形リポジトリ `yorozu-template`（GitHub の Template repository）から作る。`<head>` の雛形（OGP・JSON-LD・AdSense・ビーコン・アイコン）、`guide.html`、`404.html`、`LICENSE`、`.nojekyll`、`test.yml`、PWA 用の `sw.js`・manifest は雛形に入っているので、上の手順のコード片を毎回コピーしなくてよい |
| ビルドスクリプト | 共通のビルドは持たない。素の HTML・CSS・JS をリポジトリ直下から公開する（単一 HTML へのビルドは撤回）。同梱ライブラリがあるツールだけ、必要なら `build.mjs` を持つ |
| 共通 CSS | ドメイン直下の共通 CSS は読まない（Service Worker が他ツールのファイルを自分のキャッシュに入れてしまうのを避けるため）。色・字・余白のトークンと部品は `tools/common/v2/` を正本にし、各ツールの `style.css` の先頭に**同じ中身を写して**持つ（下の「共通の部品とトークン」。v1 2026-10-03、v2 2026-10-18） |
| OGP / JSON-LD | 雛形の `index.html`（`WebApplication`）と `guide.html`（`FAQPage`）で固定。`meta keywords`・`meta author` は入れない。**`WebApplication`・`WebPage` の `name` はそのページの h1 の文**（title はサイト名と検索語を含むので使わない）、**`FAQPage` の問いは画面の「よくある質問」の節の問いと同じ集合**（増やさない・減らさない。yorozu-plans ROADMAP 7.181） |
| 共通の確認テスト | このリポジトリの `tools/check-site.mjs` を GitHub Actions で週 1 回実行し、全ツールの公開ページを機械的に確かめる（下の「共通の確認テスト」） |
| フォント | 端末のフォント（「ツールを追加するとき」の 9。経緯は下） |

## 共通の部品とトークン（v1 2026-10-03 企画書 59・束 A、v2 2026-10-18 企画書 98・K192 段 3）

見た目の正典は yorozu-plans の `docs/DESIGN.md`。正本は `tools/common/v2/` の 2 つ —— **土台** `base.css`（リセット・押せる高さ・フォーカスの輪・入力の字の大きさ・エラー・読み上げだけの文字・動きを減らす・印刷で広告を消す。色を持たない）と **皮** `skin.css`（B「静かな道具」のトークンと部品）。`sync-common.mjs` が 2 つを土台 → 皮の順に包んで、各ツールの `style.css`（このリポジトリでは `legal.css`・`index.html`・`en/index.html`）の先頭に同じ中身を写す。出どころはデジタル庁デザインシステム（コンテンツを加工して作成。トークンは `@digital-go-jp/design-tokens` 2.0.1、MIT）と GOV.UK Frontend 6.5.1（MIT）。Web フォントは読まない。

- **v3 の皮**（DESIGN.md 3.4・4.2）: `tools/common/v3/skin-v3.css` と `screen-v3.js`。当てる頁は、`style.css`（トップは `index.html` の `<style>`）の後に `skin-v3.css` を `<link>` で読み、`<html data-field="shinkoku｜kyufu｜kakei｜jumin｜kigen">` で分野の色を決める（無ければ墨）。読まない頁の見た目は変わらない。`<main>` は、答えの面を持つ道具の頁が `class="v3-tool"`、答えの面の無い使い方・一覧・改定カレンダーの頁が `class="v3-read"`（中は `h1` → 答えの文 → 道具へのリンク → `.subtitle` → `article.card`・`section.card`。`data-field` は付けない。`.subtitle` は節へのリンク。数だけの表は `.tbl.num`、数だけの列は `.n`、字に混じる額は `<span class="v3-nb">`、数字が 4 列の表は `.pairs` と `td` の `data-l`）。写しは `sync-common.mjs` の `WHOLE` が突き合わせる。頭の探す窓を道具の頁に置く時は `.yt-search` に `data-lazy` を付ける（`screen-v3.js` が、触った時に `/search-index.json`・`/top-find.js`・`/top.js` を読む）
- **皮を外すページ**（見せる・遊ぶと「世界」を持つページ、D369）は `<html data-skin="base">`。どのページかは yorozu-plans の `docs/content-classes.csv` の「皮」の列が決め、`tools/content/skin-attr.mjs` が付ける・確かめる。皮の規則はすべて `:where(html:not([data-skin="base"]))` で始まる（テストが見る）
- v1 から替えたとき、v1 の見た目（和紙の色・body・リンク）を各ファイルの `end` の直後に `/* yorozu-v1-carry … */` で持ち込んだ。段 3 の 2〜4 で各ページを載せ替えるときに消す（残りは `--status` が数える）

- 写した範囲は `/* yorozu-common:begin v2 … */` 〜 `/* yorozu-common:end */`。**この間は手で直さない**。ツール固有の色・大きさは `end` の後に書く（後に書いた `:root` や規則が勝つ）
- 正本を直したら: `node tools/sync-common.mjs --write <ファイルかリポジトリのフォルダ ...>` で置き換え、`--check` で同じかを確かめる。ファイルまるごとの写し（`sync-common.mjs` の `WHOLE`。`tests/` の下の `skin-override.test.js` など）を配り直すときはリポジトリの最上位を渡す（`tests/` や写しのファイルを直に渡すと「印のあるファイルが無い」で何もしない。対象の表は `sync-common.mjs` の頭）
- まだ入っていないツールに入れる: `node tools/sync-common.mjs --insert <リポジトリのフォルダ ...>`（`style.css` の最初のコメントの後に入れる。ツールの規則が後に来るので、入れるだけでは見た目はほぼ変わらない）。入れたら、そのツールの `measure_fold.cjs`・テスト・画面の撮影で前後を比べ、PWA は `sw.js` のキャッシュ名を上げる（stale-while-revalidate のツールは古い CSS が 1 回出るため）。`style.css` の無いリポジトリ（ADSearch の紹介ページなど）は手で入れる
- 全体の状況: `node tools/sync-common.mjs --status <各リポジトリのフォルダ ...>`（済・古い・未・枠の外を 1 行ずつ。枠の外は本館の配信に乗らない repo で、どれが乗るかは `robots.txt` の Sitemap 行で決まる）
- 使い方（ボタン・エラー・字の大きさ）は yorozu-template の README「画面の部品の使い方」

### 道具をまたいで使う計算（`tools/common/calc/`、yorozu-plans D484）

2 つ以上の道具が使う計算と、その値（値・出典・確認日）の正本。各リポジトリの写しは `sync-common.mjs` の生成物で、先頭の 1 行（「生成物。正本は …」）のほかは正本と 1 字も違わない。どの正本をどの repo のどこに配るかは `sync-common.mjs` の `CALC` の表にだけ書く。

| 正本 | 中身 | 移した元（2026-11-05） |
|---|---|---|
| `loan.js` | 住宅ローンの返済（元利均等・元金均等・金利の見直し・5 年／125% ルール・繰上返済） | loan-sim の `calc.js` |
| `pension.js` / `pension-values.js` | 年金の繰上げ・繰下げ（増減率・在職老齢年金）とその値 | seido-keisan の `lib/kuriage.js`・`kuriage-values.js` |
| `kaitei-data.js` | 制度の改定カレンダーのデータ | seido-keisan の `lib/kaitei-values.js` |
| `gakunen.js` | 学年（4 月 2 日の区切り）・学年早見表・履歴書の学歴と、その法令の値 | gengo の `calc.js`・`constants.js` |
| `yakudoshi.js` | 厄年・年祝いと、その年齢の例 | gengo の `calc.js`・`constants.js` |
| `meibo.js` | 名簿の貼り付け（番号・よみ・性別の列と見出しの行を見分けて名前を取り出す）。席替えと当番表・グループ分けの名簿の欄 | 新規（2026-12-30） |

- 正本を直したら: `node tools/sync-common.mjs --calc <配り先のリポジトリのフォルダ ...>` で写しを置き換え、その repo のテストを走らせてから両方を上げる。`--check <リポジトリ>` は写しも比べる。本番の写しは `check-site.mjs` が比べる（配り先を上げるまで落ちる）
- 写しは 1 字も変えないので、正本の中の `require('./…')` と `window` の名は配り先の名のまま（`pension.js` は `./kuriage-values.js` を読む）
- 移す前と後で同じ入力の出力が同じことは `tests/calc-common.test.mjs` が確かめる（移す前の元のファイルの出力 451 件の SHA-256 が `tests/fixtures/calc-before.json`。作り直さない）

## 共通の確認テスト

### サイト横断チェック（`tools/check-site.mjs`）

本番の公開ページを巡回して、全ツールに共通の決まりを機械的に確かめる。`.github/workflows/check-site.yml` で**毎週月曜 9:00（日本時間）**に自動で実行し、失敗すると GitHub から通知メールが届く。Actions タブの「Run workflow」で手動実行もできる。

```bash
node tools/check-site.mjs                           # 本番 https://yorozu-craft.com/ を確認（計算の API は本番の Worker と突き合わせない。既定。Q-1241）
node tools/check-site.mjs --worker                  # 同じ。計算の API を本番の Worker と突き合わせる（週 1 回の workflow だけが付ける。--no-worker は受けて何もしない。知らない引数は使い方を出して終了コード 2）
node tools/check-site.mjs http://127.0.0.1:8000/    # ローカル配信を確認（404 の確認は GitHub Pages でしか正しく出ない。計算の API の本番の Worker との突き合わせは飛ばす。yorozu-plans D708）
```

確かめること:
- `robots.txt` の各 sitemap と、sitemap に載っている全ページが 200
- トップのツール一覧と `robots.txt` の sitemap が一致している
- 各ページ: AdSense の meta が 1 個・スクリプトが 1 個（全画面の本体は meta だけ）、手動・空の広告枠が無い、Cloudflare ビーコンがフッターの後に 1 個、canonical が自分の公開 URL、ツールのページは共通の運営者情報・プライバシーポリシーへリンクしている（noindex のページは省略）
- 各ページの JSON-LD（`tools/jsonld.mjs`）: JSON として読める、`WebApplication`・`WebPage` の `name` ＝ h1 の文、`FAQPage` の問いの集合 ＝ 画面の「よくある質問」の節（その h2 から次の h2 まで）の `dt`（`dt` が無ければ `h3`）の集合（上の「OGP / JSON-LD」。noindex のページは省略）
- 英語ページ（`<html lang="en">`）: 共通ページへのリンクは英語版（`/en/about.html`・`/en/privacy-policy.html`）であること（日本語の共通ページへのリンクは NG）。`hreflang="ja"` の対のページがあり（200）、そのページが `hreflang="en"` でこのページの URL を指し返していること。`hreflang="x-default"` があること。逆に、日本語ページに `hreflang="en"` があれば、その英語ページが 200 で `hreflang="ja"` で指し返していること
- 英語の共通ページ（`/en/about.html`・`/en/privacy-policy.html`）と英語のトップ（`/en/`）は、ルートの sitemap.xml に載っていれば巡回する（ツールの英語ページは各ツールの sitemap に載せる）
- 英語のトップ（`/en/`）の一覧と、sitemap に `/<リポジトリ名>/en/` を載せているツールが一致している（英語版を足したのに英語のトップに載せ忘れた、またはその逆）。ルートの sitemap.xml に `/en/` が無いときは省略
- サイト内リンクがすべて存在する（リンク切れ）
- 道具のページ（`/<ツール>/` と `/<ツール>/<子>/`）が `data/pages.json` に全部あり、トップの「新しいツール」が新しい順と同じで、どのページもトップから 2 クリック以内（「ツールを追加するとき」2）
- 印刷物の着地ページ（`/<リポジトリ名>/print/`）があれば: `noindex`、Cloudflare ビーコン 1 個、AdSense の meta 1 個
- YouTube の着地（`/yt/<道具>/`。sitemap に載せないので `YT_PAGES` の一覧で見る）: 200、`noindex`、`meta refresh 0` と `location.replace` の行き先が道具の入口、Cloudflare ビーコン 1 個、AdSense の meta・スクリプトが無い、画面に文が無い、sitemap に無い、転送先が 200
- ブラウザに保存するページ（インラインと同じオリジンの `<script src>` に `localStorage`・`indexedDB` がある。コメントの中は数えない。noindex のページも対象）: 「保存したデータをすべて削除」ボタン（`data-reset-storage`）と `reset-storage.js` がある（「ツールを追加するとき」27）
- プライバシーポリシー 3 章の「このサイトのすべてのツールの保存データを削除」: 日英で同じ接頭辞・旧キーの一覧で、トップの全ツールの `<リポジトリ名>_` と、各ページの消すボタンのキーをすべて含む
- 「広告なし」の定型文（WRITING 2 章「このページは広告なし・登録なし・入力は端末の外に出ません。」）か、title・description の「広告なし」があるページは `META_ONLY_PAGES`・`META_ONLY_PREFIXES` に入っている。高齢者向け（`ELDERLY_PAGES`・`ELDERLY_PREFIXES`）は META_ONLY で、定型文がある（REVIEW C7 R12）
- 医療・効能の NG 語（診断・改善・予防・効果・治る・若返）が `/tameshite/`・`/otasuke/notore/`・`/otasuke/kenshin/`・`/quiz-hiroba/showa/`・`/seido-keisan/yobosesshu/` の画面の文に無い（法令の名前「予防接種」は除いて数える。D230）。定型文と、ページごとに認めた打ち消しの文（`MEDICAL_ALLOWED`）は除く。ためして の測る画面は、体を測る道具の定型文が `#result-card` より前にある（REVIEW C7 R4）。`/otasuke/kenshin/` は健診版の定型文が `#result-card` より前にある（D196）
- 子どもが遊ぶ画面（`CHILD_SCREEN_PAGES`）に github.com・x.com・twitter.com・note.com へのリンクが無い（「ツールを追加するとき」28）
- 各ツール: 存在しない URL がツールの `404.html`（ビーコンあり）になる、`manifest.webmanifest` の `id` が `/<リポジトリ名>/`、`sw.js` のキャッシュ名が `<リポジトリ名>-` で始まる

- **確認日の期限**: 全ページの同じオリジンの `<script src>`（重複は 1 回だけ取得）から、法令・公式の値の確認日を読み、ツールごとに 1 行（`確認日 <ツール> <ファイル> <日付>（形、経過月数・期限）`）を出す。経過は画面と同じ暦の月の差で数え、**期限−2 か月（既定 10 か月）以上でメモ**（そろそろ出典を確かめ直す）、**期限（既定 12 か月）以上で NG**（画面がすでに「時間がたっています」を出している）。期限はファイルの `STALE_MONTHS` があればそれ、画面が別の期限で注意を出すツールはスクリプトの `STALE_MONTHS_BY_TOOL`（shaho-check は 6 か月）
  - 読む形: (a) `CHECKED` 定数（`CHECKED: '2026-09-23'` … loan-sim・denki-dai・nittei-kouho の constants.js、`var CHECKED = '2026-09-24'` … seido-keisan の lib/tax2026.js・lib/*-values.js、shaho-check の judge.js、gengo の constants.js）。画面が注意を出す基準なので、あればこれだけを見る。(b) `CHECKED` が無く値ごとに `checked: '2026-09-24'` と書くファイル（furigana・gakushu-print の constants.js）はいちばん古い日
  - `SOURCES` や値ごとの `checked:` を定義しているのに日付が読めないファイルはメモ（書き方が変わった・書き忘れ）。料率や一覧の「時点」（shaho-check の `RATES.asOf`、脱退一時金の `KYOTEI_ASOF`）は確認日ではないので見ない
  - ページが読み込まないファイルは見えない（filetime の constants.js はテスト用で画面は読まない。hoshizora-sanpo の確認日はビルド時の `tools/official-events.js` にあり、ページには文として入る）
  - 何を・いつ更新するかの年間の予定は yorozu-plans の `docs/MAINTENANCE.md`

決まりの例外（全画面の本体など）は、スクリプト冒頭の `META_ONLY_PAGES`・`NO_COMMON_LINK_PAGES` に理由つきで書く。

### Lighthouse の測り方

企画の受け入れ条件（Performance・Accessibility・SEO が各 90 以上）は、**広告なしのローカル配信**で測る。本番は広告とアクセス解析の分だけ下がる（2026-09-23 の記録: web-roulette はローカル 90・本番 78、shaho-check はローカル 99・本番 90）。

- Lighthouse 12、モバイル（既定の端末・通信の模擬）
- `python3 -m http.server` でツールのフォルダを配信し、3 回測った中央値を記録する
- hoshizora-sanpo のプラネタリウム本体は、独自のピンチズームのために `user-scalable=no` を付けている。Accessibility の減点は意図したもの

## フォント

オーナーの希望は Noto Sans JP でのサイト全体の統一だったが、**Web フォント（Google Fonts）は 2026-09-23 に実測して取りやめた**。ローカル配信・Lighthouse 12・モバイル・Performance のみで、main と導入版を同条件で比較:

| ページ | 導入前 | Google Fonts 導入（400/700・`display=swap`・CSS 同期読み込み） |
|---|---|---|
| web-roulette | 90（LCP 2.9s・342KiB） | **59**（LCP 6.7s・779KiB。うちフォント 447KB） |
| shaho-check | 99（LCP 2.1s・320KiB） | **83**（LCP 3.7s・953KiB。うちフォント 648KB） |

日本語フォントは文字集合が大きく、Google Fonts の分割配信でもページに出る文字の分だけで 450〜650KB になる。企画の受け入れ条件（Performance 90 以上）を満たせないので、Web フォントは使わず `font-family` の並びだけ揃える。非同期読み込みと `display=optional` は測っていない（optional は初回訪問が端末フォントになり「統一」にならないので、測る前に取りやめた）。本番 URL での導入前の値は web-roulette 78・shaho-check 90（同日。ローカルより低いのは配信経路と広告の分）。
