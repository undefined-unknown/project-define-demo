import { app, shell } from 'electron'
import { execSync } from 'child_process'
import { promises as fs } from 'fs'
import { join } from 'path'
import { homedir } from 'os'

export class IconFixer {
  private static hasFixed = false

  static async fixIcons(): Promise<void> {
    if (this.hasFixed) return

    try {
      if (process.platform === 'darwin') {
        await this.fixMacIcons()
      } else if (process.platform === 'win32') {
        await this.fixWindowsIcons()
      }
      this.hasFixed = true
    } catch (error) {
      console.log('图标修复失败:', error)
    }
  }

  private static async fixMacIcons(): Promise<void> {
    try {
      // 刷新 Launch Services 数据库
      execSync(
        '/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -kill -r -domain local -domain system -domain user',
        { stdio: 'ignore' }
      )

      // 清理图标缓存
      const iconCachePaths = [
        join(homedir(), 'Library/Caches/com.apple.iconservices.store'),
        join(homedir(), 'Library/Caches/com.apple.iconservices')
      ]

      for (const cachePath of iconCachePaths) {
        try {
          await fs.access(cachePath)
          await fs.rm(cachePath, { recursive: true, force: true })
        } catch {
          // 忽略错误，继续执行
        }
      }

      // 重启 Finder
      execSync('killall Finder', { stdio: 'ignore' })

      console.log('✅ macOS 图标修复完成')
    } catch (error) {
      console.log('⚠️ macOS 图标修复失败:', error)
    }
  }

  private static async fixWindowsIcons(): Promise<void> {
    try {
      const appPath = app.getPath('exe')
      const appDir = app.getAppPath()

      // 创建注册表内容
      const regContent = `Windows Registry Editor Version 5.00

[HKEY_CLASSES_ROOT\\.clawlab]
@="ClawLabProject"
"Content Type"="application/x-clawlab"

[HKEY_CLASSES_ROOT\\ClawLabProject]
@="ClawLab Project"
"DefaultIcon"="\\"${appPath.replace(/\\/g, '\\\\')}\\",0"

[HKEY_CLASSES_ROOT\\ClawLabProject\\shell\\open\\command]
@="\\"${appPath.replace(/\\/g, '\\\\')}\\" \\"%1\\""

[HKEY_CURRENT_USER\\Software\\Classes\\.clawlab]
@="ClawLabProject"
"Content Type"="application/x-clawlab"

[HKEY_CURRENT_USER\\Software\\Classes\\ClawLabProject]
@="ClawLab Project"
"DefaultIcon"="\\"${appPath.replace(/\\/g, '\\\\')}\\",0"

[HKEY_CURRENT_USER\\Software\\Classes\\ClawLabProject\\shell\\open\\command]
@="\\"${appPath.replace(/\\/g, '\\\\')}\\" \\"%1\\""`

      // 保存注册表文件
      const regFilePath = join(appDir, 'fix-file-association.reg')
      await fs.writeFile(regFilePath, regContent)

      // 尝试应用注册表修复
      try {
        execSync(`regedit /s "${regFilePath}"`, { stdio: 'ignore' })
        console.log('✅ Windows 图标修复完成')
      } catch {
        console.log('⚠️ 需要管理员权限来修复 Windows 图标')
        // 提示用户手动运行
        shell.showItemInFolder(regFilePath)
      }
    } catch (error) {
      console.log('⚠️ Windows 图标修复失败:', error)
    }
  }

  static async showIconFixInstructions(): Promise<void> {
    const instructions = {
      darwin: `
🎨 macOS 图标修复说明：

如果 .clawlab 文件图标不显示，请尝试：

1. 重启 Finder：
   - 按 Cmd+Space，输入"活动监视器"
   - 找到"Finder"进程，点击"强制退出"
   - Finder 会自动重启

2. 清理图标缓存：
   - 打开终端，运行：
   rm -rf ~/Library/Caches/com.apple.iconservices.store
   rm -rf ~/Library/Caches/com.apple.iconservices
   killall Finder

3. 如果问题仍然存在，请重启系统
      `,
      win32: `
🎨 Windows 图标修复说明：

如果 .clawlab 文件图标不显示，请尝试：

1. 以管理员身份运行命令提示符
2. 导航到应用安装目录
3. 运行：regedit /s fix-file-association.reg
4. 重启系统

或者：
1. 右键点击 .clawlab 文件
2. 选择"打开方式" → "选择其他应用"
3. 选择您的应用并勾选"始终使用此应用打开"
      `
    }

    const platformInstructions = instructions[process.platform as keyof typeof instructions]
    if (platformInstructions) {
      console.log(platformInstructions)
    }
  }
}
