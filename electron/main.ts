import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'node:path'
import { initDatabase } from './database'
import { seedDatabase } from './database/seed'

// Initialize the database on startup
initDatabase();
seedDatabase();

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.js
// │
process.env.DIST = path.join(__dirname, '../dist')
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, '../public')

let win: BrowserWindow | null

const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      sandbox: false,
    },
    width: 1200,
    height: 800,
    titleBarStyle: 'hidden', // Give it a modern, Mac-like borderless feel (can be customized per OS)
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(process.env.DIST, 'index.html'))
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

import { 
  getDashboardStats, 
  getNodesByType, 
  searchMemory, 
  getRecentDecisions, 
  getPendingActionItems,
  updateNodeProperties,
  simulateNewMeeting,
  getMeetingTranscripts,
  getEdgesForNode
} from './database/queries'

// ...

app.whenReady().then(() => {
  // Register IPC handlers
  ipcMain.handle('getDashboardStats', async () => getDashboardStats());
  ipcMain.handle('getNodesByType', async (_, type: string) => getNodesByType(type));
  ipcMain.handle('searchMemory', async (_, query: string) => searchMemory(query));
  ipcMain.handle('getRecentDecisions', async () => getRecentDecisions());
  ipcMain.handle('getPendingActionItems', async () => getPendingActionItems());
  ipcMain.handle('updateNodeProperties', async (_, id: string, properties: any) => updateNodeProperties(id, properties));
  ipcMain.handle('simulateNewMeeting', async () => simulateNewMeeting());
  ipcMain.handle('getMeetingTranscripts', async (_, meetingId: string) => getMeetingTranscripts(meetingId));
  ipcMain.handle('getEdgesForNode', async (_, nodeId: string) => getEdgesForNode(nodeId));

  createWindow();
})
