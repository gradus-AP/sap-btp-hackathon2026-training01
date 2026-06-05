# my-office-store

SAP CAP で構築したオフィス用品受注アプリ。

## ローカル起動

```bash
npm install
cds watch
```

アクセス: http://localhost:4004

## BTP デプロイ手順

### 事前準備

- Node.js 20以上
- SAP BTP サブアカウント（Cloud Foundry 環境）
- HANA Cloud インスタンス（サブアカウントに1つ必要）
- 以下のツールをインストール済みであること

```bash
npm install -g @sap/cds-dk      # CDS 開発キット
npm install -g mbt              # MTA Build Tool
choco install cloudfoundry-cli  # CF CLI（Chocolatey）
```

### 1. ビルド

```bash
# MTA ビルド（.mtar 生成）
# ※ OneDrive など日本語・スペースを含むパスは出力先に指定しないこと
mbt build -t "C:\temp\mta-build"
```

### 2. CF ログイン

```bash
# SSO でログイン（パスワード直接入力は不可）
cf login -a <BTP の CF API エンドポイント> --sso
```

### 3. デプロイ

```bash
cf deploy C:\temp\mta-build\my-office-store_1.0.0.mtar
```

### 再デプロイ時の注意

前回のデプロイ操作が残っている場合は先に abort する：

```bash
cf deploy -i <operation-id> -a abort
```

## 認証

| 環境 | 認証方式 |
|------|---------|
| ローカル | なし |
| BTP（現状） | dummy（無効） |
| BTP（本番） | JWT + XSUAA（`cds add xsuaa` で追加） |

## トラブルシューティング

| エラー | 原因 | 対処 |
|--------|------|------|
| `Cannot find '@sap/xssec'` | パッケージ未追加 | `npm add @sap/xssec` |
| `no XSUAA instance bound` | XSUAA 未バインド | `auth: { kind: "dummy" }` で回避 or `cds add xsuaa` |
| `spawn EPERM` (mbt build) | 出力先パスに日本語・スペース | `-t "C:\temp\mta-build"` など単純なパスを指定 |
| `cf` コマンドが Access Denied | Chocolatey シムのブロック | 直接パスで実行: `& "C:\ProgramData\chocolatey\lib\cloudfoundry-cli\tools\cf.exe"` |
