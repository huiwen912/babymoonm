# 金元寶油飯分享名單｜GitHub + Vercel 可部署版

## 重要觀念

GitHub Repo 不是網站伺服器。你直接在 GitHub 點 `index.html`，通常只會看到原始碼或無法像網頁一樣執行。

正確做法是：

1. 把本專案「解壓縮後的所有檔案」上傳到 GitHub Repo 根目錄。
2. 到 Vercel 匯入這個 GitHub Repo。
3. 在 Vercel 部署完成後，用 Vercel 給你的網址開啟。

## 專案結構

```text
index.html
api/data.js
package.json
vercel.json
README.md
```

## 雲端同步設定

到 Vercel 設定 Upstash Redis / KV 後，確認環境變數：

- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`

再自己新增：

- `SYNC_PASSWORD`

部署後，在網頁上輸入同一組同步密碼即可使用「存到雲端 / 載入雲端」。

## 功能

- 預設 30 筆名單固定顯示
- 逐一新增第 31、32、33 筆
- 前 30 筆不能刪除
- 第 31 筆以後可刪除
- CSV 匯入 / 匯出
- Vercel API + Upstash Redis 雲端同步
