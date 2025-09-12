// Cloudflare Pages Functions API - 健康检查
export const onRequestGet = async () => {
  return new Response(JSON.stringify({
    status: "OK",
    timestamp: new Date().toISOString(),
    service: "AI Cartoon Figure API (Cloudflare)",
    version: "2.0"
  }), {
    status: 200,
    headers: { 
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    }
  });
};
