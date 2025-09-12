// Cloudflare Pages Functions - 静态文件服务 (R2存储)
interface Env {
  R2_BUCKET: any;
}

interface Context {
  request: Request;
  env: Env;
}

export const onRequestGet = async (context: Context) => {
  try {
    const { request, env } = context;
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    // 提取文件名 (移除 /uploads/ 前缀)
    const filename = pathname.replace('/uploads/', '');
    
    if (!filename) {
      return new Response('File not found', { status: 404 });
    }

    // 从R2存储桶获取文件
    const object = await env.R2_BUCKET.get(filename);
    
    if (!object) {
      return new Response('File not found', { status: 404 });
    }

    // 设置响应头
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000'); // 缓存1年

    return new Response(object.body, {
      headers,
    });

  } catch (error) {
    console.error('Error serving file:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
};
