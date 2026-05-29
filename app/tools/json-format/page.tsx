import type { Metadata } from "next";
import { JsonFormatter } from "@/components/tools/json-formatter";

export const metadata: Metadata = {
  title: "JSON 格式化",
  description: "Format, minify, and validate JSON."
};

export default function JsonFormatPage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>JSON 格式化</h1>
        <p>粘贴 JSON 后格式化、压缩或校验，原始输入不会离开浏览器。</p>
      </header>
      <JsonFormatter />
    </main>
  );
}
