# imaここるーむ HP

表参道のサロン「imaここるーむ」のHP(https://ima-coco-room.com)。Cloudflare Workersで公開している。

## 必ず守ること

- ページの追加、機能の追加、見た目の変更をする前に、必ず `DESIGN_SYSTEM.md` を読む。
- 既存のデザインと共通コンポーネントを維持する。同じ用途のコンポーネントを新しく作らない。色、文字、余白は `public/css/tokens.css` の変数を使う。
- デザインシステム自体(トークン、コンポーネントの見た目、`DESIGN_SYSTEM.md` のルール)を変えるときは、先にらみさんの確認を取る。
- 本番への反映(mainへのマージ)は、らみさんの承認を得てから行う。
- 予約フォームの項目、表示条件、Slackへの送信は、頼まれたとき以外は変えない。

## 作業のしかた

- `public/` のHTMLは自動で作られるので、直接直さない。`site/` を直して `node scripts/build.mjs` を実行し、両方をコミットする。
- 手元で動かす: `npx wrangler dev`
- mainに入ると本番に出る。ほかのブランチは、確認用のURLが作られる。
- 仕上げに `DESIGN_SYSTEM.md` のチェックリストを確かめる。
