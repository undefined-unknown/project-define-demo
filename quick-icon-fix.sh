#!/bin/bash

echo "🚀 快速修复文件图标显示问题..."

# 1. 刷新 Launch Services 数据库
echo "📋 刷新文件关联数据库..."
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -kill -r -domain local -domain system -domain user

# 2. 清理用户图标缓存
echo "🗑️ 清理图标缓存..."
rm -rf ~/Library/Caches/com.apple.iconservices.store
rm -rf ~/Library/Caches/com.apple.iconservices

# 3. 重启 Finder
echo "🔄 重启 Finder..."
killall Finder

# 4. 等待并刷新桌面
sleep 2
echo "🖥️ 刷新桌面显示..."
osascript -e 'tell application "Finder" to update every item of every disk'

echo "✅ 修复完成！"
echo ""
echo "📝 现在请："
echo "1. 打开应用并保存一个 .clawlab 文件"
echo "2. 查看文件图标是否正常显示"
echo "3. 如果图标仍不显示，请运行："
echo "   ./refresh-icon-cache.sh"
echo ""
echo "💡 提示：如果双击文件显示简介后图标才出现，"
echo "   说明文件关联是正确的，只是缓存问题。"
