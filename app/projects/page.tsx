import type { Metadata } from "next";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "项目",
  description: "Projects and experiments from YourName Lab."
};

export default function ProjectsPage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>项目</h1>
        <p>把文章背后的实践沉淀成可访问的作品和实验记录。</p>
      </header>

      <div className="card-grid">
        {projects.map((project) => (
          <article className="card" key={project.name}>
            <span className="tag">Project</span>
            <h2>{project.name}</h2>
            <p>{project.summary}</p>
            <div className="tag-row">
              {project.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
