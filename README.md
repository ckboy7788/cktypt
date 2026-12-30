# CK師｜物理辯論賽
TYPT 模擬賽練習工具：回合計時器、三個角色的提示卡、模擬評分、隊伍準備檢核表。
資料只存在使用者的瀏覽器。不放題目原文、解法、校隊數據或學生個資。
內容在 data.js，程式在 app.js，講義 handout.pdf 由 print.html 輸出。

## 隊員登入區（team/）
- 這個資料夾只有空殼。討論、數據、模擬、文獻都存在 Firestore，由規則把關；不要把模擬或文獻檔放進這個儲存庫。
- 集合：typtusers（名單）、typtcfg、typtposts（同隊可讀）、typtdata（兩隊可讀）、typtsims（模擬與文獻，老師匯入）。

## 工具頁
`tools.js` 是 Tracker、Excel、Word、PowerPoint 引導的內容，`tools/` 是練習檔與截圖，`tools-print.html` 用來輸出 `tools/guide.pdf`。拋球練習影片與數據為電腦模擬產生；斜面影片和教學影片在老師的雲端硬碟，網站只放連結，`img` 的 cols、angle、pick、vt 截自教學影片。
