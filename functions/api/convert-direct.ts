// 直接转换版本 - 不使用R2存储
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
    const base64Data = requestData.image_data as string;
    const reqKey = requestData.req_key as string;
    const subReqKey = requestData.sub_req_key as string || null;

    if (!base64Data) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Missing image_data'
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // 提取base64数据（去除data:image/jpeg;base64,前缀）
    const base64String = base64Data.split(',')[1] || base64Data;

    // 这里应该调用实际的转换API
    // 现在返回一个示例转换结果
    // 实际使用时需要替换为真实的API调用

    return new Response(JSON.stringify({
      success: true,
      data: {
        image: `data:image/jpeg;base64,${base64String}`,
        format: 'jpeg',
        converted: true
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