# mini-kintone

フィールド構成を定義してデータ管理アプリを作成できる、kintoneを参考にした個人開発のWebアプリケーションです。

## 主な機能

- アプリの作成・一覧・詳細・削除
- テキスト、数値、日付、複数行テキストのフィールド定義
- フィールド構成に応じた入力フォーム
- レコードの登録・一覧・削除

## 技術構成

- Frontend: Next.js / React / TypeScript / Tailwind CSS
- Backend: PHP / Laravel / REST API
- Database: MySQL 8.0
- 開発環境: Docker Compose

アプリとフィールド定義は別テーブルで管理し、レコードの値はJSON形式で保存します。アプリ作成時はトランザクションを使用します。

## ローカル環境の起動

Git、Docker、Docker Compose が必要です。

```sh
git clone https://github.com/a-saga-10/mini-kintone.git
cd mini-kintone
docker compose build
docker compose up -d mysql
docker compose run --rm backend composer install
docker compose run --rm backend php -r "file_exists('.env') || copy('.env.example', '.env');"
docker compose run --rm backend php artisan key:generate
docker compose run --rm backend php artisan migrate
docker compose up -d
```

- フロントエンド: http://localhost:3000
- API: http://localhost:8000/api/apps
- 停止: `docker compose down`

## 制約

ローカル開発用プロトタイプです。認証・認可、編集機能、ページネーションなどは今後の改善対象です。開発用の設定のまま公開環境にデプロイしないでください。
