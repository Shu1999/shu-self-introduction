# shu-self-introduction

自我介紹網頁專案（環境與部署流程準備階段）。

- **部署平台**：Cloudflare（Workers Static Assets）
- **資料庫**：Cloudflare D1（待登入後建立並串接）

## 資料夾結構

- `public/index.html`：目前僅放置最簡單的測試首頁，內容與設計之後再由你自行決定。
- `public/.assetsignore` / `.assetsignore`：防止機密與設定檔被公開部署到網站。
- `.gitignore`：防止機密、密碼、API key 與 `node_modules` 被推上 GitHub。
- `wrangler.jsonc`：Cloudflare 部署設定檔。

## 安全提醒

- 請勿將 `.env`、`.dev.vars`、密碼、API key 或個資放進 git 或公開資料夾。
