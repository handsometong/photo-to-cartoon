"use strict";
/*
Volcengine API Signer for Cartoon Conversion
Based on Volcengine Computer Vision API
*/
const crypto = require("crypto");

/**
 * 不参与加签过程的 header key
 */
const HEADER_KEYS_TO_IGNORE = new Set([
    "authorization",
    "content-type", 
    "content-length",
    "user-agent",
    "presigned-expires",
    "expect",
]);

/**
 * 创建卡通转换请求
 */
async function createCartoonConversionRequest(imageBase64, reqKey = "img2img_cartoon_style_usage", subReqKey = null) {
    // 构建请求体
    const requestBody = {
        req_key: reqKey,
        binary_data_base64: [imageBase64]
    };
    
    // 如果有sub_req_key，则添加到请求体中
    if (subReqKey) {
        requestBody.sub_req_key = subReqKey;
    }
    
    return requestBody;
}

function getReqKeyByStyle(style) {
    const reqKeyMap = {
        "anime": "img2img_cartoon_style_usage",      // 动漫风
        "disney": "img2img_disney_3d_style_usage",   // 3D迪士尼
        "pixar": "img2img_3d_style_usage",           // 玩偶风/3D风格
        "ghibli": "img2img_ghibli_style_usage",      // 吉卜力风格
        "watercolor": "img2img_water_paint_style_usage", // 水彩风
        "sketch": "img2img_blueline_style_usage",    // 梦幻风
        "oil": "img2img_pretty_style_usage",         // 浪漫光影
        "comic": "img2img_comic_style_usage",        // 复古机械/漫画风格
        "real": "img2img_real_mix_style_usage",      // 写实风
        "pastel": "img2img_pastel_boys_style_usage", // 天使风
        "makoto": "img2img_makoto_style_usage",      // 日漫风
        "princess": "img2img_rev_animated_style_usage", // 公主风
        "ink": "img2img_water_ink_style_usage",      // 水墨风
        "ceramics": "img2img_ceramics_style_usage",  // 陶瓷娃娃
        "chinese": "img2img_chinese_style_usage",    // 中国红
        "clay": "img2img_clay_style_usage",          // 丑萌粘土
        "exquisite": "img2img_exquisite_style_usage" // 精致转绘
    };
    
    return reqKeyMap[style] || reqKeyMap["anime"];
}


/**
 * 发送卡通转换请求
 */
async function convertToCartoon(imageBase64, reqKey = "img2img_cartoon_style_usage", apiConfig, subReqKey = null) {
    const {
        accessKeyId,
        secretAccessKey,
        region = 'cn-north-1',
        serviceName = 'cv'
    } = apiConfig;

    const requestBody = await createCartoonConversionRequest(imageBase64, reqKey, subReqKey);
    const bodyString = JSON.stringify(requestBody);
    const bodyHash = getBodySha(bodyString);
    const host = 'visual.volcengineapi.com';
    
    const signParams = {
        headers: {
            ["Host"]: host,
            ["X-Date"]: getDateTimeNow(),
            ["X-Content-Sha256"]: bodyHash,
            ["Content-Type"]: "application/json",
        },
        method: 'POST',
        query: {
            Version: '2022-08-31',
            Action: 'CVProcess',
        },
        body: requestBody,
        bodySha: bodyHash,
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
            signParams.query[key] = '';
        }
    }

    const authorization = sign(signParams);
    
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

/**
 * 查询任务状态
 */
async function queryTaskStatus(taskId, apiConfig) {
    const {
        accessKeyId,
        secretAccessKey,
        region = 'cn-north-1',
        serviceName = 'cv'
    } = apiConfig;

    const requestBody = {
        task_id: taskId
    };
    
    const bodyString = JSON.stringify(requestBody);
    const bodyHash = getBodySha(bodyString);
    const host = 'visual.volcengineapi.com';
    
    const signParams = {
        headers: {
            ["Host"]: host,
            ["X-Date"]: getDateTimeNow(),
            ["X-Content-Sha256"]: bodyHash,
            ["Content-Type"]: "application/json",
        },
        method: 'POST',
        query: {
            Version: '2022-08-31',
            Action: 'CVQuery2AsyncTaskResult',
        },
        body: requestBody,
        bodySha: bodyHash,
        accessKeyId,
        secretAccessKey,
        serviceName,
        region,
        host,
        path: '/'
    };

    for (const [key, val] of Object.entries(signParams.query)) {
        if (val === undefined || val === null) {
            signParams.query[key] = '';
        }
    }

    const authorization = sign(signParams);
    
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

function sign(params) {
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

    // 强制使用固定的密钥进行调试
    const CORRECT_SECRET_KEY = 'TVdSak4yUTJNekl6WkRnME5HWXlPV0prTjJZMU5HRmxaRFl5TjJKaU56Yz0=';
    secretAccessKey = CORRECT_SECRET_KEY;

    console.log('=== Local Server Debug ===');
    console.log('Using fixed datetime:', datetime);
    console.log('Date extracted from datetime:', date);
    console.log('Method:', method.toUpperCase());
    console.log('Path:', path);

    // 按照Java官方demo的顺序：host;x-date;x-content-sha256;content-type
    const signedHeaders = 'host;x-date;x-content-sha256;content-type';

    // 构建规范化headers，按照Java demo的格式
    const canonicalHeaders = [
        `host:${host}`,
        `x-date:${datetime}`,
        `x-content-sha256:${bodySha}`,
        `content-type:application/json`
    ].join('\n');

    // 构建规范化查询字符串
    const canonicalQuery = queryParamsToString(query);

    // 构建规范化请求，按照Java demo的格式
    const canonicalRequest = [
        method.toUpperCase(),
        path,
        canonicalQuery || '',
        canonicalHeaders,
        '', // 空行
        signedHeaders,
        bodySha
    ].join('\n');

    console.log('\nCanonical Headers:');
    console.log(canonicalHeaders);
    console.log('Signed Headers:', signedHeaders);
    console.log('Body SHA256:', bodySha);
    console.log('\nFull Canonical Request:');
    console.log(canonicalRequest);

    const credentialScope = [date, region, serviceName, "request"].join('/');
    const hashedCanonicalRequest = hash(canonicalRequest);

    const stringToSign = ["HMAC-SHA256", datetime, credentialScope, hashedCanonicalRequest].join('\n');

    console.log('\nString to Sign:');
    console.log('Algorithm: HMAC-SHA256');
    console.log('DateTime:', datetime);
    console.log('Credential Scope:', credentialScope);
    console.log('Hashed Canonical Request:', hashedCanonicalRequest);
    console.log('\nFull String to Sign:');
    console.log(stringToSign);

    // 计算签名步骤
    console.log('\n=== Signature Calculation Steps ===');
    const kDate = hmac(secretAccessKey, date);
    console.log('1. kDate = HMAC-SHA256(secret, date):', kDate.toString('hex'));

    const kRegion = hmac(kDate, region);
    console.log('2. kRegion = HMAC-SHA256(kDate, region):', kRegion.toString('hex'));

    const kService = hmac(kRegion, serviceName);
    console.log('3. kService = HMAC-SHA256(kRegion, service):', kService.toString('hex'));

    const kSigning = hmac(kService, "request");
    console.log('4. kSigning = HMAC-SHA256(kService, "request"):', kSigning.toString('hex'));

    const signature = hmac(kSigning, stringToSign).toString('hex');
    console.log('5. Final Signature = HMAC-SHA256(kSigning, stringToSign):', signature);
    console.log('');

    console.log('\n=== Additional Debug Info ===');
    console.log('Host:', host);
    console.log('Access Key ID:', accessKeyId);
    console.log('Region:', region);
    console.log('Service:', serviceName);
    console.log('Secret Key (first 10 chars):', secretAccessKey.substring(0, 10) + '...');

    const authHeader = [
        "HMAC-SHA256",
        `Credential=${accessKeyId}/${credentialScope},`,
        `SignedHeaders=${signedHeaders},`,
        `Signature=${signature}`,
    ].join(' ');
    console.log('\nFull Authorization Header:');
    console.log(authHeader);
    console.log('');

    return authHeader;
}

function hmac(secret, s) {
    return crypto.createHmac('sha256', secret).update(s, 'utf8').digest();
}

function hash(s) {
    return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}

function queryParamsToString(params) {
    const result = Object.keys(params)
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

    console.log('Canonical Query String:', result);
    return result;
}

function uriEscape(str) {
    if (!str) return '';
    
    const result = [];
    const utf8Bytes = Buffer.from(str, 'utf8');
    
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

function getDateTimeNow() {
    // 临时使用固定时间进行调试
    return '20250914T123045Z';
    // const now = new Date();
    // return now.toISOString().replace(/[:-]|\.\d{3}/g, '');
}

function getBodySha(body) {
    const hash = crypto.createHash('sha256');
    if (typeof body === 'string') {
        hash.update(body);
    } else if (body instanceof URLSearchParams) {
        hash.update(body.toString());
    } else if (Buffer.isBuffer(body)) {
        hash.update(body);
    }
    return hash.digest('hex');
}

module.exports = {
    convertToCartoon,
    queryTaskStatus,
    createCartoonConversionRequest,
    sign,
    getBodySha,
    getDateTimeNow
};