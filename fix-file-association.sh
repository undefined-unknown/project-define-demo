#!/bin/bash

echo "🔧 修复文件关联和图标显示..."

# 1. 重新构建应用
echo "📦 重新构建应用..."
npm run build:mac

# 2. 检查构建结果
echo "🔍 检查构建结果..."
if [ -d "dist/mac-arm64/project-define-demo.app" ]; then
    echo "✅ 应用构建成功"

    # 3. 检查应用内的图标文件
    echo "🎨 检查应用内的图标文件..."
    if [ -f "dist/mac-arm64/project-define-demo.app/Contents/Resources/icon.icns" ]; then
        echo "✅ 图标文件存在于应用中"
    else
        echo "❌ 图标文件不存在于应用中"
        echo "📋 复制图标文件到应用..."
        cp build/icons/icon.icns dist/mac-arm64/project-define-demo.app/Contents/Resources/
    fi

    # 4. 检查 Info.plist 中的文件关联
    echo "📄 检查 Info.plist 配置..."
    if grep -q "clawlab" dist/mac-arm64/project-define-demo.app/Contents/Info.plist; then
        echo "✅ 文件关联配置存在"
    else
        echo "❌ 文件关联配置缺失"
    fi

    # 5. 重新安装应用（如果已安装）
    echo "🔄 重新安装应用..."
    if [ -d "/Applications/project-define-demo.app" ]; then
        echo "🗑️ 删除旧版本..."
        rm -rf /Applications/project-define-demo.app
    fi

    echo "📥 安装新版本..."
    cp -R dist/mac-arm64/project-define-demo.app /Applications/

    # 6. 刷新 Launch Services 数据库
    echo "🔄 刷新 Launch Services 数据库..."
    /System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -kill -r -domain local -domain system -domain user

    # 7. 清理图标缓存
    echo "🗑️ 清理图标缓存..."
    rm -rf ~/Library/Caches/com.apple.iconservices.store
    rm -rf ~/Library/Caches/com.apple.iconservices

    # 8. 重启 Finder 并刷新桌面
    echo "🔄 重启 Finder 并刷新桌面..."
    killall Finder
    sleep 2
    osascript -e 'tell application "Finder" to update every item of every disk'

    echo "✅ 修复完成！"
    echo ""
    echo "📝 测试步骤："
    echo "1. 打开应用并保存一个 .clawlab 文件"
    echo "2. 在 Finder 中查看文件是否显示图标"
    echo "3. 双击文件测试是否能正确打开"
    echo ""
    echo "💡 如果图标仍然不显示，请尝试："
    echo "- 重启 Finder: killall Finder"
    echo "- 重启系统"
    echo "- 检查文件权限"

else
    echo "❌ 应用构建失败"
    exit 1
fi
