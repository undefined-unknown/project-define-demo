#!/usr/bin/env node

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const os = require('os')

console.log('🚀 开始 Windows 构建后处理...')

// 检查构建结果
const appPath = 'dist/win-unpacked'
const exePath = path.join(appPath, 'project-define-demo.exe')

if (!fs.existsSync(exePath)) {
  console.log('❌ 应用构建失败，跳过图标修复')
  process.exit(1)
}

console.log('✅ 应用构建成功')

// 检查图标文件是否存在
const iconPath = path.join(appPath, 'resources/icon.ico')
if (!fs.existsSync(iconPath)) {
  console.log('📋 复制图标文件到应用...')
  try {
    execSync(`cp build/icons/icon.ico "${path.join(appPath, 'resources/')}"`, { stdio: 'inherit' })
    console.log('✅ 图标文件复制成功')
  } catch (error) {
    console.log('⚠️ 图标文件复制失败，但继续执行')
  }
} else {
  console.log('✅ 图标文件已存在')
}

// Windows 文件关联修复
console.log('🔄 修复 Windows 文件关联...')
try {
  // 创建注册表文件来修复文件关联
  const regContent = `Windows Registry Editor Version 5.00

[HKEY_CLASSES_ROOT\\.clawlab]
@="ClawLabProject"
"Content Type"="application/x-clawlab"

[HKEY_CLASSES_ROOT\\ClawLabProject]
@="ClawLab Project"
"DefaultIcon"="\\"${exePath.replace(/\\/g, '\\\\')}\\",0"

[HKEY_CLASSES_ROOT\\ClawLabProject\\shell\\open\\command]
@="\\"${exePath.replace(/\\/g, '\\\\')}\\" \\"%1\\""

[HKEY_CURRENT_USER\\Software\\Classes\\.clawlab]
@="ClawLabProject"
"Content Type"="application/x-clawlab"

[HKEY_CURRENT_USER\\Software\\Classes\\ClawLabProject]
@="ClawLab Project"
"DefaultIcon"="\\"${exePath.replace(/\\/g, '\\\\')}\\",0"

[HKEY_CURRENT_USER\\Software\\Classes\\ClawLabProject\\shell\\open\\command]
@="\\"${exePath.replace(/\\/g, '\\\\')}\\" \\"%1\\""`

  const regFilePath = path.join(appPath, 'fix-file-association.reg')
  fs.writeFileSync(regFilePath, regContent)
  console.log('✅ 注册表文件创建成功')

  // 尝试自动应用注册表修复（需要管理员权限）
  try {
    execSync(`regedit /s "${regFilePath}"`, { stdio: 'inherit' })
    console.log('✅ 文件关联修复成功')
  } catch (error) {
    console.log('⚠️ 需要管理员权限来修复文件关联')
    console.log('💡 请手动运行: regedit /s "' + regFilePath + '"')
  }
} catch (error) {
  console.log('⚠️ 文件关联修复失败，但构建完成')
}

console.log('')
console.log('🎉 Windows 构建后处理完成！')
console.log('')
console.log('📝 现在您可以：')
console.log('1. 打开应用并保存 .clawlab 文件')
console.log('2. 文件图标应该显示应用图标')
console.log('3. 双击文件应该能正确打开应用')
console.log('')
console.log('💡 如果图标仍不显示，请以管理员身份运行: regedit /s "fix-file-association.reg"')
