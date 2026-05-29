"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "首页" },
  { href: "/articles", label: "文章" },
  { href: "/tools", label: "工具" },
  { href: "/projects", label: "项目" },
  { href: "/about", label: "关于" }
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="site-nav" aria-label="主导航">
      {navItems.map((item) => (
        <Link className={isActive(pathname, item.href) ? "active" : ""} key={item.href} href={item.href}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
