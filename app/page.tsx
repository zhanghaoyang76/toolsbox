import Link from "next/link";

export default function HomePage() {
  return (
    <main className="home-page">
      <section className="home-hero" aria-label="首页介绍">
        <div className="hero-copy">
          <p className="eyebrow">Personal Product Lab</p>
          <h1>一个写技术，也动手做工具的个人实验室。</h1>
          <p className="hero-lede">
            记录工程实践、AI 工作流和产品想法。文章、工具和项目都放在导航入口里，首页只负责建立第一印象。
          </p>
          <div className="hero-actions">
            <Link className="button primary" href="/articles">
              进入文章
            </Link>
            <Link className="button" href="/tools">
              打开工具
            </Link>
          </div>
        </div>

        <div className="hero-art" aria-label="产品实验室视觉区域">
          <div className="art-board">
            <div className="art-window art-code">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="art-window art-note">
              <strong>Build notes</strong>
              <small>Ideas become notes. Notes become useful products.</small>
            </div>
            <div className="art-window art-stack">
              <i />
              <i />
              <i />
            </div>
            <div className="art-ribbon">Writing / Tools / Experiments</div>
          </div>
        </div>
      </section>
    </main>
  );
}
