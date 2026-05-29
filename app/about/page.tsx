import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "关于",
  description: "About YourName Lab."
};

export default function AboutPage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>关于</h1>
        <p>
          这里可以放你的个人介绍、技术方向、正在探索的主题，以及社交链接。第一版先保持简洁，后续随着内容和项目一起生长。
        </p>
      </header>

      <section className="tool-panel">
        <p className="notice">
          你可以把这里改成真实姓名、头像、GitHub、邮箱、公众号或其他联系方式。当前版本先用占位内容保证站点结构完整。
        </p>
      </section>
    </main>
  );
}
