# 日本語クラス（nihongo-web）

ベトナム人学習者向けの日本語クラスの学習サイト。生徒は宿題・文法・模試・単語・漢字を学び、先生は管理画面から教材を登録する。

仕様の詳細は [CLAUDE.md](CLAUDE.md) を参照。

## 技術

Next.js 16（App Router）/ React 19 / TypeScript / Tailwind CSS v4 / Supabase / Zod

## 動かし方

1. `npm install`
2. ルートに `.env.local` を作る（コミットしない）

   | 変数 | 内容 |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase プロジェクトの URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 公開キー（管理者のパスワード確認用） |
   | `SUPABASE_SECRET_KEY` | 秘密キー。サーバー専用。クライアントに出さない |
   | `ADMIN_EMAIL` | 管理者のメール。Supabase Auth に同じメールのユーザーが必要 |

3. `npm run dev` → http://localhost:3000 （管理画面は `/admin`）

変更後は `npm run build` を通す（型チェックも走る）。

DB には `exercises` / `grammar_pages` / `kanji_sets` / `vocab_decks` / `submissions` / `kanji_strokes`（筆順。KanjiVG 全字を登録済み）の6テーブルが必要。作成用の SQL はまだリポジトリに無い。

## 教材の登録

1. 教材の JSON を用意する（型は `src/lib/types.ts`、検証は `src/lib/schema.ts`）
2. `/admin/import` に貼り付け、「Kiểm tra」で確認して「Lưu」で保存する。同じ slug は上書き
3. 生徒に見えるのは `published` が true のものだけ。新規は公開状態で保存され、管理画面の一覧で切り替える。宿題・模試を削除すると、その提出結果も消える

## 構成

- `src/app/` … 生徒側の各画面と管理画面（`admin/`）
- `src/components/` … 解答画面、単語カード、漢字カード、筆順など
- `src/lib/` … 型、DB の読み取り、認証、JSON の検証

## CI / デプロイ

- CI：`.github/workflows/ci.yml`。main への push と PR で `npm run build`（型チェック込み）を確認する
- デプロイ：Vercel の GitHub 連携。main に push すると本番に、PR はプレビューに自動で反映される。ビルドに失敗した版は本番に出ない
- 環境変数は Vercel の Settings → Environment Variables に登録する。GitHub には置かない

## 未実装

- 聴解の音声アップロード

## クレジット

筆順データ：KanjiVG © Ulrich Apel（CC BY-SA 3.0）
