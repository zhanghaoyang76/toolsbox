import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>页面不存在</h1>
        <p>这个入口还没有内容，或者地址写错了。</p>
      </header>
      <Link className="button primary" href="/">
        回到首页
      </Link>
    </main>
  );
}
