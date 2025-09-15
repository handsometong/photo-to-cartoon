// Worker test for R2 binding
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/worker-test') {
      // 检查环境变量
      const debugInfo = {
        timestamp: new Date().toISOString(),
        envKeys: Object.keys(env),
        hasR2Bucket: !!env.R2_BUCKET,
        hasVolcAccessKey: !!env.VOLCENGINE_ACCESS_KEY_ID,
        hasVolcSecretKey: !!env.VOLCENGINE_SECRET_ACCESS_KEY,
      };

      // R2测试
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
            error: error.message,
          };
        }
      }

      return new Response(JSON.stringify({
        success: true,
        debug: debugInfo,
        r2Test: r2Test,
        message: 'Worker environment debug info'
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response('Not found', { status: 404 });
  }
};