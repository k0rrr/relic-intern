# HOSHII（ホシイ）

地域の「欲しい」を地図に集めて、出店を考える事業者に届ける需要可視化サービスのUIです。
バックエンドは未接続で、データはブラウザの localStorage に保存されます（投稿・人数はすべて架空）。

```bash
npm install
```

```bash
npm run dev
```

`npm run build` で型チェックと本番ビルドを行います。ログイン画面の「画面確認用」ボタンから、一般ユーザー・事業者の両方を試せます。

## 技術スタック

| 役割 | 採用 | 理由 |
| --- | --- | --- |
| ビルド | Vite 5 + TypeScript | Bolt の標準的な React 構成と同じ |
| UI | React 18 | 指定。地図ライブラリの対応バージョンに合わせて 18 |
| スタイル | Tailwind CSS 3 + shadcn/ui | 指定。部品は `src/components/ui` |
| 画面遷移 | React Router 6 | サーバー不要のSPA構成 |
| データ取得 | TanStack Query 5 | 読み込み中・失敗・再取得を共通化。Supabase 接続後もそのまま使う |
| フォーム | React Hook Form + Zod | shadcn/ui と相性がよい入力チェック |
| 地図 | Leaflet + 地理院タイル | APIキー不要 |
| バックエンド | Supabase（これから接続） | [docs/supabase.md](docs/supabase.md) |

## サイトマップ

```
/                    トップ
├ /map               地図で探す（絞り込み・一覧・地図を押して投稿）
├ /ranking           地域別の需要ランキング
├ /posts/:id         投稿の詳細（需要あり！・希望価格などの回答・ひとこと）
├ /posts/new         投稿する【要ログイン】（事業者は「出店調査」も選べる）
├ /mypage            マイページ【要ログイン】（自分の投稿・賛同した投稿）
├ /business          事業者の方へ（機能紹介・無料と有料の違い）
├ /dashboard         需要を調べる【事業者のみ】（詳細分析は有料プラン）
│  └ /dashboard/surveys  自分の出店調査【事業者のみ】
├ /login             ログイン
├ /signup            新規登録（一般ユーザー／事業者）
└ その他             404
```

## フォルダ構成

```
src/
├ pages/        画面
├ components/   ui（shadcn/ui）, layout, posts, map, dashboard
├ hooks/        画面から使うデータ取得・更新
├ services/     データの読み書き ← Supabase 接続時に書き換えるのはここ
│  └ mock/      仮データ（接続後に削除）
├ contexts/     ログイン状態
├ lib/          定数・共通関数（エリアやカテゴリは constants.ts）
└ types/        型（プロパティ名は DB のカラム名と同じ）
```
