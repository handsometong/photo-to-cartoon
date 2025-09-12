"use client"

import { useI18n } from "@/lib/i18n-provider"

export default function Gallery() {
  const { dictionary } = useI18n()
  
  const images = [
    { src: "/imgs/gallery/3d_era_game.jpg", alt: dictionary?.gallery?.styles?.["3dEra"] || "3D Era Game Style" },
    { src: "/imgs/gallery/3d_movie.jpg", alt: dictionary?.gallery?.styles?.["3dMovie"] || "3D Movie Style" },
    { src: "/imgs/gallery/blue_line.jpg", alt: dictionary?.gallery?.styles?.blueLine || "Blue Line Style" },
    { src: "/imgs/gallery/cartoon-art-1.jpg", alt: dictionary?.gallery?.styles?.cartoon || "Cartoon Art Style" },
    { src: "/imgs/gallery/comic_future.jpg", alt: dictionary?.gallery?.styles?.comicFuture || "Comic Future Style" },
    { src: "/imgs/gallery/disney_3d.jpg", alt: dictionary?.gallery?.styles?.disney || "Disney 3D Style" },
    { src: "/imgs/gallery/pastel_boys.jpg", alt: dictionary?.gallery?.styles?.pastel || "Pastel Style" },
    { src: "/imgs/gallery/princess_style.jpg", alt: dictionary?.gallery?.styles?.princess || "Princess Style" },
    { src: "/imgs/gallery/water_ink.jpg", alt: dictionary?.gallery?.styles?.waterInk || "Water Ink Style" }
  ]

  return (
    <div id="styles" className="max-w-6xl mx-auto mt-16 px-4">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-bold text-gray-900 mb-2">
          {dictionary?.gallery?.title || "Style Gallery"}
        </h3>
        <p className="text-gray-600">
          {dictionary?.gallery?.subtitle || "Explore our diverse collection of cartoon styles"}
        </p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((image, index) => (
          <div 
            key={index}
            className="group relative overflow-hidden rounded-xl bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="aspect-square relative">
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <div className="p-4">
              <h4 className="text-lg font-semibold text-gray-900">{image.alt}</h4>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}