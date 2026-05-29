"use client";

import { ChangeEvent, useMemo, useState } from "react";

type CompressionResult = {
  url: string;
  name: string;
  originalSize: number;
  compressedSize: number;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function ImageCompressor() {
  const [quality, setQuality] = useState(0.78);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [error, setError] = useState("");

  const saved = useMemo(() => {
    if (!result) return "";
    const diff = result.originalSize - result.compressedSize;
    if (diff <= 0) return "压缩后体积没有变小，可以尝试降低质量。";
    return `节省 ${formatBytes(diff)}，约 ${Math.round((diff / result.originalSize) * 100)}%。`;
  }, [result]);

  async function compress(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("请选择 JPG、PNG 或 WebP 图片。");
      setResult(null);
      return;
    }

    const image = new Image();
    const sourceUrl = URL.createObjectURL(file);

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");

      if (!context) {
        setError("浏览器不支持 Canvas 压缩。");
        URL.revokeObjectURL(sourceUrl);
        return;
      }

      context.drawImage(image, 0, 0);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(sourceUrl);
          if (!blob) {
            setError("图片压缩失败。");
            return;
          }

          if (result?.url) URL.revokeObjectURL(result.url);
          const extension = file.type === "image/png" ? "jpg" : file.name.split(".").pop() || "jpg";
          setResult({
            url: URL.createObjectURL(blob),
            name: file.name.replace(/\.[^.]+$/, `-compressed.${extension}`),
            originalSize: file.size,
            compressedSize: blob.size
          });
          setError("");
        },
        file.type === "image/png" ? "image/jpeg" : file.type,
        quality
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl);
      setError("图片读取失败。");
    };

    image.src = sourceUrl;
  }

  return (
    <section className="tool-panel">
      <div className="tool-panel-header">
        <div className="tool-title">
          <span className="tool-title-mark" aria-hidden="true">
            ◩
          </span>
          <div>
            <h1>图片压缩</h1>
            <p>选择 JPG、PNG 或 WebP 图片，在浏览器内压缩并下载。</p>
          </div>
        </div>
      </div>

      <div className="editor-grid">
        <div className="field">
          <label htmlFor="image-file">选择图片</label>
          <input id="image-file" type="file" accept="image/png,image/jpeg,image/webp" onChange={compress} />
        </div>

        <div className="field">
          <label htmlFor="quality">压缩质量：{Math.round(quality * 100)}%</label>
          <input
            id="quality"
            type="range"
            min="0.2"
            max="0.95"
            step="0.01"
            value={quality}
            onChange={(event) => setQuality(Number(event.target.value))}
          />
        </div>
      </div>

      {error ? <div className="status-message error">{error}</div> : null}

      {result ? (
        <div className="result-card">
          <span className="tag">Result</span>
          <h2>{saved}</h2>
          <p>
            原图 {formatBytes(result.originalSize)}，压缩后 {formatBytes(result.compressedSize)}。
          </p>
          <div className="tool-actions">
            <a className="button primary" href={result.url} download={result.name}>
              下载图片
            </a>
          </div>
        </div>
      ) : (
        <div className="status-message">图片只在当前浏览器内处理，不会上传到服务器。</div>
      )}
    </section>
  );
}
