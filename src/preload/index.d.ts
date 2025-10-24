import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      onOpenProject: (callback: (filePath: string) => void) => void
      removeOpenProjectListener: (callback: (filePath: string) => void) => void
      fixIcons: () => Promise<{ success: boolean; message: string }>
    }
  }
}
