# ai-guidance

顧客案件で使う AI エンジニアリング実践ガイド。

- [GitHub Pages](https://yoshikatsu-shimizu-16.github.io/ai-guidance/)
- [全体マップ](docs/index.html)
- [5つの基礎概念](docs/foundations.html)
- [コンテキストエンジニアリング実習](docs/lab.html)
- [ハーネスエンジニアリング実習](docs/harness.html)
- [AI駆動開発実習](docs/development.html)

GitHub Pages は `main` ブランチの `/docs` から公開します。ローカルではリポジトリのルートで `python3 -m http.server 8000 --directory docs` を実行し、ブラウザで `http://localhost:8000` を開きます。

ページを追加するときは、全体マップからリンクし、説明する仕様の近くに公式資料を記載します。製品名や挙動に依存する説明には確認日を添えます。サンプルデータには架空の情報を使います。

配布ZIPを更新する場合は、キットのソースを編集してから、ハーネス実習は `python3 exercises/harness/build-kit.py`、AI駆動開発実習は `python3 exercises/development/build-kit.py` を実行します。
