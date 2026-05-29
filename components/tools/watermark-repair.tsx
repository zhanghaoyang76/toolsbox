"use client";

import { ChangeEvent, PointerEvent, useRef, useState } from "react";

type RepairRegion = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type PreviewImage = {
  url: string;
  width: number;
  height: number;
};

type RepairResult = {
  url: string;
  name: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4000";

async function readError(response: Response) {
  try {
    const body = (await response.json()) as { error?: { message?: string } };
    return body.error?.message ?? "处理失败，请稍后重试。";
  } catch {
    return "处理失败，请稍后重试。";
  }
}

function repairedName(file: File) {
  return file.name.replace(/(\.[^.]+)?$/, "-repaired$1");
}

function normalizeRegion(start: RepairRegion, end: { x: number; y: number }): RepairRegion {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const width = Math.abs(end.x - start.x);
  const height = Math.abs(end.y - start.y);

  return { x, y, width, height };
}

export function WatermarkRepair() {
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewImage | null>(null);
  const [regions, setRegions] = useState<RepairRegion[]>([]);
  const [draft, setDraft] = useState<RepairRegion | null>(null);
  const [dragStart, setDragStart] = useState<RepairRegion | null>(null);
  const [result, setResult] = useState<RepairResult | null>(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  function pointFromEvent(event: PointerEvent<HTMLDivElement>) {
    const image = imageRef.current;
    if (!image || !preview) return null;

    const bounds = image.getBoundingClientRect();
    const x = Math.round(((event.clientX - bounds.left) / bounds.width) * preview.width);
    const y = Math.round(((event.clientY - bounds.top) / bounds.height) * preview.height);

    return {
      x: Math.max(0, Math.min(preview.width, x)),
      y: Math.max(0, Math.min(preview.height, y))
    };
  }

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;

    if (preview?.url) URL.revokeObjectURL(preview.url);
    if (result?.url) URL.revokeObjectURL(result.url);
    setFile(nextFile);
    setPreview(null);
    setRegions([]);
    setDraft(null);
    setDragStart(null);
    setResult(null);
    setError("");

    if (!nextFile) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(nextFile.type)) {
      setError("请选择 JPG、PNG 或 WebP 图片。");
      return;
    }

    const url = URL.createObjectURL(nextFile);
    const image = new Image();

    image.onload = () => {
      setPreview({
        url,
        width: image.naturalWidth,
        height: image.naturalHeight
      });
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      setError("图片读取失败。");
    };

    image.src = url;
  }

  function startSelection(event: PointerEvent<HTMLDivElement>) {
    const point = pointFromEvent(event);
    if (!point) return;

    const start = { x: point.x, y: point.y, width: 0, height: 0 };
    setDragStart(start);
    setDraft(start);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveSelection(event: PointerEvent<HTMLDivElement>) {
    if (!dragStart) return;
    const point = pointFromEvent(event);
    if (!point) return;

    setDraft(normalizeRegion(dragStart, point));
  }

  function endSelection(event: PointerEvent<HTMLDivElement>) {
    if (!dragStart || !draft) return;

    if (draft.width >= 4 && draft.height >= 4) {
      setRegions((current) => [...current, draft]);
    }

    setDraft(null);
    setDragStart(null);
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function displayRegion(region: RepairRegion) {
    if (!preview) return {};

    return {
      left: `${(region.x / preview.width) * 100}%`,
      top: `${(region.y / preview.height) * 100}%`,
      width: `${(region.width / preview.width) * 100}%`,
      height: `${(region.height / preview.height) * 100}%`
    };
  }

  async function repair() {
    if (!file) {
      setError("请先选择一张图片。");
      return;
    }

    if (regions.length === 0) {
      setError("请先在图片上框选至少一个需要修复的区域。");
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("regions", JSON.stringify(regions));

      const response = await fetch(`${apiBaseUrl}/api/images/watermark-remove`, {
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
        name: repairedName(file)
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "图片修复失败，请稍后重试。");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <section className="tool-panel">
      <div className="tool-panel-header">
        <div className="tool-title">
          <span className="tool-title-mark" aria-hidden="true">
            ▧
          </span>
          <div>
            <h1>图片水印修复</h1>
            <p>上传自己有权编辑的图片，手动框选区域后交给后端做保守修复。</p>
          </div>
        </div>
      </div>

      <div className="field">
        <label htmlFor="repair-image">
          选择图片 <span>JPG / PNG / WebP</span>
        </label>
        <input id="repair-image" type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseFile} />
      </div>

      {preview ? (
        <div
          className="image-selection"
          onPointerDown={startSelection}
          onPointerMove={moveSelection}
          onPointerUp={endSelection}
          onPointerCancel={endSelection}
        >
          <img ref={imageRef} src={preview.url} alt="待修复图片预览" draggable={false} />
          {regions.map((region, index) => (
            <span className="selection-region" key={`${region.x}-${region.y}-${index}`} style={displayRegion(region)} />
          ))}
          {draft ? <span className="selection-region draft" style={displayRegion(draft)} /> : null}
        </div>
      ) : (
        <div className="status-message">选择图片后，在预览图上拖拽框选需要修复的区域。</div>
      )}

      <div className="tool-actions">
        <button className="button primary" type="button" onClick={repair} disabled={processing || !file || regions.length === 0}>
          {processing ? "修复中" : "开始修复"}
        </button>
        <button className="button" type="button" onClick={() => setRegions([])} disabled={regions.length === 0 || processing}>
          清空选区
        </button>
        {result ? (
          <a className="button" href={result.url} download={result.name}>
            下载图片
          </a>
        ) : null}
      </div>

      {error ? (
        <div className="status-message error">{error}</div>
      ) : (
        <div className="status-message">
          已选择 {regions.length} 个区域。第一版使用区域模糊修复，适合处理自己图片上的小块文字或角标。
        </div>
      )}
    </section>
  );
}
