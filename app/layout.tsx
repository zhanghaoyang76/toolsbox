import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "YourName Lab",
    template: "%s | YourName Lab"
  },
  description: "A personal product lab for technical writing, small tools, and experiments."
};

const navItems = [
  { href: "/", label: "首页" },
  { href: "/articles", label: "文章" },
  { href: "/tools", label: "工具" },
  { href: "/projects", label: "项目" },
  { href: "/about", label: "关于" }
];

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="site-shell">
          <header className="site-header">
            <Link className="brand" href="/" aria-label="YourName Lab 首页">
              <span className="brand-mark" aria-hidden="true" />
              <span>YourName Lab</span>
            </Link>
            <nav className="site-nav" aria-label="主导航">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
