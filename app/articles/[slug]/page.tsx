import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import { getArticle, getArticleSlugs } from "@/lib/articles";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const article = await getArticle(slug);
    return {
      title: article.meta.title,
      description: article.meta.summary
    };
  } catch {
    return {};
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;

  try {
    const article = await getArticle(slug);
    const mdx = await compileMDX({
      source: article.content,
      options: { parseFrontmatter: false }
    });

    return (
      <main className="page">
        <article className="article-body">
          <header className="page-header">
            <span className="tag">{article.meta.date}</span>
            <h1>{article.meta.title}</h1>
            <p>{article.meta.summary}</p>
            <div className="tag-row">
              {article.meta.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </header>
          {mdx.content}
        </article>
      </main>
    );
  } catch {
    notFound();
  }
}
