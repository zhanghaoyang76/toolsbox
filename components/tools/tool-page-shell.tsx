"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { tools } from "@/data/tools";

type ToolPageShellProps = {
  children: React.ReactNode;
  description?: string;
};

export function ToolPageShell({ children, description }: ToolPageShellProps) {
  const pathname = usePathname();

  return (
    <main className="page tools-shell">
      <aside className="tools-sidebar" aria-label="工具导航">
        <h1>工具</h1>
        <p>{description ?? "一组浏览器本地运行的实用工具，保护隐私，开箱即用。"}</p>
        {tools.map((tool) => {
          const href = `/tools/${tool.slug}`;
          const active = pathname === href;

          return (
            <Link className={active ? "side-tool active" : "side-tool"} href={href} key={tool.slug}>
              <span className="tool-icon" aria-hidden="true">
                {tool.icon}
              </span>
              <span>{tool.name}</span>
            </Link>
          );
        })}
        <div className="privacy-note">所有第一版工具都在本地浏览器中处理，数据不会上传，适合日常快速处理。</div>
      </aside>
      <section className="tool-workspace">{children}</section>
    </main>
  );
}
