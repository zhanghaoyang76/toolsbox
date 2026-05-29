import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

export type ArticleMeta = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
};

const articlesDir = path.join(process.cwd(), "content", "articles");

function toString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function toTags(value: unknown) {
  return Array.isArray(value) ? value.filter((tag): tag is string => typeof tag === "string") : [];
}

export async function getArticleSlugs() {
  try {
    const files = await fs.readdir(articlesDir);
    return files.filter((file) => file.endsWith(".mdx")).map((file) => file.replace(/\.mdx$/, ""));
  } catch {
    return [];
  }
}

export async function getArticle(slug: string) {
  const filePath = path.join(articlesDir, `${slug}.mdx`);
  const raw = await fs.readFile(filePath, "utf8");
  const parsed = matter(raw);
  const meta: ArticleMeta = {
    slug,
    title: toString(parsed.data.title, slug),
    summary: toString(parsed.data.summary),
    date: toString(parsed.data.date),
    tags: toTags(parsed.data.tags)
  };

  return { meta, content: parsed.content };
}

export async function getArticles() {
  const slugs = await getArticleSlugs();
  const articles = await Promise.all(slugs.map((slug) => getArticle(slug)));
  return articles
    .map((article) => article.meta)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
