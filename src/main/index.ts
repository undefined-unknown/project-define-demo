import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { promises } from 'fs'
import { IconFixer } from './icon-fixer'

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(async () => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // 自动修复图标（仅在首次启动时）
  if (!is.dev) {
    await IconFixer.fixIcons()
  }

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  // 工程文件保存
  ipcMain.on('project:save', async (_, { project, filePath }) => {
    const content = JSON.stringify(project, null, 2)
    await promises.writeFile(filePath, content)
  })

  // 处理保存对话框
  ipcMain.handle('dialog:save', async (_, defaultPath: string) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: '保存工程',
      defaultPath,
      filters: [{ name: 'ClawLab 工程', extensions: ['clawlab'] }],
      properties: ['showHiddenFiles', 'createDirectory']
    })
    return canceled ? null : filePath
  })

  // 手动修复图标
  ipcMain.handle('fix-icons', async () => {
    try {
      await IconFixer.fixIcons()
      return { success: true, message: '图标修复完成' }
    } catch (error) {
      return { success: false, message: `图标修复失败: ${error}` }
    }
  })

  createWindow()

  // macOS: 双击文件时触发（即使应用已在运行）
  app.on('open-file', (event, filePath) => {
    event.preventDefault()
    if (mainWindow) {
      mainWindow.webContents.send('app:open-project', filePath)
      mainWindow.focus()
    }
  })

  // Windows/Linux: 防止多实例，转发文件路径
  const gotTheLock = app.requestSingleInstanceLock()
  if (!gotTheLock) {
    app.quit()
  } else {
    app.on('second-instance', (_, argv) => {
      const filePath = argv.find((arg) => arg.endsWith('.clawlab'))
      if (filePath && mainWindow) {
        mainWindow.webContents.send('app:open-project', filePath)
        mainWindow.focus()
      }
    })
  }

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
