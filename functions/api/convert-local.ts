// 本地转换版本 - 使用硬编码配置
interface Context {
  request: Request;
}

export const onRequestPost = async (context: Context) => {
  try {
    const { request } = context;

    // 设置CORS头
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // 处理预检请求
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // 解析JSON请求体
    const requestData = await request.json();
    const { image_data, req_key, sub_req_key } = requestData;

    if (!image_data) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Missing image_data'
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (!req_key) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Missing req_key'
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // 提取base64数据
    const base64String = image_data.split(',')[1] || image_data;

    // 模拟转换过程 - 实际使用时替换为真实的API调用
    // 这里应该调用火山引擎的API
    // 现在返回原图作为示例

    // 创建模拟的转换结果
    const resultImage = `data:image/jpeg;base64,${base64String}`;

    return new Response(JSON.stringify({
      success: true,
      data: {
        image: resultImage,
        format: 'jpeg',
        converted: true,
        style: req_key
      },
      message: 'Conversion completed successfully'
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error("Convert error:", error);
    return new Response(JSON.stringify({
      success: false,
      error: "Failed to convert image",
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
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