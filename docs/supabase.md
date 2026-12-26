# Supabase 接続メモ

画面 → `src/hooks` → `src/services` の順に呼び出しています。各 service 関数の `TODO(supabase)` に置き換え先のクエリを書いてあるので、関数の引数と戻り値を変えずに中身だけ差し替えてください。

## テーブル案

型は `src/types/index.ts` と対応しています。

| テーブル | 主なカラム | 補足 |
| --- | --- | --- |
| `profiles` | `id`（= auth.users.id）, `display_name`, `role`, `plan` | `email` は auth.users 側から取得 |
| `posts` | `id`, `kind`, `title`, `description`, `category`, `area_id`, `place_label`, `lat`, `lng`, `desired_price`, `author_id`, `created_at` | |
| `demand_responses` | `id`, `post_id`, `user_id`, `price_band`, `frequency`, `time_slots`（text[]）, `comment`, `created_at` | `unique (post_id, user_id)`。投稿の削除で一緒に消す（on delete cascade） |

| ビュー・関数 | 役割 |
| --- | --- |
| `posts_with_stats`（ビュー） | `posts` に `author_name` と `support_count` を足したもの |
| `post_comments`（ビュー） | `comment` が空でない回答の、ひとこと・表示名・日時だけを公開 |
| `get_demand_insights`（RPC） | 価格・頻度・時間帯の集計を返す |

`demand_responses` を本人しか読めなくすると、`security_invoker` のビューでは賛同者数やひとことも読めません。集計と公開列だけを返すビューまたは関数として、権限を明示して用意してください。

## アクセス権限（RLS）で守ること

画面側の出し分けは見た目だけの制御です。次はデータベース側で必ず確認します。

- `posts`: 閲覧は全員。追加・削除は本人のみ。`kind = 'survey'` の追加は `role = 'business'` のみ
- `demand_responses`: 読み書きは本人の行のみ
- `profiles`: `email` は公開しない。`plan` は本人にも更新させず、決済の Webhook から更新する
- `get_demand_insights`: 呼び出した人の `plan` が `pro` か関数内で確認する。少人数の集計は個人の回答が推測できるため、一定人数に満たなければ返さない

## 接続の手順

1. `npm install @supabase/supabase-js` を実行し、`.env` に `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を設定する（service_role キーは画面側に置かない）
2. `src/lib/supabase.ts` でクライアントを作る
3. `services/posts.ts` → `responses.ts` → `insights.ts` → `auth.ts` の中身を置き換え、`contexts/auth-context.tsx` で `onAuthStateChange` を購読する
4. 画面確認用の `signInAsDemo`、`switchPlanForDemo`、`DemoLogin`、`services/mock` と、フッターの「架空のデータ」の表記を削除する
