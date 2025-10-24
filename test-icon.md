# 文件图标问题诊断和解决方案

## 问题分析

保存的 `.clawlab` 文件没有显示图标，可能的原因：

1. **应用未正确安装** - 文件关联需要应用正确安装到系统
2. **图标文件路径问题** - 图标文件可能没有正确嵌入到应用中
3. **macOS Launch Services 缓存** - 系统缓存了旧的文件关联信息
4. **文件关联配置不完整** - electron-builder 配置可能缺少某些属性

## 解决方案

### 方案 1: 使用修复脚本（推荐）

```bash
./fix-file-association.sh
```

### 方案 2: 手动修复步骤

1. **重新构建应用**

   ```bash
   npm run build:mac
   ```

2. **检查图标文件是否存在**

   ```bash
   ls -la dist/mac-arm64/project-define-demo.app/Contents/Resources/icon.icns
   ```

3. **如果图标文件不存在，手动复制**

   ```bash
   cp build/icons/icon.icns dist/mac-arm64/project-define-demo.app/Contents/Resources/
   ```

4. **重新安装应用**

   ```bash
   # 删除旧版本
   rm -rf /Applications/project-define-demo.app

   # 安装新版本
   cp -R dist/mac-arm64/project-define-demo.app /Applications/
   ```

5. **刷新 Launch Services 数据库**

   ```bash
   /System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -kill -r -domain local -domain system -domain user
   ```

6. **重启 Finder**
   ```bash
   killall Finder
   ```

### 方案 3: 检查应用配置

检查构建后的应用是否正确包含文件关联信息：

```bash
# 查看 Info.plist 中的文件关联配置
plutil -p dist/mac-arm64/project-define-demo.app/Contents/Info.plist | grep -A 20 "CFBundleDocumentTypes"
```

## 验证步骤

1. **保存测试文件**
   - 打开应用
   - 点击"另存为 .clawlab"按钮
   - 保存文件到桌面

2. **检查图标显示**
   - 在 Finder 中查看保存的文件
   - 应该显示应用图标

3. **测试双击打开**
   - 双击保存的文件
   - 应该打开应用并显示文件路径

## 常见问题

### 问题 1: 图标仍然不显示

- 尝试重启系统
- 检查文件权限
- 确认应用已正确安装

### 问题 2: 双击无法打开

- 检查应用是否正确安装
- 确认文件关联配置正确
- 查看控制台错误信息

### 问题 3: 图标显示但应用无法打开

- 检查应用权限
- 确认应用签名正确
- 查看系统日志
