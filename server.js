const express = require("express")
const path = require("path")
const multer = require("multer")
const fs = require("fs")
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args))
const { convertToCartoon, queryTaskStatus } = require("./lib/volcengine-api")

// 加载环境变量
require('dotenv').config({ path: '.env.local' })

const app = express()
const PORT = process.env.API_PORT || 3001

// API配置 - 在生产环境中应该使用环境变量
const API_CONFIG = {
  accessKeyId: process.env.VOLCENGINE_ACCESS_KEY_ID || 'AKLTYTI4NDhmMjY0YmViNDg5MDk3MDFmZmJkY2Y3NzdkMzE',
  secretAccessKey: process.env.VOLCENGINE_SECRET_ACCESS_KEY || 'TVdSak4yUTJNekl6WkRnME5HWXlPV0prTjJZMU5HRmxaRFl5TjJKaU56Yw==',
  region: 'cn-north-1',
  serviceName: 'cv'
}

// 检查API配置
if (!API_CONFIG.accessKeyId || !API_CONFIG.secretAccessKey) {
  console.warn('⚠️  Warning: Volcengine API credentials not configured properly')
  console.warn('Please set VOLCENGINE_ACCESS_KEY_ID and VOLCENGINE_SECRET_ACCESS_KEY in .env.local')
} else {
  console.log('✅ Volcengine API credentials loaded')
}

// Middleware
app.use(express.static("public"))
app.use("/uploads", express.static("uploads")) // 提供上传文件的静态访问
app.use(express.json())

// Log all requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`)
  next()
})

// CORS中间件，允许跨域请求
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    res.sendStatus(200)
  } else {
    next()
  }
})

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/"
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname))
  },
})

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = /image\/jpeg|image\/jpg|image\/png|image\/webp/
    const allowedExtensions = /\.jpeg|\.jpg|\.png|\.webp/

    const extname = allowedExtensions.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedMimeTypes.test(file.mimetype)

    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error("Only JPEG, PNG, and WEBP images are allowed!"))
    }
  },
})

// Routes
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"))
})

app.get("/zh", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"))
})

// Serve localization files
app.get("/locales/:lang.json", (req, res) => {
  const lang = req.params.lang
  const filePath = path.join(__dirname, "locales", `${lang}.json`)

  if (fs.existsSync(filePath)) {
    res.sendFile(filePath)
  } else {
    res.status(404).json({ error: "Language file not found" })
  }
})

// API endpoint for image upload
app.post("/api/upload", upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" })
    }

    const imageInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: req.file.path,
    }

    res.json({
      success: true,
      message: "Image uploaded successfully",
      data: imageInfo,
    })
  } catch (error) {
    console.error("Upload error:", error)
    res.status(500).json({ error: "Failed to upload image" })
  }
})

// API endpoint for cartoon conversion using Volcengine
app.post("/api/convert", async (req, res) => {
  console.log('=== /api/convert called ===')
  console.log('Request body:', req.body)
  try {
    const { filename, req_key, sub_req_key, style, quality, aspectRatio } = req.body

    if (!filename) {
      return res.status(400).json({ error: "No image filename provided" })
    }

    // 读取本地图片文件并转换为base64
    const imagePath = path.join(__dirname, "uploads", filename)
    
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ error: "Image file not found" })
    }

    console.log(`Starting cartoon conversion for ${filename} with req_key: ${req_key || style}`)
    if (sub_req_key) {
      console.log(`Using sub_req_key: ${sub_req_key}`)
    }
    console.log('Image path:', imagePath)

    // 读取图片文件并转换为base64
    const imageBuffer = fs.readFileSync(imagePath)
    const imageBase64 = imageBuffer.toString('base64')
    
    // console.log('Image converted to base64, length:', imageBase64.length)

    // 调用火山引擎API进行图像转换 - 使用req_key和sub_req_key参数
    const requestConfig = await convertToCartoon(imageBase64, req_key || style || 'img2img_cartoon_style_usage', API_CONFIG, sub_req_key)
    
    console.log('Request config:', {
      url: requestConfig.url,
      method: requestConfig.method,
      headers: requestConfig.headers
    })

    // 发送请求到火山引擎
    const response = await fetch(requestConfig.url, {
      method: requestConfig.method,
      headers: requestConfig.headers,
      body: requestConfig.body
    })

    const responseText = await response.text()
    // console.log('Raw API Response:', responseText)

    let result
    try {
      result = JSON.parse(responseText)
    } catch (parseError) {
      console.error('Failed to parse API response:', parseError)
      throw new Error('Invalid API response format')
    }

    console.log('Parsed Volcengine API Response:', result)

    if (result.ResponseMetadata && result.ResponseMetadata.Error) {
      console.error('API Error:', result.ResponseMetadata.Error)
      throw new Error(result.ResponseMetadata.Error.Message || 'API request failed')
    }

    // 检查响应结果 - 处理新的API响应格式
    if (result.data) {
      // 检查是否有错误 - 10000表示成功
      if (result.code !== 10000 && result.code !== 20000 && result.code !== 0) {
        const errorMsg = result.message || 'API request failed'
        const detailMsg = result.data?.algorithm_base_resp?.status_message || ''
        throw new Error(`${errorMsg}. ${detailMsg}`)
      }

      // 检查是否有base64结果
      if (result.data.binary_data_base64 && result.data.binary_data_base64.length > 0) {
        // 将base64数据转换为可访问的URL
        const convertedImages = result.data.binary_data_base64.map((base64Data, index) => {
          return `data:image/jpeg;base64,${base64Data}`
        })
        
        res.json({
          success: true,
          message: "Image converted successfully",
          data: {
            originalImage: filename,
            convertedImages: convertedImages,
            style: style || "cartoon",
            quality: quality || "standard",
            aspectRatio: aspectRatio || "original",
            status: "completed"
          },
        })
      } else {
        console.error('No image data in API response:', result)
        throw new Error('No converted images returned from API')
      }
    } 
    // 保持对旧格式的兼容性
    else if (result.Result) {
      // 检查是否有任务ID (异步任务)
      if (result.Result.task_id) {
        res.json({
          success: true,
          message: "Conversion task submitted successfully",
          data: {
            taskId: result.Result.task_id,
            originalImage: filename,
            style: style || "cartoon",
            quality: quality || "standard",
            aspectRatio: aspectRatio || "original",
            status: "processing"
          },
        })
      } 
      // 检查是否有直接的图片URL结果
      else if (result.Result.image_urls || result.Result.data) {
        const imageUrls = result.Result.image_urls || 
                         (result.Result.data && result.Result.data.image_urls) ||
                         []
        
        res.json({
          success: true,
          message: "Image converted successfully",
          data: {
            originalImage: filename,
            convertedImages: imageUrls,
            style: style || "cartoon",
            quality: quality || "standard",
            aspectRatio: aspectRatio || "original",
            status: "completed"
          },
        })
      } else {
        console.error('Unexpected API response structure:', result)
        throw new Error('Unexpected API response format: no task_id or image_urls found')
      }
    } else {
      console.error('No Result or data field in API response:', result)
      throw new Error('Invalid API response: missing Result or data field')
    }

  } catch (error) {
    console.error("Conversion error:", error)
    res.status(500).json({ 
      error: "Failed to convert image", 
      details: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

// API endpoint to check task status
app.get("/api/task/:taskId", async (req, res) => {
  try {
    const { taskId } = req.params

    if (!taskId) {
      return res.status(400).json({ error: "No task ID provided" })
    }

    console.log(`Checking status for task: ${taskId}`)

    // 查询任务状态
    const requestConfig = await queryTaskStatus(taskId, API_CONFIG)
    
    const response = await fetch(requestConfig.url, {
      method: requestConfig.method,
      headers: requestConfig.headers,
      body: requestConfig.body
    })

    const result = await response.json()
    console.log('Task status response:', result)

    if (result.ResponseMetadata && result.ResponseMetadata.Error) {
      throw new Error(result.ResponseMetadata.Error.Message || 'Failed to query task status')
    }

    if (result.Result) {
      const taskResult = result.Result
      res.json({
        success: true,
        data: {
          taskId: taskId,
          status: taskResult.status || 'processing',
          progress: taskResult.progress || 0,
          result: taskResult.result || null,
          error: taskResult.error || null,
          convertedImages: taskResult.result?.image_urls || null
        }
      })
    } else {
      res.json({
        success: false,
        error: "Unable to get task status"
      })
    }

  } catch (error) {
    console.error("Task status error:", error)
    res.status(500).json({ 
      error: "Failed to check task status", 
      details: error.message 
    })
  }
})

// API endpoint to get available styles
app.get("/api/styles", (req, res) => {
  const styles = [
    { id: "anime", name: "Anime Style", thumbnail: "/anime-style-character.png" },
    { id: "disney", name: "Disney Style", thumbnail: "/whimsical-cartoon-scene.png" },
    { id: "pixar", name: "Pixar Style", thumbnail: "/pixar-style-family.png" },
    { id: "comic", name: "Comic Style", thumbnail: "/placeholder-o84bf.png" },
    { id: "watercolor", name: "Watercolor", thumbnail: "/watercolor-style.png" },
    { id: "sketch", name: "Sketch Style", thumbnail: "/sketch-style.png" },
    { id: "oil", name: "Oil Painting", thumbnail: "/oil-painting-style.png" },
    { id: "vintage", name: "Vintage Style", thumbnail: "/vintage-style.png" },
  ]

  res.json({ success: true, data: styles })
})

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    service: "AI Cartoon Figure API",
  })
})

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "File too large. Maximum size is 10MB." })
    }
  }

  console.error("Server error:", error)
  res.status(500).json({ error: "Internal server error" })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
  console.log(`English version: http://localhost:${PORT}`)
  console.log(`Chinese version: http://localhost:${PORT}/zh`)
})

module.exports = app
