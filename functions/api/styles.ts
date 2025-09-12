// Cloudflare Pages Functions API - 获取可用风格
export const onRequestGet = async () => {
  const styles = [
    { id: "ghibli", name: "Studio Ghibli Style", reqKey: "img2img_ghibli_style_usage", gradient: "from-emerald-500 to-teal-600" },
    { id: "disney_3d", name: "Disney 3D Style", reqKey: "img2img_disney_3d_style_usage", gradient: "from-blue-500 to-cyan-500" },
    { id: "real_mix", name: "Realistic Mix Style", reqKey: "img2img_real_mix_style_usage", gradient: "from-gray-500 to-slate-600" },
    { id: "pastel_boys", name: "Pastel Boys Style", reqKey: "img2img_pastel_boys_style_usage", gradient: "from-pink-400 to-rose-500" },
    { id: "cartoon", name: "Cartoon Style", reqKey: "img2img_cartoon_style_usage", gradient: "from-purple-500 to-indigo-600" },
    { id: "makoto", name: "Makoto Style", reqKey: "img2img_makoto_style_usage", gradient: "from-red-500 to-pink-600" },
    { id: "rev_animated", name: "Princess Animated", reqKey: "img2img_rev_animated_style_usage", gradient: "from-pink-500 to-purple-600" },
    { id: "blueline", name: "Blue Line", reqKey: "img2img_blueline_style_usage", gradient: "from-blue-400 to-cyan-500" },
    { id: "water_ink", name: "Water Ink", reqKey: "img2img_water_ink_style_usage", gradient: "from-gray-600 to-slate-700" },
    { id: "monet", name: "New Monet Garden", reqKey: "i2i_ai_create_monet_usage", gradient: "from-green-400 to-blue-500" },
    { id: "water_paint", name: "Water Paint", reqKey: "img2img_water_paint_style_usage", gradient: "from-blue-400 to-indigo-500" },
    { id: "comic_monet", name: "Comic Monet", reqKey: "img2img_comic_style_usage", subReqKey: "img2img_comic_style_monet", gradient: "from-yellow-500 to-orange-600" },
    { id: "comic_marvel", name: "Marvel Comic", reqKey: "img2img_comic_style_usage", subReqKey: "img2img_comic_style_marvel", gradient: "from-red-600 to-blue-700" },
    { id: "comic_future", name: "Future Comic", reqKey: "img2img_comic_style_usage", subReqKey: "img2img_comic_style_future", gradient: "from-cyan-500 to-purple-600" },
    { id: "exquisite", name: "Exquisite Style", reqKey: "img2img_exquisite_style_usage", gradient: "from-pink-400 to-purple-500" },
    { id: "pretty_ink", name: "Pretty Ink", reqKey: "img2img_pretty_style_usage", subReqKey: "img2img_pretty_style_ink", gradient: "from-slate-600 to-gray-700" },
    { id: "pretty_light", name: "Pretty Light", reqKey: "img2img_pretty_style_usage", subReqKey: "img2img_pretty_style_light", gradient: "from-yellow-400 to-pink-500" },
    { id: "ceramics", name: "Ceramics Style", reqKey: "img2img_ceramics_style_usage", gradient: "from-amber-400 to-orange-500" },
    { id: "chinese", name: "Chinese Style", reqKey: "img2img_chinese_style_usage", gradient: "from-red-600 to-red-800" },
    { id: "clay_3d", name: "3D Clay", reqKey: "img2img_clay_style_usage", subReqKey: "img2img_clay_style_3d", gradient: "from-orange-400 to-red-500" },
    { id: "clay_bubble", name: "Clay Bubble", reqKey: "img2img_clay_style_usage", subReqKey: "img2img_clay_style_bubble", gradient: "from-pink-400 to-purple-500" },
    { id: "3d_era", name: "3D Era Gaming", reqKey: "img2img_3d_style_usage", subReqKey: "img2img_3d_style_era", gradient: "from-blue-600 to-purple-700" },
    { id: "3d_movie", name: "3D Movie", reqKey: "img2img_3d_style_usage", subReqKey: "img2img_3d_style_movie", gradient: "from-green-500 to-blue-600" },
    { id: "3d_doll", name: "3D Doll", reqKey: "img2img_3d_style_usage", subReqKey: "img2img_3d_style_doll", gradient: "from-pink-500 to-red-500" }
  ];

  return new Response(JSON.stringify({ 
    success: true, 
    data: styles 
  }), {
    status: 200,
    headers: { 
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    }
  });
};
