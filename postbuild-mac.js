#!/usr/bin/env node

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('🚀 开始构建后处理...')

// 检查构建结果
const appPath = 'dist/mac-arm64/project-define-demo.app'
const resourcesPath = path.join(appPath, 'Contents/Resources')

if (!fs.existsSync(appPath)) {
  console.log('❌ 应用构建失败，跳过图标修复')
  process.exit(1)
}

console.log('✅ 应用构建成功')

// 检查图标文件是否存在
const iconPath = path.join(resourcesPath, 'icon.icns')
if (!fs.existsSync(iconPath)) {
  console.log('📋 复制图标文件到应用...')
  try {
    execSync(`cp build/icons/icon.icns "${iconPath}"`, { stdio: 'inherit' })
    console.log('✅ 图标文件复制成功')
  } catch (error) {
    console.log('⚠️ 图标文件复制失败，但继续执行')
  }
} else {
  console.log('✅ 图标文件已存在')
}

// 检查应用是否已安装
const installedAppPath = '/Applications/project-define-demo.app'
if (fs.existsSync(installedAppPath)) {
  console.log('🔄 更新已安装的应用...')
  try {
    execSync(`rm -rf "${installedAppPath}"`, { stdio: 'inherit' })
    execSync(`cp -R "${appPath}" "${installedAppPath}"`, { stdio: 'inherit' })
    console.log('✅ 应用更新成功')
  } catch (error) {
    console.log('⚠️ 应用更新失败，但继续执行')
  }
} else {
  console.log('📥 安装应用到系统...')
  try {
    execSync(`cp -R "${appPath}" "${installedAppPath}"`, { stdio: 'inherit' })
    console.log('✅ 应用安装成功')
  } catch (error) {
    console.log('⚠️ 应用安装失败，但继续执行')
  }
}

// 刷新系统缓存
console.log('🔄 刷新系统缓存...')
try {
  // 刷新 Launch Services 数据库
  execSync(
    '/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -kill -r -domain local -domain system -domain user',
    { stdio: 'inherit' }
  )

  // 清理图标缓存
  const homeDir = require('os').homedir()
  const iconCachePaths = [
    path.join(homeDir, 'Library/Caches/com.apple.iconservices.store'),
    path.join(homeDir, 'Library/Caches/com.apple.iconservices')
  ]

  iconCachePaths.forEach((cachePath) => {
    if (fs.existsSync(cachePath)) {
      try {
        execSync(`rm -rf "${cachePath}"`, { stdio: 'inherit' })
        console.log(`✅ 清理缓存: ${cachePath}`)
      } catch (error) {
        console.log(`⚠️ 清理缓存失败: ${cachePath}`)
      }
    }
  })

  // 重启 Finder
  execSync('killall Finder', { stdio: 'inherit' })

  // 等待并刷新桌面
  setTimeout(() => {
    try {
      execSync('osascript -e \'tell application "Finder" to update every item of every disk\'', {
        stdio: 'inherit'
      })
      console.log('✅ 桌面刷新完成')
    } catch (error) {
      console.log('⚠️ 桌面刷新失败')
    }
  }, 2000)

  console.log('✅ 系统缓存刷新完成')
} catch (error) {
  console.log('⚠️ 系统缓存刷新失败，但构建完成')
}

console.log('')
console.log('🎉 构建后处理完成！')
console.log('')
console.log('📝 现在您可以：')
console.log('1. 打开应用并保存 .clawlab 文件')
console.log('2. 文件图标应该立即显示')
console.log('3. 双击文件应该能正确打开应用')
console.log('')
console.log('💡 如果图标仍不显示，请运行: ./quick-icon-fix.sh')
