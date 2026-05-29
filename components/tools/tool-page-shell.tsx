"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { tools } from "@/data/tools";

type ToolPageShellProps = {
  children: React.ReactNode;
};

export function ToolPageShell({ children }: ToolPageShellProps) {
  const pathname = usePathname();

  return (
    <main className="page tools-shell">
      <aside className="tools-sidebar" aria-label="工具导航">
        <h1>工具</h1>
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
      </aside>
      <section className="tool-workspace">{children}</section>
    </main>
  );
}
