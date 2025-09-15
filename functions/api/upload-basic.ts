// 基础版文件上传 - 不使用R2，只返回文件信息
interface Context {
  request: Request;
}

export const onRequestPost = async (context: Context) => {
  try {
    const { request } = context;

    // 检查Content-Type
    const contentType = request.headers.get('content-type') || '';
    console.log('Content-Type:', contentType);

    // 尝试解析FormData
    const formData = await request.formData();
    console.log('FormData entries:', [...formData.keys()]);

    const imageFile = formData.get('image');
    console.log('ImageFile type:', typeof imageFile);
    console.log('ImageFile constructor:', imageFile?.constructor?.name);

    // 如果是字符串，说明是文件内容
    if (typeof imageFile === 'string') {
      console.log('Received file as string, length:', imageFile.length);

      // 生成文件信息
      const filename = `upload-${Date.now()}.jpg`;

      return new Response(JSON.stringify({
        success: true,
        message: "Image processed successfully",
        data: {
          filename: filename,
          size: imageFile.length,
          mimetype: 'image/jpeg',
          path: `/uploads/${filename}`,
          note: 'File received but not stored (R2 not configured)'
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

    // 如果有File对象属性
    if (imageFile && (imageFile.name || imageFile.size || imageFile.type)) {
      const filename = imageFile.name || `upload-${Date.now()}.jpg`;

      return new Response(JSON.stringify({
        success: true,
        message: "Image processed successfully",
        data: {
          filename: filename,
          size: imageFile.size || 0,
          mimetype: imageFile.type || 'image/jpeg',
          path: `/uploads/${filename}`,
          note: 'File received but not stored (R2 not configured)'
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

    // 如果都不匹配，返回错误
    return new Response(JSON.stringify({
      error: 'Unable to process file',
      debug: {
        imageFileType: typeof imageFile,
        receivedValue: imageFile ? 'present' : 'null'
      }
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error("Upload error:", error);
    return new Response(JSON.stringify({
      error: "Failed to process image",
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