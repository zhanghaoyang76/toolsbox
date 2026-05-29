import type { Metadata } from "next";
import { DocumentConverter } from "@/components/tools/document-converter";
import { ToolPageShell } from "@/components/tools/tool-page-shell";

export const metadata: Metadata = {
  title: "Word/PDF 互转",
  description: "Convert Word and PDF files through the backend API."
};

export default function WordPdfPage() {
  return (
    <ToolPageShell>
      <DocumentConverter />
    </ToolPageShell>
  );
}
