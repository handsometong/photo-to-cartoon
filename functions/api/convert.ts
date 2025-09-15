export interface Env {
  VOLCENGINE_ACCESS_KEY_ID: string;
  VOLCENGINE_SECRET_ACCESS_KEY: string;
  R2_BUCKET: R2Bucket;
}

export interface ExportedHandler<Env = unknown> {
  (context: { request: Request; env: Env }): Promise<Response>;
}

// 获取当前UTC时间，格式：YYYYMMDDTHHMMSSZ
function getDateTimeNow(): string {
  const now = new Date();
  return now.toISOString().replace(/[:-]|\.\d{3}/g, '');
}

// 计算SHA256哈希
async function getBodySha(body: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(body);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// HMAC-SHA256计算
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

// URI编码函数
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

// 查询参数转字符串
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

// 签名函数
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

  // 直接使用密钥，不进行base64解码（与本地版本保持一致）
  const decodedSecretKey = secretAccessKey;

  // 按照本地成功版本的头部顺序：host;x-date;x-content-sha256;content-type
  const signedHeaders = 'host;x-date;x-content-sha256;content-type';

  // 构建规范化headers
  const canonicalHeaders = [
    `host:${host}`,
    `x-date:${datetime}`,
    `x-content-sha256:${bodySha}`,
    `content-type:application/json`
  ].join('\n');

  // 构建规范化查询字符串
  const canonicalQuery = queryParamsToString(query);

  // 构建规范化请求
  const canonicalRequest = [
    method.toUpperCase(),
    path,
    canonicalQuery || '',
    canonicalHeaders,
    '', // 空行
    signedHeaders,
    bodySha
  ].join('\n');

  const credentialScope = [date, region, serviceName, "request"].join('/');

  // 计算规范化请求的哈希
  const encoder = new TextEncoder();
  const canonicalRequestBytes = encoder.encode(canonicalRequest);
  const hashedCanonicalRequestBuffer = await crypto.subtle.digest('SHA-256', canonicalRequestBytes);
  const hashedCanonicalRequestArray = Array.from(new Uint8Array(hashedCanonicalRequestBuffer));
  const hashedCanonicalRequest = hashedCanonicalRequestArray.map(b => b.toString(16).padStart(2, '0')).join('');

  const stringToSign = ["HMAC-SHA256", datetime, credentialScope, hashedCanonicalRequest].join('\n');

  // 计算签名
  const kDate = await hmac(decodedSecretKey, date);
  const kRegion = await hmac(kDate, region);
  const kService = await hmac(kRegion, serviceName);
  const kSigning = await hmac(kService, "request");
  const signatureBuffer = await hmac(kSigning, stringToSign);
  const signature = Array.from(new Uint8Array(signatureBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  const authHeader = [
    "HMAC-SHA256",
    `Credential=${accessKeyId}/${credentialScope},`,
    `SignedHeaders=${signedHeaders},`,
    `Signature=${signature}`,
  ].join(' ');

  return authHeader;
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

// 创建转换请求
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

  // 构建请求体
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
    const fileName = requestData.filename as string;
    const reqKey = requestData.req_key as string;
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

    // 检查是否有直接传入的图片数据
    let base64String;

    if (requestData.image_data) {
      // 使用直接传入的base64数据
      base64String = requestData.image_data.split(',')[1] || requestData.image_data;
      console.log('Using direct image data');
    } else {
      // 从R2获取图片
      let imageObject;
      if (env.R2_BUCKET) {
        imageObject = await env.R2_BUCKET.get(fileName);
      } else {
        // 如果R2未配置且没有直接数据，返回模拟响应
        console.log('R2_BUCKET not configured and no direct image data, returning mock response');
        return new Response(JSON.stringify({
          success: true,
          data: {
            image: `data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=`,
            format: 'jpeg'
          },
          message: 'Conversion completed successfully (mock mode - R2 not configured)'
        }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      if (!imageObject) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Image not found in R2'
        }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // 将图片转换为base64
      const imageBuffer = await imageObject.arrayBuffer();
      const uint8Array = new Uint8Array(imageBuffer);

      base64String = '';
      const chunkSize = 0x8000; // 32KB chunks
      for (let i = 0; i < uint8Array.length; i += chunkSize) {
        const chunk = uint8Array.slice(i, i + chunkSize);
        base64String += String.fromCharCode.apply(null, chunk as any);
      }
      base64String = btoa(base64String);
    }

    // 检查是否有API密钥
    if (!env.VOLCENGINE_ACCESS_KEY_ID || !env.VOLCENGINE_SECRET_ACCESS_KEY) {
      // 没有API密钥，返回模拟结果
      return new Response(JSON.stringify({
        success: true,
        data: {
          image: `data:image/jpeg;base64,${base64String}`,
          format: 'jpeg',
          converted: true,
          style: reqKey,
          note: 'Mock conversion - API keys not configured'
        },
        message: 'Conversion completed successfully (mock mode)'
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // 获取API配置
    const apiConfig = {
      accessKeyId: env.VOLCENGINE_ACCESS_KEY_ID,
      secretAccessKey: env.VOLCENGINE_SECRET_ACCESS_KEY,
      region: 'cn-north-1',
      serviceName: 'cv'
    };

    // 调用转换API
    const requestConfig = await convertToCartoon(base64String, reqKey, apiConfig, subReqKey);

    // 发送请求到火山引擎
    const volcResponse = await fetch(requestConfig.url, {
      method: requestConfig.method,
      headers: requestConfig.headers,
      body: requestConfig.body,
    });

    if (!volcResponse.ok) {
      const errorText = await volcResponse.text();
      return new Response(JSON.stringify({
        success: false,
        error: `API error: ${volcResponse.status}`
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const volcData = await volcResponse.json();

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
    // 处理 binary_data_base64，添加 data:image/jpeg;base64 头部
    const processedData = {
      ...volcData.data,
      binary_data_base64: volcData.data.binary_data_base64?.map((base64: string) => {
        if (!base64 || base64.trim() === '') {
          return base64;
        }
        // 检查是否已经包含 data URI 头部
        if (base64.startsWith('data:image/')) {
          return base64;
        }
        // 检查是否是 PNG 格式（以 iVBORw0KGgo 开头）
        const isPng = base64.startsWith('iVBORw0KGgo');
        const mimeType = isPng ? 'image/png' : 'image/jpeg';
        return `data:${mimeType};base64,${base64}`;
      })
    };

    return new Response(JSON.stringify({
      success: true,
      data: processedData,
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