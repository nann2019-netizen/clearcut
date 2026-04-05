/**
 * ClearCut - Cloudflare Worker
 * 图片去底代理：接收前端图片 → 转发 Remove.bg → 返回结果
 * 全程内存流转，零落盘
 */

export default {
  async fetch(request, env) {
    // 跨域处理
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    try {
      // 接收前端上传的图片数据（ArrayBuffer，内存中）
      const imageBuffer = await request.arrayBuffer();

      // 构建发送给 Remove.bg 的 FormData
      const formData = new FormData();
      formData.append("image_file", new Blob([imageBuffer]), "image.png");
      formData.append("size", "auto");

      // 调用 Remove.bg API（API Key 存储在 Worker Secret）
      const response = await fetch("https://api.remove.bg/v1.0/removebg", {
        method: "POST",
        headers: {
          "X-Api-Key": env.REMOVE_BG_API_KEY,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.text();
        return new Response(JSON.stringify({ error }), {
          status: response.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // 将 Remove.bg 返回的图片数据直接 pipe 回前端（内存流转）
      const resultBuffer = await response.arrayBuffer();

      return new Response(resultBuffer, {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "image/png",
          "Content-Disposition": "attachment; filename=clearcut-result.png",
        },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};
