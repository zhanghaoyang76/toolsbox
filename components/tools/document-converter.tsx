"use client";

import { ChangeEvent, useMemo, useState } from "react";

type TargetFormat = "pdf" | "docx";

type ConversionResult = {
  url: string;
  name: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4000";

function extensionFor(filename: string) {
  return filename.slice(filename.lastIndexOf(".")).toLowerCase();
}

async function readError(response: Response) {
  try {
    const body = (await response.json()) as { error?: { message?: string } };
    return body.error?.message ?? "处理失败，请稍后重试。";
  } catch {
    return "处理失败，请稍后重试。";
  }
}

function downloadName(file: File, targetFormat: TargetFormat) {
  return `${file.name.replace(/\.[^.]+$/, "")}.${targetFormat}`;
}

export function DocumentConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>("pdf");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const expectedTarget = useMemo<TargetFormat>(() => {
    if (!file) return targetFormat;
    return extensionFor(file.name) === ".pdf" ? "docx" : "pdf";
  }, [file, targetFormat]);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;

    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);
    setError("");
    setFile(nextFile);

    if (!nextFile) return;

    const extension = extensionFor(nextFile.name);
    if (![".doc", ".docx", ".pdf"].includes(extension)) {
      setError("请选择 .doc、.docx 或 .pdf 文件。");
      return;
    }

    setTargetFormat(extension === ".pdf" ? "docx" : "pdf");
  }

  async function convert() {
    if (!file) {
      setError("请先选择一个文件。");
      return;
    }

    const extension = extensionFor(file.name);
    if (targetFormat === "pdf" && ![".doc", ".docx"].includes(extension)) {
      setError("转为 PDF 时需要选择 Word 文件。");
      return;
    }

    if (targetFormat === "docx" && extension !== ".pdf") {
      setError("转为 Word 时需要选择 PDF 文件。");
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("targetFormat", targetFormat);

      const response = await fetch(`${apiBaseUrl}/api/convert/document`, {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      const blob = await response.blob();
      if (result?.url) URL.revokeObjectURL(result.url);
      setResult({
        url: URL.createObjectURL(blob),
        name: downloadName(file, targetFormat)
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "转换失败，请稍后重试。");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <section className="tool-panel">
      <div className="tool-panel-header">
        <div className="tool-title">
          <span className="tool-title-mark" aria-hidden="true">
            ↔
          </span>
          <div>
            <h1>Word/PDF 互转</h1>
            <p>上传 Word 或 PDF 文件，由后端调用本机转换工具生成结果。</p>
          </div>
        </div>
      </div>

      <div className="editor-grid">
        <div className="field">
          <label htmlFor="document-file">
            选择文件 <span>.doc / .docx / .pdf</span>
          </label>
          <input id="document-file" type="file" accept=".doc,.docx,.pdf" onChange={chooseFile} />
        </div>

        <div className="field">
          <label htmlFor="target-format">
            目标格式 <span>{file ? `建议 ${expectedTarget.toUpperCase()}` : "选择文件后自动推荐"}</span>
          </label>
          <select id="target-format" value={targetFormat} onChange={(event) => setTargetFormat(event.target.value as TargetFormat)}>
            <option value="pdf">PDF</option>
            <option value="docx">Word (.docx)</option>
          </select>
        </div>
      </div>

      <div className="tool-actions">
        <button className="button primary" type="button" onClick={convert} disabled={processing || !file}>
          {processing ? "转换中" : "开始转换"}
        </button>
        {result ? (
          <a className="button" href={result.url} download={result.name}>
            下载结果
          </a>
        ) : null}
      </div>

      {error ? (
        <div className="status-message error">{error}</div>
      ) : (
        <div className="status-message">
          文档会上传到本地后端处理。若本机没有安装 LibreOffice，接口会提示缺少转换依赖。
        </div>
      )}
    </section>
  );
}
