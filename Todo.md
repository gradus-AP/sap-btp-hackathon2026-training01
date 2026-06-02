# Todo - オフィス用品受注アプリ実装

## 完了済み

- [x] CAPプロジェクト初期化 (`cds init --nodejs` + `cds add hana --for production` + `npm install`)
- [x] `db/schema.cds` — 4エンティティ定義 (Customers / Products / SalesOrders / SalesOrderItems)
- [x] `srv/office-store-service.cds` — サービス定義・Orders 関数宣言
- [x] `srv/office-store-service.js` — ビジネスロジック実装
  - GET /Orders（日付・顧客名フィルタ、明細件数付き）
  - POST /Customers（顧客名必須チェック・重複チェック・ID採番）
  - POST /SalesOrders（必須チェック・顧客/商品存在確認・重複チェック・Deep Insert）
- [x] `db/data/` にCSVシードデータ配置（CAPの命名規則: `my.officestore-<Entity>.csv`）
- [x] `cds watch` で動作確認・全テストケース通過

## テスト結果

| テストケース | 期待値 | 結果 |
|---|---|---|
| GET /Orders（全件） | 200 + 全6件 | ✅ |
| GET /Orders?orderDate=2026-03-10 | 200 + 1件 | ✅ |
| GET /Orders（不正な日付） | 400 | ✅ |
| POST /Customers（正常） | 201 + ID採番 | ✅ |
| POST /Customers（顧客名なし） | 400 | ✅ |
| POST /Customers（重複） | 409 | ✅ |
| POST /SalesOrders（正常・明細2件） | 201 + draft | ✅ |
| POST /SalesOrders（顧客IDなし） | 400 | ✅ |
| POST /SalesOrders（存在しない顧客） | 404 | ✅ |
| POST /SalesOrders（重複） | 409 | ✅ |

## 次のステップ（未着手）

- [ ] BTP へのデプロイ（`cf push` / MTA）
- [ ] HANA Cloud への切り替え確認
- [ ] Fiori UI の構築
