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
    console.log('Content-Type header:', contentType);

    if (!contentType.includes('multipart/form-data')) {
      return new Response(JSON.stringify({ error: 'Invalid content type' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 克隆请求以支持多次读取
    const clonedRequest = request.clone();

    // 读取原始请求体进行调试
    const rawBody = await clonedRequest.text();
    console.log('Raw request body (first 500 chars):', rawBody.substring(0, 500));
    console.log('Raw body length:', rawBody.length);

    // 解析FormData
    const formData = await request.formData();
    console.log('FormData keys:', [...formData.keys()]);

    // 检查每个entry的内容
    for (let [key, value] of formData.entries()) {
        console.log(`Entry key: ${key}, value type: ${typeof value}, value constructor: ${value?.constructor?.name}`);

        // 如果是字符串，检查其内容
        if (typeof value === 'string') {
            console.log(`Value is string, length: ${value.length}`);
        }
    }

    const imageFile = formData.get('image');
    console.log('Retrieved imageFile:', imageFile);
    console.log('ImageFile type:', typeof imageFile);
    console.log('ImageFile constructor:', imageFile?.constructor?.name);

    // 在 Cloudflare Workers 中，文件可能不是标准的 File 对象
    if (!imageFile) {
      return new Response(JSON.stringify({
        error: 'No image file provided',
        debug: {
          hasImageFile: !!imageFile,
          formDataKeys: [...formData.keys()]
        }
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 检查是否有文件相关的属性
    const hasFileProperties = imageFile &&
      (imageFile.name || imageFile.type || imageFile.size || imageFile.arrayBuffer);

    console.log('Has file properties:', hasFileProperties);

    // 如果imageFile是字符串（文件内容），使用基础版本的处理方式
    if (typeof imageFile === 'string' && imageFile.length > 0) {
      console.log('Image file is string, using basic processing...');

      // 生成文件信息
      const filename = `upload-${Date.now()}.jpg`;

      // 尝试上传到R2（如果配置了）
      if (env.R2_BUCKET) {
        try {
          // 将字符串转换为ArrayBuffer
          // 首先尝试从base64解码
          const base64Data = imageFile.split(',')[1];
          if (base64Data) {
            const binaryString = atob(base64Data);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            await env.R2_BUCKET.put(filename, bytes, {
              httpMetadata: {
                contentType: 'image/jpeg',
              },
            });
            console.log('Uploaded to R2 successfully');
          }
        } catch (r2Error) {
          console.error('R2 upload failed, continuing without storage:', r2Error);
        }
      }

      return new Response(JSON.stringify({
        success: true,
        message: "Image uploaded successfully",
        data: {
          filename: filename,
          size: imageFile.length,
          mimetype: 'image/jpeg',
          path: `/uploads/${filename}`,
          stored: !!env.R2_BUCKET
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
    }

    if (!hasFileProperties) {
      // 简化调试信息以避免响应过长
      const debugInfo = {
        imageFileType: typeof imageFile,
        imageFileConstructor: imageFile?.constructor?.name,
        hasName: !!imageFile?.name,
        hasType: !!imageFile?.type,
        hasSize: !!imageFile?.size,
        hasArrayBuffer: typeof imageFile?.arrayBuffer === 'function',
        isArrayLike: Array.isArray(imageFile),
        isString: typeof imageFile === 'string',
        stringLength: typeof imageFile === 'string' ? imageFile.length : 0,
        firstFewKeys: Object.keys(imageFile || {}).slice(0, 10)
      };

      return new Response(JSON.stringify({
        error: 'Invalid file object',
        debug: debugInfo
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 创建一个类 File 对象来处理上传的文件
    const fileObj = {
      name: imageFile.name || 'upload.jpg',
      type: imageFile.type || 'image/jpeg',
      size: imageFile.size || 0,
      arrayBuffer: async () => {
        if (typeof imageFile.arrayBuffer === 'function') {
          return await imageFile.arrayBuffer();
        } else if (imageFile.stream) {
          // 如果有 stream 方法，读取流
          const chunks = [];
          const reader = imageFile.stream.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
          }
          return Buffer.concat(chunks).buffer;
        } else {
          throw new Error('Cannot read file content');
        }
      }
    };

    // 验证文件类型 - 更灵活的验证
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    // 添加详细的调试日志
    console.log('=== DEBUG UPLOAD INFO ===');
    console.log('File object:', fileObj);
    console.log('File type:', fileObj.type);
    console.log('File name:', fileObj.name);
    console.log('File size:', fileObj.size);

    // 检查文件扩展名作为备用
    const fileName = fileObj.name || '';
    const fileExtension = fileName.split('.').pop()?.toLowerCase() || '';
    console.log('File extension:', fileExtension);

    // 更宽松的验证逻辑
    let isValid = false;

    // 1. 检查MIME类型
    if (allowedTypes.includes(fileObj.type)) {
        isValid = true;
        console.log('Valid by MIME type');
    }
    // 2. 如果MIME类型是 application/octet-stream，检查文件扩展名
    else if (fileObj.type === 'application/octet-stream' && ['jpg', 'jpeg', 'png', 'webp'].includes(fileExtension)) {
        isValid = true;
        console.log('Valid by extension for octet-stream');
    }
    // 3. 检查文件名是否以允许的扩展名结尾
    else if (['jpg', 'jpeg', 'png', 'webp'].includes(fileExtension)) {
        isValid = true;
        console.log('Valid by extension only');
    }

    console.log('Is valid?', isValid);

    if (!isValid) {
      // 返回详细的错误信息用于调试
      return new Response(JSON.stringify({
        error: 'Only JPEG, PNG, and WEBP images are allowed!',
        debug: {
          receivedType: fileObj.type || 'undefined',
          fileName: fileObj.name || 'undefined',
          fileSize: fileObj.size || 0,
          fileExtension: fileExtension,
          allowedTypes: allowedTypes
        }
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 验证文件大小 (10MB)
    if (fileObj.size > 10 * 1024 * 1024) {
      return new Response(JSON.stringify({ error: 'File too large. Maximum size is 10MB.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 生成唯一文件名
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename = `image-${uniqueSuffix}.jpg`;

    // 上传到Cloudflare R2
    const imageBuffer = await fileObj.arrayBuffer();

    await env.R2_BUCKET.put(filename, imageBuffer, {
      httpMetadata: {
        contentType: fileObj.type,
      },
    });

    // 返回上传成功信息
    const imageInfo = {
      filename: filename,
      originalName: fileObj.name,
      size: fileObj.size,
      mimetype: fileObj.type,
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
