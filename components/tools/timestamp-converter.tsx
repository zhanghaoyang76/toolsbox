"use client";

import { useMemo, useState } from "react";

function toDatetimeLocal(date: Date) {
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function TimestampConverter() {
  const now = useMemo(() => new Date(), []);
  const [timestamp, setTimestamp] = useState(String(Math.floor(now.getTime() / 1000)));
  const [dateValue, setDateValue] = useState(toDatetimeLocal(now));
  const [result, setResult] = useState("转换结果会显示在这里。");
  const [error, setError] = useState("");

  function timestampToDate() {
    const numeric = Number(timestamp.trim());
    if (!Number.isFinite(numeric)) {
      setError("请输入有效数字。");
      return;
    }

    const ms = timestamp.trim().length >= 13 ? numeric : numeric * 1000;
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) {
      setError("时间戳无法转换。");
      return;
    }

    setDateValue(toDatetimeLocal(date));
    setResult(`${date.toLocaleString()}\n${date.toISOString()}`);
    setError("");
  }

  function dateToTimestamp() {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      setError("请选择有效时间。");
      return;
    }

    const seconds = Math.floor(date.getTime() / 1000);
    setTimestamp(String(seconds));
    setResult(`秒：${seconds}\n毫秒：${date.getTime()}`);
    setError("");
  }

  async function copy() {
    if (!result) return;
    await navigator.clipboard.writeText(result);
  }

  return (
    <section className="tool-panel">
      <div className="tool-panel-header">
        <div className="tool-title">
          <span className="tool-title-mark" aria-hidden="true">
            ◷
          </span>
          <div>
            <h1>时间戳转换</h1>
            <p>Unix 时间戳和本地时间互转，支持秒与毫秒。</p>
          </div>
        </div>
      </div>

      <div className="editor-grid">
        <div className="field">
          <label htmlFor="timestamp">Unix 时间戳</label>
          <input id="timestamp" value={timestamp} onChange={(event) => setTimestamp(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="date-value">本地时间</label>
          <input
            id="date-value"
            type="datetime-local"
            value={dateValue}
            onChange={(event) => setDateValue(event.target.value)}
          />
        </div>
      </div>

      <div className="tool-actions">
        <button className="button primary" type="button" onClick={timestampToDate}>
          时间戳转时间
        </button>
        <button className="button" type="button" onClick={dateToTimestamp}>
          时间转时间戳
        </button>
        <button className="button" type="button" onClick={copy}>
          复制结果
        </button>
      </div>

      {error ? <div className="status-message error">{error}</div> : <pre className="result-box">{result}</pre>}
    </section>
  );
}
