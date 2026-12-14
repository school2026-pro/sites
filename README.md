# スクールライフ完全攻略

岡山大学附属中学校の生徒による探究企画。アンケートから先生・部活・委員会・学校生活の本音を紹介します。
- 公開サイト：https://school2026-pro.github.io/sites/
- リポジトリ：https://github.com/school2026-pro/sites
- GitHub Pages：`main` のルートから公開。画面のソースは `guide-app/`（ガイド）と `notebook-app/`（マイ手帳）。ビルドした結果をリポジトリに入れて公開します。

## wikiページに以下の項目についてのAIの回答をまとめているので一読お願いします
- AI搭載学習ソフトについて（実現可能性と技術的手法）→実際に入れるなら
- セキュリティ対策→結構大事
- ログインデータなど

## 改善点
-
-
-
-
-
-
-

## 2026年12月の作り直し（Astryx）

- 見た目と部品を、Meta のデザインシステム [Astryx](https://github.com/meta/astryx)（MIT）で作り直しました。ガイドもマイ手帳も同じテーマです。
- それまでの版は **`legacy-design` ブランチ** に丸ごと残しています。戻したいときはこのブランチを参照してください。
- 掲載データ（先生・部活・委員会・声・診断・日課・教室）は旧版の内容をそのまま `guide-app/src/data/` に移しています。架空のデータは入れていません。

### デザインの考え方

白を基調にした読みやすいアプリ風の画面に、遊び心を足しています。

- テーマ：`guide-app/src/themes/school/schoolTheme.ts`（Astryx Neutral をもとに、青のアクセント、丸ゴシックの見出し〈Zen Maru Gothic〉、大きめの角丸、弾む動き）。変更したら `npx astryx theme build src/themes/school/schoolTheme.ts` を実行し、`notebook-app/src/themes/school/` にもコピーします。
- 落書き（キラキラ・波線・ぐるぐる・点々・矢印）、黄色いマーカー、傾いたシール：`guide-app/src/components/Doodles.tsx`。
- ページの色：先生＝紫、部活＝緑、委員会＝オレンジ、一日＝ミント、マップ＝水色、本音＝ピンク、気になるリスト＝黄、このサイト＝青。マイ手帳も画面ごとに色を変えています。
- 動きを減らす設定の端末では、瞬き・浮き上がりなどの動きを止めます。

## ファイル

| 場所 | 用途 |
| --- | --- |
| `index.html`・`static/`・`favicon.svg` | ガイドのビルド結果（直接編集しない） |
| `guide-app/src/App.tsx` | 上部メニュー・スマホの下タブ・検索・ページの切り替え（URLのハッシュ。旧版と同じURLが使えます） |
| `guide-app/src/pages/` | 各ページ（ホーム・先生・部活/委員会・診断・本音・このサイトについて・気になるリスト・学校の一日・校内マップ） |
| `guide-app/src/components/` | 詳細ダイアログ・検索パレット・今日の日課・見出し・落書きなど |
| `guide-app/src/lib/` | 検索の索引（ひらがな対応）、気になるリスト、今日の日課の計算 |
| `guide-app/src/data/` | 掲載データ（`school-data.js`）、診断（`quizzes.js`）、日課・教室（`campus.js`） |
| `guide-app/src/map/campus-map.js` | 校内マップの描画（配置図の座標をそのまま使うSVG） |
| `guide-app/src/app.css` | 部品だけでは表せない最小限のスタイル（色はAstryxのトークン） |
| `notebook/` | マイ手帳のビルド結果 |
| `docs/campus-3d-review.md` | 校内マップの確認記録 |

## 手元で確認・公開する

```bash
cd guide-app
npm ci
npm run dev      # 開発用サーバー
npm run build    # 型チェックのあと、リポジトリ直下の index.html と static/ に書き出す
```

マイ手帳は `notebook-app/` で `npm run build`（`notebook/` に書き出す）。ビルド結果も一緒にコミットしてください。GitHub Actions の「Guide checks」「Notebook checks」が型チェックとビルドを確認します。

## データ更新

`guide-app/src/data/school-data.js` の `SCHOOL_DATA` を編集し、`npm run build` します。フォームとの自動同期やCSV取込機能はありません。

先生は重複しない固定IDを使います。

```js
{
  id: 'teacher-1', name: '先生名', subject: '教科',
  votes: {kindness:0, strictness:0, humor:0, clarity:0, passion:0},
  summary: '授業の特徴', tips: '授業を楽しむコツ', voices: []
}
```

5項目：優しさ、厳しさ、面白さ、わかりやすさ、熱血度。票数順に表示し、同票は同順位（1位・1位・3位）。0票はランキングに表示しません。総合順位や能力点数には換算しません。名前の表記統一・回答内の重複除外は原票集計時に行ってください。

部活・委員会：`id`, `name`, `frequency`, `atmosphere: []`, `summary`, `voices: []`。部活には `category: '運動部' | '文化部'` を付けます。

学校生活の声：`{category:'新入生へ一言',text:'掲載文'}`。カテゴリーは「よかったこと」「大変なこと」「改善アイデア」「新入生へ一言」。`updatedAt` に更新日を入力してください。

掲載時は回答数・期間・掲載基準も画面に追記してください。文字はReactが自動でエスケープして表示します。

## 診断の考え方

ブラウザ内のルールで候補を選びます。回答を外部へ送信・保存せず、生成AIや外部APIも使用しません。

- 部活：競技・活動の種類に応じた分類。最初に明確な分野を選んだ場合、その分野を優先します。
- 委員会：名称と一般的な活動分野をもとにした分類。
- 選んだ興味との重なりが多い候補を紹介。3件目と同点の候補も表示するため、3件を超えることがあります。
- 適性・性格・実際の活動量・雰囲気を断定するものではありません。

## 探す楽しさの仕掛け

- 「ひとつ、おまかせで見る」は現在の検索条件内の活動を一つ紹介。
- 「気になる」で部活・委員会それぞれ3件までメモし、表で比較。メモは `school-guide-interests-v1` キーでこのブラウザのlocalStorageに活動IDだけを保存。
- サイト内検索は「/」キー（または ⌘K / Ctrl+K）で開きます。ひらがなでも探せます。

## 共同編集・公開

所有者がGitHubのSettings → Collaboratorsから各自のアカウントを招待します。認証情報は共有しません。同時作業はブランチとPRで変更を確認してください。

`main` 更新後はActionsの「pages build and deployment」の成功と公開サイトを確認します。

リポジトリもサイトも公開されています。原票・回答者を特定する情報・認証情報は登録しないでください。noindex/nofollowは閲覧制限ではありません。実際の結果は先生・学校と掲載内容を確認してから掲載する方針です。

## マイ手帳（Firebase）

- 公開パス: https://school2026-pro.github.io/sites/notebook/
- メール・パスワード認証で予定と振り返りを本人だけのFirestore領域へ保存。
- ソース: `notebook-app/`。ビルド済み静的ファイル: `notebook/`。
- Firebase管理者の秘密鍵は不要。公開用Web設定とSecurity Rulesを使用します。
- 実行・検証・仕様は `notebook-app/README.md` を参照。
