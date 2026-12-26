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
    if (q.fn === 'load') return panelJson_({ result: load() });
    if (q.fn === 'save') return panelJson_({ result: save(a[0], a[1], a[2]) });
    return panelJson_({ error: '沒有這個功能' });
  } catch (err) {
    return panelJson_({ error: '資料介面發生錯誤' });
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
