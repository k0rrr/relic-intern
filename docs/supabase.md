# Supabase 接続メモ

画面 → `src/hooks` → `src/services` の順に呼び出しています。各 service 関数の `TODO(supabase)` に置き換え先を書いてあるので、引数と戻り値を変えずに中身だけ差し替えてください。

## テーブル案

型は `src/types/index.ts` と対応しています。

| テーブル | 主なカラム | 制約など |
| --- | --- | --- |
| `profiles` | `id`（= auth.users.id）, `display_name`, `role`, `ticket_count` | `ticket_count >= 0`。`email` は auth.users 側から取得 |
| `wants` | `category`, `area_id`, `place_label`, `lat`, `lng`, `item`, `desired_price`, `note`, `status`, `author_id` | |
| `supports` | `want_id`, `user_id`, `desired_price` | `unique (want_id, user_id)` |
| `surveys` | `category`, `area_id`, `place_label`, `lat`, `lng`, `item`, `price`, `open_hour`, `close_hour`, `note`, `source_want_id`, `status`, `author_id` | |
| `survey_answers` | `survey_id`, `user_id`, `will_use`, `max_price`, `monthly_visits`, `time_slot`, `no_reason` | `unique (survey_id, user_id)` |
| `coupons` | `user_id`, `kind`, `shop_name`, `benefit`, `place`, `survey_id`, `valid_from`, `expires_at`, `used_at` | |
| `openings` | `survey_id`, `shop_name`, `opens_on`, `founder_benefit`, `supporter_benefit`, `coupon_limit`, `registered_at`, `delivered_at` | `survey_id` は主キー |
| `notifications` | `user_id`, `want_id`, `status`, `shop_name`, `coupon_id`, `read_at` | |
| `partner_shops` | `area_id`, `name` | 仮データでは `mock/seed.ts` の `partnerShops` |

どのテーブルにも `id` と `created_at` を付けます。`wants_with_stats` と `surveys_with_stats` は、`author_name` と件数（`support_count` / `answer_count`）を足したビューです。

## 画面から直接書き込ませない処理

チケットとクーポンは金銭的な価値を持つので、画面側の判定は信用せず、データベース関数（RPC）の1つのトランザクションで行います。

| RPC | まとめて行うこと |
| --- | --- |
| `create_want` | 投稿の追加、チケット +3 |
| `support_want` | 「需要あり！」の追加、チケット +1。自分の投稿は拒否 |
| `answer_survey` | 回答の追加、2回目以降はチケット −1、お礼クーポンの発行 |
| `create_survey` / `decide_opening` | 調査の追加・更新、投稿の状態変更、通知の作成 |
| `register_opening` | 開店登録（本人の調査か、出店決定済みかを確認） |
| `redeem_coupon` | 期限と未使用を確認して使用済みにする |
| `get_survey_answers` | 調査の作成者だけに、`user_id` を除いた回答を返す |

クーポンの配布（`services/rewards.ts` の `deliver`）は、開店日にサーバー側の定期実行（pg_cron など）で行います。仮実装では画面を開いたときに処理しています。

## アクセス権限（RLS）

- `wants` / `surveys`: 閲覧は全員。書き込みは RPC のみ
- `supports` / `survey_answers` / `coupons` / `notifications`: 読めるのは本人の行のみ
- `openings`: 読めるのは調査の作成者のみ
- `profiles`: `ticket_count` と `role` は本人にも更新させない

## 公開前に決めること

- 投稿でチケットが3枚もらえるため、意味のない投稿の連投で増やせます。1日の上限や、内容の確認方法が必要です。
- 複数アカウントで「初回無料」を繰り返せます。電話番号認証などの対策を検討してください。
- お礼の50円引きの費用負担（協力店か、調査を出す事業者か）と、協力店側での使用確認の方法。

## 接続の手順

1. `npm install @supabase/supabase-js` を実行し、`.env` に `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を設定する（service_role キーは画面側に置かない）
2. `src/lib/supabase.ts` でクライアントを作る
3. `services/` の中身を置き換え、`contexts/auth-context.tsx` で `onAuthStateChange` を購読する
4. 画面確認用の `DemoBar`、`signInAsDemo`、`resetDemo`、`services/mock` と、フッターの「架空のデータ」の表記を削除する
