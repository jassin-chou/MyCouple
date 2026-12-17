# 💕 MyCouple 我們的小日子

情侶專用的紀錄網站：日記＋照片、月曆／年曆貼圖總覽、一起打卡（Habit Tracker）、紀念日倒數與提醒、各自的記事本、願望清單。
視覺延續「漫畫記帳 Comic Money」的粗描邊、錯位陰影、網點背景，並加上一整套手繪 SVG 可愛貼圖。
React + Vite 前端，Firebase（Google 登入 + Firestore）雲端同步，GitHub Actions 自動部署到 GitHub Pages。

## 功能

| 功能 | 說明 |
|---|---|
| 在一起天數 | 首頁大大的「在一起第 N 天」，拆成 年／月／日，顯示下一個 100 天里程碑 |
| 日記 | 每天可寫多篇，選一張心情貼圖、標題、內容、最多 9 張照片；另一半可以按愛心、留言 |
| 月曆／年曆 | 月曆每格顯示當天日記的貼圖縮圖（兩人各一張）、紀念日愛心、有照片的小點；年曆一次看 12 個月 |
| 相簿 | 所有日記照片集中成牆，點開看大圖、左右滑動 |
| 一起打卡 | 自訂項目（圖示、顏色），「各自打卡」格子左右兩半分別是兩人，「一起完成」任一人勾就算；週／月／年報表，打卡率、完美打卡、總完成數、最高連續 |
| 紀念日 | 自動算每 100 天、每週年、雙方生日，加上情人節／白色情人節／520／七夕（自動換算農曆）／聖誕／跨年，以及自訂紀念日（可每年重複） |
| 提醒 | 網頁通知（可選當天／前 1、3、7、14 天）、一鍵加到 Google 日曆、匯出 .ics 匯入手機行事曆（不開網頁也會提醒） |
| 記事本 | 兩人各自建立記事本（封面顏色、圖示），雙方都看得到，只有擁有者能編輯 |
| 願望清單 | 想去的地方／旅行／想吃的／想一起做／共同目標，完成時蓋「達成！」章，可一鍵寫成日記 |
| 主題與字體 | 8 種主題（草莓牛奶、蜜桃汽水、抹茶拿鐵、薰衣草、晴空、奶茶、檸檬氣泡、星空）、6 種字型、4 種字級，**整個情侶空間共用** |
| 貼圖與圖示 | 49 張手繪 SVG 貼圖（心情、美食、動物、天氣、愛心、生活）＋ 100 多個線條圖示 |
| RWD | 手機：底部導覽＋寫日記浮動按鈕、底部彈出面板；平板：加寬單欄；桌機：側邊欄＋多欄（首頁左資訊右大月曆、記事本三欄） |
| PWA | 可「加入主畫面」當 App 用；Firestore 離線快取 |

## 情侶綁定與隱私設計

1. 兩人都用 **Google 登入**，沒登入什麼都看不到。
2. A 建立「情侶空間」→ 設定 → 情侶空間與邀請 → **產生邀請碼**（8 碼，去掉易混淆字元，7 天內有效）。
3. A 把邀請碼或連結（`網址?join=代碼`）傳給 B，B 登入後輸入邀請碼即綁定，邀請碼用完立即刪除。
4. Firestore 安全規則（`firestore.rules`）保證：
   - 空間資料只有 `members` 裡的人能讀寫，其他人就算知道網址、空間 ID 也讀不到
   - 只能憑「指向這個空間且未過期」的邀請碼加入，而且**空間只剩 1 人時**才能加入 → 最多 2 人
   - 邀請碼無法被列舉（只能用代碼直接讀）
   - 日記、照片只有作者能改；另一半只能按愛心／留言。記事本只有擁有者能改
5. 任一方可「解除綁定」離開空間。

> 為什麼不用 Email 邀請？邀請碼不需要寄信服務、也不用知道對方的 Gmail，傳 LINE 就好；規則層面同樣安全。

## 照片儲存

Firebase Storage 新專案需要升級 Blaze（付費）方案，所以照片改為**在瀏覽器壓縮**（最長邊 1600px、約 300–900KB）後存在 Firestore 的 `photos` 集合，每張一份文件；日記本身只存 320px 縮圖，列表載入很快、點開才讀原圖。免費方案（Spark）每天 50,000 次讀取、1GB 空間，兩個人使用綽綽有餘（約可放 1500–3000 張照片）。

## 本機開發

```bash
npm install
npm run dev
```

沒有 `.env.local` 時會進入**本機試用模式**（資料存在瀏覽器 localStorage、無法邀請另一半）。到 設定 → 資料 → **載入示範資料** 可以看到完整畫面。

## 設定 Firebase

1. 到 [Firebase Console](https://console.firebase.google.com/) 建立專案
2. **Authentication** → 登入方式 → 啟用 **Google**
3. **Firestore Database** → 建立資料庫（正式版模式，區域建議 `asia-east1` 台灣）
4. 專案設定 → 一般 → 新增 **網頁應用程式** → 複製 SDK 設定
5. `cp .env.example .env.local`，填入設定
6. 部署安全規則（擇一）：
   - 手動：`npx firebase-tools login` → `cp .firebaserc.example .firebaserc`（填專案 ID）→ `npx firebase-tools deploy --only firestore`
   - 或把 `firestore.rules` 整份貼到 Console → Firestore → 規則 → 發布
7. **Authentication → 設定 → 授權網域**：加入 `你的帳號.github.io`（或 Vercel 網域）

> Firebase Web API Key 不是機密，資料安全由 `firestore.rules` 保護。**一定要部署規則**，否則測試模式的規則會開放所有人讀寫。

## 部署：GitHub Pages（CI/CD）

1. 在 GitHub 建立 repo（例如 `MyCouple`），然後在本資料夾：
   ```bash
   git remote add origin https://github.com/<你的帳號>/MyCouple.git   # 已設定好可略過
   git push -u origin main
   ```
2. Repo → **Settings → Pages → Source** 選 **GitHub Actions**
3. Repo → **Settings → Secrets and variables → Actions** 新增：
   - `VITE_FIREBASE_API_KEY`、`VITE_FIREBASE_AUTH_DOMAIN`、`VITE_FIREBASE_PROJECT_ID`、`VITE_FIREBASE_STORAGE_BUCKET`、`VITE_FIREBASE_MESSAGING_SENDER_ID`、`VITE_FIREBASE_APP_ID`
   - （選用）`FIREBASE_SERVICE_ACCOUNT`：Firebase 專案設定 → 服務帳戶 → 產生新的私密金鑰，貼上整個 JSON。設定後每次 push 會自動部署 Firestore 規則
4. 之後每次 push 到 `main` 就會自動 build + 部署（`.github/workflows/deploy.yml`），PR 只會 build 檢查

也可以用 Vercel：匯入 repo、設定同樣 6 個環境變數即可（`vercel.json` 已備好）。

## 資料結構

```
users/{uid}                        { coupleId }
invites/{code}                     { coupleId, createdBy, expiresAt }
couples/{cid}                      { members[2], owner, title, startDate, theme, fontFamily, fontSize, holidays,
                                     profiles{uid:{nickname, avatar, photo, usePhoto, birthday}}, invite{code, expiresAt} }
  ├ diaries/{id}                   { date, author, sticker, title, content, photos[{id, thumb, w, h}], reactions{uid:true}, comments[] }
  ├ photos/{id}                    { data(壓縮後 JPEG), w, h, author, diaryId }
  ├ habits/{id}                    { name, icon, color, mode:'each'|'together', order }
  ├ checks/{YYYY-MM-DD}            { [habitId]: [uid…] }
  ├ anniversaries/{id}             { title, date, repeat:'yearly'|'once', sticker }
  ├ wishes/{id}                    { title, cat, icon, note, link, done, doneDate, createdBy }
  ├ notebooks/{id}                 { owner, title, icon, color }
  └ notes/{id}                     { owner, notebookId, title, content }
```

## 專案結構

```
src/
  lib/backend.js      Firebase / localStorage 兩種資料層、邀請碼
  lib/useCouple.js    全站狀態與所有讀寫動作
  lib/stickers.jsx    手繪 SVG 貼圖
  lib/icons.jsx       線條圖示對照表
  lib/events.js       里程碑、節日（含農曆七夕）、生日、Google 日曆／.ics
  lib/utils.js        日期、主題、字體、照片壓縮
  components/         共用 UI、日記編輯器／卡片／看大圖
  views/              首頁、日記、打卡、紀念日、記事本、願望、設定、登入／建立空間
```

## 限制

- 網頁通知只有在網頁（或加到主畫面的 App）開著時才會跳；要「不開也提醒」請用 .ics 匯出或加到 Google 日曆。真正的推播需要 Cloud Functions（Blaze 方案）。
- 照片存在 Firestore，單張上限約 1MB（已自動壓縮）。
