# system-panel

個人任務系統的網頁程式。`index.html` 是全部內容，沒有建置步驟。

- 直接開啟：試玩模式，資料是假的，只存在瀏覽器。
- 由 Google Apps Script 網頁應用載入：正式模式，用 `google.script.run` 的 `load` 和 `save` 讀寫 Google 試算表。

存檔、行事曆和密鑰都不在這個儲存庫。
- `apps-script/doGet.gs`：讓 Apps Script 從這個儲存庫讀取 `index.html` 的程式。
