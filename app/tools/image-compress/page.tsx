import type { Metadata } from "next";
import { ImageCompressor } from "@/components/tools/image-compressor";
import { ToolPageShell } from "@/components/tools/tool-page-shell";

export const metadata: Metadata = {
  title: "图片压缩",
  description: "Compress images locally in the browser."
};

export default function ImageCompressPage() {
  return (
    <ToolPageShell>
      <ImageCompressor />
    </ToolPageShell>
  );
}
