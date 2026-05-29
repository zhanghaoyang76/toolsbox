import Link from "next/link";

export default function HomePage() {
  return (
    <main className="home-page">
      <section className="home-hero" aria-label="首页介绍">
        <div className="hero-copy">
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
          <div className="lab-plinth">
            <div className="glass-pane pane-code">
              <code>const idea = () =&gt; {"{"}</code>
              <code>&nbsp;&nbsp;return ["code", "tool"];</code>
              <code>{"};"}</code>
            </div>
            <div className="glass-pane pane-flow">
              <span />
              <span />
              <span />
            </div>
            <div className="dark-slab">
              <code>// Build small</code>
              <code>// Ship fast</code>
              <code>// Learn deeply</code>
            </div>
            <div className="blue-panel" />
            <div className="white-note">
              IDEA
              <br />
              ↓
              <br />
              BUILD
              <br />
              ↓
              <br />
              LEARN
            </div>
            <div className="glass-lens" />
            <div className="accent-cube" />
          </div>
        </div>
      </section>
    </main>
  );
}
