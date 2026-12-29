// 系統面板的 Scriptable 小工具：顯示今天的任務，點一下打開系統。
// 在 Scriptable 裡執行一次輸入通關密碼（只存在這支手機的鑰匙圈），再到主畫面加入中或大尺寸的 Scriptable 小工具。
const API = 'https://script.google.com/macros/s/AKfycbyvezHoolblex9WzD4H62N-9M7UUP1Crv9i8--HgKGa7hX1quIjDCWHQr_TR6jlDfQ4/exec'
const PAGE = 'https://sara77-tw.github.io/system-panel/'
const KEY = 'system-panel-key'

async function askKey() {
  const a = new Alert()
  a.title = '通關密碼'
  a.addSecureTextField('通關密碼')
  a.addAction('儲存')
  a.addCancelAction('取消')
  if (await a.present() < 0) return
  Keychain.set(KEY, a.textFieldValue(0).toUpperCase().replace(/[^0-9A-Z]/g, ''))
}

async function load() {
  const r = new Request(API)
  r.method = 'POST'
  r.headers = { 'Content-Type': 'text/plain;charset=utf-8' }
  r.body = JSON.stringify({ key: Keychain.get(KEY), fn: 'load', args: [] })
  const j = await r.loadJSON()
  if (j.auth) throw new Error('通關密碼不正確')
  if (j.error) throw new Error(j.error)
  return JSON.parse(j.result).state
}

function text(w, s, size, color, bold) {
  const t = w.addText(s)
  t.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size)
  t.textColor = new Color(color)
  t.lineLimit = 1
  return t
}

async function build() {
  const w = new ListWidget()
  w.backgroundColor = new Color('#1174d0')
  w.url = PAGE
  if (!Keychain.contains(KEY)) { text(w, '請先在 Scriptable 執行一次', 13, '#ffffff'); return w }
  try {
    const s = await load(), list = s && s.widget
    if (!list) { text(w, '請先打開一次系統', 13, '#ffffff'); return w }
    const day = list.d.slice(5).replace('-', '/'), total = list.y.length + list.n.length
    text(w, `${day} 每日任務 ${list.y.length}／${total}`, 15, '#ffffff', true)
    w.addSpacer(6)
    const max = config.widgetFamily === 'large' ? 14 : 5
    const rows = [...list.n.map(n => [n, false]), ...list.y.map(n => [n, true])]
    for (const [n, done] of rows.slice(0, max)) {
      text(w, `${done ? '◆' : '◇'} ${n}`, 13, done ? '#a9d4ff' : '#ffffff')
      w.addSpacer(3)
    }
    if (rows.length > max) text(w, `還有 ${rows.length - max} 項`, 11, '#a9d4ff')
  } catch (e) {
    text(w, '讀取失敗：' + e.message, 12, '#ffffff')
  }
  w.addSpacer()
  return w
}

if (!config.runsInWidget && !Keychain.contains(KEY)) await askKey()
const widget = await build()
if (config.runsInWidget) Script.setWidget(widget)
else await widget.presentLarge()
Script.complete()
