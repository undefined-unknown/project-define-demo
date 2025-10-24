import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  // 监听文件打开事件
  onOpenProject: (callback: (filePath: string) => void) => {
    ipcRenderer.on('app:open-project', (_, filePath) => callback(filePath))
  },
  // 移除文件打开事件监听器
  removeOpenProjectListener: (callback: (filePath: string) => void) => {
    ipcRenderer.removeListener('app:open-project', (_, filePath) => callback(filePath))
  },
  // 修复图标
  fixIcons: () => {
    return ipcRenderer.invoke('fix-icons')
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
