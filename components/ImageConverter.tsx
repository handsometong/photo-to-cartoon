"use client"

import { useState, useRef } from "react"
import { useI18n } from '../lib/i18n-provider'
import { trackImageUpload, trackStyleSelection, trackConversion, trackConversionComplete, trackDownload } from '@/lib/analytics'

export default function ImageConverter() {
  const { dictionary, locale } = useI18n()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadedFileName, setUploadedFileName] = useState<string>("")
  const [uploadedImageData, setUploadedImageData] = useState<string>("")
  const [uploading, setUploading] = useState(false)
  const [converting, setConverting] = useState(false)
  const [convertedImages, setConvertedImages] = useState<string[]>([])
  const [selectedStyle, setSelectedStyle] = useState("ghibli")
  const [taskId, setTaskId] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [dragActive, setDragActive] = useState(false)

  const styleOptions = [
    { 
      id: "ghibli", 
      reqKey: "img2img_ghibli_style_usage",
      subReqKey: null,
      gradient: "from-emerald-500 to-teal-600"
    },
    { 
      id: "disney_3d", 
      reqKey: "img2img_disney_3d_style_usage",
      subReqKey: null,
      gradient: "from-blue-500 to-cyan-500"
    },
    { 
      id: "real_mix", 
      reqKey: "img2img_real_mix_style_usage",
      subReqKey: null,
      gradient: "from-gray-500 to-slate-600"
    },
    { 
      id: "pastel_boys", 
      reqKey: "img2img_pastel_boys_style_usage",
      subReqKey: null,
      gradient: "from-pink-400 to-rose-500"
    },
    { 
      id: "cartoon", 
      reqKey: "img2img_cartoon_style_usage",
      subReqKey: null,
      gradient: "from-purple-500 to-indigo-600"
    },
    { 
      id: "makoto", 
      reqKey: "img2img_makoto_style_usage",
      subReqKey: null,
      gradient: "from-red-500 to-pink-600"
    },
    { 
      id: "rev_animated", 
      reqKey: "img2img_rev_animated_style_usage",
      subReqKey: null,
      gradient: "from-pink-500 to-purple-600"
    },
    { 
      id: "blueline", 
      reqKey: "img2img_blueline_style_usage",
      subReqKey: null,
      gradient: "from-blue-400 to-cyan-500"
    },
    { 
      id: "water_ink", 
      reqKey: "img2img_water_ink_style_usage",
      subReqKey: null,
      gradient: "from-gray-600 to-slate-700"
    },
    { 
      id: "monet", 
      reqKey: "i2i_ai_create_monet_usage",
      subReqKey: null,
      gradient: "from-green-400 to-blue-500"
    },
    { 
      id: "water_paint", 
      reqKey: "img2img_water_paint_style_usage",
      subReqKey: null,
      gradient: "from-blue-400 to-indigo-500"
    },
    { 
      id: "comic_monet", 
      reqKey: "img2img_comic_style_usage",
      subReqKey: "img2img_comic_style_monet",
      gradient: "from-yellow-500 to-orange-600"
    },
    { 
      id: "comic_marvel", 
      reqKey: "img2img_comic_style_usage",
      subReqKey: "img2img_comic_style_marvel",
      gradient: "from-red-600 to-blue-700"
    },
    { 
      id: "comic_future", 
      reqKey: "img2img_comic_style_usage",
      subReqKey: "img2img_comic_style_future",
      gradient: "from-cyan-500 to-purple-600"
    },
    { 
      id: "exquisite", 
      reqKey: "img2img_exquisite_style_usage",
      subReqKey: null,
      gradient: "from-pink-400 to-purple-500"
    },
    { 
      id: "pretty_ink", 
      reqKey: "img2img_pretty_style_usage",
      subReqKey: "img2img_pretty_style_ink",
      gradient: "from-slate-600 to-gray-700"
    },
    { 
      id: "pretty_light", 
      reqKey: "img2img_pretty_style_usage",
      subReqKey: "img2img_pretty_style_light",
      gradient: "from-yellow-400 to-pink-500"
    },
    { 
      id: "ceramics", 
      reqKey: "img2img_ceramics_style_usage",
      subReqKey: null,
      gradient: "from-amber-400 to-orange-500"
    },
    { 
      id: "chinese", 
      reqKey: "img2img_chinese_style_usage",
      subReqKey: null,
      gradient: "from-red-600 to-red-800"
    },
    { 
      id: "clay_3d", 
      reqKey: "img2img_clay_style_usage",
      subReqKey: "img2img_clay_style_3d",
      gradient: "from-orange-400 to-red-500"
    },
    { 
      id: "clay_bubble", 
      reqKey: "img2img_clay_style_usage",
      subReqKey: "img2img_clay_style_bubble",
      gradient: "from-pink-400 to-purple-500"
    },
    { 
      id: "3d_era", 
      reqKey: "img2img_3d_style_usage",
      subReqKey: "img2img_3d_style_era",
      gradient: "from-blue-600 to-purple-700"
    },
    { 
      id: "3d_movie", 
      reqKey: "img2img_3d_style_usage",
      subReqKey: "img2img_3d_style_movie",
      gradient: "from-green-500 to-blue-600"
    },
    { 
      id: "3d_doll", 
      reqKey: "img2img_3d_style_usage",
      subReqKey: "img2img_3d_style_doll",
      gradient: "from-pink-500 to-red-500"
    }
  ]

  const resetConverter = () => {
    setSelectedFile(null)
    setUploadedFileName("")
    setConvertedImages([])
    setTaskId(null)
    setProgress(0)
    setConverting(false)
    setUploading(false)
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      // Auto upload when file is selected
      await uploadFile(file)
    }
  }

  const uploadFile = async (file: File) => {
    setUploading(true)

    // Track upload start
    trackImageUpload(file.type, file.size)

    // 读取文件为base64
    const reader = new FileReader()
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string
      setUploadedImageData(base64Data)

      const formData = new FormData()
      formData.append('image', file)

      try {
        // Use relative path for Cloudflare Pages Functions
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          const data = await response.json()
          if (data.success && data.data && data.data.filename) {
            setUploadedFileName(data.data.filename)
            console.log('File uploaded successfully:', data.data.filename)
          } else {
            console.error('Upload failed: Invalid response format', data)
            throw new Error('Invalid response format')
          }
        } else {
          const errorText = await response.text()
          console.error('Upload failed with status:', response.status, 'Error:', errorText)
          throw new Error(`Upload failed: ${response.status} ${errorText}`)
        }
      } catch (error) {
        console.error('Error uploading file:', error)
        // Show error to user
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        alert(`Upload failed: ${errorMessage}`)
      } finally {
        setUploading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleConvert = async () => {
    if (!uploadedFileName) return

    setConverting(true)
    setProgress(0)
    
    // Find selected style object
    const selectedStyleObj = styleOptions.find(style => style.id === selectedStyle)
    if (!selectedStyleObj) {
      console.error('Selected style not found')
      setConverting(false)
      return
    }
    
    // Track style selection and conversion start
    trackStyleSelection(selectedStyleObj.id)
    trackConversion('image_to_cartoon', {
      style: selectedStyleObj.id,
      reqKey: selectedStyleObj.reqKey
    })
    
    const startTime = Date.now()
    
    // Prepare request body
    const requestBody: any = {
      filename: uploadedFileName,
      req_key: selectedStyleObj.reqKey
    }

    // 如果有图片数据，直接传递
    if (uploadedImageData) {
      requestBody.image_data = uploadedImageData
    }

    // Add sub_req_key if it exists
    if (selectedStyleObj.subReqKey) {
      requestBody.sub_req_key = selectedStyleObj.subReqKey
    }
    
    try {
      // Use relative path for Cloudflare Pages Functions
      const response = await fetch('/api/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Conversion response:', data)
        console.log('Binary data base64:', data.data?.binary_data_base64)
        console.log('Binary data length:', data.data?.binary_data_base64?.length)

        // Handle different response formats
        if (data.success) {
          let images = []

          // Handle real API response format
          if (data.data && data.data.binary_data_base64 && data.data.binary_data_base64.length > 0) {
            console.log('All binary_data_base64 entries:')
            data.data.binary_data_base64.forEach((base64: string, i: number) => {
              console.log(`Entry ${i}: length=${base64.length}, first 50 chars="${base64.substring(0, 50)}", isEmpty=${!base64 || base64.trim() === ''}`)
            })

            // Convert base64 array to data URLs, filter out empty strings
            images = data.data.binary_data_base64
              .filter((base64: string) => base64 && base64.trim() !== '')
              .map((base64: string, index: number) => {
                console.log(`Processing image ${index}, base64 length: ${base64.length}`)

                // If the base64 already includes data URI prefix, use it directly
                if (base64.startsWith('data:image/')) {
                  console.log(`Using existing data URL: ${base64.substring(0, 100)}...`)
                  return base64
                }

                // Otherwise, create data URL (for backward compatibility)
                // Check if it's PNG (starts with iVBORw0KGgo) or JPEG
                const isPng = base64.startsWith('iVBORw0KGgo')
                const mimeType = isPng ? 'image/png' : 'image/jpeg'

                const dataUrl = `data:${mimeType};base64,${base64}`
                console.log(`Created data URL: ${dataUrl.substring(0, 100)}...`)

                return dataUrl
              })
            console.log('Processed images:', images.length)
          }
          // Handle mock response format
          else if (data.data && data.data.convertedImages && data.data.convertedImages.length > 0) {
            images = data.data.convertedImages
          }
          // Handle single image format
          else if (data.data && data.data.image) {
            images = [data.data.image]
          }

          if (images.length > 0) {
            setConvertedImages(images)
            setProgress(100)

            // Track conversion completion
            const duration = Date.now() - startTime
            trackConversionComplete(selectedStyleObj.id, duration)
          } else {
            console.error('No images in response:', data)
          }
        } else {
          console.error('API returned error:', data)
        }
      } else {
        const errorData = await response.json()
        console.error('Conversion failed:', errorData)
      }
    } catch (error) {
      console.error('Error during conversion:', error)
    } finally {
      setConverting(false)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      setSelectedFile(file)
      await uploadFile(file)
    }
  }

  return (
    <section id="converter" className="py-16 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{dictionary?.imageConverter?.title || 'AI Cartoon Converter'}</h2>
            <p className="text-gray-600">{dictionary?.imageConverter?.subtitle || 'Transform your image with advanced AI styles powered by Volcengine'}</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12">
            {/* Left Side - Upload and Style Selection */}
            <div className="space-y-6">
              {/* Upload Area */}
              <div>
                <h3 className="text-lg font-semibold mb-4">{dictionary?.imageConverter?.uploadImage || 'Upload Image'}</h3>
                <div 
                  className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${
                    dragActive ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:border-blue-600'
                  }`}
                  onClick={() => document.getElementById('file-input')?.click()}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  {selectedFile ? (
                    <div className="space-y-4">
                      <div className="relative">
                        <img 
                          src={URL.createObjectURL(selectedFile)} 
                          alt="Preview" 
                          className="w-full max-h-48 object-contain rounded-lg mx-auto"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            resetConverter()
                          }}
                          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                          title="Remove image"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                          </svg>
                        </button>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-green-600">Size: {(selectedFile.size / 1024 / 1024).toFixed(2)}MB</p>
                        {uploading && <p className="text-xs text-blue-600 mt-1">{dictionary?.imageConverter?.uploading || 'Uploading...'}</p>}
                        {uploadedFileName && <p className="text-xs text-blue-600 mt-1">✓ {dictionary?.imageConverter?.readyForConversion || 'Ready for conversion'}</p>}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="w-16 h-16 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                        </svg>
                      </div>
                      <h4 className="text-lg font-semibold mb-2">{dictionary?.imageConverter?.clickToUpload || 'Click here to upload'}</h4>
                      <p className="text-gray-500 text-sm mb-4">{dictionary?.imageConverter?.dragAndDrop || 'or drag and drop your image'}</p>
                      <p className="text-xs text-gray-400">{dictionary?.imageConverter?.fileFormats || 'JPEG, PNG, WEBP (max 10MB)'}</p>
                    </div>
                  )}
                </div>
                
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Style Selection */}
              <div>
                <h3 className="text-lg font-semibold mb-4">{dictionary?.imageConverter?.chooseStyle || 'Choose Style'}</h3>
                <div className="grid grid-cols-2 gap-3 mb-6 max-h-64 overflow-y-auto">
                  {styleOptions.map((style) => (
                    <div 
                      key={style.id}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                        selectedStyle === style.id 
                          ? 'border-blue-600 bg-blue-50' 
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                      onClick={() => setSelectedStyle(style.id)}
                    >
                      <h4 className="font-medium text-sm">{dictionary?.styles?.[style.id as keyof typeof dictionary.styles] || style.id}</h4>
                      <p className="text-xs text-gray-500">{locale === 'zh' ? '中文风格' : 'AI Style'}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Conversion Progress */}
              {converting && (
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-yellow-800">{dictionary?.imageConverter?.converting || 'Converting...'}</span>
                    <span className="text-sm text-yellow-600">{progress.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-yellow-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  {taskId && (
                    <p className="text-xs text-yellow-600 mt-2">Task ID: {taskId}</p>
                  )}
                </div>
              )}
              
              {/* Convert Button */}
              <button 
                onClick={handleConvert}
                disabled={!uploadedFileName || converting || uploading}
                className="w-full bg-blue-600 text-white py-4 rounded-full text-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {converting && (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {converting ? (dictionary?.imageConverter?.converting || 'Converting...') : 
                 uploading ? (dictionary?.imageConverter?.uploading || 'Uploading...') : 
                 (dictionary?.imageConverter?.convertToCartoon || 'Convert to Cartoon')}
              </button>
            </div>
            
            {/* Right Side - Generated Images */}
            <div className="space-y-6">
              {convertedImages.length > 0 ? (
                <div>
                  <h3 className="text-lg font-semibold mb-4">{dictionary?.imageConverter?.generatedResults || 'Generated Results'}</h3>
                  <div className="space-y-4">
                    {convertedImages.map((imageUrl, index) => (
                      <div key={index} className="border rounded-lg overflow-hidden">
                        <img src={imageUrl} alt={`Converted ${index + 1}`} className="w-full h-auto" />
                        <div className="p-4">
                          <a 
                            href={imageUrl} 
                            download={`converted-${index + 1}.jpg`}
                            className="inline-block w-full text-center bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
                            onClick={() => trackDownload(selectedStyle)}
                          >
                            {dictionary?.imageConverter?.downloadResult || 'Download Result'} {index + 1}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={resetConverter}
                    className="w-full mt-4 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    {dictionary?.imageConverter?.convertAnother || 'Convert Another Image'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center h-64 border-2 border-dashed border-gray-300 rounded-2xl">
                  <div className="text-center text-gray-500">
                    <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                    <p className="text-lg font-medium">{dictionary?.imageConverter?.imagesWillAppear || 'Generated images will appear here'}</p>
                    <p className="text-sm">{dictionary?.imageConverter?.uploadToStart || 'Upload an image and select a style to get started'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
