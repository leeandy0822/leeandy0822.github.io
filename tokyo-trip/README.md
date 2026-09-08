# 東京五日行旅伴

以 **KOKO Hotel Premier 日本橋濱町** 為基地的 iPhone 旅伴 App（2026/9/11–9/15）。

## 推薦：iPhone 單檔（不用伺服器）

直接把 [`東京五日行.html`](./東京五日行.html) AirDrop 到 iPhone，用 **檔案 → Safari** 開啟即可（約 2.8 MB，CSS／JS／景點圖已內嵌）。

完整步驟與 `file://` 限制見 **[`IPHONE單檔.md`](./IPHONE單檔.md)**。

重新打包：`node scripts/build-single.mjs`

## 開發用本機伺服器（可選）

```bash
cd tokyo-travel-app
python3 -m http.server 8765
```

瀏覽器打開：http://127.0.0.1:8765/

請用 **Safari**（加入主畫面需要 Safari，不要用 Chrome）。

## 安裝到 iPhone（HTTPS／區網伺服器）

1. 用 Safari 開啟上述網址（或部署後的 HTTPS 網址）
2. 點底部分享 → **加入主畫面**
3. 名稱確認為「東京五日行」後加入

同 Wi‑Fi 下可用電腦 IP（例如 `http://192.168.x.x:8765/`）給同行開啟。**日常旅遊請優先用單檔 HTML，不必開伺服器。**

## 功能分頁

| Tab | 內容 |
|-----|------|
| 行程 | Day1–5 可展開、天氣、景點路線與當地美食 |
| 美食 | 精選 10 家顺路店（Tabelog 風分數 + Google Maps） |
| 清單 | 9/11 起飛前勾選（護照、SIM、入境等；本機儲存） |
| 交通 | 相對酒店的車站與轉乘、**JR 路線圖跟著搭** |

## iPhone 較易安裝（Expo）

見同層目錄 [`tokyo-travel-expo/README.md`](../tokyo-travel-expo/README.md)：用 **Expo Go** 掃碼全螢幕開啟本旅伴。


## 主要檔案

- **`東京五日行.html`** — iPhone 單檔交付（由 `scripts/build-single.mjs` 產生）
- `IPHONE單檔.md` — AirDrop／Safari 步驟
- `index.html` / `styles.css` / `manifest.webmanifest` / `sw.js` — 開發用多檔版
- `js/data.js` — 共享資料
- `js/plan.js` · `js/shell.js` · `js/itinerary.js` · `js/food.js` · `js/checklist-transit.js`
