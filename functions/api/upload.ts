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
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];

    // 检查文件名是否存在
    if (!imageFile.name) {
      return new Response(JSON.stringify({ error: 'File name is missing' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const fileExtension = imageFile.name.split('.').pop()?.toLowerCase();

    if (!allowedTypes.includes(imageFile.type) || !fileExtension || !allowedExtensions.includes(fileExtension)) {
      return new Response(JSON.stringify({ error: 'Only JPEG, PNG, and WEBP images are allowed!' }), {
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
    const filename = `image-${uniqueSuffix}.${fileExtension}`;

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
