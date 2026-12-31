# imaここるーむ デザインシステム

HPのすべてのページは、このルールと共通コンポーネントで作る。
**このデザインシステム自体(色、文字、余白、コンポーネントの見た目)を変えるときは、先にらみさんの確認を取る。**

## 1. デザインコンセプト

南青山にある、40〜50代の大人の女性向けの上質なプライベートサロン。

- 大切にする印象: 上質さ、清潔感、透明感、自然な温かさ、静けさ、安心感、開放感、知的な印象
- スピリチュアルな要素を強調しない
- キャッチコピー: 「忙しい日常から離れ、自分に還るひととき。」
- サブコピー: 「東京・表参道のプライベートサロン。音、対話、光を通して、ご自身に目を向ける時間をお過ごしいただけます。」

## 2. ファイルの場所

| 場所 | 中身 |
|---|---|
| `public/css/tokens.css` | デザイントークン(色、文字、余白)。値はここだけで決める |
| `public/css/site.css` | 共通コンポーネントの見た目 |
| `public/js/site.js` | メニュー、写真スライダー、固定予約ボタンの動き。`?count=off` を付けて開いた端末を、アクセスの数に入れないしくみ |
| `public/reserve-form.js`、`src/reserve.js` | 予約フォームの動きとSlackへの送信 |
| `public/js/analytics.js` | GA4とGoogle広告の計測。`scripts/build.mjs` の `GA_ID` と `ADS_ID` が両方空のあいだは読み込まれない。氏名、メールアドレス、相談内容は送らない |
| `public/voice-form.js`、`src/voice.js` | 感想フォーム(`/voice`)の動きとSlackへの送信。URLを個別に送るページなので、HPからリンクせず、`noindex: yes` を外さず、サイトマップにも載せない |
| `site/pages/` | 各ページの本文。**ページを直すときはここを直す** |
| `site/partials/`、`site/layouts/` | 共通パーツと、ページの枠 |
| `scripts/build.mjs` | `site/` から `public/` のHTMLを作る |
| `scripts/images.py` | 写真を表示用のWebPにする |

`public/` のHTMLは自動で作られる。直接直すと次の組み立てで消えるので、直さない。

```sh
node scripts/build.mjs       # ページを組み立てる。public/ のHTMLも一緒にコミットする
python3 scripts/images.py    # public/img/ に写真を足したときだけ
```

## 3. カラーパレット

| 用途 | 変数 | 値 |
|---|---|---|
| 基本背景 | `--color-bg` | #FCFBF8 |
| アイボリー背景 | `--color-bg-ivory` | #F6F3EC |
| グリーン系の背景 | `--color-bg-green` | #F1F4ED |
| プライマリー | `--color-primary` | #687761 |
| ボタンのホバー、濃いグリーン | `--color-primary-dark` | #465641 |
| メインの文字 | `--color-text` | #343931 |
| 補足の文字 | `--color-text-sub` | #686D60 |
| 区切り線 | `--color-border` | #D9D8CE |
| 白 | `--color-white` | #FFFFFF |
| 入力の必須・エラー | `--color-alert` | #8A3E28 |

グリーン系の背景に小さな文字を置くときは、`--color-primary` ではコントラストが足りない(4.3:1)ので `--color-primary-dark` を使う。
セクションの背景は、基本、アイボリー、グリーンを交互に使い、同じ色を続けない。

## 4. フォントと文字サイズ

- 日本語の見出し: Noto Serif JP(`--font-heading`)
- 日本語の本文: Noto Sans JP(`--font-body`)
- 英字の見出し、番号、料金: Cormorant Garamond(`--font-en`)

| 要素 | 変数 | スマホ | PC(1024px〜) |
|---|---|---|---|
| H1 | `--text-h1` | 28〜34px | 38〜46px |
| H2 | `--text-h2` | 28px | 40px |
| H2(長い見出し、下層ページ) | `--text-h2-sub` | 26px | 32px |
| H3 | `--text-h3` | 20px | 22px |
| 本文 | `--text-body` | 16px | 16px |
| ナビゲーション | `--text-nav` | 16px | 14px |
| ボタン | `--text-button` | 16px | 15px |
| フォームのラベル / 入力 | `--text-label` / `--text-input` | 15px / 16px | 15px / 16px |
| 補足・注意事項 | `--text-note` | 14px | 14px |

行間は本文1.9、見出し1.6。いちばん小さい文字は13px。

見出しの改行は、`<span class="phrase">…</span>` で囲んだまとまりの間で折り返す。記事の題名は、改行してよい所に `<wbr>` を入れる。

## 5. 余白とレイアウト

- 8px単位: `--space-1`(8) `--space-2`(16) `--space-3`(24) `--space-4`(32) `--space-5`(48) `--space-6`(64) `--space-7`(96)
- セクションの上下: `--section-space`(スマホ56px、PC96px)
- 左右: `--gutter`(スマホ24px、PC40px)
- 最大幅: `.container` 1120px、読む文章は `.narrow` 760px
- 角丸は `--radius`(2px)。押せるカード(メニューの項目)だけ `--radius-card`(4px)と、うすい影 `--shadow-card` を使う。ほかに影、グラデーション、動きは増やさない(スライダーの文字の下だけ例外)

## 6. コンポーネント一覧と使い方

### 自動で入るもの
ヘッダー、PCとスマホのナビゲーション、フッター、固定予約CTA、canonical、OGP、構造化データは、すべてのページに自動で入る。直す場所は `site/partials/` の `header.html`、`footer.html`、`fixed-cta.html` と `site/layouts/base.html`。

### パーツ(`{{> 名前}}` で呼び出す)

| 名前 | 用途 | 書き方 |
|---|---|---|
| `page-hero` | 下層ページの見出しとパンくずリスト | ページ先頭の設定から自動で作る。サービスページは `price`、`time`、`priceUrl`、`priceLabel` も書くと、料金、所要時間、場所、予約ボタンが出る。所要時間が未確認なら `time` を書かない |
| `service-card` | サービス紹介カード | `{{> service-card name="" en="" img="" alt="" text="" price="" href=""}}` を `.service-grid` の中に。2つ並べるときは `.service-grid service-grid--two`。`label`、`moreLabel`、`cardReserve`、`cardReserveLabel` も書くと、短い言葉と予約ボタンが付く(トップの「初めての方へ」だけで使う) |
| `session-video` | 演奏などの動画。設定に `video: /video/名前.mp4` と `videoPoster: 画像` を書くと動画が出る。書かないあいだは写真が出る。自動では再生しない。動画は1つ25MBまで | `{{> session-video photoName="" photoText="" photoHeading="" videoHeading=""}}` |
| `related-articles` | 記事やサービスページの末尾の「あわせて読みたい」 | 設定に `related: 記事名, 記事名`(2〜3本)を書き、`{{> related-articles}}`。前のセクションと背景が重なるときは `relatedTone: section--ivory` も書く |
| `article-card` | 記事カード | `{{> article-card level="h2" href="" img="" alt="" tag="" heading="" text=""}}` を `.article-list` の中に |
| `reserve-form` | 予約フォーム | 設定に `form: yes` を書き、`{{> reserve-form}}`。1ページに1つ |
| `mail-contact` | 予約フォームの中のメールの案内。押すとメールが開くアドレスと、「アドレスをコピー」のボタン。コピーできると、ボタンが4秒間「✓ コピーしました」に変わる。動きは `public/reserve-form.js` | `{{> mail-contact}}` |
| `medical-notice` | 医療に関する注意事項 | `{{> medical-notice}}`。セッションを紹介するページには必ず入れる |
| `page-cta` | ページ末尾の予約の案内 | `{{> page-cta}}` |
| `line-button` | 公式LINEへのボタン。リンク先は `scripts/build.mjs` の `LINE_URL` だけで決める | `{{#if lineUrl}}{{> line-button}}{{/if}}` |
| `img` | 写真 | `{{img name="main3" alt="窓辺のクリスタル" sizes="100vw"}}` |

### HTMLで書くもの

```html
<!-- セクション。背景は section--ivory / section--green -->
<section class="section section--ivory"><div class="container">…</div></section>

<!-- セクション見出し -->
<div class="section-heading"><p class="eyebrow">Menu</p><h2>セッションメニュー</h2><p>説明</p></div>

<!-- ボタンとリンク。塗りのボタンは予約や送信など、いちばん押してほしいものだけ -->
<a class="button" href="/reserve">お問い合わせ・ご予約</a>
<a class="button button--outline" href="/menu">詳しく見る</a>
<a class="text-link" href="/profile">プロフィールを詳しく見る</a>

<!-- 料金表示 -->
<dl class="price-list">
<div class="price-row"><dt>初回<small>90分・レメディ3本付き</small></dt><dd>¥22,500</dd></div>
</dl>

<!-- メニューの1項目(メニューページ)。1項目が1枚のカードで、写真も1枚。
     ボタンは必ず1つ入れる。カードのどこを押しても、そのリンク先が開く。詳細ページがない項目は「予約・相談する」(/reserve)にする。
     カードの中に別のページへのリンクを置くときは text-link を使う(そのリンクだけは、押すと自分のリンク先が開く)。
     背景は section--ivory に置く -->
<section class="menu-item">
<div class="menu-photo">写真</div>
<div class="menu-copy"><p class="eyebrow">Gem Therapy</p><h2>Gemセラピー</h2><div class="menu-prices">料金と説明</div><a class="button button--outline" href="/gem" aria-label="Gemセラピーを詳しく見る">詳しく見る</a></div>
</section>

<!-- よくあるご質問 -->
<div class="faq"><h3>よくあるご質問</h3><details><summary>質問</summary><p>答え</p></details></div>

<!-- 流れ。横並びは flow、説明が長いときは steps。番号は自動 -->
<ol class="steps"><li><h3>スキャン</h3><p>説明</p></li></ol>

<!-- 写真と文章を並べる -->
<div class="container split"><div class="split-photo">写真</div><div class="split-copy">文章</div></div>

<!-- 読む文章 -->
<div class="narrow prose">…</div>
```

記事の本文では、目次 `column-toc`、表 `column-table`、案内 `column-cta`、書いた人 `column-author`、あわせて読みたい `column-related`、注記 `column-note`、引用 `blockquote` も使える。

## 7. ページと記事の足し方

ページは `site/pages/名前.html` に、先頭の設定と本文を書く。

```
---
url: /example
title: 題名｜ヒーリングサロン imaここるーむ（イマココルーム）
description: 検索結果に出る説明
crumb: パンくずリストの名前
eyebrow: English
heading: 見出し
photo: main3
photoAlt: 写真の説明
ctaUrl: /menu
ctaLabel: メニュー・料金を見る
---
{{> page-hero}}
<section class="section"><div class="narrow prose">…</div></section>
{{> page-cta}}
```

記事は `site/pages/column/名前.html`。`layout: article`、`parent: 読みもの`、`parentUrl: /column/`、`tag:` を足し、本文だけを書く(見本: `timewaver-nes.html`)。

そのあと、次の3か所にも1行ずつ足す。

1. `public/_redirects`(`/example /example.html 200`)
2. `public/sitemap.xml`
3. 記事なら `site/pages/column/index.html` の一覧(トップページにも出すなら `site/pages/index.html`)

サービスページには、設定に `menu:` を書く(値は `site/partials/reserve-form.html` の `data-menu`)。そのページの予約ボタンから予約フォームを開くと、メニューが選ばれた状態になる。本文の予約ボタンは `href="{{reserveUrl}}"` と書く。`reserveLabel:` を書くと、最初の画面と固定予約ボタンの文字が変わる。

### 広告用ページ(LP)

広告から来た方がそのページだけで予約まで進めるためのページ。設定に `lp: yes` と `form: yes` を書く。

- HPのヘッダー、ナビゲーション、フッターのメニューは出ず、`lp-header` と `lp-footer` になる。予約ボタンはページ内の `#reservation`
- ほかのページへのリンクは置かない(公式LINEは別タブで開くので置いてよい)。料金、注意事項、運営会社はページ内に書く
- HPからリンクせず、サイトマップに載せない。検索結果に出ない(`noindex`)が、計測はする
- LPだけの見た目は `public/css/lp.css` に書く。色、文字、余白は `tokens.css` の変数を使う

## 8. レスポンシブ対応

| 幅 | 見え方 |
|---|---|
| 〜719px | 1列、ハンバーガーメニュー、固定予約ボタン |
| 720〜1023px | カードは3列、メニューの項目は写真と文章の2列、ほかは1列。ハンバーガーメニュー、固定予約ボタン |
| 1024px〜 | PC用の横並び。固定予約ボタンは出さない |

- URLは全端末で同じ。スマホ専用のページは作らない
- タップする所は44px以上。横スクロールを出さない
- 固定予約ボタンは、予約フォームが見えている間は隠れる。フッターの下にはボタンの分の余白がある

## 9. 画像の使用ルール

- サロンの写真、セラピスト本人の写真、今あるイメージ写真を大きく使う
- 元の写真を `public/img/` に入れ、`scripts/images.py` で軽くしてから `{{img}}` で使う
- `alt` は写っているものを短く書く。最初の画面の写真だけ `eager="1"`、ほかは自動で遅延読み込みになる
- 主役(顔、器具)が切れないことをスマホ幅でも確かめる

## 10. ページ制作時のチェックリスト

- [ ] 1440、1280、1024、768、390、375pxで、崩れ、横スクロール、不自然な改行がない
- [ ] H1は1つで、H2、H3の順に並んでいる
- [ ] title、description、altがある
- [ ] リンクがすべて開き、「詳しく見る」が正しい詳細ページに行く
- [ ] 色、文字、余白は `tokens.css` の変数だけを使っている
- [ ] 料金、時間、営業時間が、ほかのページと合っている
- [ ] 医療に関する注意事項がある
- [ ] `node scripts/build.mjs` を実行し、コンソールにエラーが出ない
- [ ] フォームを確かめるときは、テストと分かるデータを使う

## 11. 禁止事項

- ページごとに色、文字サイズ、余白を直接書くこと。同じ用途のコンポーネントを新しく作ること
- 過剰な角丸、影、グラデーション、アニメーション
- 「治る」「改善する」など、医療的な効果を約束する表現
- 他社を否定する表現、他社が劣るように読める表現(「否定しない」「否定されない」も使わない)
- 架空のお客様の声、実績、資格。確かめられない情報
- 料金、所要時間、営業時間を、確認なしに変えること
- 予約フォームの項目、必須の設定、表示条件、送信のしくみを、確認なしに変えること
- 注意書き、フッターの情報(サロンの所在地と運営会社の住所は分けて載せる)、既存の記事を消すこと
- 既存のURLを変えること。避けられないときは301リダイレクトを設定する
