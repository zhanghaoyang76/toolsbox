"use client";

import { PointerEvent, useEffect, useRef, useState } from "react";

type DigitPrediction = {
  digit: number;
  confidence: number;
  probabilities: number[];
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4000";
const canvasSize = 280;

async function readError(response: Response) {
  try {
    const body = (await response.json()) as { error?: { message?: string } };
    return body.error?.message ?? "识别失败，请稍后重试。";
  } catch {
    return "识别失败，请稍后重试。";
  }
}

function blobFromCanvas(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
        return;
      }

      reject(new Error("画板图片生成失败。"));
    }, "image/png");
  });
}

export function DigitRecognizer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [prediction, setPrediction] = useState<DigitPrediction | null>(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    clearCanvas();
  }, []);

  function canvasPoint(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * canvas.width,
      y: ((event.clientY - bounds.top) / bounds.height) * canvas.height
    };
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 22;
    context.strokeStyle = "#111827";
    setPrediction(null);
    setError("");
  }

  function startDraw(event: PointerEvent<HTMLCanvasElement>) {
    const point = canvasPoint(event);
    const context = canvasRef.current?.getContext("2d");
    if (!point || !context) return;

    context.beginPath();
    context.moveTo(point.x, point.y);
    setDrawing(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDraw(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing) return;

    const point = canvasPoint(event);
    const context = canvasRef.current?.getContext("2d");
    if (!point || !context) return;

    context.lineTo(point.x, point.y);
    context.stroke();
  }

  function endDraw(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing) return;
    setDrawing(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  async function recognize() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setProcessing(true);
    setError("");
    setPrediction(null);

    try {
      const blob = await blobFromCanvas(canvas);
      const formData = new FormData();
      formData.append("file", blob, "digit.png");

      const response = await fetch(`${apiBaseUrl}/api/recognize/digit`, {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      const body = (await response.json()) as { ok: true; data: DigitPrediction };
      setPrediction(body.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "识别失败，请稍后重试。";
      setError(message === "Failed to fetch" ? "无法连接后端 API，请先启动 npm run dev:api。" : message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <section className="tool-panel">
      <div className="tool-panel-header">
        <div className="tool-title">
          <span className="tool-title-mark" aria-hidden="true">
            9
          </span>
          <div>
            <h1>手写数字识别</h1>
          </div>
        </div>
      </div>

      <div className="digit-workspace">
        <canvas
          ref={canvasRef}
          className="digit-canvas"
          width={canvasSize}
          height={canvasSize}
          aria-label="手写数字画板"
          onPointerDown={startDraw}
          onPointerMove={moveDraw}
          onPointerUp={endDraw}
          onPointerCancel={endDraw}
        />

        <div className="digit-result">
          {prediction ? (
            <>
              <span className="tag">Prediction</span>
              <strong>{prediction.digit}</strong>
              <p>置信度 {(prediction.confidence * 100).toFixed(1)}%</p>
            </>
          ) : (
            <>
              <span className="tag">Ready</span>
              <strong>-</strong>
            </>
          )}
        </div>
      </div>

      <div className="tool-actions">
        <button className="button primary" type="button" onClick={recognize} disabled={processing}>
          {processing ? "识别中" : "开始识别"}
        </button>
        <button className="button" type="button" onClick={clearCanvas} disabled={processing}>
          清空画板
        </button>
      </div>

      {error ? <div className="status-message error">{error}</div> : null}
    </section>
  );
}
