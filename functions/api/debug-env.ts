// 调试环境变量和绑定
interface Env {
  R2_BUCKET?: any;
  VOLCENGINE_ACCESS_KEY_ID?: string;
  VOLCENGINE_SECRET_ACCESS_KEY?: string;
}

interface Context {
  request: Request;
  env: Env;
}

export const onRequestGet = async (context: Context) => {
  try {
    const { env } = context;

    // 检查所有可用的环境变量和绑定
    const debugInfo = {
      timestamp: new Date().toISOString(),
      envKeys: Object.keys(env),
      hasR2Bucket: !!env.R2_BUCKET,
      hasVolcAccessKey: !!env.VOLCENGINE_ACCESS_KEY_ID,
      hasVolcSecretKey: !!env.VOLCENGINE_SECRET_ACCESS_KEY,
      r2BucketType: env.R2_BUCKET ? typeof env.R2_BUCKET : 'undefined',
      volcAccessKeyType: env.VOLCENGINE_ACCESS_KEY_ID ? typeof env.VOLCENGINE_ACCESS_KEY_ID : 'undefined',
      volcSecretKeyType: env.VOLCENGINE_SECRET_ACCESS_KEY ? typeof env.VOLCENGINE_SECRET_ACCESS_KEY : 'undefined',
    };

    // 尝试测试R2功能
    let r2Test = {};
    if (env.R2_BUCKET) {
      try {
        const listResult = await env.R2_BUCKET.list({ limit: 1 });
        r2Test = {
          listSuccess: true,
          objectCount: listResult.objects.length,
        };
      } catch (error) {
        r2Test = {
          listSuccess: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }

    return new Response(JSON.stringify({
      success: true,
      debug: debugInfo,
      r2Test: r2Test,
      message: 'Environment debug info'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Debug failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};