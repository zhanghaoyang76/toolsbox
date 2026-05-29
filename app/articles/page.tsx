import type { Metadata } from "next";
import Link from "next/link";
import { getArticles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "文章",
  description: "Technical notes and product-building essays."
};

export default async function ArticlesPage() {
  const articles = await getArticles();

  return (
    <main className="page">
      <header className="page-header">
        <h1>文章</h1>
        <p>技术实践、产品构建和 AI 工作流的记录。</p>
      </header>

      <div className="card-grid">
        {articles.map((article) => (
          <Link className="card" key={article.slug} href={`/articles/${article.slug}`}>
            <span className="tag">{article.date}</span>
            <h2>{article.title}</h2>
            <p>{article.summary}</p>
            <div className="tag-row">
              {article.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
