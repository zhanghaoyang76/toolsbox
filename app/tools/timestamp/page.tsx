import type { Metadata } from "next";
import { TimestampConverter } from "@/components/tools/timestamp-converter";

export const metadata: Metadata = {
  title: "时间戳转换",
  description: "Convert Unix timestamps and local datetime values."
};

export default function TimestampPage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>时间戳转换</h1>
        <p>Unix 时间戳和本地时间互转，支持秒与毫秒。</p>
      </header>
      <TimestampConverter />
    </main>
  );
}
