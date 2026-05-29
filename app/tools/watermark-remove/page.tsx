import type { Metadata } from "next";
import { ToolPageShell } from "@/components/tools/tool-page-shell";
import { WatermarkRepair } from "@/components/tools/watermark-repair";

export const metadata: Metadata = {
  title: "图片水印修复",
  description: "Repair selected image regions through the backend API."
};

export default function WatermarkRemovePage() {
  return (
    <ToolPageShell>
      <WatermarkRepair />
    </ToolPageShell>
  );
}
