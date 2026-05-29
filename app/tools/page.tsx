import type { Metadata } from "next";
import Link from "next/link";
import { tools } from "@/data/tools";

export const metadata: Metadata = {
  title: "工具",
  description: "Browser-local tools from YourName Lab."
};

export default function ToolsPage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>工具</h1>
        <p>第一版工具都在浏览器本地运行，适合轻量、快速、隐私友好的日常处理。</p>
      </header>

      <div className="card-grid">
        {tools.map((tool) => (
          <Link className="card" href={`/tools/${tool.slug}`} key={tool.slug}>
            <span className="tag">{tool.category}</span>
            <h2>{tool.name}</h2>
            <p>{tool.summary}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
