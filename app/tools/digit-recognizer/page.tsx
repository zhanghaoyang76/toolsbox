import type { Metadata } from "next";
import { DigitRecognizer } from "@/components/tools/digit-recognizer";
import { ToolPageShell } from "@/components/tools/tool-page-shell";

export const metadata: Metadata = {
  title: "手写数字识别",
  description: "Recognize handwritten digits with a backend PyTorch model."
};

export default function DigitRecognizerPage() {
  return (
    <ToolPageShell>
      <DigitRecognizer />
    </ToolPageShell>
  );
}
