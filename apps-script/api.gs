// 系統面板的資料介面：GitHub 上的網頁帶著通關密碼呼叫這裡，密碼正確才會執行專案裡的 load 和 save。
// 通關密碼存在指令碼屬性 PANEL_KEY，用 makePanelKey 產生。
// doGet 只能回傳純文字。這個部署開放給所有人，回傳 HtmlService 網頁會讓別人不用密碼就能呼叫專案裡的函式。

function doGet() {
  return ContentService.createTextOutput('系統面板的資料介面');
}

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('PANEL_KEY');
    if (!key || key.length < 16 || String(q.key) !== key) {
      Utilities.sleep(1000);
      return panelJson_({ auth: true });
    }
    const a = q.args || [];
    if (q.fn === 'load') return panelJson_({ result: panelLoad_() });
    if (q.fn === 'save') return panelJson_({ result: save(a[0], a[1], a[2]) });
    return panelJson_({ error: '沒有這個功能' });
  } catch (err) {
    return panelJson_({ error: '資料介面發生錯誤' });
  }
}

// 在 load 的結果加上報表的成長標籤，用來領取稱號。報表試算表的 id 放在指令碼屬性 REPORT_ID，沒設定或讀不到就照原樣回傳
function panelLoad_() {
  const text = load();
  try {
    const id = PropertiesService.getScriptProperties().getProperty('REPORT_ID');
    if (!id) return text;
    const sheet = SpreadsheetApp.openById(id).getSheetByName('成長事項');
    const rows = sheet.getLastRow() - 1;
    const tags = rows > 0 ? sheet.getRange(2, 2, rows, 1).getDisplayValues().map(r => r[0].trim()) : [];
    const data = JSON.parse(text);
    data.grow = ['證照', '獎項'].filter(k => tags.includes(k));
    return JSON.stringify(data);
  } catch (err) {
    console.error('讀不到報表的成長事項：' + err.message);
    return text;
  }
}

function panelJson_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// 在編輯器執行：產生新的通關密碼，並顯示在執行紀錄。再執行一次會換掉舊密碼，每台裝置都要重新輸入
function makePanelKey() {
  const key = Utilities.getUuid().replace(/-/g, '').slice(0, 20).toUpperCase();
  PropertiesService.getScriptProperties().setProperty('PANEL_KEY', key);
  console.log('通關密碼：' + key.match(/.{4}/g).join('-'));
}
