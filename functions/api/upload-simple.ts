// 简化版文件上传测试
interface Env {
  R2_BUCKET: any;
}

interface Context {
  request: Request;
  env: Env;
}

export const onRequestPost = async (context: Context) => {
  try {
    const { request, env } = context;

    // 直接读取原始请求体
    const arrayBuffer = await request.arrayBuffer();
    console.log('Received array buffer length:', arrayBuffer.byteLength);

    // 获取文件名和类型从header
    const contentType = request.headers.get('content-type') || 'image/jpeg';
    const contentLength = request.headers.get('content-length') || '0';

    // 生成文件名
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename = `image-${uniqueSuffix}.jpg`;

    // 上传到R2
    await env.R2_BUCKET.put(filename, arrayBuffer, {
      httpMetadata: {
        contentType: contentType,
      },
    });

    return new Response(JSON.stringify({
      success: true,
      message: "Image uploaded successfully (simple version)",
      data: {
        filename: filename,
        size: parseInt(contentLength),
        mimetype: contentType,
        path: `/uploads/${filename}`,
      }
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    });

  } catch (error) {
    console.error("Upload error:", error);
    return new Response(JSON.stringify({
      error: "Failed to upload image",
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const onRequestOptions = async () => {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
};