import type { Metadata } from "next";
import { JsonFormatter } from "@/components/tools/json-formatter";
import { ToolPageShell } from "@/components/tools/tool-page-shell";

export const metadata: Metadata = {
  title: "JSON 格式化",
  description: "Format, minify, and validate JSON."
};

export default function JsonFormatPage() {
  return (
    <ToolPageShell>
      <JsonFormatter />
    </ToolPageShell>
  );
}
