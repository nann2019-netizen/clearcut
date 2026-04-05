'use client';

import { useState, useCallback } from "react";

// 替换为你部署的 Cloudflare Worker 地址
const WORKER_URL = "https://clearcut-worker.your-subdomain.workers.dev";

export default function Home() {
  const [original, setOriginal] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith("image/")) return;

    setOriginal(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    setLoading(true);

    try {
      const buffer = await file.arrayBuffer();

      const response = await fetch(WORKER_URL, {
        method: "POST",
        body: buffer,
        headers: { "Content-Type": file.type },
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "处理失败，请重试");
      }

      const blob = await response.blob();
      setResult(URL.createObjectURL(blob));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, [handleFile]);

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = result;
    a.download = "clearcut-result.png";
    a.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-bold text-gray-800 mb-2">✂️ ClearCut</h1>
      <p className="text-gray-500 mb-8">极速 AI 图片去底，隐私安全，零存储</p>

      <div
        className="w-full max-w-lg border-2 border-dashed border-gray-300 rounded-2xl p-10 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => document.getElementById("fileInput").click()}
      >
        <input
          id="fileInput"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <p className="text-gray-400 text-lg">拖拽图片到这里，或点击选择</p>
        <p className="text-gray-300 text-sm mt-2">支持 PNG、JPG 格式</p>
      </div>

      {loading && (
        <div className="mt-8 text-blue-500 text-lg animate-pulse">AI 处理中，请稍候...</div>
      )}

      {error && (
        <div className="mt-6 text-red-500 text-sm">{error}</div>
      )}

      {(original || result) && !loading && (
        <div className="mt-10 flex gap-8 flex-wrap justify-center">
          {original && (
            <div className="text-center">
              <p className="text-gray-400 text-sm mb-2">原图</p>
              <img src={original} alt="原图" className="w-60 h-60 object-contain rounded-xl shadow" />
            </div>
          )}
          {result && (
            <div className="text-center">
              <p className="text-gray-400 text-sm mb-2">去底结果</p>
              <img
                src={result}
                alt="去底结果"
                className="w-60 h-60 object-contain rounded-xl shadow"
                style={{ background: "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22%3E%3Crect width=%228%22 height=%228%22 fill=%22%23eee%22/%3E%3Crect x=%228%22 y=%228%22 width=%228%22 height=%228%22 fill=%22%23eee%22/%3E%3C/svg%3E')" }}
              />
              <button
                onClick={handleDownload}
                className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition text-sm"
              >
                下载 PNG
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
