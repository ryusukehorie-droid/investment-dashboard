# Vercel デプロイ手順

合計所要時間: 約 30分

## 前提

- GitHub アカウント (無料)
- Vercel アカウント (無料)
- 本プロジェクトのzipファイル

## 手順

### 1. GitHubリポジトリの作成 (5分)

1. GitHub にログイン
2. 右上の「+」→「New repository」
3. Repository name: `mlpa-dashboard` (任意)
4. 「Private」を選択推奨 (ただしコードに個人情報は含まれていないのでPublicでも安全)
5. 「Create repository」をクリック

### 2. プロジェクトをGitHubにプッシュ (10分)

ターミナル/コマンドプロンプトで、本プロジェクトのzipを解凍したディレクトリに移動して:

```bash
cd mlpa-dashboard
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/mlpa-dashboard.git
git push -u origin main
```

`<YOUR_USERNAME>` は自分のGitHubユーザー名に置き換えてください。

### 3. Vercel に接続 (10分)

1. https://vercel.com にアクセス → GitHubアカウントでログイン
2. 「Add New...」→「Project」
3. GitHubリポジトリ一覧から `mlpa-dashboard` を選択 → 「Import」
4. Configure Project 画面:
   - Framework Preset: `Vite` が自動選択される (されない場合は手動選択)
   - Build Command: `npm run build` (自動)
   - Output Directory: `dist` (自動)
   - 他はデフォルトのまま
5. 「Deploy」をクリック
6. 約2分でビルド完了 → 専用URLが発行される (例: `mlpa-dashboard-xxx.vercel.app`)

### 4. ブックマークと初期セットアップ (5分)

1. 発行されたURLをスマホ・PCの両方でブックマーク
2. 初回アクセス時、「ようこそ」バナーから設定画面を開く
3. 保有額・ローン情報・利回りを入力 → 「保存」
4. データはこのブラウザのlocalStorageに保存される
5. 別デバイス用に「JSONエクスポート」でバックアップ取得 → 別デバイスで「JSONインポート」

## 更新方法 (継続的運用)

ダッシュボードのコードを更新したい場合:

```bash
cd mlpa-dashboard
# (ファイルを編集)
git add .
git commit -m "Update: <変更内容>"
git push
```

→ Vercelが自動的に再ビルド・再デプロイ (2分以内)

## オプション: カスタムドメイン

Vercelの無料プランでカスタムドメイン (例: `dashboard.yourdomain.com`) も設定可能。
プロジェクト設定 → Domains から追加。

## オプション: パスワード保護 (追加レイヤー)

データは既にlocalStorageでサーバーに送信されない設計だが、URLそのものを他人に見せたくない場合:

### A. Vercel Authentication (Proプラン $20/月)
プロジェクト設定 → Deployment Protection で「Standard Protection」を有効化

### B. Cloudflare Access (無料)
1. ドメインをCloudflareに移管
2. Zero Trust → Access → Applications で本サイトを保護
3. メールでのワンタイムパスワード認証等を設定

推奨: まずはパスワード保護なしで運用してみて、必要を感じたらBから検討。

## トラブルシューティング

### ビルドが失敗する

Node.jsのバージョンを確認:

```bash
node --version
# 18.x 以上が必要
```

### localStorage のデータが消えた

ブラウザの設定でCookieとサイトデータをクリアした場合、localStorageも消えます。
バックアップしたJSONをインポートで復元してください。

### スマホとPCでデータが違う

仕様です。localStorageはデバイス・ブラウザごとに独立しています。
「JSONエクスポート」でファイル化 → 別デバイスで「JSONインポート」で同期できます。
