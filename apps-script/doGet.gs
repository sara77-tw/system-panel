// 從 GitHub 讀取網頁程式。讀不到或內容不完整時，改用專案裡原本的 HTML 檔。
// 儲存庫是 Private 時，在「專案設定 → 指令碼屬性」新增 GITHUB_TOKEN（只給這個儲存庫 Contents 唯讀權限）。
const PAGE_REPO = 'sara77-tw/system-panel';
const LOCAL_HTML = 'index'; // 專案裡原本的 HTML 檔名，不含 .html

function doGet() {
  return HtmlService.createHtmlOutput(githubPage_() || HtmlService.createHtmlOutputFromFile(LOCAL_HTML).getContent())
    .setTitle('系統')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function githubPage_() {
  try {
    const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
    const res = token
      ? UrlFetchApp.fetch('https://api.github.com/repos/' + PAGE_REPO + '/contents/index.html?ref=main', {
          headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github.raw+json' },
          muteHttpExceptions: true
        })
      : UrlFetchApp.fetch('https://raw.githubusercontent.com/' + PAGE_REPO + '/main/index.html', { muteHttpExceptions: true });
    const html = res.getContentText('UTF-8');
    if (res.getResponseCode() === 200 && html.indexOf("run('load')") > 0 && html.trim().endsWith('</html>')) return html;
    console.warn('GitHub 讀取失敗，代碼 ' + res.getResponseCode());
  } catch (e) {
    console.warn('GitHub 讀取失敗：' + e.message);
  }
  return '';
}

// 在編輯器執行一次：完成授權，並在執行紀錄看是否讀得到
function testGithub() {
  const html = githubPage_();
  console.log(html ? '讀取成功，' + html.length + ' 字' : '讀取失敗，會使用專案裡的 HTML 檔');
}
