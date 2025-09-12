#!/bin/bash

# AI Cartoon Generator - Cloudflare 快速部署脚本
# 使用方法: ./deploy-cloudflare.sh [environment]
# 环境选项: dev (默认) 或 production

set -e

ENVIRONMENT=${1:-dev}
PROJECT_NAME="ai-cartoon-generator"

echo "🚀 开始部署 AI Cartoon Generator 到 Cloudflare..."
echo "📍 部署环境: $ENVIRONMENT"

# 检查必要工具
echo "🔍 检查部署环境..."

if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler CLI 未安装。请运行: npm install -g wrangler"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装。请安装 Node.js 18 或更高版本"
    exit 1
fi

# 检查 Node.js 版本
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 版本过低。请升级到 Node.js 18 或更高版本"
    exit 1
fi

echo "✅ 环境检查通过"

# 安装依赖
echo "📦 安装项目依赖..."
npm install

# 检查是否已登录 Cloudflare
if ! wrangler whoami &> /dev/null; then
    echo "🔐 请先登录 Cloudflare:"
    wrangler login
fi

# 创建 R2 存储桶 (如果不存在)
echo "🗃️  检查 R2 存储桶..."

if [ "$ENVIRONMENT" = "production" ]; then
    BUCKET_NAME="ai-cartoon-uploads"
else
    BUCKET_NAME="ai-cartoon-uploads-dev"
fi

if ! wrangler r2 bucket list | grep -q "$BUCKET_NAME"; then
    echo "📦 创建 R2 存储桶: $BUCKET_NAME"
    wrangler r2 bucket create "$BUCKET_NAME"
else
    echo "✅ R2 存储桶已存在: $BUCKET_NAME"
fi

# 构建项目
echo "🔨 构建项目..."
npm run build:cloudflare

# 确保ads.txt文件被包含在部署中
echo "📄 复制ads.txt文件..."
if [ -f "public/ads.txt" ]; then
    cp public/ads.txt out/
    echo "✅ ads.txt 已复制到输出目录"
fi

# 在HTML文件中添加Google AdSense和Analytics脚本
echo "📄 添加Google AdSense和Analytics脚本..."
find out -name "*.html" -type f -exec sed -i '' '/<\/head>/i\
<!-- Google AdSense -->\
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5615106934708024" crossorigin="anonymous"></script>\
<!-- Google Analytics -->\
<script async src="https://www.googletagmanager.com/gtag/js?id=G-7MM1YF30F8"></script>\
<script>\
window.dataLayer = window.dataLayer || [];\
function gtag(){dataLayer.push(arguments);}\
gtag("js", new Date());\
gtag("config", "G-7MM1YF30F8");\
</script>
' {} \;
echo "✅ Google 脚本已添加到 HTML 文件"

# 部署到 Cloudflare Pages
echo "🚀 部署到 Cloudflare Pages..."

if [ "$ENVIRONMENT" = "production" ]; then
    echo "🌐 部署到生产环境..."
    wrangler pages deploy out --project-name "$PROJECT_NAME"
else
    echo "🧪 部署到开发环境..."
    wrangler pages deploy out --project-name "$PROJECT_NAME-dev"
fi

echo ""
echo "🎉 部署完成！"
echo ""
echo "📝 下一步操作:"
echo "1. 在 Cloudflare Dashboard > Pages > $PROJECT_NAME > Settings > Environment variables 中设置:"
echo "   - VOLCENGINE_ACCESS_KEY_ID"
echo "   - VOLCENGINE_SECRET_ACCESS_KEY"
echo "   - ENVIRONMENT=$ENVIRONMENT"
echo ""
echo "2. 如需自定义域名，请在 Custom domains 中添加"
echo ""
echo "🌐 访问你的应用:"
if [ "$ENVIRONMENT" = "production" ]; then
    echo "   https://$PROJECT_NAME.pages.dev"
else
    echo "   https://$PROJECT_NAME-dev.pages.dev"
fi
echo ""
echo "📖 详细部署文档: ./CLOUDFLARE_DEPLOYMENT.md"
