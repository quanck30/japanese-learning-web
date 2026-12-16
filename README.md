# 日本語クラス（nihongo-web）

画面（UI）だけの版。データは `src/lib/mock.ts` の仮データで、Supabase にはまだ接続していない。

## 動かし方

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開く。管理画面は http://localhost:3000/admin 。

## 構成

- `src/app/` … 各画面（トップ・宿題・文法・漢字・単語・問題・解答画面・管理画面）
- `src/components/` … 部品（解答画面、フラッシュカード、漢字カード、筆順など）
- `src/lib/types.ts` … JSON の型（設計書と同じ）
- `src/lib/mock.ts` … 仮データ
- `src/data/strokes.json` … 筆順データ（KanjiVG © Ulrich Apel, CC BY-SA 3.0 から6字分だけ抽出）

## 次にやること

Supabase 接続、管理者ログイン、JSON の保存（Zod 検証）、提出の保存、全漢字の筆順データ。
