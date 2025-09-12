/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    domains: ['ai-cartoon-figure.club'],
  },
  // Cloudflare Pages 静态导出配置
  output: 'export',
  distDir: 'out',
  trailingSlash: true,
  // 确保静态资源正确导出
  assetPrefix: undefined,
  basePath: '',
  // 开发环境API代理配置（仅在开发时生效）
  async rewrites() {
    if (process.env.NODE_ENV === 'development') {
      return [
        {
          source: '/api/:path*',
          destination: 'http://localhost:3001/api/:path*',
        },
      ]
    }
    return []
  },
}

export default nextConfig
