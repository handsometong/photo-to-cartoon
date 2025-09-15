interface Env {
  VOLCENGINE_ACCESS_KEY_ID: string;
  VOLCENGINE_SECRET_ACCESS_KEY: string;
}

export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const { env } = context;

  // Return debug info about environment variables
  return new Response(JSON.stringify({
    accessKeyId: env.VOLCENGINE_ACCESS_KEY_ID ? "***" + env.VOLCENGINE_ACCESS_KEY_ID.substring(env.VOLCENGINE_ACCESS_KEY_ID.length - 4) : "MISSING",
    secretKey: env.VOLCENGINE_SECRET_ACCESS_KEY ? "***" + env.VOLCENGINE_SECRET_ACCESS_KEY.substring(env.VOLCENGINE_SECRET_ACCESS_KEY.length - 4) : "MISSING",
    fullAccessKeyId: env.VOLCENGINE_ACCESS_KEY_ID ? env.VOLCENGINE_ACCESS_KEY_ID : null,
    fullSecretKey: env.VOLCENGINE_SECRET_ACCESS_KEY ? env.VOLCENGINE_SECRET_ACCESS_KEY : null,
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    }
  });
};