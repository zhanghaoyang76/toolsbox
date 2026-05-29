import type { Metadata } from "next";
import { ImageCompressor } from "@/components/tools/image-compressor";

export const metadata: Metadata = {
  title: "图片压缩",
  description: "Compress images locally in the browser."
};

export default function ImageCompressPage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>图片压缩</h1>
        <p>选择 JPG、PNG 或 WebP 图片，在浏览器内压缩并下载。</p>
      </header>
      <ImageCompressor />
    </main>
  );
}
