// 测试R2绑定的API
interface Env {
  R2_BUCKET: any;
}

interface Context {
  request: Request;
  env: Env;
}

export const onRequestGet = async (context: Context) => {
  try {
    const { env } = context;

    // 检查R2_BUCKET是否可用
    if (!env.R2_BUCKET) {
      return new Response(JSON.stringify({
        success: false,
        error: 'R2_BUCKET not bound to this function',
        note: 'Check wrangler.toml configuration'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 尝试列出桶中的对象
    const objects = await env.R2_BUCKET.list();

    // 尝试上传一个测试文件
    const testKey = 'test-file-' + Date.now() + '.txt';
    await env.R2_BUCKET.put(testKey, 'Hello, R2!');

    // 尝试读取刚上传的文件
    const testObject = await env.R2_BUCKET.get(testKey);
    const testContent = await testObject.text();

    // 清理测试文件
    await env.R2_BUCKET.delete(testKey);

    return new Response(JSON.stringify({
      success: true,
      message: 'R2 bucket is working correctly',
      bucketInfo: {
        objectCount: objects.objects.length,
        testContent: testContent,
        testKey: testKey
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('R2 test error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'R2 test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};