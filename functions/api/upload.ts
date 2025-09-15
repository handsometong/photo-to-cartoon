// Cloudflare Pages Functions API - 文件上传
interface Env {
  R2_BUCKET: any; // R2Bucket type
  VOLCENGINE_ACCESS_KEY_ID: string;
  VOLCENGINE_SECRET_ACCESS_KEY: string;
}

interface Context {
  request: Request;
  env: Env;
}

export const onRequestPost = async (context: Context) => {
  try {
    const { request, env } = context;
    
    // 检查Content-Type
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return new Response(JSON.stringify({ error: 'Invalid content type' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 解析表单数据
    const formData = await request.formData();
    const imageFile = formData.get('image') as File;

    if (!imageFile) {
      return new Response(JSON.stringify({ error: 'No image file provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    // 添加详细的调试日志
    console.log('=== DEBUG UPLOAD INFO ===');
    console.log('File object:', imageFile);
    console.log('File type:', imageFile.type);
    console.log('File name:', imageFile.name);
    console.log('File size:', imageFile.size);
    console.log('Allowed types:', allowedTypes);
    console.log('Is type allowed?', allowedTypes.includes(imageFile.type));

    if (!allowedTypes.includes(imageFile.type)) {
      // 返回详细的错误信息用于调试
      return new Response(JSON.stringify({
        error: 'Only JPEG, PNG, and WEBP images are allowed!',
        debug: {
          receivedType: imageFile.type || 'undefined',
          fileName: imageFile.name || 'undefined',
          fileSize: imageFile.size || 0,
          allowedTypes: allowedTypes
        }
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 验证文件大小 (10MB)
    if (imageFile.size > 10 * 1024 * 1024) {
      return new Response(JSON.stringify({ error: 'File too large. Maximum size is 10MB.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 生成唯一文件名
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename = `image-${uniqueSuffix}.jpg`;

    // 上传到Cloudflare R2
    const imageBuffer = await imageFile.arrayBuffer();
    
    await env.R2_BUCKET.put(filename, imageBuffer, {
      httpMetadata: {
        contentType: imageFile.type,
      },
    });

    // 返回上传成功信息
    const imageInfo = {
      filename: filename,
      originalName: imageFile.name,
      size: imageFile.size,
      mimetype: imageFile.type,
      path: `/uploads/${filename}`,
    };

    return new Response(JSON.stringify({
      success: true,
      message: "Image uploaded successfully",
      data: imageInfo,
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

// 处理 CORS 预检请求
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
