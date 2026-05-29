import type { Metadata } from "next";
import { TimestampConverter } from "@/components/tools/timestamp-converter";
import { ToolPageShell } from "@/components/tools/tool-page-shell";

export const metadata: Metadata = {
  title: "时间戳转换",
  description: "Convert Unix timestamps and local datetime values."
};

export default function TimestampPage() {
  return (
    <ToolPageShell>
      <TimestampConverter />
    </ToolPageShell>
  );
}
