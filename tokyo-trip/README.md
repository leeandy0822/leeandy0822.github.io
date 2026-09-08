# 東京五日行旅伴

以 **KOKO Hotel Premier 日本橋濱町** 為基地的 iPhone 旅伴 App（2026/9/11–9/15）。

## iPhone 獨立使用（推薦）

**線上版（HTTPS，可離線、可加主畫面）：**  
https://leeandy0822.github.io/tokyo-trip/

### 加入主畫面（像 App）

1. 用 **Safari**（不要用 Chrome）開啟上面網址  
2. 等頁面完整載入一次（讓 Service Worker 預快取行程／景點圖）  
3. 點底部分享 → **加入主畫面**  
4. 名稱確認為「東京五日行」後加入  

之後可離線開啟主畫面圖示（地圖連結仍需網路）。不需筆電、不需 App Store。

### 備援：單檔 HTML（無 HTTPS）

若暫時沒有網路部署，可把 [`東京五日行.html`](./東京五日行.html) AirDrop 到 iPhone，用 **檔案 → Safari** 開啟。步驟見 [`IPHONE單檔.md`](./IPHONE單檔.md)。  
注意：`file://` 沒有完整 PWA／加入主畫面較不穩定。

## 開發用本機伺服器（可選）

```bash
cd tokyo-travel-app
python3 -m http.server 8765
```

瀏覽器打開：http://127.0.0.1:8765/

## 重新部署到 GitHub Pages

內容推送到既有站台 `leeandy0822.github.io` 的 `tokyo-trip/`：

```bash
SRC="$(pwd)/tokyo-travel-app"
DEST="/tmp/leeandy0822.github.io"
git clone git@github.com:leeandy0822/leeandy0822.github.io.git "$DEST"   # 若尚未 clone
rsync -a --delete \
  --exclude '東京五日行.html' --exclude 'scripts' --exclude 'IPHONE單檔.md' \
  --exclude 'DESIGN.md' --exclude '.DS_Store' --exclude 'netlify.toml' \
  --exclude '.build-thumbs' \
  "$SRC/" "$DEST/tokyo-trip/"
touch "$DEST/.nojekyll" "$DEST/tokyo-trip/.nojekyll"
cd "$DEST" && git add tokyo-trip .nojekyll && git commit -m "Update tokyo-trip PWA" && git push
```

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

- **線上 PWA**：`index.html` / `styles.css` / `manifest.webmanifest` / `sw.js`
- **`東京五日行.html`** — 離線單檔備援（`node scripts/build-single.mjs`）
- `js/data.js` — 共享資料
- `js/plan.js` · `js/shell.js` · `js/itinerary.js` · `js/food.js` · `js/checklist-transit.js`
