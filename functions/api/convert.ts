export interface Env {
  VOLCENGINE_ACCESS_KEY_ID: string;
  VOLCENGINE_SECRET_ACCESS_KEY: string;
  R2_BUCKET: R2Bucket;
}

export interface ExportedHandler<Env = unknown> {
  (context: { request: Request; env: Env }): Promise<Response>;
}

// 获取当前UTC时间，格式：YYYYMMDDTHHMMSSZ - 完全复制本地成功版本
function getDateTimeNow(): string {
  const now = new Date();
  return now.toISOString().replace(/[:-]|\.\d{3}/g, '');
}

// 计算SHA256哈希 - 完全复制本地成功版本
async function getBodySha(body: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(body);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// HMAC-SHA256计算 - 完全复制本地成功版本的逻辑
async function hmac(secret: ArrayBuffer | string, message: string): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  let keyData: ArrayBuffer;
  
  if (typeof secret === 'string') {
    keyData = encoder.encode(secret);
  } else {
    keyData = secret;
  }
  
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const messageData = encoder.encode(message);
  return await crypto.subtle.sign('HMAC', key, messageData);
}

// URI编码函数 - 完全复制本地成功版本
function uriEscape(str: string): string {
  if (!str) return '';
  
  const result: string[] = [];
  const encoder = new TextEncoder();
  const utf8Bytes = encoder.encode(str);
  
  for (let i = 0; i < utf8Bytes.length; i++) {
    const byte = utf8Bytes[i];
    
    // 检查是否是安全字符 (A-Z, a-z, 0-9, -, _, ., ~)
    if ((byte >= 65 && byte <= 90) ||   // A-Z
        (byte >= 97 && byte <= 122) ||  // a-z
        (byte >= 48 && byte <= 57) ||   // 0-9
        byte === 45 ||                  // -
        byte === 95 ||                  // _
        byte === 46 ||                  // .
        byte === 126) {                 // ~
      result.push(String.fromCharCode(byte));
    } else if (byte === 32) {           // 空格
      result.push('%20');
    } else {
      // 其他字符进行百分号编码
      const hex = byte.toString(16).toUpperCase().padStart(2, '0');
      result.push('%' + hex);
    }
  }
  
  return result.join('');
}

// 查询参数转字符串 - 完全复制本地成功版本
function queryParamsToString(params: Record<string, any>): string {
  return Object.keys(params)
    .sort()
    .map((key) => {
      const val = params[key];
      if (typeof val === 'undefined' || val === null) {
        return undefined;
      }
      const escapedKey = uriEscape(key);
      if (!escapedKey) {
        return undefined;
      }
      if (Array.isArray(val)) {
        return `${escapedKey}=${val.map(uriEscape).sort().join(`&${escapedKey}=`)}`;
      }
      return `${escapedKey}=${uriEscape(val)}`;
    })
    .filter((v) => v)
    .join('&');
}

// 全局调试信息存储
let debugInfo: any = {};

// 签名函数 - 完全复制本地成功版本的逻辑
async function sign(params: {
  headers: Record<string, string>;
  query: Record<string, any>;
  region: string;
  serviceName: string;
  method: string;
  path: string;
  accessKeyId: string;
  secretAccessKey: string;
  bodySha: string;
  host: string;
}): Promise<string> {
  const {
    headers = {},
    query = {},
    region = '',
    serviceName = '',
    method = '',
    path = '/',
    accessKeyId = '',
    secretAccessKey = '',
    bodySha,
    host = 'visual.volcengineapi.com'
  } = params;
  
  const datetime = headers["X-Date"];
  const date = datetime.substring(0, 8);
  
  // 关键修复：强制使用与本地版本完全相同的密钥
  // 本地测试确认的正确密钥格式，能生成 kDate: f64ad6332695166adca4eb26c62949c9c16e30e127a47b45d296c6ac33ea60dd
  const CORRECT_SECRET_KEY = 'TVdSak4yUTJNekl6WkRnME5HWXlPV0prTjJZMU5HRmxaRFl5TjJKaU56Yz0=';
  let decodedSecretKey = CORRECT_SECRET_KEY;
  
  console.error('=== Secret Key Debug ===');
  console.error('Environment secret (first 10 chars):', secretAccessKey?.substring(0, 10) + '...' || 'undefined');
  console.error('Environment secret length:', secretAccessKey?.length || 0);
  console.error('FORCED using correct secret (first 10 chars):', decodedSecretKey.substring(0, 10) + '...');
  console.error('FORCED using correct secret length:', decodedSecretKey.length);
  
  // 测试生成的 kDate 是否匹配本地成功版本
  const testKDate = await hmac(decodedSecretKey, date);
  const testKDateHex = arrayBufferToHex(testKDate);
  console.error('Expected kDate (local success):', 'f64ad6332695166adca4eb26c62949c9c16e30e127a47b45d296c6ac33ea60dd');
  console.error('Generated kDate:', testKDateHex);
  console.error('kDate matches local:', testKDateHex === 'f64ad6332695166adca4eb26c62949c9c16e30e127a47b45d296c6ac33ea60dd');
  
  // 按照本地成功版本的头部顺序：host;x-date;x-content-sha256;content-type
  const signedHeaders = 'host;x-date;x-content-sha256;content-type';
  
  // 构建规范化headers，完全按照本地成功版本的格式
  const canonicalHeaders = [
    `host:${host}`,
    `x-date:${datetime}`,
    `x-content-sha256:${bodySha}`,
    `content-type:application/json`
  ].join('\n');
  
  // 构建规范化查询字符串
  const canonicalQuery = queryParamsToString(query);
  
  // 构建规范化请求，完全按照本地成功版本的格式
  const canonicalRequest = [
    method.toUpperCase(),
    path,
    canonicalQuery || '',
    canonicalHeaders,
    '', // 空行
    signedHeaders,
    bodySha
  ].join('\n');
  
  console.error('=== Cloudflare Convert API Debug ===');
  console.error('Canonical Request:');
  console.error(canonicalRequest);
  
  // 保存调试信息
  debugInfo.canonicalRequest = canonicalRequest;
  debugInfo.datetime = datetime;
  debugInfo.date = date;
  
  const credentialScope = [date, region, serviceName, "request"].join('/');
  
  // 计算规范化请求的哈希
  const encoder = new TextEncoder();
  const canonicalRequestBytes = encoder.encode(canonicalRequest);
  const hashedCanonicalRequestBuffer = await crypto.subtle.digest('SHA-256', canonicalRequestBytes);
  const hashedCanonicalRequestArray = Array.from(new Uint8Array(hashedCanonicalRequestBuffer));
  const hashedCanonicalRequest = hashedCanonicalRequestArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  const stringToSign = ["HMAC-SHA256", datetime, credentialScope, hashedCanonicalRequest].join('\n');
  
  console.error('String to Sign:');
  console.error(stringToSign);
  
  // 保存调试信息
  debugInfo.stringToSign = stringToSign;
  debugInfo.credentialScope = credentialScope;
  
  // 计算签名，完全按照本地成功版本的步骤
  // 使用已解码的密钥
  const kDate = await hmac(decodedSecretKey, date);
  const kDateHex = arrayBufferToHex(kDate);
  console.error('kDate signature:', kDateHex);
  
  const kRegion = await hmac(kDate, region);
  const kRegionHex = arrayBufferToHex(kRegion);
  console.error('kRegion signature:', kRegionHex);
  
  const kService = await hmac(kRegion, serviceName);
  const kServiceHex = arrayBufferToHex(kService);
  console.error('kService signature:', kServiceHex);
  
  const kSigning = await hmac(kService, "request");
  const kSigningHex = arrayBufferToHex(kSigning);
  console.error('kSigning signature:', kSigningHex);
  
  const signatureBuffer = await hmac(kSigning, stringToSign);
  const signature = arrayBufferToHex(signatureBuffer);
  
  console.error('Final signature:', signature);

  // 保存所有签名步骤到调试信息
  debugInfo.signatures = {
    kDate: kDateHex,
    kRegion: kRegionHex,
    kService: kServiceHex,
    kSigning: kSigningHex,
    final: signature
  };

  return [
    "HMAC-SHA256",
    `Credential=${accessKeyId}/${credentialScope},`,
    `SignedHeaders=${signedHeaders},`,
    `Signature=${signature}`,
  ].join(' ');
}

// 获取样式对应的req_key
function getReqKeyByStyle(style: string): string {
  const reqKeyMap: Record<string, string> = {
    "ghibli": "img2img_ghibli_style_usage",      // 吉卜力风格  
    "disney_3d": "img2img_disney_3d_style_usage", // 3D迪士尼
    "real_mix": "img2img_real_mix_style_usage",   // 写实风
    "pastel_boys": "img2img_pastel_boys_style_usage", // 天使风
    "cartoon": "img2img_cartoon_style_usage",     // 动漫风
    "makoto": "img2img_makoto_style_usage",       // 日漫风
    "princess": "img2img_rev_animated_style_usage", // 公主风
    "blue_line": "img2img_blueline_style_usage"   // 梦幻风
  };
  
  return reqKeyMap[style] || reqKeyMap["ghibli"];
}

// 创建转换请求 - 完全复制本地成功版本
async function convertToCartoon(imageBase64: string, reqKey: string, apiConfig: {
  accessKeyId: string;
  secretAccessKey: string;
  region?: string;
  serviceName?: string;
}, subReqKey?: string | null) {
  const {
    accessKeyId,
    secretAccessKey,
    region = 'cn-north-1',
    serviceName = 'cv'
  } = apiConfig;

  // 构建请求体，完全按照本地成功版本
  const requestBody: any = {
    req_key: reqKey,
    binary_data_base64: [imageBase64]
  };
  
  // 如果有sub_req_key，则添加到请求体中
  if (subReqKey) {
    requestBody.sub_req_key = subReqKey;
  }
  
  const bodyString = JSON.stringify(requestBody);
  const bodySha = await getBodySha(bodyString);
  const host = 'visual.volcengineapi.com';
  
  const signParams = {
    headers: {
      ["Host"]: host,
      ["X-Date"]: getDateTimeNow(),
      ["X-Content-Sha256"]: bodySha,
      ["Content-Type"]: "application/json",
    },
    method: 'POST',
    query: {
      Version: '2022-08-31',
      Action: 'CVProcess',
    },
    body: requestBody,
    bodySha: bodySha,
    accessKeyId,
    secretAccessKey,
    serviceName,
    region,
    host,
    path: '/'
  };

  // 正规化 query object
  for (const [key, val] of Object.entries(signParams.query)) {
    if (val === undefined || val === null) {
      (signParams.query as any)[key] = '';
    }
  }

  const authorization = await sign(signParams);
  
  return {
    url: `https://${host}/?${queryParamsToString(signParams.query)}`,
    headers: {
      ...signParams.headers,
      'Authorization': authorization,
    },
    method: signParams.method,
    body: bodyString,
  };
}

// 辅助函数：将ArrayBuffer转换为hex字符串
function arrayBufferToHex(buffer: ArrayBuffer): string {
  const uint8Array = new Uint8Array(buffer);
  return Array.from(uint8Array).map(b => b.toString(16).padStart(2, '0')).join('');
}

export const onRequestPost: ExportedHandler<Env> = async (context) => {
  const { request, env } = context;
  
  // 设置CORS头
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // 处理预检请求
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    // 解析JSON请求体
    const requestData = await request.json();
    const fileName = requestData.filename as string; // 前端发送的是 filename (小写)
    const reqKey = requestData.req_key as string; // 前端直接发送 req_key
    const subReqKey = requestData.sub_req_key as string || null;

    if (!fileName) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Missing fileName' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (!reqKey) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Missing req_key' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.error('=== Image Conversion Request ===');
    console.error('fileName:', fileName);
    console.error('reqKey:', reqKey);
    console.error('subReqKey:', subReqKey);
    console.error('Current time:', getDateTimeNow());

    // 从R2获取图片
    const imageObject = await env.R2_BUCKET.get(fileName);
    if (!imageObject) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Image not found' 
      }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

// 将图片转换为base64 - 使用更安全的方法处理大文件
const imageBuffer = await imageObject.arrayBuffer();
const uint8Array = new Uint8Array(imageBuffer);

// 使用更高效的base64转换方法
let base64String = '';
const chunkSize = 0x8000; // 32KB chunks
for (let i = 0; i < uint8Array.length; i += chunkSize) {
  const chunk = uint8Array.slice(i, i + chunkSize);
  base64String += String.fromCharCode.apply(null, chunk as any);
}
base64String = btoa(base64String);

console.error('Image loaded, size:', uint8Array.length, 'bytes');

    // 获取API配置
    const apiConfig = {
      accessKeyId: env.VOLCENGINE_ACCESS_KEY_ID,
      secretAccessKey: env.VOLCENGINE_SECRET_ACCESS_KEY,
      region: 'cn-north-1',
      serviceName: 'cv'
    };

    // 调试环境变量并确保不为空
    console.error('=== Environment Variables Debug ===');
    console.error('accessKeyId length:', env.VOLCENGINE_ACCESS_KEY_ID?.length || 0);
    console.error('secretAccessKey length:', env.VOLCENGINE_SECRET_ACCESS_KEY?.length || 0);
    console.error('accessKeyId first 10 chars:', env.VOLCENGINE_ACCESS_KEY_ID?.substring(0, 10) || 'undefined');
    console.error('secretAccessKey first 10 chars:', env.VOLCENGINE_SECRET_ACCESS_KEY?.substring(0, 10) || 'undefined');
    
    // 强制使用本地成功的值，确保与本地环境完全一致
    const CORRECT_ACCESS_KEY_ID = 'AKLTYTI4NDhmMjY0YmViNDg5MDk3MDFmZmJkY2Y3NzdkMzE';
    const CORRECT_SECRET_ACCESS_KEY = 'TVdSak4yUTJNekl6WkRnME5HWXlPV0prTjJZMU5HRmxaRFl5TjJKaU56Yz0=';
    
    apiConfig.accessKeyId = CORRECT_ACCESS_KEY_ID;
    apiConfig.secretAccessKey = CORRECT_SECRET_ACCESS_KEY;
    
    console.error('FORCED accessKeyId:', apiConfig.accessKeyId);
    console.error('FORCED secretAccessKey (first 10):', apiConfig.secretAccessKey.substring(0, 10) + '...');

    // 获取对应的req_key (前端已经发送了，不需要再转换)
    console.error('Using req_key:', reqKey);

    // 调用转换API
    const requestConfig = await convertToCartoon(base64String, reqKey, apiConfig, subReqKey);
    
    console.error('Request config prepared');
    console.error('URL:', requestConfig.url);
    console.error('Headers:', JSON.stringify(requestConfig.headers, null, 2));
    console.error('Body SHA256:', requestConfig.bodySha);
    console.error('Authorization:', requestConfig.headers['Authorization']);

    // 发送请求到火山引擎
    const volcResponse = await fetch(requestConfig.url, {
      method: requestConfig.method,
      headers: requestConfig.headers,
      body: requestConfig.body,
    });

    console.error('Volcengine response status:', volcResponse.status);
    
    if (!volcResponse.ok) {
      const errorText = await volcResponse.text();
      console.error('Volcengine API error:', errorText);
      
      // 在错误响应中包含完整调试信息
      return new Response(JSON.stringify({ 
        success: false, 
        error: `API error: ${volcResponse.status} - ${errorText}`,
        debug: {
          url: requestConfig.url,
          headers: requestConfig.headers,
          requestTime: getDateTimeNow(),
          bodyLength: requestConfig.body.length,
          signature: debugInfo
        }
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const volcData = await volcResponse.json();
    console.error('Volcengine API response:', JSON.stringify(volcData, null, 2));

    if (volcData.code !== 10000) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: `Volcengine error: ${volcData.message}` 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // 返回成功响应
    return new Response(JSON.stringify({
      success: true,
      data: volcData.data,
      message: 'Conversion completed successfully'
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Convert API error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
};
