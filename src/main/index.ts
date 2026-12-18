import { join } from 'node:path'
import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { deleteConversation, getMessages, listConversations } from './db'
import { deleteSecret, hasSecret, saveSecret } from './secrets'
import { sendMessage, testKey } from './claude'

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 600,
    show: false,
    title: 'Turevel Teknik',
    backgroundColor: '#f4f8fb',
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  win.on('ready-to-show', () => win.show())

  // Dış bağlantılar uygulama içinde değil, varsayılan tarayıcıda açılır.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })

  if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function registerIpc(): void {
  ipcMain.handle('secrets:hasAnthropic', () => hasSecret('anthropic'))
  ipcMain.handle('secrets:saveAnthropic', (_e, key: string) => saveSecret('anthropic', key.trim()))
  ipcMain.handle('secrets:deleteAnthropic', () => deleteSecret('anthropic'))
  ipcMain.handle('secrets:testAnthropic', () => testKey())
  ipcMain.handle('chat:list', () => listConversations())
  ipcMain.handle('chat:messages', (_e, id: number) => getMessages(id))
  ipcMain.handle('chat:delete', (_e, id: number) => deleteConversation(id))
  ipcMain.handle('chat:send', (e, input) => sendMessage(e.sender, input))
}

app.whenReady().then(() => {
  app.setAppUserModelId('tr.com.turevel.teknik')
  registerIpc()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
