#!/bin/bash

echo "🔄 刷新 macOS 文件图标缓存..."

# 1. 强制刷新 Launch Services 数据库
echo "📋 刷新 Launch Services 数据库..."
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -kill -r -domain local -domain system -domain user

# 2. 清理图标缓存
echo "🗑️ 清理图标缓存..."
# 清理用户图标缓存
rm -rf ~/Library/Caches/com.apple.iconservices.store
rm -rf ~/Library/Caches/com.apple.iconservices

# 清理系统图标缓存（需要管理员权限）
if [ "$EUID" -eq 0 ]; then
    echo "🔧 清理系统图标缓存..."
    rm -rf /System/Library/Caches/com.apple.iconservices.store
    rm -rf /System/Library/Caches/com.apple.iconservices
else
    echo "⚠️ 需要管理员权限来清理系统图标缓存"
    echo "💡 请运行: sudo ./refresh-icon-cache.sh"
fi

# 3. 重启 Finder
echo "🔄 重启 Finder..."
killall Finder

# 4. 等待 Finder 重启
sleep 2

# 5. 强制刷新桌面
echo "🖥️ 刷新桌面..."
osascript -e 'tell application "Finder" to update every item of every disk'

# 6. 重建图标缓存（针对特定应用）
echo "🎨 重建应用图标缓存..."
if [ -d "/Applications/project-define-demo.app" ]; then
    # 获取应用的 bundle identifier
    BUNDLE_ID=$(defaults read /Applications/project-define-demo.app/Contents/Info.plist CFBundleIdentifier 2>/dev/null)
    if [ ! -z "$BUNDLE_ID" ]; then
        echo "📱 应用 Bundle ID: $BUNDLE_ID"
        # 强制系统重新扫描应用
        touch /Applications/project-define-demo.app
    fi
fi

echo "✅ 图标缓存刷新完成！"
echo ""
echo "📝 测试步骤："
echo "1. 打开应用并保存一个 .clawlab 文件"
echo "2. 在 Finder 中查看文件图标"
echo "3. 如果图标仍不显示，尝试："
echo "   - 右键点击文件 → 显示简介"
echo "   - 或者重启系统"
echo ""
echo "💡 如果问题仍然存在，可能需要："
echo "- 重新安装应用"
echo "- 检查应用签名"
echo "- 确认文件关联配置正确"
