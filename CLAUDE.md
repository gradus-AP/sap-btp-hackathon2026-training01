## GOAL

- build SAP CAP Apprication

## TechStach

- Runtime=node.js

## Rules

- 勝手に実装を始めない
  - 👍️ 実装前にユーザーに計画を提案し「承認」されたら実装すること
- Todo.mdの活用
  - 実装ステップは`Todo.md`に記録すること
  - タスク完了したら、**必ず`Todo.md`を更新する**

## OData エンドポイント確認

OData レスポンスの日本語が正しく表示されるよう、`curl` ではなく PowerShell の `Invoke-RestMethod` を使う。

```powershell
Invoke-RestMethod "http://localhost:4004/odata/v4/office-store/Products" | Select-Object -ExpandProperty value | Format-Table -AutoSize
```

## Project Initialization

```bash
# ① Node.js バージョン確認（20以上が必要）
node -v   # v20.x.x 以上であることを確認

# ② CDS 開発キットをグローバルインストール
npm install -g @sap/cds-dk
cds -v    # バージョンが表示されれば成功

# ③ プロジェクトフォルダを移動
mkdir bookshop && cd bookshop

# ④ CAP プロジェクトを初期化
cds init

# ⑤ HANA デプロイ用設定を追加（必須）
cds add hana --for production
# → package.json に @cap-js/hana と [production] 設定が追加される

# ⑥ 依存パッケージのインストール
npm install
```