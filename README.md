# 萊姆TRPG紀錄

個人 TRPG 網站，包含：首頁、可開團本、待跑清單、遊玩紀錄、角色一覽表。
純靜態網站（HTML / CSS / JavaScript），資料存在 `data/*.json`，圖片存在 `images/`。

## 一、開啟 GitHub Pages

1. 到倉庫的 **Settings → Pages**
2. Source 選 **Deploy from a branch**，Branch 選 **main**、資料夾選 **/ (root)**，按 Save
3. 等 1～2 分鐘，網站網址為：
   https://tina2063919.github.io/TRPG-Personal-Website/

## 二、在網頁上新增／編輯內容（管理模式）

網站可以直接在網頁上編輯，存檔時會透過 GitHub API 寫回這個倉庫。

### 1. 建立 GitHub Token（只需做一次）

1. 打開 https://github.com/settings/personal-access-tokens/new （Fine-grained token）
2. Token name 隨意填，Expiration 選想要的期限
3. **Repository access** → Only select repositories → 選 `TRPG-Personal-Website`
4. **Permissions → Repository permissions → Contents** 設為 **Read and write**
5. 按 Generate token，複製產生的 token（`github_pat_...` 開頭）

### 2. 登入

1. 在網址後面加上 `#admin`，例如
   `https://tina2063919.github.io/TRPG-Personal-Website/#admin`
2. 右上角會出現「登入」按鈕，貼上 token 即可
3. Token 只會存在你這台瀏覽器（localStorage），不會傳到其他地方；
   登入後右上角可隨時「登出」

### 3. 可以做的事

| 頁面 | 功能 |
| --- | --- |
| 首頁 | 編輯名稱、自介、系統、連結、聯絡方式、頭像等 |
| 可開團本 | 新增劇本（右上「新增」），在劇本頁面可「編輯」／刪除 |
| 持有劇本 | **僅登入後可見**；新增／編輯劇本（人數、系統、機翻中文、劇本來源、存放處） |
| 待跑清單 | 新增、編輯、長按拖曳排序、刪除；想跑清單可新增分類 |
| 遊玩紀錄 | 新增紀錄（車友組成、結局、內文與圖片） |
| 角色一覽表 | 新增角色（基本資料、立繪、跑團紀錄連結） |

* 上傳的圖片會自動壓縮成 webp 存到 `images/` 資料夾
* 存檔後網站約 **1～2 分鐘** 才會更新（GitHub Pages 重新部署），重新整理即可看到

## 三、內文支援的語法（Markdown）

| 寫法 | 效果 |
| --- | --- |
| `### 標題` | 小標題 |
| `**粗體**` | **粗體** |
| `==強調==` | 螢光標記 |
| `` `程式碼` `` | 行內程式碼 |
| `[文字](網址)` | 連結 |
| `![](圖片網址)` | 圖片（也可用「插入圖片」按鈕上傳） |
| `- 項目` | 清單 |
| `> 文字` | 引言 |
| `---` | 分隔線 |
| ```` ``` ```` 包住多行 | 區塊 |

## 四、檔案結構

```
index.html / scenarios.html / scenario.html / queue.html
owned.html / owned-scenario.html（持有劇本，僅登入可見）
logs.html / log.html / characters.html / character.html
assets/css/style.css     樣式（主色 #9a6bb4、#4485cd）
assets/js/core.js        共用功能、GitHub 存取、版面
assets/js/editor.js      編輯表單
assets/js/pages.js       各頁面
data/*.json              網站資料
images/                  圖片
```
